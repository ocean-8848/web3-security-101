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
      const PULSE = (s, t, k = 1.15, n = 2) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: 0.22, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut" }, t);
      const STROKE = (s, t, c, d = 0.4) => tl.to(S(s), { stroke: c, duration: d }, t);
      const FLASH = (s, t, c, n = 2) => tl.to(S(s), { stroke: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      // 慢推：在一段时间里把对象轻微放大，避免长时间静止
      const DRIFT = (s, t0, t1, k = 1.05) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: t1 - t0, ease: "none", immediateRender: false }, t0);
      const FFLASH = (s, t, c, n = 2) => tl.to(S(s), { fill: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      const NUM = (s, to, t, d = 1.4, fmt = (v) => Math.round(v).toLocaleString("en-US"), from = 0) => {
        const o = { v: from }, el = document.querySelector(S(s));
        tl.fromTo(o, { v: from }, { v: to, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } }, t);
      };
      // 计数器：数字是 7 个叠放的 text，只切换透明度（可任意跳转，确定性）
      let cnt = 0;
      const CNT = (n, t) => {
        if (n === cnt) return;
        tl.to(S("@c" + cnt), { opacity: 0, duration: 0.12 }, t);
        tl.fromTo(S("@c" + n), { opacity: 0, scale: 1.6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, t);
        cnt = n;
      };
      // 应急链：第 i 环变成实线（演练过）/ 退回虚线；SOLID(n) 让前 n 环开场就是实线，计数器同步
      const GREEN = (i, t, count = true) => {
        tl.to(S("@lp" + i), { opacity: 0, duration: 0.4 }, t);
        tl.fromTo(S("@lg" + i), { opacity: 0, scale: 1.25, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" }, t);
        tl.to(S("@lt" + i), { fill: "#83C167", duration: 0.4 }, t + 0.1);
        tl.fromTo(S("@lk" + i), { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, t + 0.25);
        if (count) CNT(cnt + 1, t + 0.25);
      };
      const PAPER = (i, t, d = 0.8) => {
        tl.to(S("@lg" + i), { opacity: 0, duration: d }, t);
        tl.to(S("@lp" + i), { opacity: 1, duration: d }, t);
        tl.to(S("@lt" + i), { fill: "#e8e6df", duration: d }, t);
        tl.to(S("@lk" + i), { opacity: 0, duration: d * 0.6 }, t);
      };
      const SOLID = (n) => {
        for (let i = 1; i <= n; i++) { tl.set(S(["@lg" + i, "@lk" + i]), { opacity: 1 }, 0); tl.set(S("@lp" + i), { opacity: 0 }, 0); tl.set(S("@lt" + i), { fill: "#83C167" }, 0); }
        if (n > 0) { tl.set(S("@c0"), { opacity: 0 }, 0); tl.set(S("@c" + n), { opacity: 1 }, 0); cnt = n; }
      };
      // 聚焦本场景讲的那一环：其余环变暗，本环描橙并轻跳
      const FOCUS = (i, t, o = 0.35) => {
        for (let k = 1; k <= 5; k++) if (k !== i) tl.to(S("@l" + k), { opacity: o, duration: 0.4 }, t);
        tl.fromTo(S("@l" + i), { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.1, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      };
      const UNFOCUS = (t) => { for (let k = 1; k <= 5; k++) tl.to(S("@l" + k), { opacity: 1, duration: 0.4 }, t); };
      // 红点沿一条 path 移动（path 需有 id），从 a 到 b（0–1）
      const MOVE = (dot, path, t, d = 1.0, a = 0, b = 1) => {
        const el = document.querySelector(S(path)), len = el.getTotalLength(), o = { p: a }, D = document.querySelector(S(dot));
        const put = () => { const pt = el.getPointAtLength(len * o.p); D.setAttribute("cx", pt.x); D.setAttribute("cy", pt.y); };
        tl.fromTo(o, { p: a }, { p: b, duration: d, ease: "power1.inOut", onUpdate: put }, t);
      };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // ---- 场景代码 ----
