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
      // 流水线：七站 st-0..6（收到 · 分诊 · 复现 · 修复 · 验证 · 披露 · 付款），报告信封 tok 画在 x = 0，由 TOK 平移
      const PX = [330, 560, 790, 1020, 1250, 1480, 1710];
      const GO = "#83C167", NOW = "#FF9F43", IDLE = "#8a8f99";
      const ST = (i, c, t = 0, d = 0.4) => {
        if (t === 0) { tl.set(S("@st-" + i), { stroke: c }, 0); tl.set(S("@sl-" + i), { fill: c }, 0); }
        else { tl.to(S("@st-" + i), { stroke: c, duration: d }, t); tl.to(S("@sl-" + i), { fill: c, duration: d }, t); }
      };
      // STAGE(n, t)：前 n 站已过（绿），第 n 站当前（橙），其余灰
      const STAGE = (n, t = 0) => { for (let i = 0; i < 7; i++) ST(i, i < n ? GO : i === n ? NOW : IDLE, t); };
      let tokx = 150;
      const TOK = (x, t = 0, d = 0.9) => { const v = typeof x === "number" && x < 7 ? PX[x] : x; if (t === 0) tl.set(S("@tok"), { x: v }, 0); else tl.to(S("@tok"), { x: v, duration: d, ease: "power2.inOut" }, t); tokx = v; };
      // 基础：钉住的问题；all = 流水线和信封也显示
      const BASE = (all = false) => { SHOW("@pin"); if (all) SHOW("@pipe", "@tok"); };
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
      const FFLASH = (s, t, c, n = 2) => tl.to(S(s), { fill: c, duration: 0.18, yoyo: true, repeat: n * 2 - 1 }, t);
      const DRIFT = (s, t0, t1, k = 1.04) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: k, duration: t1 - t0, ease: "none", immediateRender: false }, t0);
      // 底部提示条（每场景用 %cap 文字，cap(新, t, 旧)）
      const cap = (k, t, prev) => { if (prev) OUT(prev, t, 0.25); IN(k, t + 0.1, 0.4); };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // ---- 场景代码 ----
