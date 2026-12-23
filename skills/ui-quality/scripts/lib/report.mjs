// Turn runs into one report grouped by rule, for the terminal and for report.json.

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = paint("31"), yellow = paint("33"), dim = paint("2"), bold = paint("1"), green = paint("32");

export const runLabel = (r) => `${r.browser} ${r.width}${r.look === "default" ? "" : " " + r.look}${r.phase === "reduced" ? " reduced-motion" : ""}`;

// "chrome, edge" when a finding shows in every run of those browsers, otherwise
// "chrome 390, firefox 390" (all looks at that width) or the full run labels.
function compactWhere(hitRuns, allRuns) {
  const parts = [];
  const browsers = [...new Set(allRuns.map((r) => r.browser))];
  for (const b of browsers) {
    const mine = allRuns.filter((r) => r.browser === b && r.phase === "main");
    const hits = hitRuns.filter((r) => r.browser === b);
    if (!hits.length) continue;
    const mainHits = hits.filter((r) => r.phase === "main");
    if (mainHits.length && mainHits.length === mine.length) parts.push(b);
    else {
      const widths = [...new Set(mainHits.map((r) => r.width))];
      for (const w of widths) {
        const atW = mine.filter((r) => r.width === w);
        const hitW = mainHits.filter((r) => r.width === w);
        if (hitW.length === atW.length) parts.push(`${b} ${w}`);
        else parts.push(...hitW.map(runLabel));
      }
    }
    for (const r of hits.filter((x) => x.phase !== "main")) parts.push(runLabel(r));
  }
  return parts;
}

export function groupFindings(runs) {
  const groups = new Map();
  for (const run of runs) {
    for (const f of run.findings || []) {
      const key = `${f.level}|${f.id}|${f.message.replace(/\d+px/g, "#")}`;
      if (!groups.has(key)) groups.set(key, { id: f.id, level: f.level, message: f.message, nodes: [], seen: new Set(), count: 0, hitRuns: [] });
      const g = groups.get(key);
      if (!g.hitRuns.includes(run)) g.hitRuns.push(run);
      g.pageCount = Math.max(g.pageCount || 0, f.count || 0);
      // The same node found in several runs counts once; different nodes are merged.
      for (const n of f.nodes || []) {
        const id = `${n.selector}|${n.text}`;
        if (g.seen.has(id)) continue;
        g.seen.add(id);
        g.count++;
        if (g.nodes.length < 10) g.nodes.push(n);
      }
    }
  }
  const order = { fail: 0, warn: 1 };
  return [...groups.values()]
    .map(({ hitRuns, seen, pageCount, ...g }) => ({ ...g, count: Math.max(g.count, g.nodes.length, pageCount || 0), runs: hitRuns.map(runLabel), where: compactWhere(hitRuns, runs) }))
    .sort((a, b) => order[a.level] - order[b.level] || a.id.localeCompare(b.id));
}

export function printReport({ title = "ui-quality audit", target, browsers, widths, looks, groups, notChecked, notes, pending, outDir, shots, extra = "" }) {
  const lines = [];
  lines.push(bold(title) + "  " + target);
  lines.push(dim(`browsers: ${browsers.join(", ") || "none"}   widths: ${widths.join(", ")}   looks: ${looks.join(", ")}`));
  lines.push("");

  if (!groups.length) lines.push(green("No findings from the scripted rules."));
  for (const g of groups) {
    const tag = g.level === "fail" ? red("FAIL") : yellow("WARN");
    lines.push(`${tag}  ${bold(g.id)}  ${g.message}`);
    lines.push(dim(`      in: ${g.where.join(", ")}`));
    for (const n of g.nodes) {
      const text = n.text ? `  "${n.text}"` : "";
      const note = n.note ? dim(`  (${n.note})`) : "";
      lines.push(`      ${n.selector}${text}${note}`);
    }
    if (g.count > g.nodes.length) lines.push(dim(`      … and ${g.count - g.nodes.length} more`));
  }

  if (notChecked.length || notes.length) {
    lines.push("");
    lines.push(bold("Not checked"));
    for (const n of [...notChecked, ...notes]) lines.push(`  ${n}`);
  }
  if (pending.length) {
    lines.push("");
    lines.push(dim(`Auto rules not scripted yet (${pending.length}): ${pending.join(", ")}`));
  }
  lines.push("");
  if (extra) lines.push(dim(extra));
  if (shots) lines.push(dim(`Screenshots and report.json: ${outDir}`));
  else lines.push(dim(`report.json: ${outDir}`));

  const fails = groups.filter((g) => g.level === "fail").length;
  const warns = groups.filter((g) => g.level === "warn").length;
  const summary = `${fails} failing rule${fails === 1 ? "" : "s"}, ${warns} warning${warns === 1 ? "" : "s"}`;
  lines.push(fails ? red(summary) : warns ? yellow(summary) : green(summary));
  console.log(lines.join("\n"));
}
