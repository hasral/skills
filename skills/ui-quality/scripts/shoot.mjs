#!/usr/bin/env node
// ui-quality shoot: records frames of interactions and checks open states (menus, dialogs, popovers).
// No dependencies. Node 22+, plus Chrome, Edge, Firefox and/or Safari.
import { parseArgs } from "node:util";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { BROWSERS, KEYS, findBrowser, launch } from "./lib/drivers.mjs";
import { applyLook, settle } from "./lib/checks.mjs";
import * as page from "./lib/interact.mjs";
import { analyzeFrames, contactSheet } from "./lib/frames.mjs";
import { serveTarget } from "./lib/serve.mjs";
import { requireNode } from "./lib/node-version.mjs";
import { ensureWorkDir, insideWorkDir } from "./lib/workdir.mjs";
import { groupFindings, printReport } from "./lib/report.mjs";

const HELP = `Usage: node shoot.mjs <url | file.html | folder> [steps] [options]

Records frames while you interact, so motion can be judged frame by frame, and
opens every menu, dialog and popover to check and photograph the open state.

Steps (run in the order given; each action is recorded)
      --click <target>    click a CSS selector or text=Label
      --hover <target>    move the pointer over it (skipped below 600px wide)
      --key <name>        press ${KEYS.join(", ")}
      --type <text>       type into the focused field
      --wait <ms>         pause
      --shot <label>      take a still screenshot
      --steps <file.json> the same as JSON: [{"click":"#menu"},{"key":"Escape"},{"wait":200}]

Open states
      --open              find every popup trigger, open it, photograph it and check:
                          focus moves into dialogs, Tab stays inside, Esc closes,
                          focus returns, nothing opens past the screen edge
      --max-open <n>      at most this many triggers (default: 10)

Options
  -b, --browser <list>    chrome, edge, firefox, safari or all
                          (default: every installed browser except Safari)
  -w, --width <list>      viewport widths (default: 1440,390)
  -l, --look <spec>       theme look, as in audit.mjs: name:class=dark,--radius=0px
      --frames <n>        frames per recorded action (default: 10, 0 = no recording)
      --mode <m>          seek (pause animations, step through time), real (screenshots
                          as fast as the browser allows) or auto (default: seek when the
                          action starts animations, real otherwise)
      --duration <ms>     how long real mode records (default: 900)
  -o, --out <dir>         output folder (default: .ui-quality/shoot)
      --headed            show the browser windows
      --json              print the report as JSON
  -h, --help

Seek mode covers CSS transitions, CSS animations and the Web Animations API (which
most motion libraries use). Animations a script starts later, frame by frame, show in
real mode. Only shoot pages you trust: the page runs its own scripts.`;

const STEP_KINDS = ["click", "hover", "key", "type", "wait", "shot"];
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "step";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  if (!/^[\w-]+$/.test(name)) throw new Error(`Look name "${name}": use letters, digits, - or _`);
  return {
    name,
    pairs: splitTop(spec.slice(i + 1)).map((kv) => {
      const j = kv.indexOf("=");
      if (j < 1) throw new Error(`Look "${name}": "${kv}" is not key=value`);
      return [kv.slice(0, j).trim(), kv.slice(j + 1).trim()];
    }),
  };
}

async function main() {
  requireNode("ui-quality shoot");
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      tokens: true,
      options: {
        click: { type: "string", multiple: true },
        hover: { type: "string", multiple: true },
        key: { type: "string", multiple: true },
        type: { type: "string", multiple: true },
        wait: { type: "string", multiple: true },
        shot: { type: "string", multiple: true },
        steps: { type: "string" },
        open: { type: "boolean", default: false },
        "max-open": { type: "string", default: "10" },
        browser: { type: "string", short: "b" },
        width: { type: "string", short: "w", default: "1440,390" },
        look: { type: "string", short: "l", multiple: true, default: [] },
        frames: { type: "string", default: "10" },
        mode: { type: "string", default: "auto" },
        duration: { type: "string", default: "900" },
        out: { type: "string", short: "o", default: ".ui-quality/shoot" },
        headed: { type: "boolean", default: false },
        json: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch (err) {
    console.error(err.message + "\n\n" + HELP);
    return 2;
  }
  const o = parsed.values;
  if (o.help || !parsed.positionals.length) { console.log(HELP); return o.help ? 0 : 2; }

  // Steps in command-line order, after any from --steps.
  const steps = [];
  if (o.steps) {
    const list = JSON.parse(await readFile(o.steps, "utf8"));
    if (!Array.isArray(list)) { console.error("--steps must hold a JSON array"); return 2; }
    for (const s of list) {
      const kind = STEP_KINDS.find((k) => k in s);
      if (!kind) { console.error(`Unknown step: ${JSON.stringify(s)}`); return 2; }
      steps.push({ kind, value: String(s[kind]) });
    }
  }
  for (const t of parsed.tokens) {
    if (t.kind === "option" && STEP_KINDS.includes(t.name)) steps.push({ kind: t.name, value: t.value });
  }
  for (const s of steps) {
    if (s.kind === "key" && !KEYS.includes(s.value)) { console.error(`Unknown key "${s.value}". Use ${KEYS.join(", ")}.`); return 2; }
  }
  if (!steps.length && !o.open) { console.error("Nothing to do: give steps (--click …) or --open.\n\n" + HELP); return 2; }

  const widths = o.width.split(",").map((w) => parseInt(w, 10)).filter((w) => w >= 200 && w <= 4000);
  if (!widths.length) { console.error("No valid --width (200–4000)."); return 2; }
  if (!["auto", "seek", "real"].includes(o.mode)) { console.error("--mode must be auto, seek or real"); return 2; }
  const frameCount = Math.max(0, Math.min(60, parseInt(o.frames, 10) || 0));
  const duration = Math.max(100, parseInt(o.duration, 10) || 900);
  const maxOpen = Math.max(1, parseInt(o["max-open"], 10) || 10);
  let looks;
  try { looks = [{ name: "default", pairs: [] }, ...o.look.map(parseLook)]; }
  catch (err) { console.error(err.message); return 2; }

  const notChecked = [];
  let browsers;
  if (!o.browser) {
    browsers = BROWSERS.filter((b) => b !== "safari" && findBrowser(b));
  } else {
    const list = o.browser === "all" ? BROWSERS : o.browser.split(",").map((b) => b.trim().toLowerCase());
    const bad = list.filter((b) => !BROWSERS.includes(b));
    if (bad.length) { console.error(`Unknown browser: ${bad.join(", ")}`); return 2; }
    browsers = list;
  }
  if (!browsers.length) { console.error("No supported browser found."); return 2; }

  const outDir = resolve(o.out);
  if (insideWorkDir(outDir)) await ensureWorkDir(process.cwd());
  await mkdir(outDir, { recursive: true });
  const served = await serveTarget(parsed.positionals[0]).catch((err) => { console.error(err.message); return null; });
  if (!served) return 2;
  const sheets = await serveTarget(outDir);
  const sheetBase = new URL(".", sheets.url).href;

  const log = (s) => { if (!o.json) process.stderr.write(s + "\n"); };
  const runs = [];
  const notes = new Set();
  const ran = [];
  const records = [];
  const open = new Set();
  process.once("SIGINT", async () => { for (const d of open) await d.close().catch(() => {}); process.exit(130); });

  for (const name of browsers) {
    let d;
    try {
      log(`- ${name}: starting`);
      d = await launch(name, { headed: o.headed });
      open.add(d);
      ran.push(name);
      const run = (fn, arg) => d.evaluate(`(${fn.toString()})(${JSON.stringify(arg ?? null)}, (${page.helpers.toString()})())`);
      const runJson = async (fn, arg) => JSON.parse(await run(fn, arg));
      const callPlain = (fn, arg) => d.evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`);
      const sheetJobs = [];

      const load = async (look) => {
        await d.navigate(served.url);
        await callPlain(settle, 400);
        if (look.pairs.length) { await callPlain(applyLook, look.pairs); await callPlain(settle, 300); }
      };

      // Record one action: frames before, during and after; returns analysis.
      const record = async (dir, title, act) => {
        await mkdir(dir, { recursive: true });
        const frames = [];
        const grab = async (label) => {
          const file = `frame-${String(frames.length).padStart(2, "0")}.png`;
          const png = await d.screenshot();
          await writeFile(join(dir, file), png);
          frames.push({ label, file, png });
        };
        if (frameCount) await grab("before");
        await run(page.markAnimations);
        await act();
        let mode = "none";
        if (frameCount) {
          let frozen = { count: 0, total: 0 };
          if (o.mode !== "real") frozen = await runJson(page.freeze, 180);
          if (frozen.count && frozen.total > 0) {
            mode = "seek";
            for (let j = 0; j <= frameCount; j++) {
              const t = Math.round((frozen.total * j) / frameCount);
              await run(page.seek, t);
              await grab(`${t}ms`);
            }
            await run(page.release);
          } else {
            if (frozen.count) await run(page.release);
            mode = o.mode === "seek" ? "seek (nothing to seek)" : "real";
            if (o.mode !== "seek") {
              const start = Date.now();
              while (Date.now() - start < duration && frames.length < frameCount + 1) await grab(`${Date.now() - start}ms`);
            }
          }
          await callPlain(settle, 250);
          await grab("settled");
        } else {
          await callPlain(settle, 400);
        }
        let analysis = { findings: [], stats: null, note: null };
        if (frames.length >= 3) analysis = analyzeFrames(frames, title);
        if (analysis.note) notes.add(`${name}: ${analysis.note}`);
        if (frames.length) {
          await writeFile(join(dir, "sheet.html"), contactSheet(`${title} (${name}, ${mode})`, frames));
          sheetJobs.push({ dir, url: new URL(relative(outDir, join(dir, "sheet.html")).split("\\").join("/"), sheetBase).href });
        }
        records.push({ browser: name, title, mode, frames: frames.map((f) => relative(outDir, join(dir, f.file))), stats: analysis.stats });
        return { mode, findings: analysis.findings };
      };

      for (const width of widths) {
        const got = await d.setViewport(width, width < 600 ? 844 : 900);
        if (Math.abs(got.width - width) > 1) { notChecked.push(`${name} ${width}: window could not get narrower than ${got.width}px`); continue; }
        for (const look of looks) {
          const runDir = join(outDir, `${name}-${width}-${look.name}`);
          const findings = [];

          if (steps.length) {
            await load(look);
            let n = 0;
            for (const step of steps) {
              n++;
              const title = `${step.kind} ${step.value}`;
              const dir = join(runDir, `${String(n).padStart(2, "0")}-${slug(title)}`);
              if (step.kind === "wait") { await sleep(parseInt(step.value, 10) || 0); continue; }
              if (step.kind === "shot") {
                await mkdir(runDir, { recursive: true });
                await writeFile(join(runDir, `${String(n).padStart(2, "0")}-${slug(step.value)}.png`), await d.screenshot());
                continue;
              }
              if (step.kind === "hover" && width < 600) { notes.add(`${name} ${width}: hover skipped on a touch width (${step.value})`); continue; }
              let target = null;
              if (step.kind === "click" || step.kind === "hover") {
                target = await runJson(page.locate, step.value);
                if (!target.found) { notChecked.push(`${name} ${width}: ${title}: ${target.reason}`); continue; }
                if (target.covered) notes.add(`${name} ${width}: ${title}: the target is covered by ${target.covered}`);
              }
              const r = await record(dir, title, async () => {
                if (step.kind === "click") await d.pointer(target.x, target.y, { click: true });
                else if (step.kind === "hover") await d.pointer(target.x, target.y);
                else if (step.kind === "key") await d.press(step.value);
                else if (step.kind === "type") await d.type(step.value);
              });
              findings.push(...r.findings);
              log(`  ${width} ${look.name} ${title}: ${r.mode}, ${r.findings.length} finding(s)`);
            }
          }

          if (o.open) {
            await load(look);
            const list = await runJson(page.countTriggers, maxOpen);
            if (!list.length) notes.add(`${name} ${width}: no popup triggers found (aria-haspopup, aria-expanded, summary, popovertarget)`);
            for (let i = 0; i < list.length; i++) {
              await load(look);
              const t = await runJson(page.prepareTrigger, i);
              if (!t.found) continue;
              const title = `open ${t.label || t.selector}`;
              const dir = join(runDir, `open-${String(i + 1).padStart(2, "0")}-${slug(t.label || t.selector)}`);
              const r = await record(dir, title, () => d.pointer(t.x, t.y, { click: true }));
              findings.push(...r.findings);
              const state = await runJson(page.inspectOpen);
              await mkdir(dir, { recursive: true });
              await writeFile(join(dir, "open.png"), await d.screenshot());
              findings.push(...state.findings);
              if (!state.opened) { notes.add(`${name} ${width}: ${title}: nothing opened`); continue; }

              const fnode = (note) => [{ selector: t.selector, text: t.label, note }];
              if (state.modal && state.focusables) {
                let escaped = null;
                for (let k = 0; k < Math.min(state.focusables + 1, 15); k++) {
                  await d.press("Tab");
                  const f = await runJson(page.focusInModal);
                  if (!f.inside) { escaped = f.active; break; }
                }
                if (escaped) findings.push({ id: "OVL-01", level: "fail", message: "Tab moves focus out of the open dialog.", nodes: fnode(`focus reached ${escaped}`) });
              }
              if (state.kind !== "details" && state.kind !== "disclosure") {
                await d.press("Escape");
                await sleep(500);
                const c = await runJson(page.inspectClosed);
                if (!c.closed) {
                  findings.push({ id: "OVL-01", level: "fail", message: "Escape does not close it.", nodes: fnode(state.kind) });
                } else if (!c.focusBack) {
                  findings.push({
                    id: "OVL-01", level: state.modal ? "fail" : "warn",
                    message: "Focus does not return to the trigger after closing.", nodes: fnode(`focus on ${c.active}`),
                  });
                }
              }
              log(`  ${width} ${look.name} ${title}: ${state.kind}`);
            }
          }
          runs.push({
            browser: name, width, look: look.name, phase: "main",
            findings: findings.map((f) => ({ ...f, count: f.count ?? f.nodes.length })),
          });
        }
      }

      // Contact sheets: render each sheet.html into sheet.png.
      if (sheetJobs.length) {
        await d.setViewport(1600, 1000);
        for (const job of sheetJobs) {
          await d.navigate(job.url);
          await callPlain(settle, 100);
          await writeFile(join(job.dir, "sheet.png"), await d.screenshot({ full: d.caps.fullPage }));
        }
        if (!d.caps.fullPage) notes.add(`${name}: contact sheets show the first screen only`);
      }
    } catch (err) {
      notChecked.push(`${name}: ${err.message.split("\n")[0]}`);
      log(`  ${name} failed: ${err.message.split("\n")[0]}`);
    } finally {
      if (d) { await d.close().catch(() => {}); open.delete(d); }
    }
  }
  await served.close();
  await sheets.close();

  const groups = groupFindings(runs);
  const report = {
    target: parsed.positionals[0],
    date: new Date().toISOString(),
    browsers: ran,
    widths,
    looks: looks.map((l) => l.name),
    steps,
    summary: { fail: groups.filter((g) => g.level === "fail").length, warn: groups.filter((g) => g.level === "warn").length },
    findings: groups,
    notChecked,
    notes: [...notes],
    records,
  };
  await writeFile(join(outDir, "report.json"), JSON.stringify(report, null, 2));
  if (o.json) await new Promise((ok) => process.stdout.write(JSON.stringify(report, null, 2) + "\n", ok));
  else {
    printReport({
      title: "ui-quality shoot", target: parsed.positionals[0], browsers: ran, widths, looks: report.looks, groups,
      notChecked, notes: [...notes], pending: [], outDir, shots: records.length > 0,
      extra: records.length ? `Each recorded action has frame-*.png and sheet.png (all frames on one image).` : "",
    });
  }
  if (!runs.length) return 2;
  return report.summary.fail ? 1 : 0;
}

main().then((code) => { process.exitCode = code; }, (err) => { console.error(err.stack || err.message); process.exitCode = 2; });
