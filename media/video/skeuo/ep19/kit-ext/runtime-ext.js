/* ep19 kit-ext runtime — browser helpers for objects built with ep19/kit-ext/objects-ext.mjs (escapeHatch, noticeBoard).
 * Inline after kit's runtimeJs() (and after other chapters' runtime-ext if any):  ${runtimeJs()}\n${runtimeExtJs()}
 * API: window.KITX31. Also merged into window.KITX WITHOUT overwriting any name another chapter already put there
 * (so always call KITX31.xxx when several chapter libraries are loaded).
 * Every helper takes (tl, id, t, …) and schedules tweens on a GSAP timeline `tl` at time `t`; all motion is a pure
 * function of timeline time (seek-safe, no timers, no Math.random, no repeat:-1). Same part animated several times:
 * call in time order — each call starts from the previous call's end value.
 * Parts whose transform is rewritten here (do NOT also tween them with GSAP x/y/rotation/scale):
 *   escapeHatch ID-lid (and its [data-n] layers), ID-wheel.
 */
(function () {
  if (window.KITX31) return;
  var $ = function (id) { return document.getElementById(id); };
  var last = {};
  var num = function (el, k, d) { var v = el && el.getAttribute("data-" + k); return v == null || v === "" ? d : +v; };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var r4 = function (n) { return Math.round(n * 10000) / 10000; };

  // ---------- primitives (private)
  function tw(tl, key, t, to, dur, ease, apply, init) {
    var from = key in last ? last[key] : init();
    last[key] = to;
    var o = { a: from };
    tl.fromTo(o, { a: from }, { a: to, duration: dur, ease: ease || "power2.inOut", immediateRender: false, onUpdate: function () { apply(o.a); } }, t);
    return from;
  }
  function pulse(tl, t, dur, ease, apply) {
    var o = { q: 0 };
    tl.fromTo(o, { q: 0 }, { q: 1, duration: dur, ease: ease || "none", immediateRender: false, onUpdate: function () { apply(o.q); } }, t);
  }
  function op(tl, el, t, to, dur, ease) {
    if (typeof el === "string") el = $(el); if (!el) return;
    var key = "op:" + el.id, cur = el.getAttribute("opacity");
    var from = key in last ? last[key] : (cur == null ? 1 : +cur);
    last[key] = to;
    tl.fromTo(el, { opacity: from }, { opacity: to, duration: dur == null ? 0.2 : dur, ease: ease || "power1.inOut", immediateRender: false }, t);
  }
  function step(tl, key, t, next, init, apply) {
    var prev = key in last ? last[key] : init();
    last[key] = next;
    var o = { k: 0 };
    tl.fromTo(o, { k: 0 }, { k: 1, duration: 0.001, ease: "none", immediateRender: false, onUpdate: function () { apply(o.k > 0 ? next : prev); } }, t);
  }
  function textSwap(tl, key, t, el, st) {
    if (!el) return;
    step(tl, key, t, st,
      function () { return { text: el.textContent, fill: el.getAttribute("fill") }; },
      function (s) { el.textContent = s.text; if (s.fill) el.setAttribute("fill", s.fill); });
  }

  // =================================================================== escapeHatch
  // iso constants (kit/iso.mjs): U = [cos35, −sin35·0.5], V = [sin35, cos35·0.5], Z = [0, −cos30]
  var CA = Math.cos(35 * Math.PI / 180), SA = Math.sin(35 * Math.PI / 180), CE = Math.cos(30 * Math.PI / 180);
  var Ux = CA, Uy = -SA * 0.5, Vx = SA, Vy = CA * 0.5, Zy = -CE;
  function setLid(p, a) {
    var lid = $(p + "-lid"); if (!lid) return;
    var hx = num(lid, "hx", 0), hy = num(lid, "hy", 0), r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    var ax = c * Vx, ay = c * Vy + s * Zy, nx = -s * Vx, ny = -s * Vy + c * Zy;
    var L = lid.querySelectorAll("[data-n]");
    for (var i = 0; i < L.length; i++) {
      var n = +L[i].getAttribute("data-n");
      L[i].setAttribute("transform", "matrix(" + r4(Ux) + "," + r4(Uy) + "," + r4(ax) + "," + r4(ay) + "," + r2(hx + nx * n) + "," + r2(hy + ny * n) + ")");
    }
    var flip = a > 35;
    var q = function (sel, on) { var e = lid.querySelector(sel); if (e) e.setAttribute("opacity", on ? 1 : 0); };
    q(".hl-top", !flip); q(".hl-upw", !flip); q(".hl-dng", flip);
  }
  /** lid swings up about the back hinge (open=true → 70°, or a number of degrees) / closes (false). Returns end time. */
  function hatchOpen(tl, p, t, open, dur) {
    var lid = $(p + "-lid"); if (!lid) return t;
    dur = dur == null ? 0.8 : dur;
    var to = open === false ? 0 : (typeof open === "number" ? open : 70);
    tw(tl, "lid:" + p, t, to, dur, to > 0 ? "back.out(1.4)" : "power2.in", function (a) { setLid(p, a); }, function () { return num(lid, "a", 0); });
    return t + dur;
  }
  function setWheel(p, a) {
    var w = $(p + "-wheel"); if (!w) return;
    w.setAttribute("transform", "rotate(" + r2(a) + " 0 " + num(w, "cy", 54) + ")");
  }
  /** hand wheel turns `turns` times (negative = the other way). Returns end time. */
  function hatchSpin(tl, p, t, turns, dur) {
    var w = $(p + "-wheel"); if (!w) return t;
    turns = turns == null ? 1 : turns; dur = dur == null ? 0.8 : dur;
    var key = "hw:" + p, a0 = key in last ? last[key] : num(w, "a", 0);
    tw(tl, key, t, a0 + 360 * turns, dur, "power1.inOut", function (a) { setWheel(p, a); }, function () { return a0; });
    return t + dur;
  }
  /** someone tries to turn the wheel but it only judders a few degrees and springs back (one-shot). Returns end time. */
  function hatchJam(tl, p, t, dur) {
    var w = $(p + "-wheel"); if (!w) return t;
    dur = dur == null ? 0.6 : dur;
    var key = "hw:" + p, a0 = key in last ? last[key] : num(w, "a", 0);
    last[key] = a0;
    pulse(tl, t, dur, "none", function (q) { setWheel(p, a0 + (q >= 1 ? 0 : 9 * Math.sin(q * Math.PI * 5) * (1 - q))); });
    return t + dur;
  }
  /** red dashed ring + red X over the wheel (= stuck, cannot exit) */
  function hatchStuck(tl, p, t, on) { op(tl, p + "-x", t, on === false ? 0 : 1, 0.25); }
  /** nameplate text; tone "red" = red text */
  function hatchLabel(tl, p, t, text, tone) {
    textSwap(tl, "hl:" + p, t, $(p + "-plate-t"), { text: String(text), fill: tone === "red" ? "#e0453a" : "#17607a" });
  }

  // =================================================================== noticeBoard
  /** row i shows new key / value (null = keep); also updates the red layer's value when badVal given */
  function boardRow(tl, p, t, i, key, val, badVal) {
    if (key != null) textSwap(tl, "bk:" + p + i, t, $(p + "-row-" + i + "-k"), { text: String(key) });
    if (val != null) textSwap(tl, "bv:" + p + i, t, $(p + "-row-" + i + "-v"), { text: String(val) });
    if (badVal != null) textSwap(tl, "bb:" + p + i, t, $(p + "-row-" + i + "-bv"), { text: String(badVal) });
  }
  /** row i switches to its red tampered layer (on=true) / back to normal (false); badVal optionally sets the red value first */
  function boardBad(tl, p, t, i, on, badVal) {
    on = on !== false;
    if (badVal != null) textSwap(tl, "bb:" + p + i, t, $(p + "-row-" + i + "-bv"), { text: String(badVal) });
    op(tl, p + "-row-" + i, t, on ? 0 : 1, 0.25);
    op(tl, p + "-row-" + i + "-bad", t, on ? 1 : 0, 0.25);
  }
  /** title strip text; tone "red" = red text */
  function boardTitle(tl, p, t, text, tone) {
    textSwap(tl, "bt:" + p, t, $(p + "-title-t"), { text: String(text), fill: tone === "red" ? "#e0453a" : "#17607a" });
  }

  var api = {
    hatchOpen: hatchOpen, hatchSpin: hatchSpin, hatchJam: hatchJam, hatchStuck: hatchStuck, hatchLabel: hatchLabel,
    boardRow: boardRow, boardBad: boardBad, boardTitle: boardTitle,
  };
  window.KITX31 = api;
  // 合并进 window.KITX：已存在的名字一律不覆盖；多章同时加载时请用 KITX31.xxx
  var K = window.KITX || {};
  Object.keys(api).forEach(function (k) { if (!(k in K)) K[k] = api[k]; });
  window.KITX = K;
})();
