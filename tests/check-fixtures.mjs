#!/usr/bin/env node
// Regression test for audit.mjs and shoot.mjs: clean.html must have no findings, bugs.html
// must trip every rule planted in it (both in the thorough pass), the quick pass must leave out
// the advanced rules, overlays.html must catch the broken overlays and
// motion and stay silent on the good ones. Usage: node tests/check-fixtures.mjs [--browser list]
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { EMOJI_PATTERN } from "../skills/ui-quality/scripts/lib/checks.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const audit = join(here, "../skills/ui-quality/scripts/audit.mjs");
const shoot = join(here, "../skills/ui-quality/scripts/shoot.mjs");
const i = process.argv.indexOf("--browser");
const browser = i > 0 ? process.argv[i + 1] : null;
// --only <text>: run only the fixtures whose file name contains it (e.g. --only hero-minimal).
const o = process.argv.indexOf("--only");
const only = o > 0 ? process.argv[o + 1] : null;
const wanted = (name) => !only || name.includes(only);

const EXPECTED_IN_BUGS = [
  "LAY-01", "LAY-02", "LAY-05", "LAY-08",
  "FRM-01", "FRM-02", "FRM-05", "FRM-12",
  "TBL-02", "TBL-04", "OVL-11",
  "ACC-01", "ACC-05", "ACC-06", "ACC-07", "ACC-08", "ACC-11", "ACC-14",
  "I18-07", "CPY-03", "MOT-13",
  "ACC-04", "VIZ-05", "FRM-11", "I18-03", "LAY-10", "LAY-15", "TBL-01", "THM-02", "THM-03",
  "CPY-11",
  "BAS-01", "BAS-04", "BAS-07", "BAS-10", "BAS-14", "FRM-17", "FRM-18", "LAY-17", "FRM-19", "FRM-20", "FRM-21",
];
// Checked only where the browser allows it (see the report's "Not checked").
const WHERE_SUPPORTED = { "ACC-02": ["chrome", "edge", "safari"] };

function run(fixture, script = audit, extra = ["--no-shots"]) {
  const out = mkdtempSync(join(tmpdir(), "ui-quality-test-"));
  const args = [script, join(here, "fixtures", fixture), "--json", ...extra, "--out", out];
  if (browser) args.push("--browser", browser);
  const r = spawnSync(process.execPath, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  rmSync(out, { recursive: true, force: true });
  if (r.status === 2 || !r.stdout) throw new Error(`audit could not run on ${fixture}:\n${r.stderr}`);
  return JSON.parse(r.stdout);
}

let failed = false;

// CPY-06 is tested here, not in a fixture: no page in this repo ever shows an emoji.
const emoji = new RegExp(EMOJI_PATTERN, "u");
const shouldMatch = [0x1f4c5, 0x1f680, 0x2705].map((c) => String.fromCodePoint(c));
const shouldPass = ["\u2713", "\u00a9", "\u2014", "Due date", "12%"];
const badMatch = shouldMatch.filter((t) => !emoji.test(t));
const badPass = shouldPass.filter((t) => emoji.test(t));
if (badMatch.length || badPass.length) {
  failed = true;
  console.log(`CPY-06 pattern: missed ${badMatch.length}, wrongly flagged ${badPass.map((t) => t.codePointAt(0).toString(16)).join(", ")}`);
} else console.log("CPY-06 pattern: emoji caught, plain symbols (check mark, copyright, dash) pass");
if (!wanted("clean.html") && !wanted("bugs.html") && !wanted("overlays.html") && !wanted("marketing-bugs.html")) console.log(`--only ${only}: core fixtures skipped`);
const clean = wanted("clean.html") ? run("clean.html", audit, ["--no-shots", "--thorough"]) : null;
if (clean) {
if (clean.findings.length) {
  failed = true;
  console.log("clean.html: expected no findings, got:");
  for (const f of clean.findings) console.log(`  ${f.level} ${f.id} ${f.message} (${f.where.join(", ")})`);
} else console.log(`clean.html: no findings in ${clean.browsers.join(", ")}`);
if (clean.notChecked.length) console.log("clean.html not checked:\n  " + clean.notChecked.join("\n  "));
}

if (wanted("bugs.html")) {
const bugs = run("bugs.html", audit, ["--no-shots", "--thorough"]);
const found = new Set(bugs.findings.map((f) => f.id));
const expected = [...EXPECTED_IN_BUGS];
for (const [id, list] of Object.entries(WHERE_SUPPORTED)) {
  if (bugs.browsers.some((b) => list.includes(b))) expected.push(id);
}
const missing = expected.filter((id) => !found.has(id));
if (missing.length) { failed = true; console.log(`bugs.html: missed ${missing.join(", ")}`); }
else console.log(`bugs.html: all ${expected.length} planted rules found in ${bugs.browsers.join(", ")}`);
if (bugs.notChecked.length) console.log("bugs.html not checked:\n  " + bugs.notChecked.join("\n  "));

// The quick pass (the default) leaves out the "For polished products" rules and says so.
const quick = run("bugs.html");
const advancedSeen = quick.findings.filter((f) => ["THM-02", "THM-03", "ACC-04", "FRM-11"].includes(f.id)).map((f) => f.id);
const basicsSeen = ["BAS-01", "LAY-02", "ACC-05"].filter((id) => quick.findings.some((f) => f.id === id));
const said = quick.notes.some((n) => n.startsWith("Quick pass:"));
if (advancedSeen.length || basicsSeen.length < 3 || !said || quick.pass !== "quick") {
  failed = true;
  console.log(`bugs.html quick pass: advanced shown ${advancedSeen.join(", ") || "none"}, basics found ${basicsSeen.join(", ")}, note ${said}`);
} else console.log(`bugs.html quick pass: advanced rules left out and noted, basics still found (${quick.browsers.join(", ")}, ${quick.widths.join(", ")})`);
}

// marketing-bugs.html: one planted bug per marketing rule (quick pass, phone width included).
if (wanted("marketing-bugs.html")) {
const mk = run("marketing-bugs.html");
const want = ["MKT-01", "MKT-02", "MKT-03", "MKT-04", "MKT-05", "MKT-06", "MKT-07", "CPY-12", "LAY-20", "MKT-11", "ICO-01", "ICO-02", "ICO-03", "LAY-21", "BAS-12", "LAY-22", "MKT-12"];
const missed = want.filter((id) => !mk.findings.some((f) => f.id === id));
if (missed.length) { failed = true; console.log(`marketing-bugs.html: missed ${missed.join(", ")}`); }
else console.log(`marketing-bugs.html: all ${want.length} planted rules found in ${mk.browsers.join(", ")}`);
}

// shoot.mjs: broken overlays and motion must be caught, the good ones must stay silent.
if (wanted("overlays.html")) {
const shot = run("overlays.html", shoot, ["--open", "--click", "#blink", "--click", "#pop", "--click", "#fade"]);
const has = (id, pred = () => true) => shot.findings.some((f) => f.id === id && pred(f));
const about = (text) => (f) => f.nodes.some((n) => n.selector.includes(text) || n.text.includes(text));
const expectations = [
  ["OVL-01 focus into dialog", has("OVL-01", (f) => f.message.startsWith("Focus does not move"))],
  ["OVL-01 Tab leaves dialog", has("OVL-01", (f) => f.message.startsWith("Tab moves"))],
  ["OVL-01 Escape", has("OVL-01", (f) => f.message.startsWith("Escape"))],
  ["OVL-04 wide menu at 390", has("OVL-04", about("wide-menu"))],
  ["LAY-02 while open", has("LAY-02", about("wide-menu"))],
  ["MOT-03 blink", has("MOT-03", about("click #blink"))],
  ["STA-05 pop", has("STA-05", about("click #pop"))],
  ["silent: smooth fade", !shot.findings.some(about("click #fade"))],
  ["silent: good menu", !shot.findings.some((f) => f.nodes.some((n) => n.selector.includes("Sort by") || n.text === "Sort by" || n.selector.includes("good-")))],
];
const missed = expectations.filter(([, ok]) => !ok).map(([name]) => name);
if (missed.length) { failed = true; console.log(`overlays.html (shoot): failed ${missed.join("; ")}`); }
else console.log(`overlays.html (shoot): all ${expectations.length} expectations met in ${shot.browsers.join(", ")}`);
if (shot.notChecked.length) console.log("overlays.html not checked:\n  " + shot.notChecked.join("\n  "));
}

// Every style page (style-*.html) and hero page (hero-*.html) is built from its style file
// and must pass the audit in light and dark.
for (const f of (await import("node:fs")).readdirSync(join(here, "fixtures")).filter((n) => /^(style|hero|landing)-.+\.html$/.test(n) && wanted(n))) {
  // Two widths are enough for style pages: desktop and the 320px reflow width.
  const r = run(f, audit, ["--no-shots", "--width", "1440,320", "--look", "dark:class=dark"]);
  if (r.findings.length) {
    failed = true;
    console.log(`${f}: expected no findings in light and dark, got:`);
    for (const x of r.findings) console.log(`  ${x.level} ${x.id} ${x.message} (${x.where.join(", ")})`);
  } else console.log(`${f}: no findings in light and dark (${r.browsers.join(", ")})`);
}

process.exit(failed ? 1 : 0);
