// In-page checks. Each function below is sent to the browser as source text
// (`(${fn})(args)`), so it must be self-contained: no imports, no outer variables.
// Every check returns JSON as a string, which all three driver protocols carry the same way.

// Rule ids this version checks automatically. Ids tagged `auto` in references/*.md
// but missing here are reported as "not scripted yet".
export const SCRIPTED = [
  "LAY-01", "LAY-02", "LAY-05", "LAY-08", "THM-04", "THM-10",
  "FRM-01", "FRM-02", "FRM-05", "FRM-12",
  "TBL-02", "TBL-04", "OVL-11",
  "ACC-01", "ACC-02", "ACC-05", "ACC-06", "ACC-07", "ACC-08", "ACC-11", "ACC-14",
  "I18-07", "CPY-03", "CPY-06", "MOT-13",
  "ACC-04", "VIZ-05", "FRM-11", "I18-03", "LAY-10", "LAY-15", "TBL-01", "THM-02", "THM-03",
  "CPY-11",
  "BAS-01", "BAS-04", "BAS-07", "BAS-10", "BAS-14", "FRM-17", "FRM-18", "LAY-17", "FRM-19", "FRM-20", "LAY-19", "FRM-21",
  "MKT-01", "MKT-02", "MKT-03", "MKT-04", "MKT-05", "MKT-06", "MKT-07", "CPY-12", "LAY-20", "MKT-11", "ICO-01", "ICO-02", "ICO-03", "LAY-21",
  "BAS-12", "LAY-22", "MKT-12",
];

// Emoji detector, passed into pageAudit and unit-tested in Node (never rendered in a fixture).
export const EMOJI_PATTERN = "\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F";

export function settle(ms) {
  return (async () => {
    const timeout = (t) => new Promise((r) => setTimeout(r, t));
    try { await Promise.race([document.fonts && document.fonts.ready, timeout(3000)]); } catch {}
    const pending = [...document.images].filter((i) => !i.complete && i.loading !== "lazy");
    await Promise.race([
      Promise.all(pending.map((i) => new Promise((r) => {
        i.addEventListener("load", r, { once: true });
        i.addEventListener("error", r, { once: true });
      }))),
      timeout(5000),
    ]);
    await timeout(ms);
    await Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), timeout(500)]);
    return "ok";
  })();
}

// Apply a theme look to <html>: [["class","dark"], ["data-radius","0"], ["--radius","0rem"]]
export function applyLook(pairs) {
  const root = document.documentElement;
  for (const [k, v] of pairs) {
    if (k === "scheme") continue; // set by the driver as prefers-color-scheme
    if (k === "class") root.classList.add(...v.split(/\s+/).filter(Boolean));
    else if (k.startsWith("--")) root.style.setProperty(k, v);
    else root.setAttribute(k, v);
  }
  return "ok";
}

export function pageAudit(opts) {
  return (async () => {
    const doc = document;
    const root = doc.documentElement;
    const W = root.clientWidth;
    const H = window.innerHeight;
    const findings = [];
    const notes = [];
    let focusSuspects = [];
    let composites = [];
    const tick = () => Promise.race([
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      new Promise((r) => setTimeout(r, 120)),
    ]);
    const cs = (el) => getComputedStyle(el);

    /* ---------- describing nodes */
    const sel = (el) => {
      const parts = [];
      let e = el;
      for (let i = 0; e && e.nodeType === 1 && i < 4; i++) {
        let s = e.localName;
        if (e.id && !/^[:\d]/.test(e.id)) { parts.unshift(`${s}#${CSS.escape(e.id)}`); break; }
        const cls = [...e.classList].filter((c) => /^[a-zA-Z_-][\w-]*$/.test(c)).slice(0, 2);
        if (cls.length) s += "." + cls.join(".");
        const p = e.parentElement;
        if (p) {
          const same = [...p.children].filter((c) => c.localName === e.localName);
          if (same.length > 1) s += `:nth-of-type(${same.indexOf(e) + 1})`;
        }
        parts.unshift(s);
        e = p;
      }
      return parts.join(" > ");
    };
    const snippet = (el) => {
      let t = "";
      try {
        t = el.getAttribute("aria-label") || el.innerText || el.getAttribute("alt") ||
          el.getAttribute("placeholder") || el.value || "";
      } catch {}
      t = String(t).replace(/\s+/g, " ").trim();
      return t.length > 48 ? t.slice(0, 47) + "…" : t;
    };
    const describe = (item) => {
      const el = item && item.el ? item.el : item;
      return { selector: sel(el), text: snippet(el), note: (item && item.note) || "" };
    };
    const add = (id, level, message, items = []) =>
      findings.push({ id, level, message, count: items.length, nodes: items.slice(0, 10).map(describe) });

    /* ---------- element helpers */
    const hiddenA11y = (el) => !!el.closest('[aria-hidden="true"],[inert]');
    const visible = (el) => {
      if (el.checkVisibility) {
        if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      } else {
        const s = cs(el);
        if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const tiny = (el) => { const r = el.getBoundingClientRect(); return r.width <= 1 || r.height <= 1; };
    const disabled = (el) => !!el.closest(':disabled,[aria-disabled="true"]');
    const textOf = (el) => String(el.innerText ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
    const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());

    const SKIP = new Set(["script", "style", "template", "noscript", "br", "wbr", "head", "link", "meta"]);
    const all = [];
    if (doc.body) {
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT, {
        acceptNode: (n) =>
          SKIP.has(n.localName) || (n.localName !== "svg" && n.closest("svg"))
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      });
      while (walker.nextNode() && all.length < 12000) all.push(walker.currentNode);
    }
    if (all.length >= 12000) notes.push("Large page: only the first 12000 elements were checked.");

    /* ---------- accessible names (a practical subset of accname) */
    const byIds = (ids) => ids.split(/\s+/).map((id) => doc.getElementById(id)).filter(Boolean)
      .map((e) => e.textContent.replace(/\s+/g, " ").trim()).join(" ").trim();
    const contentName = (el) => {
      let out = "";
      for (const n of el.childNodes) {
        if (n.nodeType === 3) { out += n.textContent; continue; }
        if (n.nodeType !== 1 || n.getAttribute("aria-hidden") === "true") continue;
        if (n.localName === "img") { out += " " + (n.getAttribute("alt") || ""); continue; }
        if (n.localName === "svg") {
          out += " " + (n.getAttribute("aria-label") || n.querySelector("title")?.textContent || "");
          continue;
        }
        const s = cs(n);
        if (s.display === "none" || s.visibility === "hidden") continue;
        out += " " + (n.getAttribute("aria-label") || contentName(n));
      }
      return out.replace(/\s+/g, " ").trim();
    };
    const NAME_FROM_CONTENT = /^(button|link|tab|menuitem|menuitemcheckbox|menuitemradio|option|switch|checkbox|radio|treeitem|heading|cell|gridcell|columnheader|rowheader)$/;
    const accName = (el) => {
      const lb = el.getAttribute("aria-labelledby");
      if (lb) { const t = byIds(lb); if (t) return { name: t, source: "labelledby" }; }
      const al = (el.getAttribute("aria-label") || "").trim();
      if (al) return { name: al, source: "aria-label" };
      if (el.labels && el.labels.length) {
        const t = [...el.labels].map(textOf).join(" ").trim();
        if (t) return { name: t, source: "label" };
      }
      const tag = el.localName;
      if (tag === "input" && ["button", "submit", "reset"].includes(el.type)) {
        if (el.value) return { name: el.value, source: "content" };
        if (el.type !== "button") return { name: el.type, source: "default" };
      }
      if ((tag === "img" || (tag === "input" && el.type === "image")) && el.getAttribute("alt")) {
        return { name: el.getAttribute("alt"), source: "alt" };
      }
      if (["button", "a", "summary", "h1", "h2", "h3", "h4", "h5", "h6", "th", "td", "option"].includes(tag) ||
        NAME_FROM_CONTENT.test(el.getAttribute("role") || "")) {
        const t = contentName(el);
        if (t) return { name: t, source: "content" };
      }
      const title = (el.getAttribute("title") || "").trim();
      if (title) return { name: title, source: "title" };
      return null;
    };

    /* ---------- colors */
    const canvas = doc.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const colorCache = new Map();
    const parseColor = (str) => {
      if (colorCache.has(str)) return colorCache.get(str);
      let c = null;
      const m = str.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
      if (m) {
        const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4];
        c = [+m[1], +m[2], +m[3], a];
      } else if (str === "transparent") {
        c = [0, 0, 0, 0];
      } else if (ctx) {
        // oklch(), color(), color-mix(): let the browser convert to sRGB.
        ctx.fillStyle = "#010203";
        ctx.fillStyle = str;
        if (ctx.fillStyle !== "#010203" || str === "#010203") {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillRect(0, 0, 1, 1);
          const d = ctx.getImageData(0, 0, 1, 1).data;
          c = [d[0], d[1], d[2], d[3] / 255];
        }
      }
      colorCache.set(str, c);
      return c;
    };
    const blend = (top, bottom) => {
      const a = top[3];
      return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1];
    };
    const effectiveBg = (el) => {
      const layers = [];
      for (let e = el; e; e = e.parentElement) {
        const s = cs(e);
        if (s.backgroundImage && s.backgroundImage !== "none") return null;
        const c = parseColor(s.backgroundColor);
        if (!c) return null;
        if (c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; }
      }
      let base = [255, 255, 255, 1];
      for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
      return base;
    };
    const lum = ([r, g, b]) => {
      const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

    /* ================================================== reduced-motion pass */
    if (opts.phase === "reduced") {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        notes.push("MOT-13 not checked: the browser did not report prefers-reduced-motion: reduce.");
      } else {
        const running = (doc.getAnimations ? doc.getAnimations() : []).filter((a) => {
          if (a.playState !== "running" || !a.effect || !a.effect.getComputedTiming) return false;
          const t = a.effect.getComputedTiming();
          const target = a.effect.target;
          if (!target || !visible(target)) return false;
          return t.iterations === Infinity || t.endTime - (t.localTime || 0) > 250;
        });
        if (running.length) {
          add("MOT-13", "warn",
            "Animations keep running with reduced motion on. Decoration should stop; a loading spinner may stay.",
            running.map((a) => ({ el: a.effect.target, note: a.animationName || a.transitionProperty || "animation" })));
        }
        if (cs(root).scrollBehavior === "smooth") {
          add("MOT-13", "warn", "Smooth scrolling stays on with reduced motion.", [root]);
        }
      }
      return JSON.stringify({ width: W, height: H, findings, notes });
    }

    /* ================================================== layout */
    const scrollW = root.scrollWidth;
    if (scrollW > W + 1) {
      const inFixed = (el) => { for (let e = el; e && e !== doc.body; e = e.parentElement) if (cs(e).position === "fixed") return true; return false; };
      const clipped = (el) => {
        for (let p = el.parentElement; p && p !== doc.body && p !== root; p = p.parentElement) {
          if (cs(p).overflowX !== "visible") return p.getBoundingClientRect().right <= W + 1;
        }
        return false;
      };
      const past = all.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > W + 1 && !clipped(el) && !inFixed(el);
      });
      const set = new Set(past);
      const outer = past.filter((el) => !set.has(el.parentElement));
      const deepest = past.filter((el) => ![...el.children].some((c) => set.has(c)));
      const items = [
        ...outer.slice(0, 4).map((el) => ({ el, note: "starts here" })),
        ...deepest.filter((el) => !outer.includes(el)).slice(0, 6).map((el) => ({ el, note: `reaches ${Math.round(el.getBoundingClientRect().right)}px` })),
      ];
      add("LAY-02", "fail", `Page scrolls sideways: content is ${scrollW}px wide in a ${W}px viewport.`, items.length ? items : [root]);

      const gridItems = new Set();
      for (const el of deepest) {
        for (let p = el; p && p !== doc.body; p = p.parentElement) {
          const parent = p.parentElement;
          if (!parent) break;
          if (/grid|flex/.test(cs(parent).display) && cs(p).minWidth === "auto" && p.getBoundingClientRect().right > W + 1) {
            gridItems.add(p);
          }
        }
      }
      if (gridItems.size) {
        add("LAY-01", "fail", "Grid or flex children wider than the screen keep min-width: auto. Give them min-width: 0.", [...gridItems]);
      }
    }

    if (W <= 480) {
      const touching = [];
      for (const el of all) {
        if (!ownText(el) || !visible(el) || tiny(el)) continue;
        for (const n of el.childNodes) {
          if (n.nodeType !== 3 || !n.textContent.trim()) continue;
          const range = doc.createRange();
          range.selectNodeContents(n);
          const r = range.getBoundingClientRect();
          if (r.width && r.right <= W + 1 && (r.left < 4 || r.right > W - 4) && r.top < root.scrollHeight) {
            touching.push(el);
            break;
          }
        }
        if (touching.length > 30) break;
      }
      if (touching.length) add("LAY-05", "warn", "Text touches the screen edge on a phone. Keep inner padding.", touching);
    }

    // LAY-05 at every width: text crowding a border drawn around it (a card, a section divider).
    const crowded = [];
    for (const el of all) {
      if (crowded.length > 30) break;
      if (!ownText(el) || !visible(el) || tiny(el)) continue;
      let tr = null;
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || !n.textContent.trim()) continue;
        const range = doc.createRange(); range.selectNodeContents(n);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        tr = tr ? { top: Math.min(tr.top, r.top), bottom: Math.max(tr.bottom, r.bottom), left: Math.min(tr.left, r.left), right: Math.max(tr.right, r.right) } : { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      }
      if (!tr) continue;
      // Text cut off by an overflow box (an ellipsis, a clipped strip) only reaches that box's edge.
      for (let c = el; c && c !== doc.body; c = c.parentElement) {
        const s2 = cs(c), cr = c.getBoundingClientRect();
        if (s2.overflowX !== "visible") { tr.left = Math.max(tr.left, cr.left); tr.right = Math.min(tr.right, cr.right); }
        if (s2.overflowY !== "visible") { tr.top = Math.max(tr.top, cr.top); tr.bottom = Math.min(tr.bottom, cr.bottom); }
      }
      if (tr.right <= tr.left || tr.bottom <= tr.top) continue;
      let hit = null;
      for (let p = el, i = 0; p && p !== doc.body && i < 7 && !hit; p = p.parentElement, i++) {
        const ps = cs(p), pr = p.getBoundingClientRect();
        if (pr.width < 120 || pr.height < 40 || /^inline/.test(ps.display)) continue;
        for (const [side, dist] of [["top", tr.top - pr.top], ["bottom", pr.bottom - tr.bottom], ["left", tr.left - pr.left], ["right", pr.right - tr.right]]) {
          const Side = side[0].toUpperCase() + side.slice(1);
          const bw = parseFloat(ps[`border${Side}Width`]);
          if (!(bw >= 1) || ps[`border${Side}Style`] === "none" || (parseColor(ps[`border${Side}Color`]) || [0, 0, 0, 0])[3] === 0) continue;
          const gap = dist - bw;
          if (gap < 8 && gap > -2) { hit = { el, note: `${Math.max(0, Math.round(gap))}px from the ${side} border of ${sel(p)}` }; break; }
        }
      }
      if (hit) crowded.push(hit);
    }
    if (crowded.length) add("LAY-05", "warn", "Text sits closer than 8px to a border drawn around it: give the box or the section room.", crowded);

    const surface = (s) => (parseColor(s.backgroundColor) || [0, 0, 0, 0])[3] > 0 || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none";
    const corners = [];
    for (const parent of all) {
      const ps = cs(parent);
      if (ps.borderTopLeftRadius.includes("%")) continue;
      const pr = parseFloat(ps.borderTopLeftRadius);
      if (!(pr > 0) || !surface(ps) || !visible(parent)) continue;
      const prect = parent.getBoundingClientRect();
      for (const child of parent.children) {
        const s = cs(child);
        if (s.borderTopLeftRadius.includes("%")) continue;
        const cr = parseFloat(s.borderTopLeftRadius);
        if (!(cr > 0) || !surface(s)) continue;
        const r = child.getBoundingClientRect();
        const inset = r.left - prect.left;
        if (inset < 1 || inset > 32 || Math.abs(inset - (r.top - prect.top)) > 2) continue;
        const capped = Math.min(cr, r.height / 2, r.width / 2);
        const expected = Math.max(0, pr - inset);
        if (capped > pr + 0.5 || Math.abs(capped - expected) > Math.max(3, expected * 0.35)) {
          corners.push({ el: child, note: `outer ${Math.round(pr)}px, gap ${Math.round(inset)}px, inner ${Math.round(capped)}px, expected about ${Math.round(expected)}px` });
        }
      }
    }
    if (corners.length) {
      add("LAY-08", "warn", "Nested corners are not concentric: inner radius should be outer radius minus the gap.", corners);
    }

    /* ================================================== forms */
    const fields = [...doc.querySelectorAll("input, select, textarea")]
      .filter((f) => !["hidden", "submit", "button", "reset", "image"].includes(f.type) && visible(f) && !hiddenA11y(f));
    const noLabel = [];
    const hiddenLabel = [];
    for (const f of fields) {
      const n = accName(f);
      if (!n) noLabel.push({ el: f, note: f.placeholder ? "placeholder only" : "" });
      else if (n.source === "aria-label" || n.source === "title" || n.source === "labelledby") {
        if (!(n.source === "labelledby" && byIds(f.getAttribute("aria-labelledby")))) hiddenLabel.push(f);
      }
    }
    if (noLabel.length) add("FRM-01", "fail", "Fields without a label. A placeholder is not a label.", noLabel);
    if (hiddenLabel.length) add("FRM-01", "warn", "Fields named only by aria-label or title: add a visible label.", hiddenLabel);

    const broken = [];
    for (const el of doc.querySelectorAll("[aria-describedby],[aria-labelledby],[aria-errormessage]")) {
      for (const attr of ["aria-describedby", "aria-labelledby", "aria-errormessage"]) {
        const v = el.getAttribute(attr);
        if (v && v.split(/\s+/).some((id) => id && !doc.getElementById(id))) broken.push({ el, note: `${attr}="${v}"` });
      }
    }
    if (broken.length) add("FRM-02", "fail", "ARIA references point to ids that do not exist.", broken);
    const silentInvalid = [...doc.querySelectorAll('[aria-invalid="true"]')]
      .filter((el) => !el.getAttribute("aria-describedby") && !el.getAttribute("aria-errormessage"));
    if (silentInvalid.length) add("FRM-02", "warn", "Invalid fields with no linked error text (aria-describedby).", silentInvalid);

    const typeHints = [];
    for (const f of fields) {
      if (f.localName !== "input") continue;
      const key = `${f.name} ${f.id} ${f.getAttribute("autocomplete") || ""} ${f.labels ? [...f.labels].map(textOf).join(" ") : ""}`.toLowerCase();
      const plain = f.type === "text" && !f.getAttribute("inputmode");
      if (plain && /e-?mail/.test(key)) typeHints.push({ el: f, note: 'use type="email"' });
      else if (plain && /phone|\btel\b|mobile|whatsapp/.test(key)) typeHints.push({ el: f, note: 'use type="tel"' });
      else if (plain && /\burl\b|website/.test(key)) typeHints.push({ el: f, note: 'use type="url"' });
      if (["email", "tel", "password"].includes(f.type) && !f.getAttribute("autocomplete")) {
        typeHints.push({ el: f, note: "add autocomplete" });
      }
    }
    if (typeHints.length) add("FRM-05", "warn", "Inputs miss the type or autocomplete that phones and autofill use.", typeHints);

    const groups = new Map();
    for (const r of doc.querySelectorAll('input[type="radio"][name]')) {
      if (!visible(r) && !(r.labels && r.labels[0] && visible(r.labels[0]))) continue;
      const k = r.name;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    const ungrouped = [];
    for (const radios of groups.values()) {
      if (radios.length > 1 && !radios[0].closest('fieldset,[role="radiogroup"],[role="group"]')) ungrouped.push(radios[0]);
    }
    if (ungrouped.length) add("FRM-12", "warn", "Radio groups without a fieldset/legend or role=radiogroup.", ungrouped);

    /* ================================================== tables */
    const NUM = /^[+\-−(]?\s*(?:[A-Z]{3}\s|Rp\s?|[$€£¥₹]\s?)?[+\-−]?\d[\d.,\s]*(?:%|[kKmMbB])?\)?$/;
    const misaligned = [];
    const proportional = [];
    for (const table of doc.querySelectorAll("table")) {
      if (!visible(table)) continue;
      const rtl = cs(table).direction === "rtl";
      const rows = [...table.tBodies].flatMap((b) => [...b.rows]).slice(0, 40);
      const cols = new Map();
      for (const row of rows) {
        [...row.cells].forEach((cell, i) => {
          const t = textOf(cell);
          if (!t) return;
          if (!cols.has(i)) cols.set(i, []);
          cols.get(i).push({ cell, t });
        });
      }
      for (const [i, cells] of cols) {
        const nums = cells.filter((c) => NUM.test(c.t));
        if (nums.length < 2 || nums.length / cells.length < 0.6) continue;
        let judged = 0, notEnd = 0, prop = 0;
        for (const { cell } of nums) {
          const s = cs(cell);
          const r = cell.getBoundingClientRect();
          const range = doc.createRange();
          range.selectNodeContents(cell);
          const tr = range.getBoundingClientRect();
          const padL = parseFloat(s.paddingLeft), padR = parseFloat(s.paddingRight);
          const host = [...cell.querySelectorAll("*")].find((e) => /\d/.test(e.textContent) && !e.children.length) || cell;
          if (!/tabular-nums/.test(cs(host).fontVariantNumeric)) prop++;
          if (r.width - padL - padR - tr.width < 6) continue;
          judged++;
          const gap = rtl ? tr.left - (r.left + padL) : r.right - padR - tr.right;
          if (gap > 2) notEnd++;
        }
        if (judged && notEnd / judged > 0.5) misaligned.push({ el: nums[0].cell, note: `column ${i + 1}` });
        if (prop / nums.length > 0.5) proportional.push({ el: nums[0].cell, note: `column ${i + 1}` });
      }
    }
    if (misaligned.length) add("TBL-02", "warn", "Number columns are not aligned to the end (right in LTR).", misaligned);
    if (proportional.length) add("TBL-02", "warn", "Number columns use proportional figures: add font-variant-numeric: tabular-nums.", proportional);

    // aria-sort belongs on the column sorted now, on one header only (with several sorted
    // columns, the first). An unsorted table rightly has none. So flag a table whose headers
    // show a sorted state while none of them carries aria-sort.
    const unsorted = [];
    const SORTED = /(^|[-_\s])(sorted|asc|ascending|desc|descending)($|[-_\s])/i;
    const shows = (e) => e.hasAttribute("data-sorted") || /^(asc|desc|ascending|descending)$/i.test(e.getAttribute("data-direction") || e.getAttribute("data-sort") || "") ||
      e.getAttribute("aria-pressed") === "true" || [...e.classList].some((c) => SORTED.test(c));
    for (const table of doc.querySelectorAll("table")) {
      if (!visible(table)) continue;
      const ths = [...table.querySelectorAll("th")];
      if (ths.some((th) => th.hasAttribute("aria-sort"))) continue;
      const sorted = ths.find((th) => [...th.querySelectorAll('button,[role="button"]')].some((b) =>
        !/^(checkbox|switch|menuitemcheckbox)$/.test(b.getAttribute("role") || "") && !b.hasAttribute("aria-checked") &&
        !b.hasAttribute("aria-haspopup") && (shows(b) || shows(th))));
      if (sorted) unsorted.push(sorted);
    }
    if (unsorted.length) add("TBL-04", "warn", "A column shows it is sorted, but no header cell of its table has aria-sort.", unsorted);

    /* ================================================== navigation */
    const here = location.origin + location.pathname.replace(/\/$/, "");
    const noCurrent = [];
    for (const a of doc.querySelectorAll('nav a[href],[role="navigation"] a[href]')) {
      if (!visible(a) || (a.getAttribute("href") || "").startsWith("#")) continue;
      let u;
      try { u = new URL(a.href); } catch { continue; }
      if (u.origin + u.pathname.replace(/\/$/, "") === here && !u.hash && !a.hasAttribute("aria-current")) noCurrent.push(a);
    }
    if (noCurrent.length) add("OVL-11", "warn", 'Navigation link to the current page without aria-current="page".', noCurrent);

    /* ================================================== accessibility */
    const positive = [...doc.querySelectorAll("[tabindex]")].filter((el) => +el.getAttribute("tabindex") > 0);
    if (positive.length) add("ACC-01", "warn", "Positive tabindex changes the natural tab order.", positive);

    const INTERACTIVE = 'a[href],button,input,select,textarea,summary,label,[role],[tabindex],[contenteditable="true"]';
    const pointerOnly = [];
    for (const el of all) {
      if (pointerOnly.length > 30) break;
      if (el.matches(INTERACTIVE) || el.localName === "svg") continue;
      const s = cs(el);
      if (s.cursor !== "pointer") continue;
      const parent = el.parentElement;
      if (parent && cs(parent).cursor === "pointer") continue;
      if (parent && parent.closest(INTERACTIVE)) continue;
      if (!visible(el)) continue;
      pointerOnly.push(el);
    }
    if (pointerOnly.length) {
      add("ACC-01", "warn", "Looks clickable (cursor: pointer) but is not a button or link and cannot be reached by keyboard.", pointerOnly);
    }

    // ACC-02: does focus change anything visible? Transitions are paused so the end state is read at once.
    const focusables = [...doc.querySelectorAll('a[href],button,input:not([type="hidden"]),select,textarea,summary,[tabindex]:not([tabindex="-1"])')]
      .filter((el) => visible(el) && !disabled(el) && !hiddenA11y(el)).slice(0, 150);
    if (focusables.length) {
      const freeze = doc.createElement("style");
      freeze.textContent = "*,*::before,*::after{transition:none!important;animation-play-state:paused!important}";
      doc.head.appendChild(freeze);
      const snap = (el) => {
        const out = [];
        for (let e = el, i = 0; e && i < 3; e = e.parentElement, i++) {
          const s = cs(e);
          out.push([s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderTopColor, s.borderBottomColor,
            s.backgroundColor, s.textDecorationLine, s.color].join("|"));
          for (const pseudo of i === 0 ? ["::before", "::after"] : []) {
            const p = getComputedStyle(e, pseudo);
            out.push([p.content, p.opacity, p.boxShadow, p.outlineStyle, p.borderTopColor].join("|"));
          }
        }
        return out.join("#");
      };
      if (doc.activeElement && doc.activeElement !== doc.body && doc.activeElement.blur) doc.activeElement.blur();
      // Baseline with nothing focused: a wrapper lit by a sibling's focus must not hide a missing ring.
      const base = focusables.map(snap);
      const noRing = [];
      const wrappedRing = [];
      const gapRing = [];
      let unknown = 0;
      focusables.forEach((el, i) => {
        try { el.focus({ preventScroll: true, focusVisible: true }); } catch { el.focus({ preventScroll: true }); }
        if (doc.activeElement !== el) return;
        let fv = true;
        try { fv = el.matches(":focus-visible"); } catch {}
        if (!fv) { unknown++; return; }
        // Focus moves straight on (no blur), as keyboard focus travels, so :focus-visible holds.
        if (base[i] === snap(el)) noRing.push(el);
        // FRM-20: a ring with a gap around a field (on the field or on its box).
        if (el.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]),select,textarea')) {
          for (const c of [el, el.parentElement]) {
            if (!c) continue;
            const s = cs(c);
            if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && parseFloat(s.outlineOffset) > 0.5 &&
              (c === el || ["Top", "Right", "Bottom", "Left"].some((x) => parseFloat(s[`border${x}Width`]) > 0))) {
              gapRing.push({ el, note: `outline-offset ${s.outlineOffset}${c === el ? "" : " on its box"}` });
              break;
            }
          }
        }
        // FRM-17: a ring on an input that has no box of its own, inside a wrapper that draws
        // the field box (icons, a clear button or a key hint inside the field).
        if (el.matches("input,textarea,select")) {
          const s = cs(el);
          const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow !== "none" && !base[i].startsWith(`${s.outlineStyle}|${s.outlineWidth}|${s.outlineColor}|${s.boxShadow}|`));
          const ownBox = ["Top", "Right", "Bottom", "Left"].some((k) => parseFloat(s[`border${k}Width`]) > 0) || (parseColor(s.backgroundColor) || [0, 0, 0, 0])[3] > 0.05;
          if (ring && !ownBox) {
            const r = el.getBoundingClientRect();
            for (let p = el.parentElement, k = 0; p && k < 3; p = p.parentElement, k++) {
              const ps = cs(p);
              if (!["Top", "Right", "Bottom", "Left"].some((x) => parseFloat(ps[`border${x}Width`]) > 0)) continue;
              const pr = p.getBoundingClientRect();
              const insets = [r.left - pr.left, r.top - pr.top, pr.right - r.right, pr.bottom - r.bottom];
              // The input fills the wrapper top to bottom; icons, buttons or hints may sit beside it.
              const fills = insets.every((d) => d >= -1) && insets[1] <= 6 && insets[3] <= 6 && insets[0] <= 64 && insets[2] <= 96 && r.width >= pr.width * 0.5;
              if (fills) wrappedRing.push({ el, note: `the field box is ${sel(p).split(" > ").pop()}` });
              break;
            }
          }
        }
      });
      if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
      freeze.remove();
      if (gapRing.length) add("FRM-20", "warn", "Fields show focus with a gap ring, which draws a second outline around the border: turn the border to the ring color with a touching halo instead.", gapRing);
      if (wrappedRing.length) add("FRM-17", "fail", "The focus ring is drawn on the inner input, inside the box that looks like the field: put the ring on the wrapper (:focus-within) and remove it from the input.", wrappedRing);
      // Rings drawn on a child, an overlay, or by a script on real key presses are invisible to
      // this style check, so these are suspects: the runner confirms each with a real Tab and pixels.
      document.querySelectorAll("[data-ui-skill-focus]").forEach((e) => e.removeAttribute("data-ui-skill-focus"));
      window.__uiSkillFocusables = focusables;
      noRing.forEach((el, i) => el.setAttribute("data-ui-skill-focus", String(i)));
      focusSuspects = noRing.map((el, i) => ({ i, ...describe(el) }));
      if (unknown) notes.push(`ACC-02: ${unknown} element(s) not checked, this browser did not apply :focus-visible to scripted focus.`);
    }

    // ACC-05 / THM-10: text contrast.
    const lowContrast = [];
    let unknownBg = 0;
    for (const el of all) {
      if (!ownText(el) || !visible(el) || tiny(el) || disabled(el)) continue;
      if (["option", "select", "input", "textarea"].includes(el.localName)) continue;
      if (hiddenA11y(el)) continue; // aria-hidden text is decoration (line numbers, ornaments): WCAG exempts it
      const s = cs(el);
      let fg = parseColor(s.color);
      if (!fg || fg[3] === 0 || (s.webkitTextFillColor && parseColor(s.webkitTextFillColor)?.[3] === 0)) continue;
      let alpha = fg[3];
      for (let e = el; e; e = e.parentElement) alpha *= parseFloat(cs(e).opacity);
      const bg = effectiveBg(el);
      if (!bg) { unknownBg++; continue; }
      fg = blend([fg[0], fg[1], fg[2], alpha], bg);
      const size = parseFloat(s.fontSize);
      const large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
      const need = large ? 3 : 4.5;
      const r = ratio(fg, bg);
      if (r < need - 0.01) lowContrast.push({ el, note: `${r.toFixed(2)}:1, needs ${need}:1` });
    }
    if (lowContrast.length) add("ACC-05", "fail", "Text contrast below WCAG AA.", lowContrast);
    if (unknownBg) notes.push(`ACC-05: ${unknownBg} text element(s) sit on an image or gradient; contrast not measured.`);

    // ACC-06: target size.
    const small = [];
    const TARGETS = 'a[href],button,input:not([type="hidden"]),select,[role="button"],[role="link"],[role="checkbox"],[role="switch"],[role="tab"],[role="menuitem"],[role="option"],[role="radio"]';
    const targetEls = [...doc.querySelectorAll(TARGETS)].filter((el) => visible(el) && !hiddenA11y(el) && !tiny(el));
    const rects = targetEls.map((el) => el.getBoundingClientRect());
    // WCAG 2.5.8 spacing exception: a 24px circle on the target's centre touches no other target.
    const spaced = (i) => {
      const r = rects[i];
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return rects.every((o, j) => {
        if (j === i || targetEls[j].contains(targetEls[i]) || targetEls[i].contains(targetEls[j])) return true;
        const dx = Math.max(o.left - cx, 0, cx - o.right), dy = Math.max(o.top - cy, 0, cy - o.bottom);
        return Math.hypot(dx, dy) >= 12;
      });
    };
    for (const [i, el] of targetEls.entries()) {
      if (disabled(el)) continue;
      const r = rects[i];
      if (r.width >= 24 && r.height >= 24) continue;
      if (spaced(i)) continue;
      if (el.localName === "a" && cs(el).display === "inline" && el.parentElement && ownText(el.parentElement)) continue;
      if (el.labels && [...el.labels].some((l) => { const lr = l.getBoundingClientRect(); return lr.width >= 24 && lr.height >= 24; })) continue;
      const wrap = el.closest("label");
      if (wrap) { const lr = wrap.getBoundingClientRect(); if (lr.width >= 24 && lr.height >= 24) continue; }
      small.push({ el, note: `${Math.round(r.width)}x${Math.round(r.height)}` });
    }
    if (small.length) add("ACC-06", "warn", "Touch targets smaller than 24x24px and too close to another target.", small);

    // ACC-07: names for controls, decorative svg.
    const unnamed = [];
    const CONTROLS = 'button,a[href],summary,[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="switch"],[role="checkbox"],[role="radio"],[role="combobox"],[role="slider"],[role="option"]';
    for (const el of doc.querySelectorAll(CONTROLS)) {
      if (!visible(el) || hiddenA11y(el)) continue;
      if (!accName(el)) unnamed.push(el);
    }
    if (unnamed.length) add("ACC-07", "fail", "Controls without an accessible name (icon-only buttons need aria-label).", unnamed);
    const loudSvg = [...doc.querySelectorAll("svg")].filter((svg) =>
      visible(svg) && !hiddenA11y(svg) && !svg.getAttribute("role") && !svg.getAttribute("aria-label") &&
      !svg.getAttribute("aria-labelledby") && !svg.querySelector("title"));
    if (loudSvg.length) add("ACC-07", "warn", 'Decorative SVG without aria-hidden="true".', loudSvg);

    // ACC-08: headings and landmarks.
    const heads = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')].filter((h) => !hiddenA11y(h) && visible(h));
    const level = (h) => (/^h\d$/.test(h.localName) ? +h.localName[1] : +(h.getAttribute("aria-level") || 2));
    const h1s = heads.filter((h) => level(h) === 1);
    if (h1s.length === 0) add("ACC-08", "warn", "No h1 on the page.", [root]);
    if (h1s.length > 1) add("ACC-08", "warn", `${h1s.length} h1 headings; use one.`, h1s);
    const skips = [];
    heads.forEach((h, i) => { if (i && level(h) > level(heads[i - 1]) + 1) skips.push({ el: h, note: `h${level(heads[i - 1])} then h${level(h)}` }); });
    if (skips.length) add("ACC-08", "warn", "Heading levels skip.", skips);
    if (!doc.querySelector('main,[role="main"]')) add("ACC-08", "warn", "No main landmark.", [root]);

    // ACC-11: images.
    const noAlt = [...doc.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt") && !hiddenA11y(img) && img.getAttribute("role") !== "presentation");
    const roleImg = [...doc.querySelectorAll('[role="img"]')].filter((el) => !hiddenA11y(el) && !accName(el) && el.localName !== "svg");
    if (noAlt.length || roleImg.length) add("ACC-11", "fail", 'Images without alt (use alt="" when decorative).', [...noAlt, ...roleImg]);

    // ACC-14: invalid nesting in paragraphs.
    const badP = [...doc.querySelectorAll("p")].filter((p) =>
      p.querySelector("div,p,ul,ol,dl,table,section,article,header,footer,nav,aside,form,figure,blockquote,pre,hr,h1,h2,h3,h4,h5,h6"));
    if (badP.length) add("ACC-14", "fail", "Block elements inside <p> (invalid HTML, breaks hydration and reading order).", badP);

    /* ================================================== language and copy */
    if (!root.getAttribute("lang")) add("I18-07", "fail", "The <html> element has no lang attribute.", [root]);

    const emoji = [];
    const lorem = [];
    const EMOJI = new RegExp(opts.emoji, "u");
    const LOREM = /lorem ipsum|dolor sit amet|consectetur adipiscing/i;
    const tw = doc.createTreeWalker(doc.body || root, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const n = tw.currentNode;
      const p = n.parentElement;
      if (!p || SKIP.has(p.localName) || !n.textContent.trim()) continue;
      if (EMOJI.test(n.textContent) && emoji.length < 30 && visible(p)) emoji.push(p);
      if (LOREM.test(n.textContent) && lorem.length < 30 && visible(p)) lorem.push(p);
    }
    if (emoji.length) add("CPY-06", "warn", "Emoji in the interface: use an icon or an inline SVG.", emoji);

    // CPY-11: a short, smaller label right above a page or section title (an eyebrow).
    const eyebrows = [];
    for (const h of doc.querySelectorAll('h1,h2,[role="heading"][aria-level="1"],[role="heading"][aria-level="2"]')) {
      if (!visible(h) || hiddenA11y(h)) continue;
      let prev = h.previousElementSibling;
      while (prev && !visible(prev)) prev = prev.previousElementSibling;
      if (!prev || prev.matches("nav,ol,ul,form,button,input,select,img,svg,figure,table,[role='status'],[role='alert']")) continue;
      if (prev.querySelector("a,button,input,img,svg") || /breadcrumb/i.test(prev.getAttribute("aria-label") || prev.className || "")) continue;
      const t = textOf(prev);
      if (!t || t.split(/\s+/).length > 6) continue;
      const hs = parseFloat(cs(h).fontSize), ps = parseFloat(cs(prev).fontSize);
      if (ps < hs * 0.6) eyebrows.push({ el: prev, note: `above "${textOf(h).slice(0, 32)}"` });
    }
    // CPY-12: decorative numbers ("01", "Step 2") above headings, as text or as a CSS counter.
    const numbered = [];
    const NUMLABEL = /^(step\s*)?0?\d{1,2}[.):]?$/i;
    for (const h of doc.querySelectorAll("h2,h3,h4")) {
      if (!visible(h) || hiddenA11y(h) || numbered.length >= 12) continue;
      let prev = h.previousElementSibling;
      while (prev && !visible(prev)) prev = prev.previousElementSibling;
      const holder = h.parentElement;
      const counter = (el) => el && /counter\(/.test(getComputedStyle(el, "::before").content || "");
      if ((prev && NUMLABEL.test(textOf(prev))) || counter(h) || (holder && holder !== doc.body && holder.firstElementChild === h && counter(holder))) {
        numbered.push({ el: h, note: `a number above "${textOf(h).slice(0, 32)}"` });
      }
    }
    if (numbered.length >= 2) add("CPY-12", "warn", "Decorative numbers above titles (01, 02, 03): drop them and let the titles say the action; the layout shows the order.", numbered);
    if (eyebrows.length) add("CPY-11", "warn", "A small label sits above a title (an eyebrow): open with the title, or keep the label only if it carries needed information.", eyebrows);
    if (lorem.length) add("CPY-03", "warn", "Placeholder text (lorem ipsum) on the page.", lorem);

    /* ================================================== composite widgets (ACC-04) */
    // One Tab stop per widget; the runner then presses real arrow keys on the ones marked here.
    const COMPOSITE_ITEMS = {
      tablist: '[role="tab"]',
      menubar: '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]',
      menu: '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]',
      radiogroup: '[role="radio"]',
      listbox: '[role="option"]',
      tree: '[role="treeitem"]',
      toolbar: 'button,[role="button"],a[href],input,select,[tabindex]',
    };
    const VERTICAL = new Set(["listbox", "tree", "menu"]);
    doc.querySelectorAll("[data-ui-skill-composite]").forEach((e) => e.removeAttribute("data-ui-skill-composite"));
    window.__uiSkillComposites = {};
    const tabStops = { fail: [], warn: [] };
    for (const [role, itemSel] of Object.entries(COMPOSITE_ITEMS)) {
      for (const c of doc.querySelectorAll(`[role="${role}"]`)) {
        if (!visible(c) || hiddenA11y(c) || disabled(c)) continue;
        const items = [...c.querySelectorAll(itemSel)].filter((it) =>
          visible(it) && !disabled(it) && it.closest(`[role="${role}"]`) === c && !(it.localName === "input" && it.type === "radio"));
        if (items.length < 2) continue;
        const activeDescendant = c.hasAttribute("aria-activedescendant") || items.some((it) => it.hasAttribute("aria-activedescendant"));
        const stops = items.filter((it) => it.tabIndex >= 0);
        if (!activeDescendant && stops.length > 1) {
          tabStops[role === "toolbar" ? "warn" : "fail"].push({ el: c, note: `${stops.length} of ${items.length} items are Tab stops` });
        }
        if (composites.length < 8) {
          const i = composites.length;
          c.setAttribute("data-ui-skill-composite", String(i));
          window.__uiSkillComposites[i] = items;
          composites.push({ i, role, vertical: VERTICAL.has(role) || c.getAttribute("aria-orientation") === "vertical", count: items.length, ...describe(c) });
        }
      }
    }
    const tabStopMsg = "Every item of this widget is a Tab stop: keep one in the Tab order and move between items with the arrow keys.";
    if (tabStops.fail.length) add("ACC-04", "fail", tabStopMsg, tabStops.fail);
    if (tabStops.warn.length) add("ACC-04", "warn", tabStopMsg, tabStops.warn);

    /* ================================================== charts (VIZ-05) */
    const chartLike = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 200 || r.height < 120) return false;
      if (el.localName === "canvas") return true;
      if (/graphics-document|graphics-object/.test(el.getAttribute("role") || "")) return true;
      const cls = (e) => (e ? `${e.id} ${e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className} ${e.getAttribute("data-slot") || ""}` : "");
      if (/chart|graph|plot|sparkline/i.test(`${cls(el)} ${cls(el.parentElement)}`)) return true;
      return el.querySelectorAll("rect,path,circle,line,polyline,polygon").length >= 6 && el.querySelectorAll("text").length >= 2;
    };
    const chartNoText = [], chartNoKeys = [];
    for (const el of doc.querySelectorAll("svg,canvas")) {
      if (el.parentElement?.closest("svg") || !visible(el) || hiddenA11y(el) || !chartLike(el)) continue;
      const fig = el.closest("figure");
      const named = accName(el) || el.querySelector?.(":scope > title")?.textContent.trim() || el.querySelector?.(":scope > desc") ||
        fig?.querySelector("figcaption") || fig?.querySelector("table") || (el.localName === "canvas" && el.textContent.trim());
      if (!named) { chartNoText.push(el); continue; }
      const focusable = (el.hasAttribute("tabindex") && el.tabIndex >= 0) || el.querySelector('[tabindex]:not([tabindex="-1"]),a[href],button') ||
        (fig && fig.hasAttribute("tabindex") && fig.tabIndex >= 0);
      if (!focusable) chartNoKeys.push(el);
    }
    if (chartNoText.length) add("VIZ-05", "fail", "Chart without a text alternative: give it a name and a summary or a data table.", chartNoText);
    if (chartNoKeys.length) add("VIZ-05", "warn", "Chart cannot be reached by keyboard: let people focus it and step through its values.", chartNoKeys);

    /* ================================================== key hints in fields (FRM-11) */
    const hints = [];
    for (const k of doc.querySelectorAll("kbd")) {
      if (!visible(k) || k.parentElement?.closest("kbd")) continue;
      const ks = cs(k);
      if (!surface(ks)) continue;
      const kr = k.getBoundingClientRect();
      let box = null;
      for (let p = k.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) {
        const pr = p.getBoundingClientRect();
        const fieldy = p.matches('input,textarea,button,[role="button"],[role="combobox"],[role="searchbox"],label') || p.querySelector("input,textarea");
        if (fieldy && surface(cs(p)) && pr.left <= kr.left && pr.right >= kr.right && pr.top <= kr.top && pr.bottom >= kr.bottom && pr.height < kr.height * 3) { box = p; break; }
      }
      if (!box) continue;
      const br = box.getBoundingClientRect(), bs = cs(box);
      const top = kr.top - br.top, bottom = br.bottom - kr.bottom;
      const side = kr.left + kr.width / 2 > br.left + br.width / 2 ? br.right - kr.right : kr.left - br.left;
      const notes2 = [];
      if (Math.max(top, bottom, side) - Math.min(top, bottom, side) > 1.5) {
        notes2.push(`insets top ${top.toFixed(1)}, bottom ${bottom.toFixed(1)}, side ${side.toFixed(1)}px`);
      }
      if (!bs.borderTopLeftRadius.includes("%") && !ks.borderTopLeftRadius.includes("%")) {
        const bR = Math.min(parseFloat(bs.borderTopLeftRadius), br.height / 2);
        if (bR > 0) {
          const inset = (top + bottom + side) / 3;
          const expected = Math.max(0, bR - inset);
          const got = Math.min(parseFloat(ks.borderTopLeftRadius), kr.height / 2);
          if (Math.abs(got - expected) > 1.5) notes2.push(`radius ${got.toFixed(1)}px, expected about ${expected.toFixed(1)}px`);
        }
      }
      if (notes2.length) hints.push({ el: k, note: notes2.join("; ") });
    }
    if (hints.length) add("FRM-11", "warn", "A key hint inside a field is not inset evenly, or its radius is not the field's radius minus the inset.", hints);

    /* ================================================== untranslated text (I18-03) */
    const lang = (root.getAttribute("lang") || "").toLowerCase();
    const rawKeys = [];
    const KEY = /^[a-z][a-zA-Z0-9_-]*(\.[a-zA-Z0-9_-]+){2,}$/;
    const NOT_KEY = /\.(pdf|png|jpe?g|gif|svg|webp|avif|csv|zip|docx?|xlsx?|pptx?|txt|md|mdx|js|mjs|cjs|ts|tsx|jsx|json|ya?ml|html?|css|com|org|net|io|dev|app|co|id|ai|me|sh)$/i;
    const PLACEHOLDER = /\{\{?\s*[a-zA-Z_][\w.]*\s*\}\}?|%\{[a-zA-Z_]\w*\}|MISSING_MESSAGE|Missing translation|\[missing /;
    const tw2 = doc.createTreeWalker(doc.body || root, NodeFilter.SHOW_TEXT);
    while (tw2.nextNode() && rawKeys.length < 30) {
      const n = tw2.currentNode, p = n.parentElement, t = n.textContent.trim();
      if (!p || !t || SKIP.has(p.localName) || p.closest("code,pre,kbd,samp,textarea,[contenteditable]")) continue;
      const key = KEY.test(t) && !NOT_KEY.test(t) && /[a-zA-Z]/.test(t.split(".").pop());
      if ((key || PLACEHOLDER.test(t)) && visible(p)) rawKeys.push({ el: p, note: t.slice(0, 48) });
    }
    if (rawKeys.length) add("I18-03", "warn", "A message key or placeholder shows on the page: a translation or a value is missing.", rawKeys);
    const primary = lang.split("-")[0];
    if (primary && primary !== "en") {
      const EN = new Set(["save", "cancel", "delete", "edit", "search", "settings", "submit", "close", "back", "next", "previous",
        "loading", "sign in", "log in", "sign out", "log out", "continue", "confirm", "update", "create", "add", "remove", "upload",
        "download", "filter", "sort", "share", "more", "help", "yes", "no", "done", "apply", "reset", "retry", "send"]);
      const english = [];
      for (const el of doc.querySelectorAll('button,a[href],label,th,legend,option,[role="button"],[role="tab"],[role="menuitem"]')) {
        if (english.length >= 30 || !visible(el)) continue;
        const marked = el.closest("[lang]");
        if (marked && marked !== root && (marked.getAttribute("lang") || "").toLowerCase().startsWith("en")) continue;
        if (EN.has(textOf(el).toLowerCase())) english.push(el);
      }
      if (english.length) add("I18-03", "warn", `English labels on a page in "${lang}": translate them, or mark them lang="en" when meant.`, english);
    }

    /* ================================================== content spilling out of a fixed height (LAY-10) */
    const spills = [];
    for (const el of all) {
      if (spills.length > 40) break;
      if (el === doc.body) continue;
      const s2 = cs(el);
      if (s2.overflowY !== "visible" || /^(inline|contents|table|table-row|table-cell|table-row-group|table-header-group|table-footer-group)$/.test(s2.display)) continue;
      if (el.scrollHeight <= el.clientHeight + 2 || el.clientHeight < 8) continue;
      const r = el.getBoundingClientRect();
      let bottom = -Infinity;
      for (const c of el.childNodes) {
        if (c.nodeType === 1) {
          const c2 = cs(c);
          if (c2.position === "absolute" || c2.position === "fixed" || c2.display === "none") continue;
          bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
        } else if (c.nodeType === 3 && c.textContent.trim()) {
          const range = doc.createRange();
          range.selectNodeContents(c);
          bottom = Math.max(bottom, range.getBoundingClientRect().bottom);
        }
      }
      if (bottom <= r.bottom + 2) continue;
      // Only a box whose height is held fixed spills. Ink of tight display type (descenders, a
      // highlight's padding) also overflows its line box, but such a box grows with height: auto.
      const held = (() => {
        const st = el.style, h = st.getPropertyValue("height"), hp = st.getPropertyPriority("height");
        const mh = st.getPropertyValue("max-height"), mhp = st.getPropertyPriority("max-height");
        st.setProperty("height", "auto", "important"); st.setProperty("max-height", "none", "important");
        const grown = el.getBoundingClientRect().height - r.height;
        if (h) st.setProperty("height", h, hp); else st.removeProperty("height");
        if (mh) st.setProperty("max-height", mh, mhp); else st.removeProperty("max-height");
        return grown > 1;
      })();
      if (!held) continue;
      let hidden = false; // spilled content clipped by an ancestor is out of sight, not spilling over others
      for (let a = el.parentElement; a && a !== doc.body; a = a.parentElement) {
        if (cs(a).overflowY !== "visible" && a.getBoundingClientRect().bottom < bottom - 1) { hidden = true; break; }
      }
      if (!hidden) spills.push({ el, note: `content reaches ${Math.round(bottom - r.bottom)}px past its ${Math.round(r.height)}px box` });
    }
    const innermost = spills.filter((a) => !spills.some((b) => b !== a && a.el.contains(b.el)));
    if (innermost.length) add("LAY-10", "warn", "Content spills out of a fixed-height box: let it grow, or give it overflow: hidden or its own scroll.", innermost);

    /* ================================================== tables on phones (TBL-01) */
    // WCAG 1.4.10 lets a data table scroll inside its own box; only a table that widens the page fails.
    // Restacking stays the preferred form, which is guidance for the agent, not a finding.
    if (W <= 480) {
      const pastScreen = [];
      for (const t of doc.querySelectorAll("table")) {
        if (!visible(t)) continue;
        let contained = false;
        for (let p = t.parentElement; p && p !== doc.body; p = p.parentElement) {
          if (cs(p).overflowX !== "visible") { contained = true; break; }
        }
        if (!contained && t.getBoundingClientRect().right > W + 1) pastScreen.push({ el: t, note: `reaches ${Math.round(t.getBoundingClientRect().right)}px` });
      }
      if (pastScreen.length) add("TBL-01", "fail", "A table widens the page on a phone: restack it, or let it scroll inside its own box (never the page).", pastScreen);
    }

    /* ================================================== floating controls covering the end (LAY-15) */
    const floaters = all.filter((el) => {
      const s2 = cs(el);
      if ((s2.position !== "fixed" && s2.position !== "sticky") || s2.bottom === "auto" || !visible(el)) return false;
      const r = el.getBoundingClientRect();
      if (r.height > H * 0.5 || r.bottom < H - 160) return false;
      return el.matches('a[href],button,[role="button"]') || !!el.querySelector('a[href],button,[role="button"]');
    }).filter((el, _, list) => !list.some((o) => o !== el && o.contains(el)));
    if (floaters.length) {
      const sx = scrollX, sy = scrollY;
      window.scrollTo(0, root.scrollHeight);
      await tick();
      let last = null, lastBottom = -Infinity;
      for (const el of all) {
        if (floaters.some((f) => f.contains(el)) || !visible(el) || tiny(el) || cs(el).position === "fixed") continue;
        if (!ownText(el) && !el.matches("a[href],button,input,select,textarea,img")) continue;
        const b = el.getBoundingClientRect().bottom;
        if (b > lastBottom) { lastBottom = b; last = el; }
      }
      const covering = [];
      if (last) {
        const lr = last.getBoundingClientRect();
        for (const f of floaters) {
          const fr = f.getBoundingClientRect();
          const ix = Math.min(lr.right, fr.right) - Math.max(lr.left, fr.left), iy = Math.min(lr.bottom, fr.bottom) - Math.max(lr.top, fr.top);
          if (ix > 2 && iy > 2) covering.push({ el: f, note: `covers ${sel(last)}` });
        }
      }
      window.scrollTo(sx, sy);
      await tick();
      if (covering.length) add("LAY-15", "fail", "A floating control covers the last content at the bottom of the page: leave room below the content.", covering);
    }

    /* ================================================== basics (BAS-01, 04, 07, 10, 14) */
    // Heuristics on what the eye notices first. All warn: each one is a lead to judge on the
    // screenshot, not proof.
    const basicEls = all.filter((el) => el.localName !== "svg" && visible(el) && !hiddenA11y(el)).slice(0, 4000);
    const isControl = (el) => el.matches('button,select,textarea,[role="button"],input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]):not([type="color"]):not([type="file"])');
    const isButtonLike = (el) => el.matches('button,[role="button"],input[type="submit"],input[type="button"],input[type="reset"],summary') ||
      (el.localName === "a" && el.hasAttribute("href") && surface(cs(el)));

    // BAS-01: padding and gap off the 4px scale. 1 and 2px stay allowed for hairline insets.
    const offScale = [];
    const offValues = new Set();
    const onScale = (v) => v <= 2.01 || Math.abs(v - Math.round(v / 4) * 4) <= 0.51;
    for (const el of basicEls) {
      if (offScale.length >= 40) break;
      const s = cs(el);
      const props = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"];
      if (/flex|grid/.test(s.display)) props.push("rowGap", "columnGap");
      const bad = [];
      for (const p of props) {
        const v = parseFloat(s[p]);
        if (v > 0 && !onScale(v)) bad.push(`${p.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())} ${+v.toFixed(1)}px`);
      }
      if (bad.length) {
        offScale.push({ el, note: bad.slice(0, 3).join(", ") });
        for (const b of bad) offValues.add(b.split(" ").pop());
      }
    }
    if (offScale.length) add("BAS-01", "warn", `Spacing off the 4px scale (${[...offValues].slice(0, 6).join(", ")}): use 4, 8, 12, 16, 24, 32…`, offScale);

    // BAS-04: how many text sizes carry visible text.
    const sizes = new Map();
    for (const el of basicEls) {
      if (!ownText(el) || tiny(el)) continue;
      const px = Math.round(parseFloat(cs(el).fontSize) * 2) / 2;
      if (!sizes.has(px)) sizes.set(px, el);
    }
    if (sizes.size > 6) {
      const list = [...sizes.entries()].sort((a, b) => a[0] - b[0]);
      add("BAS-04", "warn", `${sizes.size} text sizes on the page (${list.map(([px]) => px + "px").join(", ")}): keep to one size per role (about five), show hierarchy with weight and color.`,
        list.map(([px, el]) => ({ el, note: `${px}px` })));
    }

    // BAS-07: accent hues on interactive elements (fills and text). Red is left out: it is the
    // destructive color, not a second accent.
    const hueOf = ([r, g, b]) => {
      const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, d = mx - mn, l = (mx + mn) / 2;
      const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
      if (sat < 0.3 || d < 0.12) return null;
      let h;
      const R = r / 255, G = g / 255, B = b / 255;
      if (mx === R) h = ((G - B) / d) % 6; else if (mx === G) h = (B - R) / d + 2; else h = (R - G) / d + 4;
      return (h * 60 + 360) % 360;
    };
    // Hues within 20° are one color. A light accent fill that cannot be read as text (under 3:1
    // on white, like a yellow) may come with one separate text color for links: that pair counts as
    // one accent, in light and dark alike.
    const near = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) <= 20;
    const fills = [], texts = [];
    let lightFill = false;
    for (const el of basicEls) {
      if (!(isButtonLike(el) || el.matches("a[href]")) || disabled(el)) continue;
      const s = cs(el);
      for (const [str, list] of [[s.backgroundColor, fills], [s.color, texts]]) {
        const c = parseColor(str);
        if (!c || c[3] < 0.5) continue;
        const h = hueOf(c);
        if (h === null || h >= 345 || h < 15) continue;
        if (list === fills && ratio(c, [255, 255, 255, 1]) < 3) lightFill = true;
        if (!list.some((x) => near(x.h, h))) list.push({ h, el, note: `hue ${Math.round(h)}°` });
      }
    }
    const extraTexts = texts.filter((t) => !fills.some((x) => near(x.h, t.h)));
    const accents = [...fills, ...(lightFill ? extraTexts.slice(1) : extraTexts)];
    if (accents.length > 1) add("BAS-07", "warn", `${accents.length} accent colors on buttons and links: use one accent for actions, links and selection.`, accents);

    // BAS-10: buttons with no hover style anywhere in the stylesheets (nested rules and media
    // queries included). Cross-origin sheets cannot be read; then the check is skipped.
    const hoverSelectors = [];
    let unreadable = 0;
    const stripHover = (sel) => sel.replace(/:hover\b/g, "");
    const walkHover = (rules, parents) => {
      for (const rule of rules) {
        let selfs = parents;
        if (rule.selectorText !== undefined) {
          const parts = splitSel(rule.selectorText);
          selfs = parents.length
            ? parents.flatMap((p) => parts.map((x) => (x.includes("&") ? x.replace(/&/g, `:is(${p})`) : `:is(${p}) ${x}`)))
            : parts;
          for (const x of selfs) if (x.includes(":hover")) hoverSelectors.push(stripHover(x));
        }
        if (rule.cssRules) walkHover(rule.cssRules, selfs);
      }
    };
    function splitSel(text) {
      const out = [];
      let depth = 0, cur = "";
      for (const ch of text) {
        if (ch === "(") depth++;
        if (ch === ")") depth--;
        if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
      }
      if (cur.trim()) out.push(cur.trim());
      return out;
    }
    for (const sheet of doc.styleSheets) { try { walkHover(sheet.cssRules, []); } catch { unreadable++; } }
    if (unreadable) {
      notes.push(`BAS-10 not checked: ${unreadable} stylesheet(s) from another origin cannot be read.`);
    } else {
      const matchesAny = (el) => hoverSelectors.some((x) => { try { return el.matches(x); } catch { return false; } });
      const noHover = basicEls.filter((el) => isButtonLike(el) && !disabled(el) && !tiny(el) && !el.matches('[aria-current="page"],[aria-current="true"]') && !matchesAny(el)).slice(0, 30);
      if (noHover.length) add("BAS-10", "warn", "Buttons with no hover style: give every button a hover and a pressed state.", noHover);
    }

    // BAS-14: controls side by side in one row with different heights.
    const mixed = [];
    const byParent = new Map();
    for (const el of basicEls) {
      if (!isControl(el) || tiny(el) || !el.parentElement) continue;
      if (!byParent.has(el.parentElement)) byParent.set(el.parentElement, []);
      byParent.get(el.parentElement).push(el);
    }
    for (const [, els] of byParent) {
      if (els.length < 2) continue;
      const rects = els.map((el) => ({ el, r: el.getBoundingClientRect() }));
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i].r, b = rects[j].r;
          const sameRow = Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) <= 4 && (a.right <= b.left + 1 || b.right <= a.left + 1);
          if (sameRow && Math.abs(a.height - b.height) > 2) {
            mixed.push({ el: rects[j].el, note: `${Math.round(b.height)}px beside ${Math.round(a.height)}px` });
            i = rects.length; break;
          }
        }
      }
      if (mixed.length >= 20) break;
    }
    if (mixed.length) add("BAS-14", "warn", "Controls of different heights side by side: give a row of controls one height.", mixed);

    // FRM-18: a form narrower than its column or card, with empty space beside its fields. A
    // form centred in its column (a lone sign-in form) is left alone.
    const narrowForms = [];
    const COLUMN = "main,section,article,aside,[role='main'],[role='region'],dialog,[role='dialog']";
    const scrollX0 = window.scrollX, scrollY0 = window.scrollY;
    const seenForms = new Set();
    const formFields = [...doc.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]),select,textarea')]
      .filter((el) => visible(el) && !hiddenA11y(el) && !tiny(el) && !el.closest("table,[role='grid'],[role='toolbar'],[role='search'],nav,header"));
    for (const field of formFields.slice(0, 60)) {
      // Real forms only: a form or fieldset with two fields or more. A lone search box may keep its own width.
      const form = field.closest("form,fieldset");
      if (!form || seenForms.has(form)) continue;
      seenForms.add(form);
      if (form.matches("[role=search]") || formFields.filter((x) => form.contains(x)).length < 2) continue;
      let column = null;
      for (let p = form.parentElement; p && p !== doc.body; p = p.parentElement) {
        if (p.matches(COLUMN) || surface(cs(p))) { column = p; break; }
      }
      if (!column) continue;
      const cr = column.getBoundingClientRect(), csx = cs(column);
      const left = cr.left + parseFloat(csx.borderLeftWidth) + parseFloat(csx.paddingLeft);
      const right = cr.right - parseFloat(csx.borderRightWidth) - parseFloat(csx.paddingRight);
      const fr = form.getBoundingClientRect();
      const gapR = right - fr.right, gapL = fr.left - left;
      if (gapR <= 48 || Math.abs(gapR - gapL) <= 16) continue; // fills the column, or sits centred in it
      field.scrollIntoView({ block: "center", inline: "nearest" });
      const r = field.getBoundingClientRect();
      const x = Math.min(right - 8, r.right + (right - r.right) / 2), y = r.top + r.height / 2;
      // Skip fixed and sticky layers (a save bar at the bottom): look at what lies under them.
      const floats = (el) => { for (let e = el; e && e !== doc.body; e = e.parentElement) { if (/fixed|sticky/.test(cs(e).position)) return true; } return false; };
      const hit = doc.elementsFromPoint(x, y).find((el) => !floats(el));
      if (hit && (hit === column || hit.contains(field))) {
        narrowForms.push({ el: form, note: `${Math.round(gapR)}px empty beside the fields inside ${sel(column).split(" > ").pop()}` });
      }
    }
    window.scrollTo(scrollX0, scrollY0);
    if (narrowForms.length) add("FRM-18", "warn", "The form is narrower than its column or card and leaves empty space beside the fields: let the form fill the column, and narrow the column or card instead.", narrowForms);

    // LAY-17: media query widths off the project's breakpoint scale. Known scales (Tailwind,
    // Bootstrap) and a scale the page declares as --breakpoint-* custom properties pass.
    // Cross-origin sheets cannot be read and are skipped; height, print and prefers-* are ignored.
    {
      const toPx = (n, unit) => (unit === "px" ? +n : +n * 16);
      const scale = [640, 768, 1024, 1280, 1536, 576, 992, 1200, 1400];
      const declared = [];
      const readVar = (name, value) => {
        if (!/^--breakpoint/.test(name)) return;
        const m = String(value).trim().match(/^([\d.]+)(px|rem|em)$/);
        if (m) declared.push(toPx(m[1], m[2]));
      };
      const widths = new Map();
      const walkMedia = (rules, where) => {
        for (const rule of rules) {
          if (rule.style && /(^|,)\s*(:root|html)(?=[\s,.:[]|$)/.test(rule.selectorText || "")) {
            for (const name of rule.style) readVar(name, rule.style.getPropertyValue(name));
          }
          if (typeof CSSMediaRule !== "undefined" && rule instanceof CSSMediaRule) {
            const text = rule.media.mediaText;
            if (!/\bprint\b/.test(text)) {
              const re = /(?:(?:min|max)-width\s*:\s*([\d.]+)(px|rem|em))|(?:\bwidth\s*[<>]=?\s*([\d.]+)(px|rem|em))|(?:([\d.]+)(px|rem|em)\s*[<>]=?\s*width\b)/g;
              let m;
              while ((m = re.exec(text))) {
                const px = toPx(m[1] || m[3] || m[5], m[2] || m[4] || m[6]);
                const key = Math.round(px);
                if (!widths.has(key)) widths.set(key, `@media ${text}${where}`);
              }
            }
          }
          if (rule.cssRules) walkMedia(rule.cssRules, where);
        }
      };
      for (const sheet of doc.styleSheets) {
        try { walkMedia(sheet.cssRules, sheet.href ? ` (${sheet.href.split("/").pop()})` : ""); } catch {}
      }
      for (const name of root.style) readVar(name, root.style.getPropertyValue(name));
      const allowed = declared.length ? declared : scale;
      // 639.98px, 767px and 768px are the same breakpoint written as max- or min-width.
      const off = [...widths.entries()].filter(([px]) => !allowed.some((s) => Math.abs(px - s) <= 1.5));
      if (off.length) {
        add("LAY-17", "warn", `Breakpoints off the ${declared.length ? "declared --breakpoint-*" : "standard"} scale (${off.map(([px]) => px + "px").join(", ")}): use 40, 48, 64, 80, 96rem (Tailwind's sm–2xl) or the project's own scale.`,
          off.slice(0, 10).map(([, note]) => ({ el: root, note })));
      }
    }

    // FRM-21: field text that starts at another distance from its visible box than the other fields.
    {
      const insets = [];
      for (const el of doc.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="submit"]):not([type="button"]),select,textarea')) {
        if (!visible(el) || hiddenA11y(el) || tiny(el)) continue;
        const s = cs(el);
        const own = ["Top", "Right", "Bottom", "Left"].some((k) => parseFloat(s[`border${k}Width`]) > 0);
        let box = el;
        if (!own && el.parentElement && parseFloat(cs(el.parentElement).borderLeftWidth) > 0) box = el.parentElement;
        if (!own && box === el) continue;
        const textStart = el.getBoundingClientRect().left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft);
        insets.push({ el, inset: Math.round(textStart - box.getBoundingClientRect().left) });
      }
      if (insets.length >= 2) {
        const counts = new Map();
        for (const x of insets) counts.set(x.inset, (counts.get(x.inset) || 0) + 1);
        const common = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
        const odd = insets.filter((x) => Math.abs(x.inset - common) > 2).map((x) => ({ el: x.el, note: `text starts ${x.inset}px in, the other fields ${common}px` }));
        if (odd.length && counts.get(common) > 1) add("FRM-21", "warn", "Field text starts at a different distance from its box than the other fields (often doubled padding on a wrapped field): give the padding to the wrapper or to the input, not both.", odd);
      }
    }

    // FRM-19: a styled select that keeps the browser's arrow.
    const nativeArrow = [];
    for (const el of doc.querySelectorAll("select:not([multiple]):not([size])")) {
      if (!visible(el) || hiddenA11y(el) || el.size > 1) continue;
      const s = cs(el);
      const appearance = s.appearance || s.webkitAppearance || "";
      if (appearance === "none") continue;
      const styled = parseFloat(s.borderTopLeftRadius) > 0 || parseFloat(s.paddingLeft) >= 8 || s.borderTopStyle !== "solid" || parseFloat(s.borderTopWidth) !== 1;
      if (styled) nativeArrow.push({ el, note: `appearance: ${appearance || "auto"}` });
    }
    if (nativeArrow.length) add("FRM-19", "warn", "A styled select keeps the browser's arrow, which ignores the padding and sits against the edge: use appearance: none and draw the chevron at the same distance as the text padding.", nativeArrow);

    // LAY-19: a centred content column with header (or footer) content at another left edge.
    // Only when <main> sits centred with room on both sides: app shells with a sidebar are left alone.
    {
      const mainEl = doc.querySelector("main,[role='main']");
      if (mainEl && visible(mainEl)) {
        const mr = mainEl.getBoundingClientRect(), ms = cs(mainEl);
        const contentLeft = mr.left + parseFloat(ms.borderLeftWidth) + parseFloat(ms.paddingLeft);
        const gapL = mr.left, gapR = W - mr.right;
        if (gapL > 48 && Math.abs(gapL - gapR) <= 16) {
          const offEdge = [];
          for (const bar of doc.querySelectorAll("body > header, body > footer, [role='banner'], [role='contentinfo']")) {
            if (!visible(bar) || mainEl.contains(bar) || bar.contains(mainEl)) continue;
            let first = null;
            for (const el of bar.querySelectorAll("*")) {
              if (!visible(el) || tiny(el)) continue;
              if (ownText(el) || el.matches("img,svg,picture,a,button,input")) { first = el; break; }
            }
            if (!first) continue;
            // A bar with its own box (a fill or a border, narrower than the screen) lines up by its edge
            // with the content's boxes; an open header lines up by its text.
            const bb = bar.getBoundingClientRect();
            const boxed = surface(cs(bar)) && bb.width < W - 8;
            const left = boxed ? bb.left : first.getBoundingClientRect().left;
            if (Math.abs(left - contentLeft) > 8) {
              offEdge.push({ el: first, note: `starts at ${Math.round(left)}px, the content at ${Math.round(contentLeft)}px` });
            }
          }
          if (offEdge.length) add("LAY-19", "warn", "Header or footer content does not line up with the centred content column: put it in the same column (the background may stay full width).", offEdge);
        }
      }
    }

    /* ================================================== marketing pages (MKT-01 … MKT-07) */
    {
      const imgs = [...doc.querySelectorAll("img")].filter((el) => visible(el) && !hiddenA11y(el));
      const bigImg = (el) => { const r = el.getBoundingClientRect(); return r.width >= 48 && r.height >= 48; };

      // MKT-01: an image with no reserved size.
      const unsized = imgs.filter((el) => bigImg(el) && !(el.hasAttribute("width") && el.hasAttribute("height")) && cs(el).aspectRatio === "auto")
        .slice(0, 20);
      if (unsized.length) add("MKT-01", "warn", "Images without width and height (or aspect-ratio): the page jumps as they load. Give every image its size.", unsized);

      // MKT-02: a lazy image in the first screen.
      const lazyHero = imgs.filter((el) => el.loading === "lazy" && el.getBoundingClientRect().top + window.scrollY < H && bigImg(el));
      if (lazyHero.length) add("MKT-02", "warn", "An image in the first screen is lazy-loaded, so it arrives last: load it at once (no loading=\"lazy\", fetchpriority=\"high\" on the main one).", lazyHero);

      // MKT-03: sections with different vertical spacing.
      const sectionParent = doc.querySelector("main") || doc.body;
      const sections = [...sectionParent.children].filter((el) => el.matches("section,article,div,aside,footer,header") && visible(el) && el.getBoundingClientRect().height > 120);
      if (sections.length >= 3) {
        const gaps = sections.map((el) => {
          const s = cs(el);
          return { el, v: Math.round((parseFloat(s.paddingTop) + parseFloat(s.marginTop)) / 4) * 4 };
        }).filter((x) => x.v >= 32);
        const distinct = [...new Set(gaps.map((x) => x.v))];
        if (distinct.length > 2) {
          add("MKT-03", "warn", `Sections use ${distinct.length} different top spacings (${distinct.sort((a, b) => a - b).map((v) => v + "px").join(", ")}): give every section the same rhythm, with at most one tighter variant.`,
            distinct.map((v) => ({ el: gaps.find((x) => x.v === v).el, note: `${v}px` })));
        }
      }

      // MKT-04: on a phone, the hero's primary action below the first screen.
      if (W < 600) {
        const h1 = [...doc.querySelectorAll("h1")].find((el) => visible(el));
        if (h1) {
          // The hero is the h1's own section or header; an h1 straight in <main> is an app page.
          const hero = h1.closest("section,header,[class*='hero']");
          const action = hero && hero !== doc.body && [...hero.querySelectorAll("a[href],button")].find((el) => visible(el) && surface(cs(el)) && !el.closest("nav"));
          if (action) {
            const bottom = action.getBoundingClientRect().bottom + window.scrollY;
            if (bottom > H) add("MKT-04", "warn", `The primary action sits below the first screen on a phone (${Math.round(bottom)}px down, the screen is ${H}px): tighten the hero so title, sentence and action fit.`, [action]);
          }
        }
      }

      // MKT-05: anchor targets that land under a sticky or fixed header.
      const bars = [...doc.querySelectorAll("body > *, header, nav")].filter((el) => {
        const s = cs(el);
        return /sticky|fixed/.test(s.position) && parseFloat(s.top) <= 1 && visible(el) && el.getBoundingClientRect().top <= 1 && el.getBoundingClientRect().width >= W * 0.6;
      });
      if (bars.length) {
        const barH = Math.max(...bars.map((el) => el.getBoundingClientRect().bottom));
        const pad = parseFloat(cs(root).scrollPaddingTop) || 0;
        const hidden = [];
        for (const a of doc.querySelectorAll('a[href^="#"]')) {
          const id = decodeURIComponent(a.getAttribute("href").slice(1));
          const t = id && doc.getElementById(id);
          if (!t || hidden.some((x) => x.el === t)) continue;
          const room = Math.max(pad, parseFloat(cs(t).scrollMarginTop) || 0);
          if (room < barH - 1) hidden.push({ el: t, note: `${Math.round(room)}px of room under a ${Math.round(barH)}px header` });
          if (hidden.length >= 10) break;
        }
        if (hidden.length) add("MKT-05", "warn", "In-page links scroll their target under the sticky header: add scroll-margin-top (or scroll-padding-top on html) of at least the header's height.", hidden);
      }

      // MKT-06: many nav links wrapping into rows on a phone.
      if (W < 600) {
        for (const nav of doc.querySelectorAll("header nav, body > nav, [role='banner'] nav")) {
          const links = [...nav.querySelectorAll("a[href]")].filter((el) => visible(el) && !tiny(el));
          if (links.length < 5) continue;
          const rows = new Set(links.map((el) => Math.round(el.getBoundingClientRect().top / 4)));
          if (rows.size >= 2) add("MKT-06", "warn", `${links.length} navigation links wrap into ${rows.size} rows on a phone: fold them into a menu button.`, [nav]);
        }
      }

      // MKT-07: images far larger than shown.
      const heavy = imgs.filter((el) => {
        const r = el.getBoundingClientRect();
        return el.complete && el.naturalWidth > 0 && r.width >= 48 && el.naturalWidth > Math.max(r.width * 2.5, 800) && !el.srcset;
      }).map((el) => ({ el, note: `${el.naturalWidth}px file shown at ${Math.round(el.getBoundingClientRect().width)}px` })).slice(0, 10);
      if (heavy.length) add("MKT-07", "warn", "Images far larger than they are shown: serve about twice the displayed width, with srcset and sizes for several widths.", heavy);
    }

    // LAY-20: a block with visible edges (a border, a fill, dividers, boxed children) that is
    // narrower than its column on one side only, leaving an empty strip beside it.
    {
      const pinned = [];
      const floatsL = (el) => { for (let e = el; e && e !== doc.body; e = e.parentElement) { if (/fixed|sticky/.test(cs(e).position)) return true; } return false; };
      const hasEdges = (el) => {
        if (surface(cs(el))) return true;
        const w = el.getBoundingClientRect().width;
        let n = 0;
        for (const d of el.querySelectorAll("*")) {
          if (++n > 60) break;
          const ds = cs(d), dr = d.getBoundingClientRect();
          if (dr.width < w * 0.8) { if (surface(ds) && dr.height > 40 && d.parentElement === el) return true; continue; }
          if (parseFloat(ds.borderTopWidth) > 0 || parseFloat(ds.borderBottomWidth) > 0 || surface(ds)) return true;
        }
        return false;
      };
      for (const el of all) {
        if (pinned.length >= 10) break;
        if (pinned.some((p) => p.el.contains(el))) continue;
        if (el.matches("nav,header,footer,table,form,fieldset,button,a,input,select,textarea,label,img,svg,picture,video,p,h1,h2,h3,h4,h5,h6,li,span")) continue;
        if (el.closest("nav,header,footer,table,form,button,a,[role='dialog'],dialog")) continue;
        const parent = el.parentElement;
        if (!parent || parent === doc.body || !visible(el)) continue;
        const er = el.getBoundingClientRect();
        if (er.width < 240 || er.height < 80) continue;
        const pr = parent.getBoundingClientRect(), ps = cs(parent);
        const left = pr.left + parseFloat(ps.borderLeftWidth) + parseFloat(ps.paddingLeft);
        const right = pr.right - parseFloat(ps.borderRightWidth) - parseFloat(ps.paddingRight);
        const gapL = er.left - left, gapR = right - er.right;
        if (gapR < 120 || gapL > 16) continue;
        if (!hasEdges(el)) continue;
        if (er.top < 0 || er.top > H - 40) el.scrollIntoView({ block: "center" });
        // Empty only if every sample across the strip (four across, three down) lands on the column itself.
        const r2 = el.getBoundingClientRect();
        const ys = [0.2, 0.5, 0.8].map((k) => r2.top + Math.min(r2.height * k, H - 1)).filter((y) => y >= 0 && y < H);
        let empty = ys.length > 0;
        for (const k of [0.15, 0.4, 0.65, 0.9]) {
          for (const y of ys) {
            const hit = doc.elementsFromPoint(r2.right + gapR * k, y).find((h) => !floatsL(h));
            if (!hit || !(hit === parent || hit.contains(parent))) { empty = false; break; }
          }
          if (!empty) break;
        }
        if (empty) pinned.push({ el, note: `${Math.round(gapR)}px empty beside it in ${sel(parent).split(" > ").pop()}` });
      }
      window.scrollTo(0, 0);
      if (pinned.length) add("LAY-20", "warn", "A block with visible edges is narrower than its column on one side only, leaving an empty strip: let it fill the column, or centre it with its title.", pinned);
    }

    // LAY-21: how many content widths the sections of the page use.
    {
      const sectionsL = [...(doc.querySelector("main") || doc.body).querySelectorAll(":scope > section, :scope > div > section, :scope > div, :scope > article")]
        .filter((el) => visible(el) && el.getBoundingClientRect().height > 120);
      const widths = new Map();
      for (const sec of sectionsL) {
        let best = null;
        for (const el of [sec, ...sec.querySelectorAll("*")]) {
          if (el.matches("h1,h2,h3,p,span,a,button,svg,img,li,summary") || !visible(el)) continue;
          const b = el.getBoundingClientRect();
          if (b.width < 400 || b.height < 80) continue;
          const s2 = cs(el);
          if (b.width > W - 64 && surface(s2)) continue; // a full-width band or panel: its frame, not content
          const block = surface(s2) || (/grid|flex/.test(s2.display) && el.children.length >= 2) || el.querySelector(":scope > details");
          if (!block) continue;
          if (!best || b.width > best.w) best = { el, w: Math.round(b.width / 8) * 8 };
        }
        if (best && !widths.has(best.w)) widths.set(best.w, best.el);
      }
      if (widths.size > 2) add("LAY-21", "warn", `Sections use ${widths.size} content widths (${[...widths.keys()].sort((a, b) => b - a).map((w) => w + "px").join(", ")}): put every section's content in one container, and only reading text and lists in a narrow width.`,
        [...widths.entries()].map(([w, el]) => ({ el, note: `${w}px` })));
    }

    // MKT-11: a large image with no title near it.
    {
      const bare = [];
      const titles = [...doc.querySelectorAll("h1,h2,h3,figcaption")].filter((t) => visible(t));
      for (const img of doc.querySelectorAll("img,picture > img,video")) {
        if (!visible(img) || hiddenA11y(img) || img.closest("header,footer,nav")) continue;
        const ir = img.getBoundingClientRect();
        if (ir.width < 480 || ir.height < 240) continue;
        const near = titles.some((t) => {
          const tr = t.getBoundingClientRect();
          const above = ir.top - tr.bottom >= -1 && ir.top - tr.bottom <= 240 && tr.left < ir.right && tr.right > ir.left;
          const beside = tr.top < ir.bottom && tr.bottom > ir.top;
          return above || beside || (t.localName === "figcaption" && img.closest("figure")?.contains(t));
        });
        if (!near) bare.push({ el: img, note: "no title within 240px above or beside it" });
        if (bare.length >= 6) break;
      }
      if (bare.length) add("MKT-11", "warn", "A large image or screenshot has no title near it: give it a short title and one sentence that say what it shows.", bare);
    }

    /* ================================================== icons (ICO-01, ICO-02, ICO-03) */
    {
      const icons = [...doc.querySelectorAll("svg")].filter((el) => {
        if (!visible(el)) return false;
        const b = el.getBoundingClientRect();
        return b.width >= 8 && b.width <= 48 && b.height >= 8 && b.height <= 48;
      });
      // ICO-01: several stroke widths among line icons, or an icon font.
      const strokes = new Map();
      for (const svg of icons) {
        const shape = svg.querySelector("path,circle,rect,line,polyline,polygon,ellipse");
        if (!shape) continue;
        const sw = cs(shape).stroke !== "none" ? parseFloat(cs(shape).strokeWidth) : 0;
        if (sw > 0) { const k = Math.round(sw * 4) / 4; if (!strokes.has(k)) strokes.set(k, svg); }
      }
      if (strokes.size > 2) add("ICO-01", "warn", `Icons use ${strokes.size} stroke widths (${[...strokes.keys()].join(", ")}): use one icon set with one stroke.`, [...strokes.entries()].map(([k, el]) => ({ el, note: `stroke ${k}` })));
      const fontIcons = all.filter((el) => /font ?awesome|material (icons|symbols)|icomoon|glyphicons/i.test(cs(el).fontFamily) && visible(el)).slice(0, 5);
      if (fontIcons.length) add("ICO-01", "warn", "An icon font is in use: use inline SVG icons from one set.", fontIcons);

      // ICO-02: an icon far larger or smaller than the text beside it.
      const offSize = [];
      for (const svg of icons) {
        const host = svg.parentElement;
        if (!host || host.closest("button,a,[role='button']") && !ownText(host)) continue;
        if (!ownText(host) && ![...host.children].some((c) => c !== svg && ownText(c))) continue;
        const fs2 = parseFloat(cs(host).fontSize);
        const h = svg.getBoundingClientRect().height;
        if (h > fs2 * 1.75 || h < fs2 * 0.75) offSize.push({ el: svg, note: `${Math.round(h)}px icon beside ${Math.round(fs2)}px text` });
        if (offSize.length >= 10) break;
      }
      if (offSize.length) add("ICO-02", "warn", "Icons out of scale with their text: about 16px beside 14px text, 20px beside 16–20px titles.", offSize);

      // ICO-03: a colored tile, circle or gradient square holding an icon (or nothing) beside a title.
      const tiles = [];
      for (const el of all) {
        if (tiles.length >= 10) break;
        if (!visible(el) || el.closest("button,a,nav,header,footer") || ownText(el)) continue;
        const b = el.getBoundingClientRect();
        if (b.width < 28 || b.width > 96 || Math.abs(b.width - b.height) > 4) continue;
        const kids = [...el.children];
        if (kids.length > 1 || (kids.length === 1 && kids[0].localName !== "svg")) continue;
        const s2 = cs(el);
        const fill = (parseColor(s2.backgroundColor) || [0, 0, 0, 0])[3] > 0.05 || /gradient/.test(s2.backgroundImage);
        if (!fill || el.matches("img,input,select,textarea,video,canvas,[role='img'],[aria-label]")) continue;
        const near = el.parentElement && [...el.parentElement.querySelectorAll("h2,h3,h4,strong")].some((h) => visible(h) && !el.contains(h));
        if (near) tiles.push({ el, note: `${Math.round(b.width)}px tile` });
      }
      if (tiles.length >= 2) add("ICO-03", "warn", "Icons sit in colored tiles or gradient squares beside titles: drop the tile and set a small line icon inline before the title, in the text color.", tiles);
    }

    /* ================================================== near-miss edges, one axis, hero lines */
    {
      const textLeft = (el) => {
        for (const n of el.childNodes) {
          if (n.nodeType === 3 && n.textContent.trim()) { const rg = doc.createRange(); rg.selectNodeContents(n); const b = rg.getBoundingClientRect(); if (b.width) return b.left; }
          if (n.nodeType === 1 && visible(n)) { const v = textLeft(n); if (v !== null) return v; }
        }
        return null;
      };
      const near = (a, b2, max) => { const d = Math.abs(a - b2); return d > 1.5 && d <= max; };

      // BAS-12 (text): a table's first column, list items or a nav row almost lined up with the title above.
      const offText = [];
      for (const h of doc.querySelectorAll("h1,h2,h3")) {
        if (!visible(h) || offText.length >= 12) continue;
        const box = h.parentElement;
        if (!box || box === doc.body) continue;
        const hl = textLeft(h);
        if (hl === null) continue;
        const bxr = box.getBoundingClientRect(), bxs = cs(box);
        if (cs(h).textAlign === "center" || hl - (bxr.left + parseFloat(bxs.paddingLeft)) > 24) continue; // a centred title has no start edge to follow
        for (const el of box.querySelectorAll("tr > :first-child, li, label, summary")) {
          if (!visible(el) || el.contains(h)) continue;
          const tl = textLeft(el);
          if (tl !== null && near(tl, hl, 12)) { offText.push({ el, note: `text starts ${Math.round(tl - hl)}px from the title's edge` }); break; }
        }
      }
      for (const bar of doc.querySelectorAll("header, [role='banner']")) {
        const brand = [...bar.querySelectorAll("a,span,strong,b,div")].find((el) => ownText(el) && visible(el));
        const firstLink = bar.querySelector("nav a");
        if (!brand || !firstLink || !visible(firstLink)) continue;
        const br = brand.getBoundingClientRect(), lr = firstLink.getBoundingClientRect();
        if (lr.top < br.bottom - 2) continue; // same row
        const a1 = textLeft(brand), a2 = surface(cs(firstLink)) ? lr.left : textLeft(firstLink); // a pill or tab lines up by its box
        if (a1 !== null && a2 !== null && near(a1, a2, 16)) offText.push({ el: firstLink, note: `nav row starts ${Math.round(a2 - a1)}px from the logo's edge` });
      }
      if (offText.length) add("BAS-12", "warn", "Text almost lines up with the title or logo above it, a few pixels off: line it up exactly (first table cells, list items and wrapped nav rows start at the same edge).", offText);

      // BAS-12 (boxes): stacked bars and cards whose outer edges are a few pixels apart.
      const boxes = all.filter((el) => visible(el) && !el.matches("input,select,textarea,button,a,label,img,svg") && cs(el).display !== "inline" && surface(cs(el)) && el.getBoundingClientRect().width >= W * 0.4 && el.getBoundingClientRect().height >= 32)
        .map((el) => {
          let up = el.parentElement;
          while (up && up !== doc.body && !surface(cs(up))) up = up.parentElement;
          return { el, b: el.getBoundingClientRect(), up };
        }).slice(0, 80);
      const offBox = [];
      for (let i = 0; i < boxes.length && offBox.length < 8; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const A = boxes[i], C = boxes[j];
          if (A.el.contains(C.el) || C.el.contains(A.el) || A.up !== C.up) continue; // compare boxes inside the same surface only
          if (!(C.b.top >= A.b.bottom - 1 || A.b.top >= C.b.bottom - 1)) continue; // side by side, not stacked
          if (near(A.b.left, C.b.left, 14) || near(A.b.right, C.b.right, 14)) { offBox.push({ el: C.el, note: `edges ${Math.round(Math.abs(A.b.left - C.b.left))}px / ${Math.round(Math.abs(A.b.right - C.b.right))}px from the box above` }); break; }
        }
      }
      if (offBox.length) add("BAS-12", "warn", "Stacked bars or cards have edges a few pixels apart: give them the same outer edges.", offBox);

      // LAY-22: section titles mixed between centred and start-aligned.
      const centred = [], start = [];
      for (const h of doc.querySelectorAll("main h2")) {
        if (!visible(h) || h.closest("header,footer,nav,aside,[role='dialog']")) continue;
        const sec = h.closest("section,article") || h.parentElement;
        const sr = sec.getBoundingClientRect(), ss = cs(sec);
        const left = sr.left + parseFloat(ss.paddingLeft), right = sr.right - parseFloat(ss.paddingRight);
        const rg = doc.createRange(); rg.selectNodeContents(h); const tb = rg.getBoundingClientRect();
        if (!tb.width || right - left < 400) continue;
        const mid = (tb.left + tb.right) / 2;
        if (Math.abs(mid - (left + right) / 2) < 12 && tb.left - left > 32) centred.push(h);
        else if (tb.left - left < 24) start.push(h);
      }
      if (centred.length && start.length) add("LAY-22", "warn", `Section titles mix two axes (${centred.length} centred, ${start.length} start-aligned): align them all the same way.`,
        [...centred.slice(0, 3).map((el) => ({ el, note: "centred" })), ...start.slice(0, 3).map((el) => ({ el, note: "start-aligned" }))]);

      // MKT-12: a hero title on more than three lines at desktop width.
      if (W >= 1200) {
        const h1 = [...doc.querySelectorAll("h1")].find((el) => visible(el) && el.closest("section,header,[class*='hero'],main"));
        if (h1) {
          const lh = parseFloat(cs(h1).lineHeight) || parseFloat(cs(h1).fontSize) * 1.2;
          const lines = Math.round(h1.getBoundingClientRect().height / lh);
          if (lines > 3) add("MKT-12", "warn", `The hero title takes ${lines} lines on a desktop screen: widen its column or lower its size so it fits in three.`, [h1]);
        }
      }
    }

    /* ================================================== radius follows the theme (THM-02, THM-03) */
    // Change the theme's radius variable to 0 and to 24px for a moment; a control whose corners
    // stay the same does not follow the theme.
    const radiusVars = new Set();
    const walkRules = (rules) => {
      for (const rule of rules) {
        if (rule.style && /(^|,)\s*(:root|html)(?=[\s,.:[]|$)/.test(rule.selectorText || "")) {
          for (const name of rule.style) if (name.startsWith("--") && /radius/i.test(name)) radiusVars.add(name);
        }
        if (rule.cssRules) walkRules(rule.cssRules);
      }
    };
    for (const sheet of doc.styleSheets) { try { walkRules(sheet.cssRules); } catch {} }
    for (const name of root.style) if (name.startsWith("--") && /radius/i.test(name)) radiusVars.add(name);
    if (!radiusVars.size) {
      notes.push("THM-02, THM-03 not checked: no radius custom property (like --radius) on :root.");
    } else {
      const probeVars = radiusVars.has("--radius") ? ["--radius"] : [...radiusVars];
      const controls = [...doc.querySelectorAll('button,input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]):not([type="color"]),select,textarea,[role="button"],[role="tab"]')]
        .filter((el) => visible(el) && !tiny(el) && surface(cs(el))).slice(0, 200);
      if (controls.length) {
        const freeze2 = doc.createElement("style");
        freeze2.textContent = "*,*::before,*::after{transition:none!important}";
        doc.head.appendChild(freeze2);
        const saved = probeVars.map((v) => [v, root.style.getPropertyValue(v), root.style.getPropertyPriority(v)]);
        const read = () => controls.map((el) => {
          const s2 = cs(el), r = el.getBoundingClientRect();
          return { r: s2.borderTopLeftRadius.includes("%") ? NaN : parseFloat(s2.borderTopLeftRadius), w: r.width, h: r.height };
        });
        for (const v of probeVars) root.style.setProperty(v, "0px", "important");
        const at0 = read();
        for (const v of probeVars) root.style.setProperty(v, "24px", "important");
        const at24 = read();
        for (const [v, val, pri] of saved) { if (val) root.style.setProperty(v, val, pri); else root.style.removeProperty(v); }
        freeze2.remove();
        const fixedR = [], pills = [];
        controls.forEach((el, i) => {
          const a = at0[i], b = at24[i];
          if (Number.isNaN(a.r) || Number.isNaN(b.r) || Math.abs(a.w - a.h) <= 2) return; // circles (avatars, dots) may stay round
          const half = Math.min(a.w, a.h) / 2;
          const ra = Math.min(a.r, half), rb = Math.min(b.r, half);
          if (Math.abs(ra - rb) > 0.5) return; // follows the theme
          if (ra >= half - 1) pills.push({ el, note: `stays a full pill with ${probeVars[0]} at 0 and 24px` });
          else if (ra > 0) fixedR.push({ el, note: `stays ${ra.toFixed(1)}px with ${probeVars[0]} at 0 and 24px` });
        });
        if (fixedR.length) add("THM-02", "warn", "Corners ignore the theme radius: use the radius tokens or a formula on the radius variable.", fixedR);
        if (pills.length) add("THM-03", "warn", "A forced full pill ignores the theme radius: scale the pill with the radius variable.", pills);
      }
    }

    return JSON.stringify({ width: W, height: H, scrollWidth: scrollW, findings, notes, focusSuspects, composites });
  })();
}
