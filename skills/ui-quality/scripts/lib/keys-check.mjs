// ACC-04 with real keys: for each composite widget the in-page check marked, focus its Tab stop,
// press an arrow key and see whether focus (or aria-activedescendant) moves to another item;
// then press End and Home where those keys are expected.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HOME_END = new Set(["tablist", "menubar", "menu", "listbox", "tree"]);

function prepare(i) {
  const c = document.querySelector(`[data-ui-skill-composite="${i}"]`);
  const items = (window.__uiSkillComposites || {})[i] || [];
  if (!c || !items.length) return JSON.stringify({ ok: false });
  try { c.scrollIntoView({ block: "center", behavior: "instant" }); } catch { c.scrollIntoView(); }
  const start = items.find((it) => it.tabIndex >= 0) || (c.tabIndex >= 0 ? c : items[0]);
  start.focus({ preventScroll: true });
  return JSON.stringify({ ok: c.contains(document.activeElement) || document.activeElement === c });
}

// Which item is current: the focused one, or the one aria-activedescendant points at.
function current(i) {
  const c = document.querySelector(`[data-ui-skill-composite="${i}"]`);
  const items = (window.__uiSkillComposites || {})[i] || [];
  const a = document.activeElement;
  let index = items.indexOf(a);
  const ad = (a && a.getAttribute("aria-activedescendant")) || (c && c.getAttribute("aria-activedescendant")) || "";
  if (index < 0 && ad) index = items.findIndex((it) => it.id === ad);
  return JSON.stringify({ index, inside: !!c && (c.contains(a) || a === c), last: items.length - 1 });
}

function cleanup() {
  document.querySelectorAll("[data-ui-skill-composite]").forEach((e) => e.removeAttribute("data-ui-skill-composite"));
  delete window.__uiSkillComposites;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  return "ok";
}

const call = (fn, arg) => `(${fn.toString()})(${JSON.stringify(arg ?? null)})`;

export async function checkComposites(driver, composites) {
  const stuck = [], noHomeEnd = [], unchecked = [];
  for (const c of composites) {
    const node = (note) => ({ selector: c.selector, text: c.text, note });
    try {
      const p = JSON.parse(await driver.evaluate(call(prepare, c.i)));
      if (!p.ok) { unchecked.push(node("could not focus it")); continue; }
      const before = JSON.parse(await driver.evaluate(call(current, c.i)));
      await driver.press(c.vertical ? "ArrowDown" : "ArrowRight");
      await wait(120);
      const after = JSON.parse(await driver.evaluate(call(current, c.i)));
      if (!after.inside) { unchecked.push(node("the arrow key moved focus out of it")); continue; }
      if (after.index < 0 || after.index === before.index) {
        stuck.push(node(`${c.vertical ? "ArrowDown" : "ArrowRight"} left focus on item ${before.index + 1} of ${c.count}`));
        continue;
      }
      if (!HOME_END.has(c.role)) continue;
      await driver.press("End");
      await wait(120);
      const end = JSON.parse(await driver.evaluate(call(current, c.i)));
      await driver.press("Home");
      await wait(120);
      const home = JSON.parse(await driver.evaluate(call(current, c.i)));
      if (end.index !== end.last || home.index !== 0) {
        noHomeEnd.push(node(`End reached item ${end.index + 1}, Home reached item ${home.index + 1} of ${c.count}`));
      }
    } catch (err) {
      unchecked.push(node(`not checked: ${err.message.split("\n")[0]}`));
    }
  }
  try { await driver.evaluate(call(cleanup)); } catch {}
  return { stuck, noHomeEnd, unchecked };
}
