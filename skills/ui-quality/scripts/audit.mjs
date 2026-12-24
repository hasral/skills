#!/usr/bin/env node
// ui-quality audit: checks the `auto` rules from references/*.md in real browsers.
// No dependencies. Node 22+, plus Chrome, Edge, Firefox and/or Safari.
import { parseArgs } from "node:util";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BROWSERS, findBrowser, launch } from "./lib/drivers.mjs";
import { EMOJI_PATTERN, SCRIPTED, applyLook, pageAudit, settle } from "./lib/checks.mjs";
import { serveTarget } from "./lib/serve.mjs";
import { requireNode } from "./lib/node-version.mjs";
import { ensureWorkDir, insideWorkDir } from "./lib/workdir.mjs";
import { SHOOT_COVERED } from "./lib/interact.mjs";
import { confirmFocus } from "./lib/focus-confirm.mjs";
import { checkComposites } from "./lib/keys-check.mjs";
import { groupFindings, printReport } from "./lib/report.mjs";

const HELP = `Usage: node audit.mjs <url | file.html | folder> [options]

Checks the scripted rules (basics, layout, forms, tables, accessibility, copy, reduced motion)
at several widths, in several browsers and theme looks.

By default it runs a quick pass: one browser (Chrome, else Edge, else Firefox), at 1440 and
390, reporting the "Start here" rules. --thorough runs the full pass.

Options
      --thorough         every installed browser except Safari, widths 1440,820,390,320, and
                         the "For polished products" rules too
  -b, --browser <list>   chrome, edge, firefox, safari or all (overrides the default choice)
  -w, --width <list>     viewport widths (default: 1440,390; with --thorough 1440,820,390,320;
                         320 is the WCAG reflow width)
      --height <px>      viewport height (default: 900, phones 844)
  -l, --look <spec>      a theme look, repeatable. name:class=dark,data-radius=0,--radius=0rem
                         sets classes, attributes and CSS variables on <html>.
                         scheme=dark (or light) sets prefers-color-scheme instead, for pages
                         that follow the system setting (Chrome and Edge only).
                         The default look (no change) always runs first.
  -o, --out <dir>        where screenshots and report.json go (default: .ui-quality/audit)
      --full             full-page screenshots (Chrome, Edge, Firefox)
      --no-shots         skip screenshots
      --no-reduced       skip the reduced-motion pass
      --wait <ms>        extra settle time after load and after a look (default: 600)
      --headed           show the browser windows
      --json             print the report as JSON instead of text
  -h, --help             show this help

Browser paths: CHROME_PATH, EDGE_PATH, FIREFOX_PATH, SAFARIDRIVER_PATH.
Safari opens a real window and needs a one-time setup (safaridriver --enable).
Only audit pages you trust: the page runs its own scripts.

Exit code: 0 no failing rules, 1 failing rules, 2 nothing could be checked.`;

function splitTop(s) {
  const out = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

function parseLook(spec) {
  const i = spec.indexOf(":");
  if (i < 1) throw new Error(`Look "${spec}" needs a name: name:class=dark,...`);
  const name = spec.slice(0, i).trim();
  const pairs = splitTop(spec.slice(i + 1)).map((kv) => {
    const j = kv.indexOf("=");
    if (j < 1) throw new Error(`Look "${name}": "${kv}" is not key=value`);
    return [kv.slice(0, j).trim(), kv.slice(j + 1).trim()];
  });
  if (!/^[\w-]+$/.test(name)) throw new Error(`Look name "${name}": use letters, digits, - or _`);
  for (const [k, v] of pairs) {
    if (k === "scheme" && !["dark", "light"].includes(v)) throw new Error(`Look "${name}": scheme must be dark or light`);
  }
  return { name, pairs };
}

// Reads the rule tables in references/*.md: the ids tagged `auto`, and every id listed under
// "For polished products" (a whole file is advanced when its intro says it loads only for
// translated apps, as i18n-rtl.md does: those ids are listed under ADVANCED_FILES).
const ADVANCED_FILES = ["i18n-rtl.md"];
const ALWAYS_BASIC = ["I18-06", "I18-07"]; // i18n-rtl.md names these for single-language apps too
async function readRules() {
  const dir = fileURLToPath(new URL("../references/", import.meta.url));
  const auto = [], advanced = new Set();
  for (const f of await readdir(dir).catch(() => [])) {
    if (!f.endsWith(".md")) continue;
    let polished = ADVANCED_FILES.includes(f);
    for (const line of (await readFile(join(dir, f), "utf8")).split("\n")) {
      if (/^##\s+For polished products/.test(line)) polished = true;
      else if (/^##\s/.test(line) && !ADVANCED_FILES.includes(f)) polished = false;
      const m = line.match(/^\|\s*([A-Z0-9]+-\d+)\s*\|/);
      if (!m) continue;
      if (/\|\s*auto\s*\|\s*$/.test(line)) auto.push(m[1]);
      if (polished && !ALWAYS_BASIC.includes(m[1])) advanced.add(m[1]);
    }
  }
  return { auto, advanced };
}

const call = (fn, arg) => `(${fn.toString()})(${JSON.stringify(arg)})`;

async function main() {
  requireNode("ui-quality audit");
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        browser: { type: "string", short: "b" },
        width: { type: "string", short: "w" },
        thorough: { type: "boolean", default: false },
        height: { type: "string" },
        look: { type: "string", short: "l", multiple: true, default: [] },
        out: { type: "string", short: "o", default: ".ui-quality/audit" },
        full: { type: "boolean", default: false },
        "no-shots": { type: "boolean", default: false },
        "no-reduced": { type: "boolean", default: false },
        wait: { type: "string", default: "600" },
        headed: { type: "boolean", default: false },
        json: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch (err) {
    console.error(err.message + "\n\n" + HELP);
    return 2;
  }
  const o = args.values;
  if (o.help || !args.positionals.length) { console.log(HELP); return o.help ? 0 : 2; }

  const thorough = o.thorough;
  const widths = (o.width || (thorough ? "1440,820,390,320" : "1440,390")).split(",").map((w) => parseInt(w, 10)).filter((w) => w >= 200 && w <= 4000);
  if (!widths.length) { console.error("No valid --width (200–4000)."); return 2; }
  const wait = Math.max(0, parseInt(o.wait, 10) || 0);
  let looks;
  try { looks = [{ name: "default", pairs: [] }, ...o.look.map(parseLook)]; }
  catch (err) { console.error(err.message); return 2; }

  const notChecked = [];
  let browsers;
  if (!o.browser && thorough) {
    browsers = BROWSERS.filter((b) => b !== "safari" && findBrowser(b));
    if (process.platform === "darwin") notChecked.push("safari: not requested (add --browser safari or all)");
  } else if (!o.browser) {
    browsers = BROWSERS.filter((b) => b !== "safari" && findBrowser(b)).slice(0, 1);
    if (browsers.length) notChecked.push("other browsers: quick pass uses one browser (add --thorough or --browser all)");
  } else {
    const list = o.browser === "all" ? BROWSERS : o.browser.split(",").map((b) => b.trim().toLowerCase());
    const bad = list.filter((b) => !BROWSERS.includes(b));
    if (bad.length) { console.error(`Unknown browser: ${bad.join(", ")}. Use ${BROWSERS.join(", ")} or all.`); return 2; }
    browsers = list;
  }
  if (!browsers.length) { console.error("No supported browser found. Set CHROME_PATH, EDGE_PATH or FIREFOX_PATH."); return 2; }

  const rules = await readRules();
  const outDir = resolve(o.out);
  const shots = !o["no-shots"];
  if (insideWorkDir(outDir)) await ensureWorkDir(process.cwd());
  await mkdir(outDir, { recursive: true });

  const served = await serveTarget(args.positionals[0]).catch((err) => { console.error(err.message); return null; });
  if (!served) return 2;

  const runs = [];
  const hiddenAdvanced = new Set();
  const notes = new Set();
  const ran = [];
  const open = new Set();
  const cleanup = async () => { for (const d of open) await d.close().catch(() => {}); await served.close(); };
  process.once("SIGINT", async () => { await cleanup(); process.exit(130); });

  const heightFor = (w) => (o.height ? parseInt(o.height, 10) : w < 600 ? 844 : 900);
  const log = (s) => { if (!o.json) process.stderr.write(s + "\n"); };

  for (const name of browsers) {
    let driver;
    try {
      log(`- ${name}: starting`);
      driver = await launch(name, { headed: o.headed });
      open.add(driver);
      ran.push(name);
      for (const width of widths) {
        const height = heightFor(width);
        const got = await driver.setViewport(width, height);
        if (Math.abs(got.width - width) > 1) {
          notChecked.push(`${name} ${width}: the window could not get narrower than ${got.width}px`);
          continue;
        }
        for (const look of looks) {
          const scheme = look.pairs.find(([k]) => k === "scheme")?.[1] || "";
          if (scheme && !driver.caps.colorScheme) {
            notChecked.push(`${name} ${width} ${look.name}: prefers-color-scheme cannot be set from a script in this browser`);
            continue;
          }
          if (driver.caps.colorScheme) await driver.setColorScheme(scheme);
          await driver.navigate(served.url);
          await driver.evaluate(call(settle, wait));
          if (look.pairs.length) {
            await driver.evaluate(call(applyLook, look.pairs));
            await driver.evaluate(call(settle, Math.max(wait, 300)));
          }
          const result = JSON.parse(await driver.evaluate(call(pageAudit, { phase: "main", emoji: EMOJI_PATTERN })));
          let shot = null;
          if (shots) {
            const file = `${name}-${width}-${look.name}.png`;
            const full = o.full && driver.caps.fullPage;
            if (o.full && !driver.caps.fullPage) notes.add(`${name}: full-page screenshots not supported, viewport only`);
            await writeFile(join(outDir, file), await driver.screenshot({ full }));
            shot = file;
          }
          if (result.focusSuspects?.length) {
            const c = await confirmFocus(driver, result.focusSuspects);
            const node = (x) => ({ selector: x.selector, text: x.text, note: x.note });
            if (c.confirmed.length) {
              result.findings.push({ id: "ACC-02", level: "fail", message: "Keyboard focus shows nothing: add a :focus-visible ring.", count: c.confirmed.length, nodes: c.confirmed.map(node) });
            }
            if (c.unconfirmed.length) {
              result.findings.push({ id: "ACC-02", level: "warn", message: "No focus style found, and a real Tab could not confirm one: check these by hand.", count: c.unconfirmed.length, nodes: c.unconfirmed.map(node) });
            }
          }
          delete result.focusSuspects;
          if (result.composites?.length && (thorough || !rules.advanced.has("ACC-04"))) {
            const k = await checkComposites(driver, result.composites);
            if (k.stuck.length) result.findings.push({ id: "ACC-04", level: "fail", message: "Arrow keys do not move between the items of this widget (use roving focus or aria-activedescendant).", count: k.stuck.length, nodes: k.stuck });
            if (k.noHomeEnd.length) result.findings.push({ id: "ACC-04", level: "warn", message: "Home and End do not reach the first and last items.", count: k.noHomeEnd.length, nodes: k.noHomeEnd });
            if (k.unchecked.length) result.findings.push({ id: "ACC-04", level: "warn", message: "Arrow keys could not be checked on this widget: check it by hand.", count: k.unchecked.length, nodes: k.unchecked });
          }
          delete result.composites;
          if (!thorough) {
            for (const x of result.findings) if (rules.advanced.has(x.id)) hiddenAdvanced.add(x.id);
            result.findings = result.findings.filter((x) => !rules.advanced.has(x.id));
            result.notes = result.notes.filter((n) => ![...rules.advanced].some((id) => n.startsWith(id)));
          }
          for (const n of result.notes) notes.add(`${name} ${width}: ${n}`);
          runs.push({ browser: name, width, look: look.name, phase: "main", ...result, screenshot: shot });
          log(`  ${width} ${look.name}: ${result.findings.length} finding(s)`);
        }
      }
    } catch (err) {
      notChecked.push(`${name}: ${err.message.split("\n")[0]}`);
      log(`  ${name} failed: ${err.message.split("\n")[0]}`);
    } finally {
      if (driver) { await driver.close().catch(() => {}); open.delete(driver); }
    }

    if (!o["no-reduced"] && ran.includes(name)) {
      if (!driver?.caps.reducedMotion) {
        notChecked.push(`MOT-13 on ${name}: no way to turn on reduced motion from a script`);
        continue;
      }
      let rd;
      try {
        rd = await launch(name, { headed: o.headed, reducedMotion: true });
        open.add(rd);
        await rd.setViewport(widths[0], heightFor(widths[0]));
        await rd.navigate(served.url);
        await rd.evaluate(call(settle, wait));
        const result = JSON.parse(await rd.evaluate(call(pageAudit, { phase: "reduced", emoji: EMOJI_PATTERN })));
        for (const n of result.notes) notes.add(`${name}: ${n}`);
        runs.push({ browser: name, width: widths[0], look: "default", phase: "reduced", ...result, screenshot: null });
        log(`  reduced motion: ${result.findings.length} finding(s)`);
      } catch (err) {
        notChecked.push(`MOT-13 on ${name}: ${err.message.split("\n")[0]}`);
      } finally {
        if (rd) { await rd.close().catch(() => {}); open.delete(rd); }
      }
    }
  }
  await served.close();

  const groups = groupFindings(runs);
  const pending = rules.auto.filter((id) => !SCRIPTED.includes(id) && !SHOOT_COVERED.includes(id) && (thorough || !rules.advanced.has(id)));
  if (hiddenAdvanced.size) notes.add(`Quick pass: findings for ${[...hiddenAdvanced].sort().join(", ")} ("For polished products" rules) are left out; run with --thorough to see them.`);
  const report = {
    target: args.positionals[0],
    url: served.url,
    date: new Date().toISOString(),
    pass: thorough ? "thorough" : "quick",
    browsers: ran,
    widths,
    looks: looks.map((l) => l.name),
    summary: {
      fail: groups.filter((g) => g.level === "fail").length,
      warn: groups.filter((g) => g.level === "warn").length,
    },
    findings: groups,
    notChecked,
    notes: [...notes],
    pendingAutoRules: pending,
    runs,
  };
  await writeFile(join(outDir, "report.json"), JSON.stringify(report, null, 2));

  // Wait for the write: process.exit() would cut a large report off when stdout is a pipe.
  if (o.json) await new Promise((ok) => process.stdout.write(JSON.stringify(report, null, 2) + "\n", ok));
  else {
    printReport({
      target: args.positionals[0], browsers: ran, widths, looks: report.looks, groups,
      notChecked, notes: [...notes], pending, outDir, shots: shots && runs.some((r) => r.screenshot),
      extra: `${SHOOT_COVERED.join(", ")}: checked by shoot.mjs --open`,
    });
  }
  if (!runs.length) return 2;
  return report.summary.fail ? 1 : 0;
}

main().then((code) => { process.exitCode = code; }, (err) => { console.error(err.stack || err.message); process.exitCode = 2; });
