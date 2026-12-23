#!/usr/bin/env node
// ui-quality gate: a build may not finish while the audit still has failing rules.
// The Stop hook in SKILL.md calls `gate.mjs --hook claude`; it stays silent until the gate is armed.
import { parseArgs } from "node:util";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, writeFile, rename } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser } from "./lib/drivers.mjs";
import { ensureWorkDir, WORK_DIR } from "./lib/workdir.mjs";
import { nodeTooOld, nodeMessage } from "./lib/node-version.mjs";

const SELF = fileURLToPath(import.meta.url);
const AUDIT = fileURLToPath(new URL("./audit.mjs", import.meta.url));
const MAX_WAIVERS = 5;
const IDLE_MS = 24 * 3600 * 1000;       // a gate untouched this long no longer blocks
const HOOK_BUDGET_MS = 240 * 1000;      // the hook's audit is stopped after this
const EXTRA_BLOCKS = 3;                 // blocks allowed beyond the rounds (errors, the last notice)
const GATE_BROWSERS = ["chrome", "edge", "firefox"]; // never Safari: it opens a window

const HELP = `Usage: node gate.mjs <command>

The finish gate. While armed, an agent that tries to finish is sent back to fix the
failing rules the audit finds, for a limited number of rounds.

  --start <url | file.html> [--rounds 3] [--browser chrome] [--width 1440,390] [--new]
        arm the gate for this project (state in ${WORK_DIR}/gate.json). Local pages only:
        a file, or localhost, 127.0.0.1, [::1], *.localhost, *.test.
        On an armed gate it updates the target and options and keeps the rounds; --new restarts.
  (no command) [url | file]
        run the check now and print the failing rules. Never spends a round.
  --hook claude|codex
        the Stop hook (reads the hook JSON on stdin). Unarmed: exits at once, writes nothing.
  --done "<what the user said>"
        close the gate because the user said to stop or ship as it is (12+ characters).
  --status
        print the gate state.

Waivers: a failing rule judged wrong goes in ${WORK_DIR}/waivers.json:
  [{ "rule": "ACC-05", "target": "part of the selector or text", "reason": "why it is wrong (12+ chars)" }]
At most ${MAX_WAIVERS}. A waiver only covers the nodes it matches.

The hook never traps an agent: after the last round it tells the agent once to report what is
still open, then allows; it also allows in another session, after 24 idle hours, after
rounds + ${EXTRA_BLOCKS} blocks, and when its own checks cannot run twice in a row.

Last line of a manual run: GATE: PASS | FAIL <n> | OPEN <n> | OFF | DONE | ARMED | SETUP (...) | ERROR (...)
Exit code: 0 pass, off, done, armed; 1 fail or open; 2 error; 3 setup.`;

/* ------------------------------------------------------------------ state */

const statePath = (dir) => join(dir, WORK_DIR, "gate.json");
const waiverPath = (dir) => join(dir, WORK_DIR, "waivers.json");
const CLOSED = new Set(["passed", "open", "done"]);

async function load(dir) {
  try { return JSON.parse(await readFile(statePath(dir), "utf8")); } catch { return null; }
}

async function save(dir, state, entry) {
  state.updated = new Date().toISOString();
  if (entry) state.history = [...(state.history || []), { at: state.updated, ...entry }].slice(-20);
  await ensureWorkDir(dir);
  const tmp = statePath(dir) + ".tmp";
  await writeFile(tmp, JSON.stringify(state, null, 2));
  await rename(tmp, statePath(dir));
}

function localTarget(target, dir) {
  if (/^https?:\/\//i.test(target)) {
    let host;
    try { host = new URL(target).hostname.toLowerCase(); } catch { return { error: "not a valid URL" }; }
    const ok = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(host) || host.endsWith(".localhost") || host.endsWith(".test");
    return ok ? { target } : { error: `${host} is not a local address (localhost, 127.0.0.1, [::1], *.localhost, *.test)` };
  }
  const full = resolve(dir, target);
  return existsSync(full) ? { target: full } : { error: `file not found: ${full}` };
}

/* ------------------------------------------------------------------ audit */

function runAudit(state, dir, budgetMs) {
  return new Promise((done) => {
    const args = [AUDIT, state.target, "--json", "--no-shots", "--no-reduced",
      "--browser", state.browser, "--width", state.widths.join(","), "--out", join(dir, WORK_DIR, "gate-audit")];
    const child = spawn(process.execPath, args, { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    child.stdout.on("data", (c) => (out += c));
    child.stderr.on("data", (c) => (err += c));
    // SIGINT lets the audit close its browsers; SIGKILL only if it does not.
    const timer = setTimeout(() => {
      child.kill("SIGINT");
      setTimeout(() => child.kill("SIGKILL"), 5000);
      done({ error: `the check took longer than ${Math.round(budgetMs / 1000)} s` });
    }, budgetMs);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 2 || !out.trim()) return done({ error: (err.trim().split("\n").pop() || `audit exited ${code}`).slice(0, 300) });
      try {
        const report = JSON.parse(out);
        if (!report.browsers?.length) return done({ error: report.notChecked?.[0] || "no browser could run" });
        done({ report });
      } catch {
        done({ error: "the audit report could not be read" });
      }
    });
  });
}

async function readWaivers(dir) {
  const problems = [];
  let list = [];
  if (existsSync(waiverPath(dir))) {
    try { list = JSON.parse(await readFile(waiverPath(dir), "utf8")); }
    catch { problems.push(`${WORK_DIR}/waivers.json is not valid JSON`); list = []; }
    if (!Array.isArray(list)) { problems.push(`${WORK_DIR}/waivers.json must hold an array`); list = []; }
  }
  const valid = [];
  for (const w of list) {
    const bad = !w || typeof w !== "object" ? "is not an object"
      : !/^[A-Z0-9]+-\d+$/.test(w.rule || "") ? 'needs "rule" like "ACC-05"'
      : typeof w.target !== "string" || w.target.trim().length < 3 ? 'needs "target" of 3+ characters'
      : typeof w.reason !== "string" || w.reason.trim().length < 12 ? 'needs a "reason" of 12+ characters'
      : null;
    if (bad) problems.push(`waiver ${JSON.stringify(w)} ${bad}`);
    else valid.push({ rule: w.rule, target: w.target.trim(), reason: w.reason.trim() });
  }
  if (list.length > MAX_WAIVERS) problems.push(`${list.length} waivers; at most ${MAX_WAIVERS}. Fix the page instead of waiving it.`);
  return { waivers: valid, problems };
}

// Failing groups left after waivers. A group is waived only when every node it lists is covered
// and no unlisted nodes remain.
function applyWaivers(findings, waivers) {
  const fails = [];
  const waived = [];
  for (const g of findings.filter((f) => f.level === "fail")) {
    const mine = waivers.filter((w) => w.rule === g.id);
    if (!mine.length) { fails.push(g); continue; }
    const covered = (n) => mine.some((w) => `${n.selector} ${n.text}`.includes(w.target));
    const left = g.nodes.filter((n) => !covered(n));
    if (!left.length && g.count <= g.nodes.length) waived.push({ id: g.id, message: g.message, by: mine.map((w) => w.reason) });
    else fails.push({ ...g, nodes: left.length ? left : g.nodes, count: g.count - (g.nodes.length - left.length) });
  }
  return { fails, waived };
}

// Every failing rule is listed; node details are kept short so the message stays readable.
function describeFails(fails, perRule = 3) {
  const lines = [];
  for (const g of fails) {
    lines.push(`- ${g.id} ${g.message}${(g.where || []).length ? ` (${g.where.join(", ")})` : ""}`);
    for (const n of g.nodes.slice(0, perRule)) lines.push(`    ${n.selector}${n.text ? ` "${n.text}"` : ""}${n.note ? ` (${n.note})` : ""}`);
    if (g.count > perRule) lines.push(`    … ${g.count - perRule} more`);
  }
  return lines.join("\n");
}

async function evaluate(state, dir, budgetMs) {
  const r = await runAudit(state, dir, budgetMs);
  if (r.error) return { error: r.error };
  const { waivers, problems } = await readWaivers(dir);
  const { fails, waived } = applyWaivers(r.report.findings, waivers);
  for (const p of problems) fails.push({ id: "WAIVER", message: p, nodes: [], count: 0, where: [] });
  return { fails, waived, notChecked: r.report.notChecked || [] };
}

/* ------------------------------------------------------------------ modes */

function readStdin(ms) {
  return new Promise((ok) => {
    if (process.stdin.isTTY) return ok("");
    let data = "";
    const finish = () => { clearTimeout(t); process.stdin.removeAllListeners(); process.stdin.destroy(); ok(data); };
    const t = setTimeout(finish, ms);
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => (data += c));
    process.stdin.on("end", finish);
    process.stdin.on("error", finish);
  });
}

const block = (reason) => { process.stdout.write(JSON.stringify({ decision: "block", reason })); return 0; };

async function hook() {
  let input = {};
  try { input = JSON.parse((await readStdin(2000)) || "{}"); } catch {}
  const dir = typeof input.cwd === "string" && input.cwd ? input.cwd : process.cwd();
  const state = await load(dir);
  if (!state || CLOSED.has(state.status)) return 0;                       // unarmed or closed: allow, write nothing

  const allow = async (reason) => { await save(dir, state, { mode: "hook", decision: "allow", reason }); return 0; };
  if (state.session && input.session_id && state.session !== input.session_id) return allow("another session");
  if (Date.now() - Date.parse(state.updated) > IDLE_MS) return allow("idle over 24 hours");
  if (state.blocks >= state.rounds.max + EXTRA_BLOCKS) { state.status = "open"; return allow("block limit reached"); }
  if (!state.session && input.session_id) state.session = input.session_id;

  const r = await evaluate(state, dir, HOOK_BUDGET_MS);
  if (r.error) {
    if (state.errorBlocks >= 1) return allow(`check could not run again: ${r.error}`);
    state.errorBlocks++;
    state.blocks++;
    await save(dir, state, { mode: "hook", decision: "block", reason: `check could not run: ${r.error}` });
    return block(`ui-quality gate: the check could not run (${r.error}). Fix that if you can, run \`node "${SELF}"\`, ` +
      `then finish again. If it cannot be fixed, say in your report that the gate could not check the page.`);
  }
  state.errorBlocks = 0;
  if (!r.fails.length) {
    state.status = "passed";
    await save(dir, state, { mode: "hook", decision: "allow", result: "pass", waived: r.waived.length });
    return 0;
  }

  state.rounds.used++;
  state.blocks++;
  const n = r.fails.length;
  if (state.rounds.used >= state.rounds.max) {
    state.status = "open";
    await save(dir, state, { mode: "hook", decision: "block", result: "open", fails: n });
    return block(`ui-quality gate: rounds used up (${state.rounds.used} of ${state.rounds.max}). Stop fixing. ` +
      `List these ${n} failing rule${n === 1 ? "" : "s"} in your report as still open, then finish:\n${describeFails(r.fails)}`);
  }
  await save(dir, state, { mode: "hook", decision: "block", result: "fail", fails: n, round: state.rounds.used });
  return block(`ui-quality gate: ${n} failing rule${n === 1 ? "" : "s"} (round ${state.rounds.used} of ${state.rounds.max}). ` +
    `Fix them, then finish again.\n${describeFails(r.fails)}\n` +
    `Check without finishing: node "${SELF}". If a failing rule is wrong, waive it in ${WORK_DIR}/waivers.json ` +
    `(rule, target, reason of 12+ characters; at most ${MAX_WAIVERS}).`);
}

async function manual(target) {
  const dir = process.cwd();
  let state = await load(dir);
  const temp = !state || target;
  if (temp && !target) { console.log("No gate armed here. Arm it with --start <url | file>, or give a page to check."); console.log("GATE: OFF"); return 0; }
  if (target) {
    const t = localTarget(target, dir);
    if (t.error) { console.log(`GATE: SETUP (${t.error})`); return 3; }
    state = { ...(state || {}), target: t.target, browser: state?.browser || pickBrowser(), widths: state?.widths || [1440, 390] };
    if (!state.browser) { console.log("GATE: SETUP (no Chrome, Edge or Firefox found)"); return 3; }
  }
  process.stderr.write(`gate: checking ${state.target} in ${state.browser} at ${state.widths.join(", ")}…\n`);
  const r = await evaluate(state, dir, 10 * 60 * 1000);
  if (r.error) { console.log(`GATE: ERROR (${r.error})`); return 2; }
  for (const w of r.waived) console.log(`waived ${w.id}: ${w.message} (${w.by.join("; ")})`);
  for (const n of r.notChecked) console.log(`not checked: ${n}`);
  if (r.fails.length) console.log(describeFails(r.fails, 10));
  const armed = !temp && state.status && !CLOSED.has(state.status);
  if (armed) {
    if (!r.fails.length) state.status = "passed";
    await save(dir, state, { mode: "manual", result: r.fails.length ? "fail" : "pass", fails: r.fails.length });
  }
  if (!r.fails.length) { console.log("GATE: PASS"); return 0; }
  const rounds = armed ? ` (round ${state.rounds.used} of ${state.rounds.max} spent)` : "";
  console.log(`GATE: FAIL ${r.fails.length}${rounds}`);
  return 1;
}

function pickBrowser(wanted) {
  if (wanted) return GATE_BROWSERS.includes(wanted) && findBrowser(wanted) ? wanted : null;
  return GATE_BROWSERS.find((b) => findBrowser(b)) || null;
}

async function start(target, o) {
  const dir = process.cwd();
  const t = localTarget(target, dir);
  if (t.error) { console.log(`GATE: SETUP (${t.error})`); return 3; }
  const browser = pickBrowser(o.browser);
  if (!browser) {
    console.log(`GATE: SETUP (${o.browser ? `${o.browser} is not available; use one of ${GATE_BROWSERS.join(", ")}` : "no Chrome, Edge or Firefox found"})`);
    return 3;
  }
  const widths = o.width.split(",").map((w) => parseInt(w, 10)).filter((w) => w >= 200 && w <= 4000);
  if (!widths.length) { console.log("GATE: SETUP (no valid --width)"); return 3; }
  const max = Math.min(10, Math.max(1, parseInt(o.rounds, 10) || 3));
  const old = await load(dir);
  const keep = old && !CLOSED.has(old.status) && !o.new;
  const state = keep
    ? { ...old, target: t.target, browser, widths, rounds: { ...old.rounds, max } }
    : { version: 1, target: t.target, browser, widths, rounds: { max, used: 0 }, status: "armed", session: null,
        blocks: 0, errorBlocks: 0, created: new Date().toISOString(), history: [] };
  await save(dir, state, { mode: "start", kept: !!keep });
  console.log(`gate: ${t.target} in ${browser} at ${widths.join(", ")}, ${max} round${max === 1 ? "" : "s"}${keep ? ` (${old.rounds.used} already spent)` : ""}`);
  console.log("GATE: ARMED");
  return 0;
}

async function doneCmd(words) {
  const dir = process.cwd();
  const state = await load(dir);
  if (!state) { console.log("GATE: OFF"); return 0; }
  if (!words || words.trim().length < 12) {
    console.error(`--done needs the user's words, 12+ characters: node "${SELF}" --done "<what they said>"`);
    return 2;
  }
  state.status = "done";
  state.doneBy = words.trim();
  await save(dir, state, { mode: "done", words: state.doneBy });
  console.log(`GATE: DONE (${state.doneBy})`);
  return 0;
}

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        start: { type: "string" }, hook: { type: "string" }, done: { type: "string" }, status: { type: "boolean" },
        rounds: { type: "string", default: "3" }, browser: { type: "string" }, width: { type: "string", default: "1440,390" },
        new: { type: "boolean", default: false }, help: { type: "boolean", short: "h" },
      },
    });
  } catch (err) {
    if (process.argv.includes("--hook")) return 0;   // a hook never fails the agent over its own arguments
    console.error(err.message + "\n\n" + HELP);
    return 2;
  }
  const o = parsed.values;
  if (o.help) { console.log(HELP); return 0; }
  const oldNode = nodeTooOld();
  if (o.hook !== undefined) {
    // An old Node must never block an agent: allow, and say why on stderr only.
    if (oldNode) { process.stderr.write(`ui-quality gate: ${nodeMessage("the finish gate", oldNode)} The gate is off.\n`); return 0; }
    try { return await hook(); }
    catch (err) { process.stderr.write(`ui-quality gate: ${err.message}\n`); return 0; }  // allow on any fault
  }
  if (oldNode) { console.error(nodeMessage("ui-quality gate", oldNode)); console.log("GATE: SETUP (Node too old)"); return 3; }
  if (o.start !== undefined) return start(o.start, o);
  if (o.done !== undefined) return doneCmd(o.done);
  if (o.status) {
    const s = await load(process.cwd());
    console.log(s ? JSON.stringify({ status: s.status, target: s.target, browser: s.browser, widths: s.widths, rounds: s.rounds, blocks: s.blocks }, null, 2) : "No gate armed here.");
    return 0;
  }
  return manual(parsed.positionals[0]);
}

main().then((code) => { process.exitCode = code; }, (err) => {
  if (process.argv.includes("--hook")) { process.exitCode = 0; return; }
  console.error(err.stack || err.message);
  process.exitCode = 2;
});
