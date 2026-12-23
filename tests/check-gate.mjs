#!/usr/bin/env node
// Regression test for gate.mjs: the hook stays silent unarmed, blocks for the set rounds,
// tells the agent once when rounds run out, then allows; other sessions are never blocked;
// waivers are applied and checked; the Stop hook command in SKILL.md finds the gate.
// Usage: node tests/check-gate.mjs [--browser chrome]
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const skill = join(here, "../skills/ui-quality");
const gate = join(skill, "scripts/gate.mjs");
const fixture = (f) => join(here, "fixtures", f);
const i = process.argv.indexOf("--browser");
const browser = i > 0 ? process.argv[i + 1] : "chrome";

const results = [];
const expect = (name, ok, detail = "") => results.push({ name, ok, detail });
const project = () => mkdtempSync(join(tmpdir(), "ui-quality-gate-"));
const cleanup = [];

function gateCmd(cwd, args) {
  return spawnSync(process.execPath, [gate, ...args], { cwd, encoding: "utf8" });
}
function hook(cwd, session, viaCwd = cwd) {
  const input = JSON.stringify({ session_id: session, cwd, hook_event_name: "Stop", stop_hook_active: false });
  const t = Date.now();
  const r = spawnSync(process.execPath, [gate, "--hook", "claude"], { cwd: viaCwd, input, encoding: "utf8" });
  let out = null;
  try { out = r.stdout.trim() ? JSON.parse(r.stdout) : null; } catch { out = { bad: r.stdout }; }
  return { out, code: r.status, ms: Date.now() - t };
}

// 1. Unarmed: silent, fast, writes nothing.
{
  const p = project(); cleanup.push(p);
  const h = hook(p, "s1");
  expect("unarmed hook allows silently", h.out === null && h.code === 0, JSON.stringify(h.out));
  expect("unarmed hook is fast (< 3 s)", h.ms < 3000, `${h.ms} ms`);
  expect("unarmed hook writes nothing", !existsSync(join(p, ".ui-quality")));
}

// 2. Armed on a broken page: blocks per round, another session passes, last round tells once, then allows.
{
  const p = project(); cleanup.push(p);
  const s = gateCmd(p, ["--start", fixture("bugs.html"), "--browser", browser]);
  expect("--start arms", /GATE: ARMED/.test(s.stdout), s.stdout + s.stderr);
  expect(".ui-quality ignores itself in git", existsSync(join(p, ".ui-quality/.gitignore")));
  const h1 = hook(p, "s1");
  expect("round 1 blocks", h1.out?.decision === "block" && /round 1 of 3/.test(h1.out.reason), h1.out?.reason?.slice(0, 120));
  expect("block names the failing rules", /LAY-02/.test(h1.out?.reason || "") && /I18-07/.test(h1.out?.reason || ""));
  const other = hook(p, "s2");
  expect("another session is not blocked", other.out === null);
  const h2 = hook(p, "s1");
  expect("round 2 blocks", /round 2 of 3/.test(h2.out?.reason || ""));
  const h3 = hook(p, "s1");
  expect("last round tells the agent to report", h3.out?.decision === "block" && /rounds used up/.test(h3.out.reason));
  const h4 = hook(p, "s1");
  expect("after the last round it allows", h4.out === null);
  const state = JSON.parse(readFileSync(join(p, ".ui-quality/gate.json"), "utf8"));
  expect("state ends open with 3 rounds used", state.status === "open" && state.rounds.used === 3, `${state.status} ${state.rounds.used}`);
}

// 3. Armed on a clean page: the first stop passes and closes the gate.
{
  const p = project(); cleanup.push(p);
  gateCmd(p, ["--start", fixture("clean.html"), "--browser", browser]);
  const h = hook(p, "s1");
  const state = JSON.parse(readFileSync(join(p, ".ui-quality/gate.json"), "utf8"));
  expect("clean page passes", h.out === null && state.status === "passed", state.status);
}

// 4. Waivers: a valid one removes its rule, a bad one is a failing rule itself; manual runs spend no round.
{
  const p = project(); cleanup.push(p);
  gateCmd(p, ["--start", fixture("bugs.html"), "--browser", browser]);
  writeFileSync(join(p, ".ui-quality/waivers.json"), JSON.stringify([
    { rule: "I18-07", target: "html", reason: "fixture without lang on purpose" },
    { rule: "ACC-05", target: "faint", reason: "short" },
  ]));
  const m = gateCmd(p, []);
  expect("valid waiver applied", /waived I18-07/.test(m.stdout), m.stdout.slice(0, 200));
  expect("invalid waiver reported", /WAIVER .*12\+ characters/.test(m.stdout));
  expect("manual run fails with exit 1", m.status === 1 && /GATE: FAIL/.test(m.stdout));
  const state = JSON.parse(readFileSync(join(p, ".ui-quality/gate.json"), "utf8"));
  expect("manual run spends no round", state.rounds.used === 0);
  const d = gateCmd(p, ["--done", "the user said ship it as it is"]);
  const h = hook(p, "s1");
  expect("--done closes the gate", /GATE: DONE/.test(d.stdout) && h.out === null);
}

// 5. The Stop hook command written in SKILL.md finds gate.mjs and passes the hook JSON through.
{
  const md = readFileSync(join(skill, "SKILL.md"), "utf8");
  const command = md.match(/command: '([^']+)'/)?.[1];
  expect("SKILL.md holds a Stop hook command", !!command);
  if (command) {
    const p = project(); cleanup.push(p);
    gateCmd(p, ["--start", fixture("bugs.html"), "--browser", browser]);
    const input = JSON.stringify({ session_id: "s1", cwd: p, hook_event_name: "Stop" });
    const env = { ...process.env, CLAUDE_SKILL_DIR: skill };
    const r = spawnSync("sh", ["-c", command], { cwd: p, input, env, encoding: "utf8" });
    let out = null;
    try { out = JSON.parse(r.stdout); } catch {}
    expect("SKILL.md hook command blocks on an armed broken page", out?.decision === "block", r.stdout.slice(0, 120) + r.stderr.slice(0, 200));
    const none = spawnSync("sh", ["-c", command], { cwd: p, input, env: { PATH: process.env.PATH }, encoding: "utf8" });
    expect("hook command without the skill folder allows quietly", none.status === 0 && !none.stdout.trim(), none.stdout + none.stderr);
  }
}

for (const p of cleanup) rmSync(p, { recursive: true, force: true });
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? "ok  " : "FAIL"} ${r.name}${!r.ok && r.detail ? `  (${r.detail})` : ""}`);
}
console.log(`${results.length - failed} of ${results.length} passed`);
process.exit(failed ? 1 : 0);
