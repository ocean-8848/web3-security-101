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
      // 闸：GATES 让前面场景装好的闸开场就在；GATE 在 t 时刻装上一道新闸（hire on job move leave）
      const GATES = (...g) => g.forEach((n) => tl.set(S("@g-" + n), { opacity: 1 }, 0));
      const GATE = (n, t) => tl.fromTo(S("@g-" + n), { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, t);
      // 双人锁：TWOS 开场就在；TWO 在 t 时刻挂上
      const TWOS = (...g) => g.forEach((n) => tl.set(S("@two-" + n), { opacity: 1 }, 0));
      const TWO = (n, t) => tl.fromTo(S("@two-" + n), { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, t);
      const PULSE = (s, t, k = 1.15, n = 2) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: 0.22, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut" }, t);
      const STROKE = (s, t, c, d = 0.4) => tl.to(S(s), { stroke: c, duration: d }, t);
      const FLASH = (s, t, c, n = 2) => tl.to(S(s), { stroke: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      const NUM = (s, to, t, d = 1.4, fmt = (v) => Math.round(v).toLocaleString("en-US"), from = 0) => {
        const o = { v: from }, el = document.querySelector(S(s));
        tl.fromTo(o, { v: from }, { v: to, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } }, t);
      };
      // 一扇门变红（这个人能独自打开）/ 复原
      const RED = (z, t, d = 0.45, o = 0.34) => tl.to(S("@r-" + z), { opacity: o, duration: d, ease: "power2.out" }, t);
      const CLEAR = (z, t, d = 0.45) => tl.to(S("@r-" + z), { opacity: 0, duration: d, ease: "power2.inOut" }, t);
      // 计数器：数字是 7 个叠放的 text，只切换透明度（可任意跳转，确定性）
      let cnt = 0, cntT = -9;
      const CNT0 = (n) => { tl.set(S("@cnt"), { opacity: 1 }, 0); if (n === 0) return; tl.set(S("@n0"), { opacity: 0 }, 0); tl.set(S("@n" + n), { opacity: 1 }, 0); cnt = n; };
      const CNT = (n, t) => {
        if (n === cnt) return;
        t = Math.max(t, cntT + 0.34); cntT = t;
        tl.to(S("@n" + cnt), { opacity: 0, duration: 0.12 }, t);
        tl.fromTo(S("@n" + n), { opacity: 0, scale: 1.6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, t);
        cnt = n;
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
      const CAP = (k, t) => { if (capPrev) OUT(capPrev, t, 0.25); IN(k, t + 0.1, 0.4); capPrev = k; };
      const CAPOFF = (t) => { if (capPrev) OUT(capPrev, t, 0.25); capPrev = null; };
      // 地图整体调暗 / 复原
      // 场景里的人和钥匙线放在 <g id="{P}who"> 里，随地图一起调暗 / 复原
      const MW = () => (document.querySelector(S("@who")) ? S(["@map", "@who"]) : S("@map"));
      const MAPDIM = (t, o = 0.03) => tl.to(MW(), { opacity: Math.min(o, 0.03), duration: 0.45, ease: "power2.out" }, t);
      const MAPON = (t) => tl.to(MW(), { opacity: 1, duration: 0.45, ease: "power2.out" }, t);
      // 人：在 (x, y) 处的一个小人；KEY 从人画一条钥匙线到门
      const DOORX = { prod: 285, rel: 555, sec: 825, data: 1095, asset: 1365, edge: 1635 };
      const STX = { hire: 300, on: 630, job: 960, move: 1290, leave: 1620 };
      // ---- 场景代码 ----
