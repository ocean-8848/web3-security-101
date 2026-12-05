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
      const CAP = (k, t) => { if (capPrev) OUT(capPrev, t, 0.22); IN(k, t + (capPrev ? 0.26 : 0.1), 0.4); capPrev = k; };
      const CAPOFF = (t) => { if (capPrev) OUT(capPrev, t, 0.25); capPrev = null; };
      // 底图整体调暗 / 复原（前景面板压在底图上时一律 0）
      const MAPDIM = (t, o = 0) => tl.to(S("@map"), { opacity: o, duration: 0.45, ease: "power2.out" }, t);
      const MAPON = (t, o = 1) => tl.to(S("@map"), { opacity: o, duration: 0.45, ease: "power2.out" }, t);
      const PIN = () => tl.set(S("@pin"), { opacity: 1 }, 0);
      // 叠放的文字切换
      const SW = (a, b, t, d = 0.3) => { OUT(a, t, d * 0.7); IN(b, t + d * 0.5, d); };
      // 底图部件：开场直接显示
      const SHOW = (...ss) => ss.forEach((s) => tl.set(S(s), { opacity: 1 }, 0));
      // 两岸各阶段的常驻部件（开场直接显示）
      const BASE = { nodes: ["@m-nodes"], low: ["@m-low"], lanes: ["@m-lanes"], inv: ["@m-inv"], okp: ["@m-ok-p"], okg: ["@m-ok-g"], okf: ["@m-ok-f"], okr: ["@m-ok-r"], okc: ["@m-ok-c"] };
      const BANK = (...ks) => ks.forEach((k) => {
        SHOW(...BASE[k]);
        if (k === "lanes") tl.set(S("@m-rq"), { opacity: 0 }, 0);
        if (k === "inv") tl.set(S("@m-blind"), { opacity: 0 }, 0);
      });
      // 亮一个控制徽标
      const OK = (k, t) => { POP("@m-ok-" + k, t, 0.45); PULSE("@m-ok-" + k, t + 0.45, 1.25, 1); };
      // 一粒金色资金沿 path 流动（dot 为场景里的 circle）
      const FLOW = (dot, path, t, d = 0.9) => { tl.set(S(dot), { opacity: 1 }, t); MOVE(dot, path, t, d); tl.set(S(dot), { opacity: 0 }, t + d); };
      // 文字颜色闪一下（tspan / text 用；tspan 不能缩放）
      const BLINK = (s, t, c = "#e8e6df", n = 2) => tl.to(S(s), { fill: c, duration: 0.22, yoyo: true, repeat: n * 2 - 1 }, t);
      // 画一条持久的下划线（rect 初始 width=0）
      const GROW = (s, t, w, d = 1.2, c) => tl.to(S(s), { attr: { width: w }, duration: d, ease: "power1.inOut" }, t);
      // ---- 场景代码 ----
