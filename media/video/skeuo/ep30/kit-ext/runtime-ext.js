/* ep30 kit-ext runtime — browser helpers for objects built with ep30/kit-ext/objects-ext.mjs (bondingRamp, gloveBox).
 * Inline after kit's runtimeJs() (and after other chapters' runtime-ext if any):  ${runtimeJs()}\n${runtimeExtJs()}
 * API: window.KITX33. Also merged into window.KITX WITHOUT overwriting any name another chapter already put there
 * (so always call KITX33.xxx when several chapter libraries are loaded — e.g. KITX.lamp / KITX.flag may belong to another chapter).
 * Every helper takes (tl, id, t, …) and schedules tweens on a GSAP timeline `tl` at time `t`; all motion is a pure
 * function of timeline time (seek-safe, no timers, no Math.random, no repeat:-1). Same part animated several times:
 * call in time order — each call starts from the previous call's end value.
 * Parts whose transform is rewritten here (do NOT also tween them with GSAP x/y/rotation/scale):
 *   bondingRamp ID-cursor;  gloveBox ID-glove-0 / ID-glove-1.
 */
(function () {
  if (window.KITX33) return;
  var $ = function (id) { return document.getElementById(id); };
  var last = {};
  var r2 = function (n) { return Math.round(n * 100) / 100; };

  // ---------- primitives (private)
  function tw(tl, key, t, to, dur, ease, apply, init) {
    var from = key in last ? last[key] : init();
    last[key] = to;
    var o = { a: from };
    tl.fromTo(o, { a: from }, { a: to, duration: dur, ease: ease || "power2.inOut", immediateRender: false, onUpdate: function () { apply(o.a); } }, t);
    return from;
  }
  /** one-shot 0→1 pulse (state before and after is the same); apply(q) */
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
  /** cross-fade two layers: `on` true shows b, hides a */
  function swap2(tl, a, b, t, on, dur) { op(tl, a, t, on ? 0 : 1, dur); op(tl, b, t, on ? 1 : 0, dur); }

  // =================================================================== bondingRamp
  var paths = {};
  function rampPath(p) {
    if (paths[p]) return paths[p];
    var el = $(p + "-cursor"); if (!el) return null;
    paths[p] = (el.getAttribute("data-path") || "").split(" ").map(function (s) { var q = s.split(","); return [+q[0], +q[1]]; });
    return paths[p];
  }
  function placeCursor(p, lv) {
    var P = rampPath(p), el = $(p + "-cursor"); if (!P || !el) return;
    var n = P.length - 1, x = Math.max(0, Math.min(1, lv)) * n, i = Math.min(n - 1, Math.floor(x)), q = x - i;
    el.setAttribute("transform", "translate(" + r2(P[i][0] + (P[i + 1][0] - P[i][0]) * q) + " " + r2(P[i][1] + (P[i + 1][1] - P[i][1]) * q) + ")");
  }
  /** cursor slides along the curve to level `to` (0–1). Returns end time. */
  function level(tl, p, t, to, dur, ease) {
    dur = dur == null ? 1 : dur;
    var el = $(p + "-cursor"); if (!el) return t;
    tw(tl, "lv:" + p, t, to, dur, ease || "power2.inOut", function (v) { placeCursor(p, v); }, function () { return +el.getAttribute("data-level") || 0; });
    return t + dur;
  }
  /** graduation flag teal → green (on = true) or back */
  function flag(tl, p, t, on, dur) {
    on = on !== false; dur = dur == null ? 0.35 : dur;
    swap2(tl, p + "-flag-t", p + "-flag-g", t, on, dur);
  }
  /** red dashed outline over the slope surface */
  function rampAtk(tl, p, t, on, dur) { op(tl, p + "-atk", t, on === false ? 0 : 1, dur == null ? 0.3 : dur); }

  // =================================================================== gloveBox
  /** hatch lid open (paper shows) / closed */
  function hatch(tl, p, t, open, dur) {
    open = open !== false; dur = dur == null ? 0.3 : dur;
    swap2(tl, p + "-hatch-c", p + "-hatch-o", t, open, dur);
    op(tl, p + "-paper", t + (open ? dur * 0.5 : 0), open ? 1 : 0, dur);
  }
  /** red dashed frame (+ red X) where the hatch should be guarded (ACL missing) */
  function hatchBad(tl, p, t, on, dur) { op(tl, p + "-hatch-bad", t, on === false ? 0 : 1, dur == null ? 0.25 : dur); }
  /** indicator lamp "green" | "red" | "off" */
  function lamp(tl, p, t, color, dur) {
    dur = dur == null ? 0.2 : dur;
    op(tl, p + "-lamp-green", t, color === "green" ? 1 : 0, dur);
    op(tl, p + "-lamp-red", t, color === "red" ? 1 : 0, dur);
  }
  /** both gloves sway (someone working inside the box); `swings` back-and-forth cycles. Returns end time. */
  function gloves(tl, p, t, dur, swings) {
    dur = dur == null ? 1.2 : dur; swings = swings == null ? 2 : swings;
    [0, 1].forEach(function (i) {
      var el = $(p + "-glove-" + i); if (!el) return;
      pulse(tl, t, dur, "none", function (q) {
        var a = Math.sin(q * Math.PI * 2 * swings + i * 1.3) * 9 * Math.sin(q * Math.PI);
        el.setAttribute("transform", "rotate(" + r2(a) + ")");
      });
    });
    return t + dur;
  }

  var api = { level: level, flag: flag, rampAtk: rampAtk, hatch: hatch, hatchBad: hatchBad, lamp: lamp, gloves: gloves };
  window.KITX33 = api;
  // 合并进 window.KITX：已存在的名字（别章的通用或同名助手）一律不覆盖；多章同时加载时请用 KITX33.xxx
  var K = window.KITX || {};
  Object.keys(api).forEach(function (k) { if (!(k in K)) K[k] = api[k]; });
  window.KITX = K;
})();
