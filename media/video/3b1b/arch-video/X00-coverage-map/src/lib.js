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
      // 计数器：数字是叠放的 text（id = 前缀 + n），只切换透明度（可任意跳转，确定性）
      const cnts = {};
      const CNT = (pre, n, t) => {
        const cur = cnts[pre] === undefined ? 0 : cnts[pre];
        if (n === cur) return;
        tl.to(S("@" + pre + cur), { opacity: 0, duration: 0.12 }, t);
        tl.fromTo(S("@" + pre + n), { opacity: 0, scale: 1.6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, t);
        cnts[pre] = n;
      };
      // 地图上的地块：t{i} 外层，r{i} 方块，f{i}-k 四层横条
      const TP = /*TILEPOS*/[[270, 370], [370, 370], [470, 370], [570, 370], [270, 470], [370, 470], [470, 470], [570, 470], [270, 570], [370, 570], [470, 570], [570, 570], [270, 670], [370, 670], [750, 370], [850, 370], [950, 370], [1050, 370], [750, 470], [850, 470], [950, 470], [1050, 470], [750, 570], [850, 570], [950, 570], [1050, 570], [1230, 370], [1330, 370], [1230, 470], [1330, 470], [1230, 570], [1510, 370], [1610, 370], [1710, 370], [1510, 470], [1610, 470], [1710, 470], [1510, 570], [1610, 570], [1710, 570]];
      // 点亮 / 复原一块地
      const LIT = (i, t, c = "#83C167") => { tl.to(S("@r" + i), { stroke: c, strokeWidth: 5, fill: c === "#83C167" ? "#132013" : c === "#FC6255" ? "#241416" : "#21190f", duration: 0.35 }, t); };
      const UNLIT = (i, t) => { tl.to(S("@r" + i), { stroke: "#58C4DD", strokeWidth: 3, fill: "#121a22", duration: 0.35 }, t); };
      // 地图上全部地块一次显示（场景开场）
      const MAPON = () => tl.set(S("@map"), { opacity: 1 }, 0);
      // 圆点沿一条 path 移动（path 需有 id），从 a 到 b（0–1）
      const MOVE = (dot, path, t, d = 1.0, a = 0, b = 1) => {
        const el = document.querySelector(S(path)), len = el.getTotalLength(), o = { p: a }, D = document.querySelector(S(dot));
        const put = () => { const pt = el.getPointAtLength(len * o.p); D.setAttribute("cx", pt.x); D.setAttribute("cy", pt.y); };
        tl.fromTo(o, { p: a }, { p: b, duration: d, ease: "power1.inOut", onUpdate: put }, t);
      };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // ---- 场景代码 ----
