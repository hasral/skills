// Frame analysis and contact sheets for recorded interactions.
import { decodePng } from "./png.mjs";

const STEP = 3;          // sample every 3rd pixel in both directions
const PIXEL_DELTA = 40;  // a channel change bigger than this counts as a changed pixel

function sample(png) {
  const img = decodePng(png);
  const w = Math.floor(img.width / STEP), h = Math.floor(img.height / STEP);
  const px = new Uint8Array(w * h * 3);
  let k = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * STEP * img.width + x * STEP) * 4;
      px[k++] = img.data[o];
      px[k++] = img.data[o + 1];
      px[k++] = img.data[o + 2];
    }
  }
  return { w, h, px };
}

function diff(a, b) {
  if (a.w !== b.w || a.h !== b.h) return 1;
  let changed = 0;
  const n = a.px.length / 3;
  for (let i = 0; i < a.px.length; i += 3) {
    if (Math.abs(a.px[i] - b.px[i]) > PIXEL_DELTA || Math.abs(a.px[i + 1] - b.px[i + 1]) > PIXEL_DELTA ||
      Math.abs(a.px[i + 2] - b.px[i + 2]) > PIXEL_DELTA) changed++;
  }
  return changed / n;
}

// Share of the frame taken by its most common color (quantized): near 1 = blank.
function blankness(s) {
  const counts = new Map();
  let top = 0;
  for (let i = 0; i < s.px.length; i += 3) {
    const key = ((s.px[i] >> 4) << 8) | ((s.px[i + 1] >> 4) << 4) | (s.px[i + 2] >> 4);
    const c = (counts.get(key) || 0) + 1;
    counts.set(key, c);
    if (c > top) top = c;
  }
  return top / (s.px.length / 3);
}

/**
 * frames: [{ label, png }] in time order (first = before the action, last = settled).
 * Returns findings in the audit's shape plus per-frame numbers for the report.
 */
export function analyzeFrames(frames, where) {
  const findings = [];
  let samples;
  try {
    samples = frames.map((f) => sample(f.png));
  } catch (err) {
    return { findings, stats: null, note: `frames not analyzed: ${err.message}` };
  }
  const steps = samples.slice(1).map((s, i) => diff(samples[i], s));
  const blank = samples.map(blankness);
  const total = diff(samples[0], samples[samples.length - 1]);
  const node = (i, note) => ({ selector: where, text: frames[i].label, note });

  // A frame much emptier than the frames around it (a blank flash between two states).
  const blanks = [];
  for (let i = 1; i < samples.length - 1; i++) {
    if (blank[i] > 0.97 && blank[i] - Math.max(blank[0], blank[samples.length - 1]) > 0.08) {
      blanks.push(node(i, `${Math.round(blank[i] * 100)}% one color`));
    }
  }
  if (blanks.length) {
    findings.push({ id: "STA-04", level: "fail", message: "A blank frame shows between the two states.", count: blanks.length, nodes: blanks.slice(0, 10) });
  }

  // A-B-A: frame i differs from both neighbours, the neighbours match each other (a blink).
  const blinks = [];
  for (let i = 1; i < samples.length - 1; i++) {
    const before = steps[i - 1], after = steps[i];
    if (before < 0.02 || after < 0.02) continue;
    const across = diff(samples[i - 1], samples[i + 1]);
    if (across < 0.4 * Math.min(before, after)) {
      blinks.push(node(i, `${Math.round(before * 100)}% changes in, ${Math.round(after * 100)}% back out`));
    }
  }
  if (blinks.length) {
    findings.push({ id: "MOT-03", level: "warn", message: "Something blinks: a frame jumps out of the sequence and back (remount or fade out-and-in).", count: blinks.length, nodes: blinks.slice(0, 10) });
  }

  // The whole visible change lands in a single step: no transition.
  if (samples.length >= 4 && total > 0.01) {
    const biggest = Math.max(...steps);
    const sum = steps.reduce((a, b) => a + b, 0);
    if (biggest >= 0.85 * sum) {
      const i = steps.indexOf(biggest) + 1;
      findings.push({ id: "STA-05", level: "warn", message: "The change happens in one frame (pops in, no transition).", count: 1, nodes: [node(i, `${Math.round(total * 100)}% of the screen changes at once`)] });
    }
  }

  return {
    findings,
    stats: { total: +total.toFixed(4), steps: steps.map((d) => +d.toFixed(4)), blank: blank.map((b) => +b.toFixed(3)) },
    note: null,
  };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// A page that lays the frames out in a grid; rendered by a browser into sheet.png.
export function contactSheet(title, frames, { columns = 4 } = {}) {
  const cells = frames.map((f, i) => `<figure><img src="${esc(f.file)}" alt=""><figcaption>${i + 1}. ${esc(f.label)}</figcaption></figure>`).join("\n");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
body{margin:0;padding:16px;font:12px/1.4 system-ui,sans-serif;background:#f4f4f5;color:#18181b}
h1{font-size:14px;margin:0 0 12px}
main{display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));gap:12px}
figure{margin:0;background:#fff;border:1px solid #e4e4e7;border-radius:8px;padding:6px}
img{display:block;width:100%;height:auto;border-radius:4px}
figcaption{margin-top:4px;color:#52525b}
</style></head><body><h1>${esc(title)}</h1><main>${cells}</main></body></html>`;
}
