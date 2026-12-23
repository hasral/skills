// In-page functions for shoot.mjs. Each is sent as source text and called as
// `(${fn})(arg, (${helpers})())`, so it may only use its arguments and browser globals.
// They return JSON strings (or "ok") so every driver protocol carries them the same way.

// Rules shoot.mjs checks automatically (audit.mjs lists them as covered here).
export const SHOOT_COVERED = ["OVL-01"];

export function helpers() {
  const cs = (el) => getComputedStyle(el);
  const vis = (el) => {
    if (!el || !el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const textOf = (el) => String(el.innerText ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
  const label = (el) => {
    const t = el.getAttribute("aria-label") || textOf(el) || el.getAttribute("title") || "";
    return t.length > 40 ? t.slice(0, 39) + "…" : t;
  };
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
  const popups = () => {
    const list = [...document.querySelectorAll(
      '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],[role="tree"],dialog[open],[popover]')];
    return list.filter((el) => {
      if (el.hasAttribute("popover")) { try { if (!el.matches(":popover-open")) return false; } catch { return false; } }
      return vis(el);
    });
  };
  const triggers = (max) => {
    const found = [...document.querySelectorAll(
      '[aria-haspopup]:not([aria-haspopup="false"]),[aria-expanded="false"],summary,button[popovertarget],[data-state="closed"][aria-controls]')]
      .filter((el) => vis(el) && !el.closest(':disabled,[aria-disabled="true"],[inert],[aria-hidden="true"]'));
    return [...new Set(found)].slice(0, max);
  };
  const tick = () => Promise.race([
    new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    new Promise((r) => setTimeout(r, 100)),
  ]);
  return { cs, vis, textOf, label, sel, popups, triggers, tick };
}

// Find a target by CSS selector or "text=Label", scroll it into view, return its centre.
export function locate(target, h) {
  let el = null;
  if (target.startsWith("text=")) {
    const want = target.slice(5).trim().toLowerCase();
    el = [...document.querySelectorAll("button,a,summary,label,input,select,textarea,[role],[tabindex]")]
      .filter((e) => h.vis(e) && (h.textOf(e) || e.getAttribute("aria-label") || "").toLowerCase().includes(want))
      .sort((a, b) => h.textOf(a).length - h.textOf(b).length)[0] || null;
  } else {
    try { el = document.querySelector(target); } catch { return JSON.stringify({ found: false, reason: "invalid selector" }); }
  }
  if (!el) return JSON.stringify({ found: false, reason: "not found" });
  try { el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); } catch { el.scrollIntoView(); }
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  window.__uiSkillTarget = el;
  return JSON.stringify({
    found: true, x, y, label: h.label(el),
    covered: !!hit && hit !== el && !el.contains(hit) ? h.sel(hit) : null,
  });
}

export function markAnimations() {
  window.__uiSkillBefore = new Set(document.getAnimations ? document.getAnimations() : []);
  return "ok";
}

// Pause every animation the action started, so frames can be taken at exact times.
export function freeze(waitMs, h) {
  return (async () => {
    if (!document.getAnimations) return JSON.stringify({ count: 0, total: 0 });
    const before = window.__uiSkillBefore || new Set();
    const fresh = () => document.getAnimations().filter((a) => !before.has(a) && a.effect && a.playState !== "finished");
    const start = performance.now();
    let anims = fresh();
    while (!anims.length && performance.now() - start < waitMs) {
      await new Promise((r) => setTimeout(r, 16));
      anims = fresh();
    }
    if (anims.length) { await h.tick(); anims = fresh(); }
    const info = [];
    for (const a of anims) {
      a.pause();
      const t = a.effect.getComputedTiming();
      const end = Number.isFinite(t.endTime) ? t.endTime : (t.delay || 0) + (Number(t.duration) || 0);
      info.push({ a, end, infinite: t.iterations === Infinity });
    }
    window.__uiSkillFrozen = info;
    const finite = info.filter((i) => !i.infinite);
    const total = Math.max(0, ...(finite.length ? finite : info).map((i) => i.end));
    return JSON.stringify({ count: info.length, total: Math.round(total) });
  })();
}

export function seek(t, h) {
  return (async () => {
    for (const { a, end } of window.__uiSkillFrozen || []) {
      try { a.currentTime = Math.min(t, end); } catch {}
    }
    await h.tick();
    return "ok";
  })();
}

export function release() {
  for (const { a, infinite } of window.__uiSkillFrozen || []) {
    try { if (infinite) a.play(); else a.finish(); } catch {}
  }
  window.__uiSkillFrozen = [];
  return "ok";
}

export function countTriggers(max, h) {
  return JSON.stringify(h.triggers(max).map((el) => ({ label: h.label(el), selector: h.sel(el) })));
}

// Pick trigger i (same discovery order every load), remember the popups already open.
export function prepareTrigger(i, h) {
  const list = h.triggers(i + 1);
  const el = list[i];
  if (!el) return JSON.stringify({ found: false });
  try { el.scrollIntoView({ block: "center", behavior: "instant" }); } catch { el.scrollIntoView(); }
  window.__uiSkillTrigger = el;
  window.__uiSkillPopupsBefore = new Set(h.popups());
  const r = el.getBoundingClientRect();
  return JSON.stringify({ found: true, x: r.left + r.width / 2, y: r.top + r.height / 2, label: h.label(el), selector: h.sel(el) });
}

export function inspectOpen(_, h) {
  const W = document.documentElement.clientWidth, H = window.innerHeight;
  const trig = window.__uiSkillTrigger;
  const before = window.__uiSkillPopupsBefore || new Set();
  const opened = h.popups().filter((p) => !before.has(p));
  window.__uiSkillOpened = opened;
  const isDetails = trig && trig.localName === "summary";
  const expanded = !!trig && (trig.getAttribute("aria-expanded") === "true" || (isDetails && trig.parentElement && trig.parentElement.open));
  const findings = [];
  const node = (el, note) => ({ selector: h.sel(el), text: h.label(el), note: note || "" });
  const inFixed = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (h.cs(e).position === "fixed") return true; return false; };

  for (const p of opened) {
    const r = p.getBoundingClientRect();
    // Page coordinates: focusing an item may scroll the page sideways, hiding the overflow.
    const left = r.left + window.scrollX, right = r.right + window.scrollX;
    if (left < -1 || right > W + 1) {
      findings.push({ id: "OVL-04", level: "fail", message: "Popup opens past the side of the screen.", nodes: [node(p, `spans ${Math.round(left)} to ${Math.round(right)} in ${W}px`)] });
    } else if (r.bottom > H + 1 && inFixed(p) && p.scrollHeight <= p.clientHeight + 1) {
      findings.push({ id: "OVL-04", level: "warn", message: "A fixed popup runs past the bottom of the screen and cannot be scrolled.", nodes: [node(p, `bottom ${Math.round(r.bottom)} in ${H}px`)] });
    }
  }
  if (document.documentElement.scrollWidth > W + 1) {
    findings.push({ id: "LAY-02", level: "fail", message: "Page scrolls sideways while this is open.", nodes: [node(opened[0] || trig || document.documentElement, `${document.documentElement.scrollWidth}px in ${W}px`)] });
  }
  const modal = opened.find((p) => p.getAttribute("aria-modal") === "true" || (p.localName === "dialog" && (() => { try { return p.matches(":modal"); } catch { return false; } })()));
  let focusables = 0;
  if (modal) {
    window.__uiSkillModal = modal;
    focusables = [...modal.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]
      .filter((e) => h.vis(e) && !e.disabled).length;
    if (!modal.contains(document.activeElement)) {
      findings.push({ id: "OVL-01", level: "fail", message: "Focus does not move into the dialog when it opens.", nodes: [node(modal, "focus stays on " + (document.activeElement ? h.sel(document.activeElement) : "nothing"))] });
    }
  }
  return JSON.stringify({
    opened: opened.length > 0 || expanded,
    popup: opened.length > 0,
    kind: modal ? "dialog" : opened.length ? (opened[0].getAttribute("role") || opened[0].localName) : isDetails ? "details" : "disclosure",
    modal: !!modal,
    focusables,
    findings,
  });
}

export function focusInModal(_, h) {
  const m = window.__uiSkillModal;
  const a = document.activeElement;
  return JSON.stringify({ inside: !!m && m.contains(a), active: a ? h.sel(a) : null });
}

export function inspectClosed(_, h) {
  const opened = window.__uiSkillOpened || [];
  const trig = window.__uiSkillTrigger;
  const still = opened.filter((p) => h.vis(p));
  const a = document.activeElement;
  return JSON.stringify({
    closed: !still.length && !(trig && trig.getAttribute("aria-expanded") === "true"),
    focusBack: !!trig && (a === trig || trig.contains(a)),
    active: a && a !== document.body ? h.sel(a) : "body",
    trigger: trig ? h.sel(trig) : null,
    triggerLabel: trig ? h.label(trig) : "",
  });
}
