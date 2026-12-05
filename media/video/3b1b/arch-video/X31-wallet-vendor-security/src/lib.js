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
      const HIDE = (...ss) => ss.forEach((s) => tl.set(S(s), { opacity: 0 }, 0));
      const PULSE = (s, t, k = 1.15, n = 2) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: 0.22, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut", immediateRender: false }, t);
      // 缓慢的持续变化（讲解停留时画面不完全静止）
      const BREATHE = (s, t0, t1, k = 1.03) => tl.fromTo(S(s), { scale: 1 }, { scale: k, transformOrigin: "50% 50%", duration: Math.max(0.5, t1 - t0), ease: "sine.inOut", immediateRender: false }, t0);
      const STROKE = (s, t, c, d = 0.4) => tl.to(S(s), { stroke: c, duration: d }, t);
      const FILL = (s, t, c, d = 0.4) => tl.to(S(s), { fill: c, duration: d }, t);
      const FLASH = (s, t, c, n = 2) => tl.to(S(s), { stroke: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      const NUM = (s, to, t, d = 1.4, fmt = (v) => Math.round(v).toLocaleString("en-US"), from = 0) => {
        const o = { v: from }, el = document.querySelector(S(s));
        tl.fromTo(o, { v: from }, { v: to, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } }, t);
      };
      // 底图上的一个方框变红 / 复原（map.svg 里的 r-<id>）
      const RED = (z, t, d = 0.45, o = 0.34) => tl.to(S("@r-" + z), { opacity: o, duration: d, ease: "power2.out" }, t);
      const CLEAR = (z, t, d = 0.45) => tl.to(S("@r-" + z), { opacity: 0, duration: d, ease: "power2.inOut" }, t);
      const PIN = () => SHOW("@pin");
      // 底部说明条：一次只留一条
      let capPrev = null;
      const CAP = (k, t) => { if (capPrev) OUT(capPrev, t, 0.25); IN(k, t + 0.1, 0.4); capPrev = k; };
      const CAPOFF = (t) => { if (capPrev) OUT(capPrev, t, 0.25); capPrev = null; };
      // 地图整体调暗 / 复原（跟着地图的元素放在 <g id="{P}who"> 里）
      const MW = () => (document.querySelector(S("@who")) ? S(["@map", "@who"]) : S("@map"));
      const MAPDIM = (t, o = 0) => { tl.to(MW(), { opacity: o, duration: 0.45, ease: "power2.out" }, t); if (o === 0) tl.set(MW(), { visibility: "hidden" }, t + 0.47); };
      const MAPON = (t) => { tl.set(MW(), { visibility: "visible" }, t); tl.to(MW(), { opacity: 1, duration: 0.45, ease: "power2.out" }, t); };
      // 推镜 / 拉镜：以 (cx, cy) 为中心缩放整张地图
      const ZOOM = (cx, cy, k, t, d = 1.0) => tl.to(MW(), { scale: k, svgOrigin: cx + " " + cy, duration: d, ease: "power2.inOut" }, t);
      // 红点沿一条 path 移动（path 需有 id），从 a 到 b（0–1）
      const MOVE = (dot, path, t, d = 1.0, a = 0, b = 1) => {
        const el = document.querySelector(S(path)), len = el.getTotalLength(), o = { p: a }, D = document.querySelector(S(dot));
        const put = () => { const pt = el.getPointAtLength(len * o.p); D.setAttribute("cx", pt.x); D.setAttribute("cy", pt.y); };
        tl.fromTo(o, { p: a }, { p: b, duration: d, ease: "power1.inOut", onUpdate: put }, t);
      };
      // 计数器：“堵上的出口 n / 7”，一个 text，每个场景至多变一次
      let cnt = 0;
      const CNT = (n, t) => {
        const el = document.querySelector(S("@cv")), from = cnt, o = { v: from };
        tl.fromTo(o, { v: from }, { v: n, duration: 0.3, ease: "none", immediateRender: false, onUpdate: () => { el.textContent = String(Math.round(o.v)); } }, t);
        tl.fromTo(S("@cv"), { scale: 1.6, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false }, t);
        cnt = n;
      };
      // 场景开头的底图状态：已装好的门 1..g，计数 n，第一条通道是否已有“异常检测”
      let gN = 0, gB = false;
      const STATE = (g, n, b1 = false) => {
        gN = g; gB = b1;
        for (let i = 1; i <= g; i++) SHOW("@g-" + i);
        if (b1) SHOW("@g-1b");
        document.querySelector(S("@cv")).textContent = String(n); cnt = n;
      };
      // 讲解停留时的缓慢变化
      const KEEP = (s, i0, a, i1, b, k = 1.02) => BREATHE(s, at(i0, a), at(i1, b), k);
      // 聚焦一条通道：其余通道调暗
      const LANE = (i, t, o = 0.3) => {
        const others = [1, 2, 3, 4, 5, 6, 7].filter((k) => k !== i).flatMap((k) => (k <= gN ? ["@lane-" + k, "@g-" + k] : ["@lane-" + k]));
        if (i !== 1 && gB) others.push("@g-1b");
        DIM(others, t, o);
        FLASH("@ln-" + i, t + 0.1, "#FF9F43", 2);
      };
      const LANES = (t, g = 0, b1 = false) => {
        const els = [1, 2, 3, 4, 5, 6, 7].map((k) => "@lane-" + k);
        for (let k = 1; k <= g; k++) els.push("@g-" + k);
        if (b1) els.push("@g-1b");
        tl.to(S(els), { opacity: 1, duration: 0.4 }, t);
      };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // ---- 场景代码 ----
