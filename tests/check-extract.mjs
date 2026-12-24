#!/usr/bin/env node
// Regression test for extract.mjs: on a page with known values it must find each role, and
// raise the two colors that fail the guardrails. Usage: node tests/check-extract.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const script = join(here, "../skills/ui-quality/scripts/extract.mjs");
const out = mkdtempSync(join(tmpdir(), "ui-quality-extract-"));
const r = spawnSync(process.execPath, [script, join(here, "fixtures/reference-source.html"), "--json", "--out", out], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
rmSync(out, { recursive: true, force: true });
if (r.status !== 0 || !r.stdout) { console.log(`extract could not run:\n${r.stderr}`); process.exit(1); }
const report = JSON.parse(r.stdout);
const L = report.proposal.light, T = L.tokens;

const lum = (h) => { const [a, b, c] = h.replace("#", "").match(/\w\w/g).map((x) => { let v = parseInt(x, 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a + 0.7152 * b + 0.0722 * c; };
const ratio = (x, y) => { const [p, q] = [lum(x), lum(y)].sort((m, n) => n - m); return (p + 0.05) / (q + 0.05); };

const checks = [
  ["background", T["--background"] === "#f8fafc", T["--background"]],
  ["foreground", T["--foreground"] === "#0f172a", T["--foreground"]],
  ["primary is the brand fill", T["--primary"] === "#7c3aed", T["--primary"]],
  ["white text on the primary", T["--primary-foreground"] === "#ffffff", T["--primary-foreground"]],
  ["accent is the brand", T["--accent"] === "#7c3aed", T["--accent"]],
  ["secondary text raised to 4.5:1", T["--muted-foreground"] !== "#94a3b8" && ratio(T["--muted-foreground"], T["--background"]) >= 4.5, T["--muted-foreground"]],
  ["control border raised to 3:1", ratio(T["--input-border"], T["--background"]) >= 3, T["--input-border"]],
  ["control radius", T["--radius"] === "6px", T["--radius"]],
  ["card radius", T["--radius-card"] === "12px", T["--radius-card"]],
  ["display font", (T["--font-display"] || T["--font-sans"]) === "Georgia", T["--font-sans"]],
  ["off-scale spacing noted", L.notes.some((n) => /10px/.test(n) && /4px scale/.test(n)), L.notes.join(" | ")],
  ["the change is explained", L.notes.some((n) => /Secondary text #94a3b8/.test(n)), ""],
  ["dark mode measured", report.hasDark === true && report.proposal.dark?.tokens["--background"] === "#0b1120", report.proposal.dark?.tokens["--background"]],
  ["h1 measured", report.light.type.h1?.size === 56, report.light.type.h1?.size],
];
const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok, got] of checks) if (!ok) console.log(`FAIL ${name} (got ${got})`);
if (failed.length) process.exit(1);
console.log(`extract: all ${checks.length} expectations met`);
