// Runs inside the sandboxed iframe, before anything on the lesson page.
// Kept as plain text because it is inlined into the iframe document: no
// imports, no backticks and no template placeholders.
//
// The iframe has an opaque origin (sandbox="allow-scripts"), so learner code
// can't reach this site's storage, cookies or page.

export const RUNTIME = String.raw`
(function () {
  var cfg = window.__lesson;
  delete window.__lesson;
  var host = window.parent;
  var send = function (type, data) {
    host.postMessage(Object.assign({ lessonRun: cfg.id, type: type }, data), "*");
  };

  // ---- Timers: every one can be stopped, and intervals never run forever.
  var realSetInterval = window.setInterval.bind(window);
  var realClearInterval = window.clearInterval.bind(window);
  var realSetTimeout = window.setTimeout.bind(window);
  var realFrame = window.requestAnimationFrame.bind(window);
  var live = new Map(); // id given to the learner -> { run, real }
  var blocked = false;
  // Errors raised in this file point at the learner's line, or at no line.
  var problem = function (text, line) { var e = new TypeError(text); e.lessonLine = line || null; return e; };
  var guarded = function (name, fn, args) {
    if (typeof fn !== "function") throw problem(name + " needs a function as its first value");
    return function () { if (!blocked) return fn.apply(window, args || arguments); };
  };
  window.setInterval = function (fn, ms) {
    var run = guarded("setInterval", fn, [].slice.call(arguments, 2));
    var id = realSetInterval(run, Math.max(Number(ms) || 0, 4));
    live.set(id, { run: run, real: id });
    realSetTimeout(function () {
      if (!live.has(id)) return;
      window.clearInterval(id);
      send("notice", { text: "This page stops every interval after " + cfg.maxMs / 1000 + " seconds. Run the code to start it again." });
    }, cfg.maxMs);
    return id;
  };
  window.clearInterval = function (id) {
    realClearInterval(live.has(id) ? live.get(id).real : id);
    live.delete(id);
  };
  // A slider marked data-interval-from="60" restarts running intervals with a
  // wait of 60 minus its value, so moving it changes the speed straight away.
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id) send("input", { id: el.id, value: el.value });
    if (!el.hasAttribute("data-interval-from") || blocked) return;
    var ms = Math.max(Number(el.getAttribute("data-interval-from")) - Number(el.value), 4);
    live.forEach(function (entry) {
      realClearInterval(entry.real);
      entry.real = realSetInterval(entry.run, ms);
    });
  }, true);
  window.setTimeout = function (fn, ms) {
    return realSetTimeout(guarded("setTimeout", fn, [].slice.call(arguments, 2)), ms);
  };
  window.requestAnimationFrame = function (fn) { return realFrame(guarded("requestAnimationFrame", fn)); };

  // ---- Endless loops: prepare.js adds a __tick() call to every loop.
  var ticks = 0, loopStart = 0;
  Object.defineProperty(window, "__tick", { value: function (line) {
    if (ticks === 0) { loopStart = performance.now(); realSetTimeout(function () { ticks = 0; }, 0); }
    if (++ticks % 500 === 0 && performance.now() - loopStart > 1000) {
      ticks = 0;
      throw problem("This loop ran for too long, so it was stopped. Check that it can end.", line);
    }
  } });

  // ---- Flash guard: stop everything if an element's colours keep making big
  // jumps, or if its hue goes round the color wheel more than twice a second.
  // This is best effort and only sees changes to style and class attributes.
  var looks = new WeakMap();
  var readLook = function (el) {
    var cs = getComputedStyle(el), fns = {};
    (cs.filter.match(/[a-z-]+\([^)]*\)/g) || []).forEach(function (f) {
      var n = parseFloat(f.slice(f.indexOf("(") + 1));
      if (/^hue-rotate/.test(f) && /rad/.test(f)) n = n * 180 / Math.PI;
      fns[f.slice(0, f.indexOf("("))] = n;
    });
    var c = (cs.backgroundColor.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
    var alpha = c.length > 3 ? c[3] : 1;
    return { fns: fns, light: (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 * alpha, opacity: Number(cs.opacity) };
  };
  var hueStep = function (a, b) {
    var d = Math.abs((a.fns["hue-rotate"] || 0) - (b.fns["hue-rotate"] || 0)) % 360;
    return Math.min(d, 360 - d);
  };
  var bigJump = function (a, b) {
    if (Math.abs(a.light - b.light) > 0.2 || Math.abs(a.opacity - b.opacity) > 0.3) return true;
    return Object.keys(Object.assign({}, a.fns, b.fns)).some(function (k) {
      if (k === "blur" || k === "drop-shadow") return false;
      var rest = /^(hue-rotate|invert|sepia|grayscale)$/.test(k) ? 0 : 1;
      var x = k in a.fns ? a.fns[k] : rest, y = k in b.fns ? b.fns[k] : rest;
      var d = Math.abs(x - y);
      if (k === "hue-rotate") return hueStep(a, b) > 60;
      return d > 0.4;
    });
  };
  new MutationObserver(function (records) {
    if (blocked) return;
    new Set(records.map(function (r) { return r.target; })).forEach(function (el) {
      var now = performance.now(), next = readLook(el), was = looks.get(el);
      var jumps = was ? was.jumps.filter(function (t) { return now - t < 1000; }) : [];
      if (was && bigJump(was.look, next)) jumps.push(now);
      var turns = was ? was.turns.filter(function (t) { return now - t.at < 1000; }) : [];
      if (was) turns.push({ at: now, by: hueStep(was.look, next) });
      var turned = turns.reduce(function (sum, t) { return sum + t.by; }, 0);
      looks.set(el, { look: next, jumps: jumps, turns: turns });
      if ((jumps.length > 3 || turned > 720) && !blocked) {
        blocked = true;
        live.forEach(function (entry) { realClearInterval(entry.real); });
        live.clear();
        send("notice", { text: "Stopped: the colors were changing fast enough to flash, which can trigger seizures. Use smaller changes." });
      }
    });
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ["style", "class"] });

  // ---- Describe values for the Variables panel and console.
  var tag = function (el) {
    return "<" + el.tagName.toLowerCase() + (el.id ? ' id="' + el.id + '"' : "") + ">";
  };
  var show = function (v, depth) {
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "function") return "a function";
    if (v instanceof Element) return tag(v);
    if (v instanceof HTMLCollection || v instanceof NodeList) {
      return v.length + (v.length === 1 ? " element" : " elements") + (v.length ? ": " + tag(v[0]) + (v.length > 1 ? " to " + tag(v[v.length - 1]) : "") : "");
    }
    if (Array.isArray(v)) return depth > 1 ? "[…]" : "[" + v.slice(0, 20).map(function (x) { return show(x, (depth || 0) + 1); }).join(", ") + "]";
    if (v && typeof v === "object") { try { return JSON.stringify(v).slice(0, 120); } catch (e) { return "an object"; } }
    return String(v);
  };
  var lookup = function (name) { try { return (0, eval)(name); } catch (e) { return undefined; } };
  var lastVars = "";
  var sendVars = function () {
    var list = cfg.names.map(function (name) {
      var v = lookup(name);
      return { name: name, value: show(v), element: v instanceof Element || v instanceof HTMLCollection || v instanceof NodeList };
    });
    var key = JSON.stringify(list);
    if (key !== lastVars) { lastVars = key; send("vars", { vars: list }); }
  };

  var logs = [];
  ["log", "info", "warn", "error"].forEach(function (level) {
    var real = console[level].bind(console);
    console[level] = function () {
      real.apply(null, arguments);
      var text = [].map.call(arguments, function (a) { return typeof a === "string" ? a : show(a); }).join(" ");
      logs.push(text);
      send("log", { text: text });
    };
  });
  window.addEventListener("error", function (e) {
    if (!e.message) return;
    var own = e.error && "lessonLine" in e.error;
    send("error", { message: own ? e.error.message : e.message.replace(/^Uncaught /, ""), line: own ? e.error.lessonLine : e.lineno || null });
  });

  // ---- Highlighting, asked for by the page around the iframe.
  window.addEventListener("message", function (e) {
    if (e.source !== host || !e.data || !("highlight" in e.data)) return;
    document.querySelectorAll("[data-lesson-highlight]").forEach(function (el) { el.removeAttribute("data-lesson-highlight"); });
    var h = e.data.highlight, els = [];
    if (h && h.name) { var v = lookup(h.name); els = v instanceof Element ? [v] : v && v.length ? [].slice.call(v) : []; }
    if (h && typeof h.index === "number") els = [[document.documentElement, document.body].concat([].slice.call(document.body.querySelectorAll("*")))[h.index]];
    els.forEach(function (el) { if (el instanceof Element) el.setAttribute("data-lesson-highlight", ""); });
    if (els[0] instanceof Element && els[0] !== document.documentElement && els[0] !== document.body) els[0].scrollIntoView({ block: "nearest" });
  });

  // ---- Helpers that check expressions can use (documented in lessons/README.md).
  var find = function (t) { return typeof t === "string" ? document.querySelector(t) : t; };
  var wait = function (ms) { return new Promise(function (r) { realSetTimeout(r, ms); }); };
  var style = function (t, prop) { var el = find(t); return el ? getComputedStyle(el).getPropertyValue(prop) : null; };
  var hue = function (t) {
    var m = /hue-rotate\(([-\d.e]+)(deg|rad|turn|grad)?/.exec(style(t, "filter") || "");
    if (!m) return null;
    var n = parseFloat(m[1]) * ({ rad: 180 / Math.PI, turn: 360, grad: 0.9 }[m[2]] || 1);
    return Math.round(((n % 360) + 360) % 360);
  };
  var pointer = function (type) {
    return function (t) { var el = find(t); if (el) el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1 })); };
  };
  var helpers = {
    wait: wait,
    style: style,
    hue: hue,
    changes: async function (read, ms) { var a = read(); await wait(ms || 400); return read() !== a; },
    logged: function (text) { return logs.indexOf(String(text)) !== -1; },
    press: pointer("pointerdown"),
    release: pointer("pointerup"),
    uses: function (text) { return text instanceof RegExp ? text.test(cfg.plain) : cfg.plain.replace(/\s/g, "").includes(text.replace(/\s/g, "")); },
  };
  var AsyncFunction = (async function () {}).constructor;
  var names = Object.keys(helpers), values = names.map(function (n) { return helpers[n]; });

  var runChecks = async function () {
    for (var i = 0; i < cfg.checks.length; i++) {
      var pass = false, problem = null;
      try {
        pass = Boolean(await Promise.race([
          AsyncFunction.apply(null, names.concat("return (" + cfg.checks[i] + "\n)")).apply(null, values),
          wait(12000).then(function () { throw new Error("This check took too long"); }),
        ]));
      } catch (e) { problem = String(e && e.message || e); }
      send("check", { index: i, pass: pass, problem: problem });
    }
    send("done", {});
  };

  // A classic script element, so top-level let and const stay visible to checks.
  var runScript = function (code) {
    if (!code) return;
    var s = document.createElement("script");
    s.textContent = code;
    document.head.appendChild(s).remove();
  };
  document.addEventListener("DOMContentLoaded", function () {
    // Sliders and text boxes keep the learner's value from the last run.
    Object.keys(cfg.inputs).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && "value" in el) el.value = cfg.inputs[id];
    });
    runScript(cfg.setup);
    runScript(cfg.code);
    send("ready", {});
    sendVars();
    if (cfg.names.length) realSetInterval(sendVars, 150);
    if (cfg.checks.length) runChecks();
  });
})();
`
