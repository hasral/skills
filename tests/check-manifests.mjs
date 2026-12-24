#!/usr/bin/env node
// Keeps the plugin manifests in step: one name, one version, skill paths that exist,
// and each skill folder's SKILL.md name matching its folder. Also checks the Node version guard.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { nodeTooOld, MIN_NODE } from "../skills/ui-quality/scripts/lib/node-version.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const claude = read(".claude-plugin/plugin.json");
const market = read(".claude-plugin/marketplace.json");
const codex = read(".codex-plugin/plugin.json");
const codexMarket = read(".agents/plugins/marketplace.json");
const entry = market.plugins.find((p) => p.name === claude.name);

check(entry, `marketplace.json has no plugin named ${claude.name}`);
for (const [label, m] of [["marketplace entry", entry], ["codex plugin", codex]]) {
  if (!m) continue;
  check(m.name === claude.name, `${label} name ${m.name} != ${claude.name}`);
  check(m.version === undefined || m.version === claude.version, `${label} version ${m.version} != ${claude.version}`);
}
check(codexMarket.plugins.some((p) => p.name === claude.name), `codex marketplace has no plugin named ${claude.name}`);
for (const [label, m] of [["claude plugin", claude], ["marketplace entry", entry], ["codex plugin", codex]]) {
  check(m?.license === "MIT", `${label} license is ${m?.license}, expected MIT (see LICENSE)`);
}
check(existsSync(join(root, "LICENSE")), "LICENSE file is missing");

const skillDirs = readdirSync(join(root, "skills"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const p of [...claude.skills, ...(entry?.skills || [])]) check(existsSync(join(root, p, "SKILL.md")), `skill path ${p} has no SKILL.md`);
for (const d of skillDirs) {
  const listed = claude.skills.some((p) => p.replace(/^\.\//, "").replace(/\/$/, "") === `skills/${d}`);
  check(listed, `skills/${d} is not listed in .claude-plugin/plugin.json`);
  const md = readFileSync(join(root, "skills", d, "SKILL.md"), "utf8");
  const name = md.match(/^name:\s*(\S+)/m)?.[1];
  check(name === d, `skills/${d}/SKILL.md name is ${name}, expected ${d}`);
  const hookPaths = [...md.matchAll(/skills\/([\w-]+)\/scripts\/gate\.mjs/g)].map((m) => m[1]);
  check(hookPaths.every((n) => n === d), `skills/${d}/SKILL.md hook paths name ${[...new Set(hookPaths)].join(", ")}`);
}
check(codex.skills === "./skills/", `codex skills should be ./skills/, is ${codex.skills}`);

// The Node version guard: old versions are caught, current ones pass.
check(nodeTooOld("20.11.1") === "20.11.1" && nodeTooOld("18.0.0") === "18.0.0", "nodeTooOld misses an old Node");
check(nodeTooOld(`${MIN_NODE}.0.0`) === null && nodeTooOld("23.1.0") === null, "nodeTooOld rejects a supported Node");
for (const script of ["audit.mjs", "shoot.mjs", "gate.mjs"]) {
  const src = readFileSync(join(root, "skills/ui-quality/scripts", script), "utf8");
  check(/requireNode\(|nodeTooOld\(\)/.test(src), `${script} does not check the Node version`);
}

// The changelog has a heading for the version in the manifests.
const changelog = existsSync(join(root, "CHANGELOG.md")) ? readFileSync(join(root, "CHANGELOG.md"), "utf8") : "";
check(new RegExp("^## " + claude.version.replace(/\./g, "\\.") + "\\b", "m").test(changelog), `CHANGELOG.md has no "## ${claude.version}" heading`);

if (errors.length) { for (const e of errors) console.log(`FAIL ${e}`); process.exit(1); }
console.log(`manifests agree: ${claude.name} ${claude.version}, skills ${skillDirs.join(", ")}`);
