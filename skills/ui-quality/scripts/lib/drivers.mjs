// Browser drivers with one small interface, no dependencies (Node 22: global WebSocket + fetch).
//   Chrome, Edge   -> Chrome DevTools Protocol
//   Firefox        -> WebDriver BiDi
//   Safari         -> safaridriver (classic WebDriver over HTTP), macOS only
//
// driver = {
//   name, label, caps: { reducedMotion, fullPage, headless, colorScheme },
//   setViewport(w, h) -> { width, height }   actual CSS viewport reached
//   navigate(url), evaluate(expression) -> value, screenshot({ full }) -> Buffer, close()
//   pointer(x, y, { click }), press(key), type(text)   real input, viewport coordinates
//   setColorScheme("dark" | "light" | "")   prefers-color-scheme, only where caps.colorScheme
// }
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, delimiter } from "node:path";
import { createServer } from "node:net";

export const BROWSERS = ["chrome", "edge", "firefox", "safari"];

// Keys the drivers can press, as WebDriver code points and Chrome DevTools key data.
export const KEYS = ["Escape", "Enter", "Tab", "Space", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"];
const WD_KEY = {
  Escape: "\uE00C", Enter: "\uE007", Tab: "\uE004", Space: "\uE00D", ArrowDown: "\uE015",
  ArrowUp: "\uE013", ArrowLeft: "\uE012", ArrowRight: "\uE014", Home: "\uE011", End: "\uE010",
};
const CDP_KEY = {
  Escape: { key: "Escape", code: "Escape", vk: 27 },
  Enter: { key: "Enter", code: "Enter", vk: 13, text: "\r" },
  Tab: { key: "Tab", code: "Tab", vk: 9 },
  Space: { key: " ", code: "Space", vk: 32, text: " " },
  ArrowDown: { key: "ArrowDown", code: "ArrowDown", vk: 40 },
  ArrowUp: { key: "ArrowUp", code: "ArrowUp", vk: 38 },
  ArrowLeft: { key: "ArrowLeft", code: "ArrowLeft", vk: 37 },
  ArrowRight: { key: "ArrowRight", code: "ArrowRight", vk: 39 },
  Home: { key: "Home", code: "Home", vk: 36 },
  End: { key: "End", code: "End", vk: 35 },
};
const checkKey = (k) => { if (!KEYS.includes(k)) throw new Error(`Unknown key "${k}". Use ${KEYS.join(", ")}.`); };

// W3C action sequences, shared by BiDi and classic WebDriver.
const pointerActions = (x, y, click) => [{
  type: "pointer", id: "mouse", parameters: { pointerType: "mouse" },
  actions: [
    { type: "pointerMove", x: Math.round(x), y: Math.round(y), duration: 0, origin: "viewport" },
    ...(click ? [{ type: "pointerDown", button: 0 }, { type: "pointerUp", button: 0 }] : []),
  ],
}];
const keyActions = (values) => [{
  type: "key", id: "keyboard",
  actions: values.flatMap((v) => [{ type: "keyDown", value: v }, { type: "keyUp", value: v }]),
}];

const env = process.env;
const winPaths = (...tails) =>
  [env.LOCALAPPDATA, env.PROGRAMFILES, env["PROGRAMFILES(X86)"]]
    .filter(Boolean)
    .flatMap((base) => tails.map((t) => join(base, t)));

const CANDIDATES = {
  chrome: {
    env: "CHROME_PATH",
    darwin: [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ],
    linux: ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"],
    win32: winPaths("Google\\Chrome\\Application\\chrome.exe"),
  },
  edge: {
    env: "EDGE_PATH",
    darwin: ["/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"],
    linux: ["microsoft-edge", "microsoft-edge-stable"],
    win32: winPaths("Microsoft\\Edge\\Application\\msedge.exe"),
  },
  firefox: {
    env: "FIREFOX_PATH",
    darwin: ["/Applications/Firefox.app/Contents/MacOS/firefox"],
    linux: ["firefox", "firefox-esr"],
    win32: winPaths("Mozilla Firefox\\firefox.exe"),
  },
  safari: {
    env: "SAFARIDRIVER_PATH",
    darwin: ["/usr/bin/safaridriver"],
    linux: [],
    win32: [],
  },
};

function which(name) {
  if (name.includes("/") || name.includes("\\")) return existsSync(name) ? name : null;
  for (const dir of (env.PATH || "").split(delimiter)) {
    const p = join(dir, name);
    if (existsSync(p)) return p;
  }
  return null;
}

export function findBrowser(name) {
  const c = CANDIDATES[name];
  if (!c) return null;
  if (env[c.env]) return existsSync(env[c.env]) ? env[c.env] : null;
  for (const p of c[process.platform] || []) {
    const hit = which(p);
    if (hit) return hit;
  }
  return null;
}

export async function launch(name, opts = {}) {
  const bin = findBrowser(name);
  if (!bin) {
    const c = CANDIDATES[name];
    const why = name === "safari" && process.platform !== "darwin"
      ? "Safari runs on macOS only"
      : `not found (set ${c.env} to its path)`;
    throw new Error(`${name}: ${why}`);
  }
  if (name === "chrome" || name === "edge") return launchChromium(name, bin, opts);
  if (name === "firefox") return launchFirefox(bin, opts);
  if (name === "safari") return launchSafari(bin, opts);
  throw new Error(`Unknown browser: ${name}`);
}

/* ---------------------------------------------------------------- helpers */

function freePort() {
  return new Promise((ok, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
  });
}

function waitForLine(proc, stream, pattern, timeout, label) {
  return new Promise((ok, fail) => {
    let log = "";
    const done = (fn, v) => { clearTimeout(t); stream.off("data", onData); proc.off("exit", onExit); fn(v); };
    const onData = (chunk) => {
      log += chunk.toString();
      const m = log.match(pattern);
      if (m) done(ok, m[1]);
    };
    const onExit = (code) => done(fail, new Error(`${label} exited (${code}) before it was ready.\n${log.slice(-800)}`));
    const t = setTimeout(() => done(fail, new Error(`${label} did not start within ${timeout / 1000}s.\n${log.slice(-800)}`)), timeout);
    stream.on("data", onData);
    proc.once("exit", onExit);
  });
}

async function stopProcess(proc) {
  if (!proc || proc.exitCode !== null) return;
  const exited = new Promise((ok) => proc.once("exit", ok));
  proc.kill("SIGTERM");
  const t = setTimeout(() => proc.kill("SIGKILL"), 4000);
  await exited;
  clearTimeout(t);
}

async function removeDir(dir) {
  if (dir) await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
}

function openSocket(url) {
  return new Promise((ok, fail) => {
    const ws = new WebSocket(url);
    ws.onopen = () => ok(ws);
    ws.onerror = () => fail(new Error(`Could not connect to ${url}`));
  });
}

// JSON-over-WebSocket client shared by CDP and BiDi.
class Socket {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    this.listeners = new Set();
    ws.onmessage = (e) => {
      const msg = JSON.parse(typeof e.data === "string" ? e.data : e.data.toString());
      const p = msg.id !== undefined && this.pending.get(msg.id);
      if (p) {
        this.pending.delete(msg.id);
        if (msg.error) p.fail(new Error(`${p.method}: ${msg.error.message || msg.message || msg.error}`));
        else p.ok(msg.result);
        return;
      }
      for (const l of this.listeners) l(msg);
    };
    ws.onclose = () => {
      for (const p of this.pending.values()) p.fail(new Error(`${p.method}: connection closed`));
      this.pending.clear();
    };
  }
  send(method, params = {}, extra = {}, timeout = 60000) {
    const id = ++this.seq;
    return new Promise((ok, fail) => {
      const t = setTimeout(() => { this.pending.delete(id); fail(new Error(`${method}: timed out`)); }, timeout);
      this.pending.set(id, {
        method,
        ok: (v) => { clearTimeout(t); ok(v); },
        fail: (e) => { clearTimeout(t); fail(e); },
      });
      this.ws.send(JSON.stringify({ id, method, params, ...extra }));
    });
  }
  waitFor(match, timeout = 30000) {
    return new Promise((ok, fail) => {
      const t = setTimeout(() => { this.listeners.delete(l); fail(new Error("timed out waiting for the page")); }, timeout);
      const l = (msg) => { if (match(msg)) { clearTimeout(t); this.listeners.delete(l); ok(msg); } };
      this.listeners.add(l);
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

/* ------------------------------------------------------- Chrome and Edge */

async function launchChromium(name, bin, { reducedMotion = false, headed = false } = {}) {
  const dir = await mkdtemp(join(tmpdir(), `ui-quality-${name}-`));
  const args = [
    headed ? null : "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${dir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-sync",
    "--disable-background-networking",
    "--disable-component-update",
    "--hide-scrollbars",
    "--mute-audio",
    reducedMotion ? "--force-prefers-reduced-motion" : null,
    "about:blank",
  ].filter(Boolean);
  const proc = spawn(bin, args, { stdio: ["ignore", "ignore", "pipe"] });
  let sock;
  try {
    const wsUrl = await waitForLine(proc, proc.stderr, /DevTools listening on (ws:\/\/\S+)/, 30000, name);
    sock = new Socket(await openSocket(wsUrl));
    const { targetId } = await sock.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await sock.send("Target.attachToTarget", { targetId, flatten: true });
    const send = (method, params, timeout) => sock.send(method, params, { sessionId }, timeout);
    await send("Page.enable");

    return {
      name,
      label: name === "chrome" ? "Chrome" : "Edge",
      caps: { reducedMotion: true, fullPage: true, headless: !headed, colorScheme: true },
      async setColorScheme(scheme) {
        await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme || "" }] });
      },
      async setViewport(width, height) {
        const mobile = width < 600;
        await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
        await send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
        return { width, height };
      },
      async navigate(url) {
        const loaded = sock.waitFor((m) => m.sessionId === sessionId && m.method === "Page.loadEventFired", 45000);
        const r = await send("Page.navigate", { url });
        if (r.errorText) throw new Error(`Navigation failed: ${r.errorText}`);
        await loaded;
      },
      async evaluate(expression) {
        const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, 120000);
        if (r.exceptionDetails) {
          throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || "Script error");
        }
        return r.result.value;
      },
      async pointer(x, y, { click = false } = {}) {
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
        if (click) {
          await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
          await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
        }
      },
      async press(name) {
        checkKey(name);
        const k = CDP_KEY[name];
        const base = { key: k.key, code: k.code, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk };
        await send("Input.dispatchKeyEvent", { type: "keyDown", ...base, ...(k.text ? { text: k.text } : {}) });
        await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
        // Escape also reaches the headless browser window, which then reports the page as
        // hidden (visibilityState) and stops running its animations, even after navigation.
        await send("Page.bringToFront");
      },
      async type(text) {
        await send("Input.insertText", { text });
      },
      async screenshot({ full = false } = {}) {
        let params = { format: "png" };
        if (full) {
          const m = await send("Page.getLayoutMetrics");
          const size = m.cssContentSize || m.contentSize;
          params = {
            format: "png",
            captureBeyondViewport: true,
            clip: { x: 0, y: 0, width: Math.ceil(size.width), height: Math.min(Math.ceil(size.height), 16000), scale: 1 },
          };
        }
        const { data } = await send("Page.captureScreenshot", params, 120000);
        return Buffer.from(data, "base64");
      },
      async close() {
        sock?.close();
        await stopProcess(proc);
        await removeDir(dir);
      },
    };
  } catch (err) {
    sock?.close();
    await stopProcess(proc);
    await removeDir(dir);
    throw err;
  }
}

/* ---------------------------------------------------------------- Firefox */

async function launchFirefox(bin, { reducedMotion = false, headed = false } = {}) {
  const dir = await mkdtemp(join(tmpdir(), "ui-quality-firefox-"));
  const prefs = {
    "remote.prefs.recommended": true,
    "browser.shell.checkDefaultBrowser": false,
    "browser.startup.homepage_override.mstone": "ignore",
    "datareporting.policy.dataSubmissionEnabled": false,
    "toolkit.telemetry.reportingpolicy.firstRun": false,
    "app.update.disabledForTesting": true,
    "layout.css.devPixelsPerPx": "1.0",
    "ui.prefersReducedMotion": reducedMotion ? 1 : 0,
  };
  await writeFile(
    join(dir, "user.js"),
    Object.entries(prefs).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join("\n") + "\n",
  );
  const port = await freePort();
  const args = [
    headed ? null : "--headless",
    "--remote-debugging-port", String(port),
    "--profile", dir,
    "--no-remote",
    "--new-instance",
    "about:blank",
  ].filter(Boolean);
  const proc = spawn(bin, args, { stdio: ["ignore", "pipe", "pipe"] });
  let sock;
  try {
    const base = await waitForLine(proc, proc.stderr, /WebDriver BiDi listening on (ws:\/\/\S+)/, 45000, "firefox");
    sock = new Socket(await openSocket(`${base.replace(/\/$/, "")}/session`));
    const bidi = async (method, params, timeout) => {
      const r = await sock.send(method, params, {}, timeout);
      return r;
    };
    await bidi("session.new", { capabilities: {} });
    const tree = await bidi("browsingContext.getTree", { maxDepth: 0 });
    const context = tree.contexts[0].context;

    return {
      name: "firefox",
      label: "Firefox",
      caps: { reducedMotion: true, fullPage: true, headless: !headed, colorScheme: false },
      async setViewport(width, height) {
        await bidi("browsingContext.setViewport", { context, viewport: { width, height }, devicePixelRatio: 1 });
        return { width, height };
      },
      async navigate(url) {
        await bidi("browsingContext.navigate", { context, url, wait: "complete" }, 60000);
      },
      async evaluate(expression) {
        const r = await bidi("script.evaluate", {
          expression, target: { context }, awaitPromise: true, resultOwnership: "none",
        }, 120000);
        if (r.type === "exception") throw new Error(r.exceptionDetails?.text || "Script error");
        return r.result?.value;
      },
      async pointer(x, y, { click = false } = {}) {
        await bidi("input.performActions", { context, actions: pointerActions(x, y, click) });
      },
      async press(name) {
        checkKey(name);
        await bidi("input.performActions", { context, actions: keyActions([WD_KEY[name]]) });
      },
      async type(text) {
        await bidi("input.performActions", { context, actions: keyActions([...text]) });
      },
      async screenshot({ full = false } = {}) {
        const { data } = await bidi("browsingContext.captureScreenshot", {
          context, origin: full ? "document" : "viewport",
        }, 120000);
        return Buffer.from(data, "base64");
      },
      async close() {
        try { await sock.send("session.end", {}, {}, 5000); } catch {}
        sock?.close();
        await stopProcess(proc);
        await removeDir(dir);
      },
    };
  } catch (err) {
    sock?.close();
    await stopProcess(proc);
    await removeDir(dir);
    throw err;
  }
}

/* ----------------------------------------------------------------- Safari */

const SAFARI_SETUP =
  "Safari needs a one-time setup: run `safaridriver --enable` (asks for your password), " +
  "then in Safari open Settings > Advanced, turn on 'Show features for web developers', " +
  "and in the Develop menu turn on 'Allow Remote Automation'.";

async function launchSafari(bin) {
  const port = await freePort();
  const proc = spawn(bin, ["-p", String(port)], { stdio: ["ignore", "ignore", "pipe"] });
  const base = `http://127.0.0.1:${port}`;
  let session = null;

  const wd = async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: body ? { "content-type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.value?.error) {
      throw new Error(`${json.value?.error || res.status}: ${json.value?.message || res.statusText}`);
    }
    return json.value;
  };

  try {
    const deadline = Date.now() + 15000;
    for (;;) {
      if (proc.exitCode !== null) throw new Error("safaridriver exited. " + SAFARI_SETUP);
      try { await wd("GET", "/status"); break; } catch {}
      if (Date.now() > deadline) throw new Error("safaridriver did not start. " + SAFARI_SETUP);
      await new Promise((r) => setTimeout(r, 200));
    }
    // Safari allows one automation session; a window left by an earlier run can need a moment to close.
    for (let attempt = 0; !session; attempt++) {
      try {
        const v = await wd("POST", "/session", { capabilities: { alwaysMatch: { browserName: "safari" } } });
        session = v.sessionId;
      } catch (err) {
        if (attempt >= 2) throw new Error(`Safari refused automation (${err.message}). ${SAFARI_SETUP}`);
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    const s = (path) => `/session/${session}${path}`;
    await wd("POST", s("/timeouts"), { script: 120000, pageLoad: 60000 });
    const run = (script) => wd("POST", s("/execute/sync"), { script, args: [] });

    return {
      name: "safari",
      label: "Safari",
      caps: { reducedMotion: false, fullPage: false, headless: false, colorScheme: false },
      async setViewport(width, height) {
        await wd("POST", s("/window/rect"), { x: 0, y: 0, width, height });
        for (let i = 0; i < 2; i++) {
          const [iw, ih] = await run("return [document.documentElement.clientWidth, window.innerHeight]");
          if (Math.abs(iw - width) <= 1 && Math.abs(ih - height) <= 1) break;
          const rect = await wd("GET", s("/window/rect"));
          await wd("POST", s("/window/rect"), {
            x: 0, y: 0, width: rect.width + (width - iw), height: rect.height + (height - ih),
          });
        }
        const [w, h] = await run("return [document.documentElement.clientWidth, window.innerHeight]");
        return { width: w, height: h };
      },
      async navigate(url) {
        await wd("POST", s("/url"), { url });
      },
      async evaluate(expression) {
        return run(`return ${expression};`);
      },
      async pointer(x, y, { click = false } = {}) {
        await wd("POST", s("/actions"), { actions: pointerActions(x, y, click) });
        await wd("DELETE", s("/actions")).catch(() => {});
      },
      async press(name) {
        checkKey(name);
        await wd("POST", s("/actions"), { actions: keyActions([WD_KEY[name]]) });
        await wd("DELETE", s("/actions")).catch(() => {});
      },
      async type(text) {
        await wd("POST", s("/actions"), { actions: keyActions([...text]) });
        await wd("DELETE", s("/actions")).catch(() => {});
      },
      async screenshot() {
        return Buffer.from(await wd("GET", s("/screenshot")), "base64");
      },
      async close() {
        if (session) await wd("DELETE", s("")).catch(() => {});
        await stopProcess(proc);
      },
    };
  } catch (err) {
    if (session) await wd("DELETE", `/session/${session}`).catch(() => {});
    await stopProcess(proc);
    throw err;
  }
}
