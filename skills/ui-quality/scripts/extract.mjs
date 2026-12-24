#!/usr/bin/env node
// ui-quality extract: measures the design system of a reference page (colors by role, type,
// corners, depth, spacing, motion, widths, breakpoints) and proposes tokens that keep the
// ui-quality basics: contrast raised to AA, spacing on the 4px scale. Used by ui-style's
// "From a reference" workflow. No dependencies. Node 22+ and Chrome or Edge.
import { parseArgs } from "node:util";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { BROWSERS, findBrowser, launch } from "./lib/drivers.mjs";
import { settle, applyLook } from "./lib/checks.mjs";
import { measurePage } from "./lib/extract.mjs";
import { serveTarget } from "./lib/serve.mjs";
import { requireNode } from "./lib/node-version.mjs";
import { ensureWorkDir, insideWorkDir } from "./lib/workdir.mjs";

const HELP = `Usage: node extract.mjs <url | file.html> [options]

Measures a reference page and proposes tokens for your project, with the ui-quality guardrails
applied (text contrast 4.5:1, control borders 3:1, spacing on the 4px scale).

Options
  -w, --width <px>      viewport width (default: 1440)
      --dark <spec>     how the page switches to dark: class=dark, data-theme=dark, ...
                        (default: prefers-color-scheme: dark)
  -o, --out <dir>       where report.json, tokens.css and the screenshots go
                        (default: .ui-quality/reference)
      --json            print the report as JSON instead of the summary
  -h, --help            show this help

Only measure pages you are allowed to view; the page runs its own scripts in a real browser.
The result is a starting point in your own tokens, never a copy: logos, images, copy text and
paid fonts are not taken.`;

const call = (fn, arg) => `(${fn.toString()})(${arg === undefined ? "" : JSON.stringify(arg)})`;

// sRGB helpers in Node
const parse = (h) => h.replace("#", "").match(/\w\w/g).map((x) => parseInt(x, 16));
const toHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lum = (h) => { const [r, g, b] = parse(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, t) => { const A = parse(a), B = parse(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const chroma = (h) => { const c = parse(h); return (Math.max(...c) - Math.min(...c)) / 255; };
// Move a color toward `toward` until it reaches `need` against `bg`.
const raise = (color, bg, need, toward) => {
  if (ratio(color, bg) >= need) return { value: color, changed: false };
  for (let t = 0.05; t <= 1.0001; t += 0.05) { const c = mix(color, toward, t); if (ratio(c, bg) >= need) return { value: c, changed: true }; }
  return { value: toward, changed: true };
};
const snap4 = (v) => Math.max(4, Math.round(v / 4) * 4);

function propose(m) {
  const notes = [];
  const bg = m.colors.background;
  const dark = lum(bg) < 0.2;
  const ink = dark ? "#ffffff" : "#000000";
  const surface = m.colors.surfaces[0]?.value || bg;
  const total = m.colors.text.reduce((n, t) => n + t.weight, 0) || 1;
  const neutrals = m.colors.text.filter((t) => chroma(t.value) < 0.15 && t.weight / total > 0.05).map((t) => t.value).sort((a, b) => ratio(b, bg) - ratio(a, bg));
  const fgRaw = neutrals[0] || (dark ? "#f5f5f5" : "#111111");
  const mutedRaw = neutrals.find((t) => Math.abs(lum(t) - lum(fgRaw)) > 0.02) || mix(fgRaw, bg, 0.4);
  const fg = raise(fgRaw, bg, 4.5, ink);
  const muted = raise(mutedRaw, bg, 4.5, fg.value);
  if (fg.changed) notes.push(`Text ${fgRaw} was ${ratio(fgRaw, bg).toFixed(2)}:1 on the background; raised to ${fg.value} (${ratio(fg.value, bg).toFixed(2)}:1).`);
  if (muted.changed) notes.push(`Secondary text ${mutedRaw} was ${ratio(mutedRaw, bg).toFixed(2)}:1; raised to ${muted.value} (${ratio(muted.value, bg).toFixed(2)}:1).`);
  const bords = m.colors.borders.map((b) => b.value).sort((a, b) => ratio(a, bg) - ratio(b, bg));
  // One border color: a strong one is the control border, a faint one the hairline.
  const strongest = bords[bords.length - 1];
  const single = bords.length === 1;
  const hairline = single ? (ratio(strongest, bg) >= 3 ? mix(bg, fg.value, 0.12) : strongest) : bords[0] || mix(bg, fg.value, 0.12);
  const ctrlRaw = strongest && (!single || ratio(strongest, bg) >= 3) ? strongest : mix(bg, fg.value, 0.45);
  const ctrl = raise(ctrlRaw, bg, 3, fg.value);
  if (ctrl.changed) notes.push(`Control borders ${ctrlRaw} were ${ratio(ctrlRaw, bg).toFixed(2)}:1; raised to ${ctrl.value} (3:1 is needed to see a field's edge).`);
  // the primary action: the most used colored button fill, else a neutral fill that stands out (3:1)
  const primaryRaw = m.colors.actionFills.find((f) => chroma(f.value) > 0.2)?.value || m.colors.actionFills.find((f) => ratio(f.value, bg) >= 3)?.value || fg.value;
  const onPrimary = ratio("#ffffff", primaryRaw) >= ratio("#000000", primaryRaw) ? "#ffffff" : "#000000";
  let primary = primaryRaw;
  if (ratio(onPrimary, primary) < 4.5) {
    primary = raise(primaryRaw, onPrimary, 4.5, onPrimary === "#ffffff" ? "#000000" : "#ffffff").value;
    notes.push(`The primary fill ${primaryRaw} could not carry ${onPrimary} text at 4.5:1; adjusted to ${primary}.`);
  }
  const accentRaw = m.colors.accents.find((a) => chroma(a.value) > 0.2)?.value || null;
  let accent = accentRaw, accentText = accentRaw;
  if (accentRaw && ratio(accentRaw, bg) < 4.5) {
    accentText = raise(accentRaw, bg, 4.5, ink).value;
    notes.push(`The accent ${accentRaw} is ${ratio(accentRaw, bg).toFixed(2)}:1 as text; links use ${accentText} instead (the fill keeps ${accentRaw}).`);
  }
  const radius = m.shape.controlRadius[0]?.value ?? "8";
  const cardRadius = m.shape.cardRadius[0]?.value ?? radius;
  const spacing = [...new Set(m.space.values.map((v) => snap4(+v.value)))].sort((a, b) => a - b);
  const offScale = m.space.values.filter((v) => +v.value % 4 !== 0 && +v.value > 2).map((v) => v.value);
  if (offScale.length) notes.push(`Spacing values ${[...new Set(offScale)].join(", ")}px are off the 4px scale; snapped (BAS-01).`);
  const sizes = m.type.sizes.map((s) => +s.value).sort((a, b) => a - b);
  if (sizes.length > 6) notes.push(`The page uses ${sizes.length} text sizes; keep one per role (BAS-04): pick from ${sizes.join(", ")}px.`);
  if (accentRaw === null) notes.push("No accent color was found: the page is monochrome, or its accent sits in images. Choose your brand color as --accent.");
  return {
    dark,
    tokens: {
      "--background": bg, "--surface": surface, "--foreground": fg.value, "--muted-foreground": muted.value,
      "--border": hairline, "--input-border": ctrl.value, "--primary": primary, "--primary-foreground": onPrimary,
      ...(accent ? { "--accent": accent, "--accent-text": accentText, "--ring": accentText } : { "--ring": fg.value }),
      "--radius": radius === "pill" ? "999px" : `${radius}px`, "--radius-card": `${cardRadius}px`,
      "--font-sans": m.type.body[0]?.value || "system-ui",
      ...(m.type.headings[0] && m.type.headings[0].value !== m.type.body[0]?.value ? { "--font-display": m.type.headings[0].value } : {}),
    },
    contrast: {
      foreground: +ratio(fg.value, bg).toFixed(2), muted: +ratio(muted.value, bg).toFixed(2),
      inputBorder: +ratio(ctrl.value, bg).toFixed(2), onPrimary: +ratio(onPrimary, primary).toFixed(2),
      ...(accentText ? { accentText: +ratio(accentText, bg).toFixed(2) } : {}),
    },
    spacing, sizes, notes,
  };
}

const GENERIC = /^(system-ui|sans-serif|serif|monospace|ui-[a-z-]+|-apple-system)$/;
const font = (v) => (GENERIC.test(v) ? v : `"${v}"`) + (v === "system-ui" ? ", sans-serif" : ", system-ui, sans-serif");
const css = (sel, tokens) => `${sel} {\n${Object.entries(tokens).map(([k, v]) => `  ${k}: ${/^--font/.test(k) ? font(v) : v};`).join("\n")}\n}\n`;

async function main() {
  requireNode("ui-quality extract");
  let args;
  try {
    args = parseArgs({ allowPositionals: true, options: {
      width: { type: "string", short: "w", default: "1440" }, dark: { type: "string" },
      out: { type: "string", short: "o", default: ".ui-quality/reference" },
      json: { type: "boolean", default: false }, help: { type: "boolean", short: "h", default: false },
    } });
  } catch (err) { console.error(err.message + "\n\n" + HELP); return 2; }
  const o = args.values;
  if (o.help || !args.positionals.length) { console.log(HELP); return o.help ? 0 : 2; }
  const name = BROWSERS.filter((b) => b === "chrome" || b === "edge").find((b) => findBrowser(b));
  if (!name) { console.error("extract needs Chrome or Edge (set CHROME_PATH or EDGE_PATH)."); return 2; }
  const width = Math.max(320, parseInt(o.width, 10) || 1440);
  const darkPairs = o.dark ? o.dark.split(",").map((kv) => { const i = kv.indexOf("="); return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()]; }) : null;

  const outDir = resolve(o.out);
  if (insideWorkDir(outDir)) await ensureWorkDir(process.cwd());
  await mkdir(outDir, { recursive: true });
  const served = await serveTarget(args.positionals[0]).catch((err) => { console.error(err.message); return null; });
  if (!served) return 2;
  const d = await launch(name, {});
  const report = { target: args.positionals[0], width, browser: name, date: new Date().toISOString() };
  try {
    await d.setViewport(width, 900);
    await d.setColorScheme("light");
    await d.navigate(served.url); await d.evaluate(call(settle, 600));
    await writeFile(join(outDir, "light.png"), await d.screenshot({}));
    report.light = JSON.parse(await d.evaluate(call(measurePage)));
    if (darkPairs) { await d.evaluate(call(applyLook, darkPairs)); }
    else { await d.setColorScheme("dark"); await d.navigate(served.url); }
    await d.evaluate(call(settle, 600));
    const dm = JSON.parse(await d.evaluate(call(measurePage)));
    report.hasDark = dm.colors.background !== report.light.colors.background;
    if (report.hasDark) { report.dark = dm; await writeFile(join(outDir, "dark.png"), await d.screenshot({})); }
  } finally { await d.close().catch(() => {}); await served.close().catch(() => {}); }

  report.proposal = { light: propose(report.light), ...(report.hasDark ? { dark: propose(report.dark) } : {}) };
  const tokens = css(":root", report.proposal.light.tokens) + (report.hasDark ? "\n" + css(".dark", report.proposal.dark.tokens) : "\n/* The reference has no dark mode: design one from the same principles (REF-05). */\n");
  await writeFile(join(outDir, "tokens.css"), tokens);
  await writeFile(join(outDir, "report.json"), JSON.stringify(report, null, 2));

  if (o.json) { await new Promise((ok) => process.stdout.write(JSON.stringify(report, null, 2) + "\n", ok)); return 0; }
  const L = report.light, P = report.proposal.light;
  const lines = [
    `ui-quality extract  ${report.target}  (${name}, ${width}px)`, "",
    `Colors    background ${L.colors.background}, surface ${P.tokens["--surface"]}, text ${P.tokens["--foreground"]} (${P.contrast.foreground}:1), secondary ${P.tokens["--muted-foreground"]} (${P.contrast.muted}:1)`,
    `          primary ${P.tokens["--primary"]} with ${P.tokens["--primary-foreground"]} text (${P.contrast.onPrimary}:1), accent ${P.tokens["--accent"] || "none found"}, control border ${P.tokens["--input-border"]} (${P.contrast.inputBorder}:1)`,
    `Type      ${P.tokens["--font-sans"]}${P.tokens["--font-display"] ? `, headings ${P.tokens["--font-display"]}` : ""}; sizes ${P.sizes.join(", ")}px; h1 ${L.type.h1 ? `${L.type.h1.size}px ${L.type.h1.weight}, tracking ${L.type.h1.letterSpacing}, ${L.type.h1.align}, ${L.type.h1.lines} lines` : "none"}`,
    `Shape     control radius ${P.tokens["--radius"]}, card radius ${P.tokens["--radius-card"]}; shadows ${L.shape.shadows.length ? L.shape.shadows.map((s) => s.value).join(" | ") : "none"}`,
    `Space     ${P.spacing.join(", ")}px; sections ${L.space.sectionSpacing.map((s) => s.value + "px").join(", ") || "n/a"}; column ${L.space.column ? L.space.column + "px" : "full width"}`,
    `Motion    ${L.motion.durations.map((x) => x.value).join(", ") || "none"} ${L.motion.easings.map((x) => x.value).join(", ")}`,
    `Breaks    ${L.breakpoints.length ? L.breakpoints.join(", ") + "px" : "none readable"}${L.unreadableSheets ? ` (${L.unreadableSheets} stylesheet(s) from another origin not read)` : ""}`,
    `Dark      ${report.hasDark ? "measured" : "the page has no dark mode (REF-05: design one)"}`, "",
    "Changed for the guardrails:", ...(P.notes.length ? P.notes.map((n) => "  - " + n) : ["  - nothing"]), "",
    `tokens.css, report.json and the screenshots: ${outDir}`,
  ];
  console.log(lines.join("\n"));
  return 0;
}

main().then((code) => { process.exitCode = code; }, (err) => { console.error(err.stack || err.message); process.exitCode = 2; });
