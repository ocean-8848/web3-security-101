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
      const PULSE = (s, t, k = 1.15, n = 2) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: 0.22, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut" }, t);
      const STROKE = (s, t, c, d = 0.4) => tl.to(S(s), { stroke: c, duration: d }, t);
      const FLASH = (s, t, c, n = 2) => tl.to(S(s), { stroke: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      const NUM = (s, to, t, d = 1.4, fmt = (v) => Math.round(v).toLocaleString("en-US"), from = 0) => {
        const o = { v: from }, el = document.querySelector(S(s));
        tl.fromTo(o, { v: from }, { v: to, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } }, t);
      };
      // 方框染红 / 复原（map.svg 里的 r-<wal|dc|fe|sig|meta|gs|mint|mkt|tok|br>）
      const RED = (z, t, d = 0.45, o = 0.34) => tl.to(S("@r-" + z), { opacity: o, duration: d, ease: "power2.out" }, t);
      const CLEAR = (z, t, d = 0.45) => tl.to(S("@r-" + z), { opacity: 0, duration: d, ease: "power2.inOut" }, t);
      const RED0 = (...zs) => zs.forEach((z) => tl.set(S("@r-" + z), { opacity: 0.34 }, 0));
      // 右上角五条链路胶囊 ck-0..4（铸造 · 揭示 · 市场 · 结算 · 沟通）：橙 = 未装，绿 = 装上
      const CK = (i, t, d = 0.35) => {
        tl.to(S("@ckb-" + i), { stroke: "#83C167", fill: "#111a11", duration: d }, t);
        tl.to(S("@ckt-" + i), { fill: "#83C167", duration: d }, t);
        tl.fromTo(S("@ck-" + i), { scale: 1 }, { scale: 1.18, transformOrigin: "50% 50%", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      };
      const HUD0 = (k = 0) => {
        tl.set(S("@hud"), { opacity: 1 }, 0);
        for (let i = 0; i < k; i++) { tl.set(S("@ckb-" + i), { stroke: "#83C167", fill: "#111a11" }, 0); tl.set(S("@ckt-" + i), { fill: "#83C167" }, 0); }
      };
      // 阀门（g-mint · g-reveal · g-mkt · g-set · g-com）与应急开关（g-pz）：GATES 开场直接显示，GATE 在 t 时刻装上
      const GATES = (...g) => g.forEach((k) => tl.set(S("@g-" + k), { opacity: 1 }, 0));
      const GATE = (k, t) => { tl.fromTo(S("@g-" + k), { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, t); };
      // 前 k 条链路已装好的底图状态
      const VK = ["mint", "reveal", "mkt", "set", "com"];
      const DONE = (k, pz = false) => { HUD0(k); VK.slice(0, k).forEach((v) => GATES(v)); if (pz) GATES("pz"); };
      // 缓慢呼吸：t0–t1 之间轻微放大（避免长时间静止）
      const BREATHE = (s, t0, t1, k = 1.025) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, transformOrigin: "50% 50%", duration: Math.max(0.3, t1 - t0), ease: "sine.inOut", immediateRender: false }, t0);
      // 长句里的轻微呼吸：t0–t1 之间每 2.4 秒轻轻放大一次（避免超过 3 秒的静止）
      const TICK = (s, t0, t1, k = 1.025) => { for (let t = t0; t < t1 - 0.3; t += 2.4) tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, transformOrigin: "50% 50%", duration: Math.min(1.2, (t1 - t) / 2), yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t); };
      // 一条路径上的流动：颜色 + 虚线流动（可跳转）；路径需 pathLength="1"
      const FLOW = (s, t, c = "#FC6255", d = 2.0, w = 5) => {
        tl.set(S(s), { stroke: c, strokeOpacity: 1, strokeWidth: w, strokeDasharray: "0.06 0.04" }, t);
        tl.fromTo(S(s), { strokeDashoffset: 0 }, { strokeDashoffset: -0.5, duration: d, ease: "none", immediateRender: false }, t);
      };
      // 推镜 / 拉镜：以 (cx, cy) 为中心缩放整张底图
      const ZOOM = (cx, cy, k, t, d = 1.0) => tl.to(S("@map"), { scale: k, svgOrigin: cx + " " + cy, duration: d, ease: "power2.inOut" }, t);
      // 红点沿一条 path 移动（path 需有 id），从 a 到 b（0–1）
      const MOVE = (dot, path, t, d = 1.0, a = 0, b = 1) => {
        const el = document.querySelector(S(path)), len = el.getTotalLength(), o = { p: a }, D = document.querySelector(S(dot));
        const put = () => { const pt = el.getPointAtLength(len * o.p); D.setAttribute("cx", pt.x); D.setAttribute("cy", pt.y); };
        tl.fromTo(o, { p: a }, { p: b, duration: d, ease: "power1.inOut", onUpdate: put }, t);
      };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // 底部说明条：一次只留一条
      let capPrev = null;
      const CAP = (k, t) => { if (capPrev) OUT(capPrev, t, 0.25); IN(k, t + 0.1, 0.4); capPrev = k; };
      const CAPOFF = (t) => { if (capPrev) OUT(capPrev, t, 0.25); capPrev = null; };
      // 底图整体调暗 / 复原
      const MAPDIM = (t, o = 0) => tl.to(S("@map"), { opacity: o, duration: 0.45, ease: "power2.out" }, t);
      const MAPON = (t, o = 1) => tl.to(S("@map"), { opacity: o, duration: 0.45, ease: "power2.out" }, t);
      const PIN = () => tl.set(S("@pin"), { opacity: 1 }, 0);
      // ---- 场景代码 ----
