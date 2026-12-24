// In-page measurement for extract.mjs. Sent to the browser as source text, so it must be
// self-contained. It reads computed styles, not the page's CSS source: what people see.
export function measurePage() {
  const doc = document, root = doc.documentElement, W = root.clientWidth, H = window.innerHeight;
  const cs = (el) => getComputedStyle(el);
  const visible = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const SKIP = new Set(["script", "style", "template", "noscript", "head", "meta", "link", "br", "svg", "path"]);
  const all = [];
  const walker = doc.createTreeWalker(doc.body || root, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (SKIP.has(n.localName) || n.closest("svg") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode() && all.length < 6000) all.push(walker.currentNode);
  const vis = all.filter(visible);

  // colors
  const canvas = doc.createElement("canvas"); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgba = (str) => {
    const m = str.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]];
    if (!ctx || str === "transparent") return [0, 0, 0, 0];
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#010203"; ctx.fillStyle = str; ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
  };
  const hex = ([r, g, b]) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const sat = ([r, g, b]) => { const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255; const l = (mx + mn) / 2; return mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)); };
  const tally = () => { const m = new Map(); return { add: (k, w) => k && m.set(k, (m.get(k) || 0) + w), top: (n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, weight]) => ({ value, weight: Math.round(weight) })) }; };

  const pageBg = (() => {
    for (const el of [doc.body, root]) { const c = rgba(cs(el).backgroundColor); if (c[3] > 0.5) return hex(c); }
    return "#ffffff";
  })();
  const surfaces = tally(), texts = tally(), borders = tally(), accents = tally(), fills = tally();
  const ownText = (el) => [...el.childNodes].reduce((n, c) => n + (c.nodeType === 3 ? c.textContent.trim().length : 0), 0);
  const isAction = (el) => el.matches('button,[role="button"],a[href],input[type="submit"],input[type="button"]');
  for (const el of vis) {
    const s = cs(el), r = el.getBoundingClientRect();
    const bg = rgba(s.backgroundColor);
    if (bg[3] > 0.5 && hex(bg) !== pageBg) {
      const area = Math.min(r.width, W) * Math.min(r.height, H * 3);
      if (isAction(el)) fills.add(hex(bg), 1);
      else if (area > W * H * 0.01) surfaces.add(hex(bg), area / 1000);
      if (sat(bg) > 0.3 && isAction(el)) accents.add(hex(bg), 2);
    }
    const n = ownText(el);
    if (n) {
      const c = rgba(s.color);
      if (c[3] > 0.5) texts.add(hex(c), n);
      if (sat(c) > 0.3 && c[3] > 0.5) accents.add(hex(c), el.matches("a[href]") ? 2 : 1);
      if (/gradient/.test(s.backgroundImage) && /text/.test(s.webkitBackgroundClip || s.backgroundClip || "")) {
        for (const m of s.backgroundImage.matchAll(/rgba?\([^)]*\)/g)) { const g = rgba(m[0]); if (sat(g) > 0.3) accents.add(hex(g), 3); }
      }
    }
    const bw = parseFloat(s.borderTopWidth) || parseFloat(s.borderBottomWidth);
    if (bw >= 1 && s.borderTopStyle !== "none") { const c = rgba(s.borderTopColor); if (c[3] > 0.3) borders.add(hex(c), el.matches("input,select,textarea") ? 3 : 1); }
  }

  // type
  const bodyFont = tally(), headFont = tally(), sizes = tally(), weights = tally(), lines = tally();
  for (const el of vis) {
    const n = ownText(el); if (!n) continue;
    const s = cs(el), fam = s.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    if (el.matches("h1,h2,h3")) headFont.add(fam, n); else bodyFont.add(fam, n);
    sizes.add(String(Math.round(parseFloat(s.fontSize))), n);
    weights.add(s.fontWeight, n);
    if (!el.matches("h1,h2,h3") && parseFloat(s.lineHeight)) lines.add((parseFloat(s.lineHeight) / parseFloat(s.fontSize)).toFixed(2), n);
  }
  const heading = (sel) => {
    const h = [...doc.querySelectorAll(sel)].find(visible); if (!h) return null;
    const s = cs(h), r = h.getBoundingClientRect();
    const fs = parseFloat(s.fontSize);
    return { size: Math.round(fs), weight: s.fontWeight, lineHeight: +(parseFloat(s.lineHeight) / fs || 1.2).toFixed(2),
      letterSpacing: s.letterSpacing === "normal" ? "0" : (parseFloat(s.letterSpacing) / fs).toFixed(3) + "em",
      align: s.textAlign, family: s.fontFamily.split(",")[0].replace(/["']/g, "").trim(), lines: Math.round(r.height / (parseFloat(s.lineHeight) || fs * 1.2)) };
  };

  // shape, depth, space, motion
  const ctrlRadius = tally(), cardRadius = tally(), shadows = tally(), space = tally(), durations = tally(), easings = tally();
  for (const el of vis) {
    const s = cs(el), r = el.getBoundingClientRect();
    const rad = parseFloat(s.borderTopLeftRadius);
    const boxed = rgba(s.backgroundColor)[3] > 0.5 || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none";
    if (boxed && !Number.isNaN(rad)) {
      if (el.matches('button,input,select,textarea,[role="button"]') || (el.matches("a[href]") && r.height <= 56)) ctrlRadius.add(rad >= r.height / 2 - 1 ? "pill" : String(Math.round(rad)), 1);
      else if (r.width >= 200 && r.height >= 80 && r.height < 900 && r.width < W - 32 && !el.matches("header,footer,main,section,nav")) {
        const allSides = ["Top", "Right", "Bottom", "Left"].every((k) => parseFloat(s["border" + k + "Width"]) > 0);
        if (allSides || rgba(s.backgroundColor)[3] > 0.5 || s.boxShadow !== "none") cardRadius.add(String(Math.round(rad)), 1);
      }
    }
    if (s.boxShadow !== "none") {
      // keep only the layers people can see (Tailwind writes empty rings as transparent shadows)
      const layers = s.boxShadow.replace(/\([^)]*\)/g, (x) => x.replace(/,/g, ";")).split(",").map((x) => x.trim().replace(/;/g, ","))
        .filter((x) => { const c = x.match(/rgba?\([^)]*\)/); return !(c && rgba(c[0])[3] === 0) && /[1-9]/.test(x.replace(/rgba?\([^)]*\)/, "")); });
      if (layers.length) shadows.add(layers.join(", "), 1);
    }
    for (const p of ["paddingTop", "paddingLeft", "rowGap", "columnGap"]) { const v = parseFloat(s[p]); if (v > 0) space.add(String(Math.round(v)), 1); }
    if (s.transitionDuration && s.transitionDuration !== "0s") { durations.add(s.transitionDuration.split(",")[0].trim(), 1); easings.add(s.transitionTimingFunction.replace(/\([^)]*\)/g, (x) => x.replace(/,/g, ";")).split(",")[0].trim().replace(/;/g, ","), 1); }
  }

  // layout: the widest centred column, section spacing, breakpoints
  const cols = tally();
  for (const el of vis) {
    const r = el.getBoundingClientRect();
    if (r.width < 480 || r.width > W - 32) continue;
    if (Math.abs(r.left - (W - r.right)) > 4 || cs(el).maxWidth === "none") continue;
    cols.add(String(Math.round(r.width)), r.height);
  }
  const column = cols.top(1)[0] ? +cols.top(1)[0].value : null;
  const sectionSpace = tally();
  for (const el of (doc.querySelector("main") || doc.body).children) {
    if (!visible(el) || el.getBoundingClientRect().height < 120) continue;
    const s = cs(el); sectionSpace.add(String(Math.round(parseFloat(s.paddingTop) + parseFloat(s.marginTop))), 1);
  }
  const bps = new Set();
  const walkMedia = (rules) => { for (const rule of rules) {
    if (typeof CSSMediaRule !== "undefined" && rule instanceof CSSMediaRule) {
      const re = /(?:(?:min|max)-width\s*:\s*([\d.]+)(px|rem|em))|(?:width\s*[<>]=?\s*([\d.]+)(px|rem|em))/g; let m;
      while ((m = re.exec(rule.media.mediaText))) { const v = +(m[1] || m[3]), u = m[2] || m[4]; bps.add(Math.round(u === "px" ? v : v * 16)); }
    }
    if (rule.cssRules) walkMedia(rule.cssRules);
  } };
  let unreadable = 0;
  for (const sh of doc.styleSheets) { try { walkMedia(sh.cssRules); } catch { unreadable++; } }

  return JSON.stringify({
    viewport: W,
    colors: { background: pageBg, surfaces: surfaces.top(3), text: texts.top(4), borders: borders.top(3), actionFills: fills.top(3), accents: accents.top(3) },
    type: { body: bodyFont.top(2), headings: headFont.top(2), sizes: sizes.top(8), weights: weights.top(4), bodyLineHeight: lines.top(2), h1: heading("h1"), h2: heading("h2") },
    shape: { controlRadius: ctrlRadius.top(3), cardRadius: cardRadius.top(3), shadows: shadows.top(3) },
    space: { values: space.top(10), sectionSpacing: sectionSpace.top(3), column },
    motion: { durations: durations.top(3), easings: easings.top(2) },
    breakpoints: [...bps].sort((a, b) => a - b), unreadableSheets: unreadable,
  });
}
