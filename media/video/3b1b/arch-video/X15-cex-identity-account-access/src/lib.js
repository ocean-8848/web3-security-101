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
      // 四条路的强度格：lv-<路>-<1..4>。颜色：1 格红、2 格橙、4 格绿
      const LVC = (n) => (n <= 1 ? "#FC6255" : n <= 3 ? "#FF9F43" : "#83C167");
      const LV0 = (d, n) => { for (let k = 1; k <= 4; k++) tl.set(S("@lv-" + d + "-" + k), { opacity: k <= n ? 1 : 0, fill: LVC(n) }, 0); };
      const LEVEL = (d, n, t) => { for (let k = 1; k <= 4; k++) tl.to(S("@lv-" + d + "-" + k), { opacity: k <= n ? 1 : 0, fill: LVC(n), duration: 0.25, ease: "power2.out" }, t + k * 0.09); };
      // 一扇门 / 账户库 / 钱包变红 · 复原
      const RED = (z, t, d = 0.45, o = 0.34) => tl.to(S("@r-" + z), { opacity: o, duration: d, ease: "power2.out" }, t);
      const CLEAR = (z, t, d = 0.45) => tl.to(S("@r-" + z), { opacity: 0, duration: d, ease: "power2.inOut" }, t);
      // 右上读数一：账户强度 = 最弱的路（n0..n4 叠放，只切换透明度）
      let cnt = 0, cntT = -9;
      const CNT0 = (n) => { tl.set(S("@cnt"), { opacity: 1 }, 0); if (n === 0) return; tl.set(S("@n0"), { opacity: 0 }, 0); tl.set(S("@n" + n), { opacity: 1 }, 0); cnt = n; };
      const CNT = (n, t) => {
        if (n === cnt) return;
        t = Math.max(t, cntT + 0.34); cntT = t;
        tl.to(S("@n" + cnt), { opacity: 0, duration: 0.12 }, t);
        tl.fromTo(S("@n" + n), { opacity: 0, scale: 1.6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, t);
        cnt = n;
      };
      // 右上读数二：进门 → 提走（tm0 = 0 分钟，tm1 = ≥ 24 小时）
      const TIM0 = (k) => { tl.set(S("@tim"), { opacity: 1 }, 0); if (k) { tl.set(S("@tm0"), { opacity: 0 }, 0); tl.set(S("@tm1"), { opacity: 1 }, 0); } };
      const TIM = (t) => { tl.to(S("@tm0"), { opacity: 0, duration: 0.15 }, t); tl.fromTo(S("@tm1"), { opacity: 0, scale: 1.5, transformOrigin: "0% 50%" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false }, t + 0.1); };
      // 一个场景开场时的常驻状态：四条路的格数、读数、钉住的问题
      const STATE = (lv, n, k) => { Object.entries(lv).forEach(([d, v]) => LV0(d, v)); CNT0(n); TIM0(k); tl.set(S("@pin"), { opacity: 1 }, 0); };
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
      const MAPDIM = (t, o = 0.03) => tl.to(MW(), { opacity: Math.min(o, 0.03), duration: 0.45, ease: "power2.out" }, t);
      const MAPON = (t) => tl.to(MW(), { opacity: 1, duration: 0.45, ease: "power2.out" }, t);
      // 一次明显的闪动（避免长静止）
      const HL = (s, t, o = 0.45) => tl.fromTo(S(s), { opacity: 1 }, { opacity: o, duration: 0.28, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      // 一次持久的状态变化（颜色、线宽等）
      const MARK = (s, t, v) => tl.to(S(s), { ...v, duration: 0.35, ease: "power2.out" }, t);
      // 门的中心 y
      const DY = { lg: 300, rc: 460, ak: 620, cs: 780 };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // ---- 场景代码 ----
