/* ep28 kit-ext runtime — browser helpers for objects built with ep28/kit-ext/objects-ext.mjs (typesetter, chipBoard, extPiece).
 * Inline after kit's runtimeJs() (and after other chapters' runtime-ext if any):  ${runtimeJs()}\n${runtimeExtJs()}
 * API: window.KITX32. Also merged into window.KITX WITHOUT overwriting any name another chapter already put there
 * (so always call KITX32.xxx when several chapter libraries are loaded — KITX.lamp / KITX.tape may belong to another chapter).
 * Every helper takes (tl, id, t, …) and schedules tweens on a GSAP timeline `tl` at time `t`; all motion is a pure
 * function of timeline time (seek-safe, no timers, no Math.random, no repeat:-1). Same part animated several times:
 * call in time order — each call starts from the previous call's end value.
 * Parts whose transform / geometry is rewritten here (do NOT also tween them with GSAP x/y/rotation/scale):
 *   typesetter ID-tape-s, ID-lever, ID-paper;  chipBoard ID-wave (points), ID-data-0..2;  extPiece ID-tendril-m (dashoffset).
 * ID-mv stays free for GSAP x/y on all three.
 */
(function () {
  if (window.KITX32) return;
  var $ = function (id) { return document.getElementById(id); };
  var last = {};
  var num = function (el, k, d) { var v = el && el.getAttribute("data-" + k); return v == null || v === "" ? d : +v; };
  var r2 = function (n) { return Math.round(n * 100) / 100; };

  // ---------- primitives (private)
  function tw(tl, key, t, to, dur, ease, apply, init) {
    var from = key in last ? last[key] : init();
    last[key] = to;
    var o = { a: from };
    tl.fromTo(o, { a: from }, { a: to, duration: dur, ease: ease || "power2.inOut", immediateRender: false, onUpdate: function () { apply(o.a); } }, t);
    return from;
  }
  function op(tl, el, t, to, dur, ease) {
    if (typeof el === "string") el = $(el); if (!el) return;
    var key = "op:" + el.id, cur = el.getAttribute("opacity");
    var from = key in last ? last[key] : (cur == null ? 1 : +cur);
    last[key] = to;
    tl.fromTo(el, { opacity: from }, { opacity: to, duration: dur == null ? 0.2 : dur, ease: ease || "power1.inOut", immediateRender: false }, t);
  }
  /** discrete state switch at time t: apply(next) after t, apply(prev) before t (seek-safe both ways) */
  function step(tl, key, t, next, init, apply) {
    var prev = key in last ? last[key] : init();
    last[key] = next;
    var o = { k: 0 };
    tl.fromTo(o, { k: 0 }, { k: 1, duration: 0.001, ease: "none", immediateRender: false, onUpdate: function () { apply(o.k > 0 ? next : prev); } }, t);
  }

  // =================================================================== typesetter
  function setTape(p, q) { var el = $(p + "-tape-s"); if (el) el.setAttribute("transform", "scale(" + r2(Math.max(0.001, q)) + " 1)"); }
  /** byte tape slides out to q (0–1) of its length (q = 0 pulls it back in). Returns end time. */
  function tape(tl, p, t, q, dur) {
    var el = $(p + "-tape-s"); if (!el) return t;
    q = q == null ? 1 : q; dur = dur == null ? 0.8 : dur;
    tw(tl, "tape:" + p, t, q, dur, "power1.inOut", function (v) { setTape(p, v); }, function () { return num(el, "q", 1); });
    return t + dur;
  }
  /** cell i of the byte tape turns red (on) / back to ink (on = false) */
  function tapeCell(tl, p, t, i, on, dur) { op(tl, p + "-tape-r" + i, t, on === false ? 0 : 1, dur == null ? 0.25 : dur); }
  function setPaper(p, q) {
    var el = $(p + "-paper"); if (!el) return;
    el.setAttribute("transform", "translate(" + r2(46 * q) + " 0)");
    el.setAttribute("opacity", r2(q < 0.6 ? 1 : Math.max(0, 1 - (q - 0.6) / 0.4)));
  }
  /** source paper slides from the tray into the machine (and fades), then the tape comes out to full. Returns end time. */
  function feed(tl, p, t, dur) {
    dur = dur == null ? 1.6 : dur;
    var el = $(p + "-paper");
    if (el) tw(tl, "paper:" + p, t, 1, dur * 0.45, "power1.in", function (v) { setPaper(p, v); }, function () { return num(el, "q", 0); });
    return tape(tl, p, t + dur * 0.45, 1, dur * 0.55);
  }
  /** paper back on the tray (instant at t) */
  function paperBack(tl, p, t) {
    var el = $(p + "-paper"); if (!el) return;
    tw(tl, "paper:" + p, t, 0, 0.001, "none", function (v) { setPaper(p, v); }, function () { return num(el, "q", 0); });
  }
  function setLever(p, a) {
    var el = $(p + "-lever"); if (!el) return;
    var m = el.getAttribute("data-m"), px = num(el, "px", 0), py = num(el, "py", 0);
    el.setAttribute("transform", "matrix(" + m + ") translate(" + px + " " + py + ") rotate(" + r2(a) + ") translate(" + -px + " " + -py + ")");
  }
  /** lever thrown on (tilts toward +u) / off. Returns end time. */
  function lever(tl, p, t, on, dur) {
    var el = $(p + "-lever"); if (!el) return t;
    dur = dur == null ? 0.4 : dur;
    var to = on === false ? num(el, "a0", -30) : num(el, "a1", 38);
    tw(tl, "lever:" + p, t, to, dur, "back.out(2)", function (a) { setLever(p, a); }, function () { return num(el, "a", 0); });
    return t + dur;
  }
  /** version plate: new text; tone "red" = red plate + red text, "green" = green text, otherwise ink */
  function ver(tl, p, t, text, tone) {
    var el = $(p + "-ver-t"), red = $(p + "-ver-red");
    if (el) step(tl, "ver:" + p, t, { text: text == null ? el.textContent : String(text), fill: tone === "red" ? "#e0453a" : tone === "green" ? "#1f9d55" : "#1c1c1c" },
      function () { return { text: el.textContent, fill: el.getAttribute("fill") }; },
      function (s) { el.textContent = s.text; el.setAttribute("fill", s.fill); });
    if (red) op(tl, red, t, tone === "red" ? 1 : 0, 0.2);
  }

  // =================================================================== chipBoard
  function setWave(p, q) {
    var el = $(p + "-wave"); if (!el) return;
    var x0 = num(el, "x0", 0), w = num(el, "w", 36), base = num(el, "base", 20), depth = num(el, "depth", 20), P = [];
    for (var i = 0; i <= 20; i++) {
      var c = Math.abs(i - 10);
      P.push(r2(x0 + w * i / 20) + "," + r2(base + Math.sin(i * 1.3) * 1.2 + (c <= 3 ? q * depth * (1 - c / 4) : 0)));
    }
    el.setAttribute("points", P.join(" "));
  }
  /** voltage glitch: the scope trace dips in the middle (on) / recovers (on = false). Returns end time. */
  function dip(tl, p, t, on, dur) {
    var el = $(p + "-wave"); if (!el) return t;
    dur = dur == null ? 0.35 : dur;
    tw(tl, "wave:" + p, t, on === false ? 0 : 1, dur, on === false ? "power1.out" : "power3.in", function (q) { setWave(p, q); }, function () { return num(el, "q", 0); });
    return t + dur;
  }
  /** read-protection lamp on / off */
  function lamp(tl, p, t, on, dur) { op(tl, p + "-lamp", t, on === false || on === "off" ? 0 : 1, dur == null ? 0.2 : dur); }
  function setData(p, q) {
    for (var i = 0; i < 3; i++) {
      var b = $(p + "-data-" + i); if (!b) continue;
      var k = Math.max(0, Math.min(1, q * 1.5 - i * 0.25));
      var e = 1 - Math.pow(1 - k, 2);
      b.setAttribute("transform", "translate(" + r2(num(b, "dx", 0) * e) + " " + r2(num(b, "dy", 0) * e) + ")");
    }
  }
  /** three red data blocks fly out of the chip to anchors.data (on) / vanish back (on = false). Returns end time. */
  function leak(tl, p, t, on, dur) {
    var g = $(p + "-data"); if (!g) return t;
    dur = dur == null ? 1 : dur;
    if (on === false) { op(tl, g, t, 0, 0.2); tw(tl, "data:" + p, t + 0.2, 0, 0.001, "none", function (q) { setData(p, q); }, function () { return num(g, "q", 0); }); return t + 0.2; }
    op(tl, g, t, 1, 0.15);
    tw(tl, "data:" + p, t, 1, dur, "none", function (q) { setData(p, q); }, function () { return num(g, "q", 0); });
    return t + dur;
  }
  /** red dashed frame around the board on / off */
  function boardBad(tl, p, t, on) { op(tl, p + "-bad", t, on === false ? 0 : 1, 0.25); }

  // =================================================================== extPiece
  /** injected-script red dashed line grows from the plug into the page (on) / retracts (on = false). Returns end time. */
  function tendril(tl, p, t, on, dur) {
    var g = $(p + "-tendril"), m = $(p + "-tendril-m"); if (!g || !m) return t;
    dur = dur == null ? 0.7 : dur;
    var L = num(g, "l", 160), to = on === false ? 0 : 1;
    tw(tl, "tendril:" + p, t, to, dur, "power1.inOut", function (q) { m.setAttribute("stroke-dashoffset", r2(L * (1 - q))); }, function () { return num(g, "q", 0); });
    op(tl, p + "-tendril-b", to ? t + dur * 0.85 : t, to, 0.15);
    return t + dur;
  }
  /** face turns red (malicious look) / back to white */
  function extRed(tl, p, t, on) { op(tl, p + "-face-red", t, on === false ? 0 : 1, 0.25); }

  var api = {
    tape: tape, tapeCell: tapeCell, feed: feed, paperBack: paperBack, lever: lever, ver: ver,
    dip: dip, lamp: lamp, leak: leak, boardBad: boardBad,
    tendril: tendril, extRed: extRed,
  };
  window.KITX32 = api;
  // 合并进 window.KITX：已存在的名字（别章的通用或同名助手）一律不覆盖；多章同时加载时请用 KITX32.xxx
  var K = window.KITX || {};
  Object.keys(api).forEach(function (k) { if (!(k in K)) K[k] = api[k]; });
  window.KITX = K;
})();
