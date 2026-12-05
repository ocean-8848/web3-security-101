      // ---- 共享工具（build.py 注入；{P} = 场景前缀） ----
      const P = "{P}";
      const C = /*CUES*/{"d": 10, "L": [[0.6, 9]]}/*END*/;
      const L = C.L, at = (i, f = 0) => L[i][0] + f * (L[i][1] - L[i][0]);
      const tl = gsap.timeline({ paused: true });
      // "@web" → "#{P}web"，"%pod" → ".{P}pod"
      const S = (s) => (Array.isArray(s) ? s.map(S) : typeof s === "string" ? s.replace(/@([\w-]+)/g, "#" + P + "$1").replace(/%([\w-]+)/g, "." + P + "$1") : s);
      const Q = (s) => gsap.utils.toArray(S(s));
      const IN = (s, t, d = 0.6, from = {}, to = {}) => tl.fromTo(S(s), { opacity: 0, ...from }, { opacity: 1, duration: d, ease: "power3.out", ...to }, t);
      const OUT = (s, t, d = 0.35) => tl.to(S(s), { opacity: 0, duration: d, ease: "power2.in" }, t);
      const DIM = (s, t, o = 0.25, d = 0.4) => tl.to(S(s), { opacity: o, duration: d, ease: "power2.out" }, t);
      // UP(s, t, y, d): y = rise in px, d = seconds. Calls written as (…, 0.4, 14) swap them back.
      const UP = (s, t, y = 18, d = 0.6) => { if (d > 2 && y <= 2) [y, d] = [d, y]; return IN(s, t, d, { y }, { y: 0 }); };
      const BLUR = (s, t, d = 0.6) => IN(s, t, d, { filter: "blur(8px)" }, { filter: "blur(0px)" });
      const POP = (s, t, d = 0.45) => tl.fromTo(S(s), { opacity: 0, scale: 0.5, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: d, ease: "back.out(2)" }, t);
      const DRAW = (s, t, d = 0.7) => tl.fromTo(S(s), { strokeDasharray: 1, strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut" }, t);
      const SHOW = (...ss) => ss.forEach((s) => tl.set(S(s), { opacity: 1 }, 0));
      const PULSE = (s, t, k = 1.15, n = 2) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: 0.22, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut", immediateRender: false }, t);
      const STROKE = (s, t, c, d = 0.4) => tl.to(S(s), { stroke: c, duration: d }, t);
      const FLASH = (s, t, c, n = 2) => tl.to(S(s), { stroke: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      const NUM = (s, to, t, d = 1.4, fmt = (v) => Math.round(v).toLocaleString("en-US"), from = 0) => {
        const o = { v: from }, el = document.querySelector(S(s));
        tl.fromTo(o, { v: from }, { v: to, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } }, t);
      };
      // 右上“三个时间差”：1 谁先知道 2 谁先拿补丁 3 谁能按按钮。状态 off（灰）| on（橙，正在讲）| ok（绿，讲完）| bad（红）
      const SGC = { off: "#8a8f99", on: "#FF9F43", ok: "#83C167", bad: "#FC6255" };
      const SG0 = (k, st) => { tl.set(S("@sgb-" + k), { stroke: SGC[st] }, 0); tl.set(S("@sgt-" + k), { fill: SGC[st] }, 0); };
      const SG = (k, st, t) => {
        tl.to(S("@sgb-" + k), { stroke: SGC[st], duration: 0.3, ease: "power2.out" }, t);
        tl.to(S("@sgt-" + k), { fill: SGC[st], duration: 0.3, ease: "power2.out" }, t);
        tl.fromTo(S("@sg-" + k), { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      };
      // 质押圈：v-<i> 弧（26 段，按质押从大到小），up 绿色扫过（已升级），dn 红色（被打垮，逆时针），upn 圆心百分比
      const SH = [9,8,7,6,6,5,5,4,4,4,4,4,3,3,3,3,3,3,2,2,2,2,2,2,2,2];
      const VS = (idx) => idx.map((i) => S("@v-" + i));
      const ARC0 = (idx, c) => tl.set(VS(idx), { stroke: c }, 0);
      const ARCS = (idx, c, t, d = 0.35, st = 0) => idx.forEach((i, k) => tl.to(S("@v-" + i), { stroke: c, duration: d, ease: "power2.out" }, t + k * st));
      const RANGE = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
      let upCur = 0, dnCur = 0;
      const RC = 1570.8;
      const PCT = (v) => Math.round(v).toString();
      const UP0 = (p) => { upCur = p; tl.set(S("@up"), { attr: { "stroke-dashoffset": RC * (1 - p) } }, 0); const e = document.querySelector(S("@upn")); if (e) e.textContent = PCT(p * 100); };
      const UPTO = (p, t, d = 1.2) => { tl.to(S("@up"), { attr: { "stroke-dashoffset": RC * (1 - p) }, duration: d, ease: "power1.inOut" }, t); NUM("@upn", p * 100, t, d, PCT, upCur * 100); upCur = p; };
      const DN0 = (p) => { dnCur = p; tl.set(S("@dn"), { attr: { "stroke-dashoffset": RC * (1 - p) } }, 0); };
      const DNTO = (p, t, d = 1.0) => { tl.to(S("@dn"), { attr: { "stroke-dashoffset": RC * (1 - p) }, duration: d, ease: "power1.inOut" }, t); dnCur = p; };
      // 一个场景开场时的常驻状态：三段颜色、钉住的问题
      const STATE = (sts) => { sts.forEach((st, i) => SG0(i + 1, st)); tl.set(S("@pin"), { opacity: 1 }, 0); };
      // 红点沿一条 path 移动（path 需有 id），从 a 到 b（0–1）
      const MOVE = (dot, path, t, d = 1.0, a = 0, b = 1) => {
        const el = document.querySelector(S(path)), len = el.getTotalLength(), o = { p: a }, D = document.querySelector(S(dot));
        const put = () => { const pt = el.getPointAtLength(len * o.p); D.setAttribute("cx", pt.x); D.setAttribute("cy", pt.y); };
        tl.fromTo(o, { p: a }, { p: b, duration: d, ease: "power1.inOut", onUpdate: put, immediateRender: false }, t);
      };
      // 底部说明条：一次只留一条
      let capPrev = null;
      const CAP = (k, t) => { if (capPrev) OUT(capPrev, t, 0.25); IN(k, t + 0.1, 0.4); capPrev = k; };
      const CAPOFF = (t) => { if (capPrev) OUT(capPrev, t, 0.25); capPrev = null; };
      // 地图整体调暗 / 复原；场景里随地图走的红点、标签放在 <g id="{P}who"> 里
      const MW = () => (document.querySelector(S("@who")) ? S(["@map", "@who"]) : S("@map"));
      const MAPDIM = (t, o = 0) => tl.to(MW(), { opacity: Math.min(o, 0.03), duration: 0.45, ease: "power2.out" }, t);
      const MAPON = (t) => tl.to(MW(), { opacity: 1, duration: 0.45, ease: "power2.out" }, t);
      // 一次明显的闪动（避免长静止）
      const HL = (s, t, o = 0.45) => tl.fromTo(S(s), { opacity: 1 }, { opacity: o, duration: 0.28, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      // 缓慢的持续位移（避免长静止；只用于没有 transform 属性的元素）
      const DRIFT = (s, t, d = 3, y = -10, y0 = 0) => tl.fromTo(S(s), { y: y0 }, { y: y, duration: d, ease: "sine.inOut", immediateRender: false }, t);
      // 较长的强调：放大、停一秒、复原（约 2 秒，避免长静止）
      const NUDGE = (s, t, k = 1.04) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: 0.5, yoyo: true, repeat: 1, repeatDelay: 1.0, ease: "sine.inOut", immediateRender: false }, t);
      // 一次持久的状态变化（颜色、线宽等）
      const MARK = (s, t, v) => tl.to(S(s), { ...v, duration: 0.35, ease: "power2.out" }, t);
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // ---- 场景代码 ----
