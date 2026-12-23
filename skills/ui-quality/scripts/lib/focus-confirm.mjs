// ACC-02 confirmation: the in-page style check marks elements whose focus changed no style it
// could read. Rings drawn on a child, on an overlay, or by a script that reacts to real key
// presses escape that check, so each suspect is reached with a real Tab key and the screen
// around it is compared focused and unfocused. Only a suspect that looks the same is a FAIL.
import { decodePng } from "./png.mjs";

const PIXEL_DELTA = 40;   // a channel change bigger than this counts
const MIN_CHANGED = 12;   // pixels that must change for a ring to count as visible
const SETTLE_MS = 350;    // ring transitions in and out

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function prepare(i) {
  const el = document.querySelector(`[data-ui-skill-focus="${i}"]`);
  const list = window.__uiSkillFocusables || [];
  if (!el) return JSON.stringify({ ok: false });
  try { el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); } catch { el.scrollIntoView(); }
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const k = list.indexOf(el);
  if (k > 0) list[k - 1].focus({ preventScroll: true });
  return JSON.stringify({ ok: true });
}

function landed(i) {
  const el = document.querySelector(`[data-ui-skill-focus="${i}"]`);
  const a = document.activeElement;
  if (!el || !a || a === document.body) return JSON.stringify({ landed: false });
  const r1 = el.getBoundingClientRect(), r2 = a.getBoundingClientRect();
  const pad = 10;
  return JSON.stringify({
    landed: a === el || el.contains(a) || a.contains(el),
    rect: {
      left: Math.max(0, Math.min(r1.left, r2.left) - pad), top: Math.max(0, Math.min(r1.top, r2.top) - pad),
      right: Math.min(innerWidth, Math.max(r1.right, r2.right) + pad), bottom: Math.min(innerHeight, Math.max(r1.bottom, r2.bottom) + pad),
    },
    vw: document.documentElement.clientWidth || innerWidth,
  });
}

function unfocus() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  return "ok";
}

function cleanup() {
  document.querySelectorAll("[data-ui-skill-focus]").forEach((e) => e.removeAttribute("data-ui-skill-focus"));
  delete window.__uiSkillFocusables;
  return "ok";
}

function changedPixels(a, b, rect, scale) {
  const A = decodePng(a), B = decodePng(b);
  if (A.width !== B.width || A.height !== B.height) return Infinity;
  const x0 = Math.max(0, Math.floor(rect.left * scale)), x1 = Math.min(A.width, Math.ceil(rect.right * scale));
  const y0 = Math.max(0, Math.floor(rect.top * scale)), y1 = Math.min(A.height, Math.ceil(rect.bottom * scale));
  let n = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const o = (y * A.width + x) * 4;
      if (Math.abs(A.data[o] - B.data[o]) > PIXEL_DELTA || Math.abs(A.data[o + 1] - B.data[o + 1]) > PIXEL_DELTA ||
        Math.abs(A.data[o + 2] - B.data[o + 2]) > PIXEL_DELTA) n++;
    }
  }
  return n / (scale * scale); // in CSS pixels
}

const call = (fn, arg) => `(${fn.toString()})(${JSON.stringify(arg ?? null)})`;

export async function confirmFocus(driver, suspects, { max = 15 } = {}) {
  const confirmed = [], unconfirmed = [];
  let cleared = 0;
  for (const s of suspects.slice(0, max)) {
    try {
      const p = JSON.parse(await driver.evaluate(call(prepare, s.i)));
      if (!p.ok) { unconfirmed.push({ ...s, note: "gone before it could be checked" }); continue; }
      await driver.press("Tab");
      await wait(SETTLE_MS);
      const info = JSON.parse(await driver.evaluate(call(landed, s.i)));
      if (!info.landed) { unconfirmed.push({ ...s, note: "Tab did not reach it" }); continue; }
      const focused = await driver.screenshot();
      await driver.evaluate(call(unfocus));
      await wait(SETTLE_MS);
      const plain = await driver.screenshot();
      const scale = decodePng(focused).width / info.vw;
      const n = changedPixels(focused, plain, info.rect, scale);
      if (n >= MIN_CHANGED) cleared++;
      else confirmed.push({ ...s, note: "a real Tab focus changes no pixel around it" });
    } catch (err) {
      unconfirmed.push({ ...s, note: `not checked: ${err.message.split("\n")[0]}` });
    }
  }
  for (const s of suspects.slice(max)) unconfirmed.push({ ...s, note: `over the ${max} checked per page` });
  try { await driver.evaluate(call(cleanup)); } catch {}
  return { confirmed, unconfirmed, cleared };
}
