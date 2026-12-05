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
      // 常驻底图：外壳。左：不可信输入 → 模型 / 编排器；外壳内：策略引擎（六条规则灯）、暂停开关、三个出口（放行 → 签名层 → 钱包 / 升级 → 人工 / 拒绝）、审计日志
      // 规则灯 rl0–rl5：0 白名单 · 1 预算上限 · 2 参数校验 · 3 人工确认 · 4 不可信标记 · 5 工具登记
      const RULE0 = (...ix) => ix.forEach((i) => { tl.set(S("@rl" + i), { attr: { fill: "#83C167", stroke: "#83C167" } }, 0); tl.set(S("@rt" + i), { fill: "#e8e6df" }, 0); });
      const RULE = (i, t) => {
        tl.to(S("@rl" + i), { attr: { fill: "#83C167", stroke: "#83C167" }, duration: 0.35 }, t);
        tl.to(S("@rt" + i), { fill: "#e8e6df", duration: 0.35 }, t);
        tl.fromTo(S("@rh" + i), { opacity: 0.9, attr: { r: 12 } }, { opacity: 0, attr: { r: 34 }, duration: 0.7, ease: "power2.out", immediateRender: false }, t);
      };
      // 右上“最坏损失”读数：叠放的 mv0–mv3（？ / 整个金库 / 钱包余额 / ≤ 1000 美元 / 天）
      const MV0 = (n) => { tl.set(S("@meter"), { opacity: 1 }, 0); for (let i = 0; i < 4; i++) tl.set(S("@mv" + i), { opacity: i === n ? 1 : 0 }, 0); };
      const MV = (a, b, t) => { tl.to(S("@mv" + a), { opacity: 0, duration: 0.2 }, t); tl.fromTo(S("@mv" + b), { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, t + 0.2); PULSE("@meterbox", t + 0.25, 1.05, 1); };
      // 审计日志：逐格写入。LOG0(n) 先显示 n 格；LOG(t) 写下一格
      let logN = 0;
      const LOG0 = (n) => { for (let i = 0; i < n; i++) tl.set(S("@lg" + i), { opacity: 0.85 }, 0); logN = n; };
      const LOG = (t, col = "#58C4DD") => { if (logN > 23) return; const id = "@lg" + logN++; tl.set(S(id), { attr: { fill: col } }, 0); tl.fromTo(S(id), { opacity: 0, scaleY: 0.2, transformOrigin: "50% 100%" }, { opacity: 0.85, scaleY: 1, duration: 0.3, immediateRender: false }, t); };
      // 暂停开关：OFF = 拨到红色（暂停）
      const KILL = (t) => { tl.to(S("@ksk"), { attr: { cx: 1106 }, fill: "#FC6255", duration: 0.35 }, t); tl.to(S("@ksb"), { stroke: "#FC6255", duration: 0.35 }, t); };
      const UNKILL = (t) => { tl.to(S("@ksk"), { attr: { cx: 1070 }, fill: "#83C167", duration: 0.35 }, t); tl.to(S("@ksb"), { stroke: "#83C167", duration: 0.35 }, t); };
      // 点沿一条 path 移动（path 需有 id），从 a 到 b（0–1）
      const MOVE = (dot, path, t, d = 1.0, a = 0, b = 1) => {
        const el = document.querySelector(S(path)), len = el.getTotalLength(), o = { p: a }, D = document.querySelector(S(dot));
        const put = () => { const pt = el.getPointAtLength(len * o.p); D.setAttribute("cx", pt.x); D.setAttribute("cy", pt.y); };
        tl.fromTo(o, { p: a }, { p: b, duration: d, ease: "power1.inOut", onUpdate: put, immediateRender: false }, t);
      };
      // 场景首尾：整体淡入 / 淡出
      tl.fromTo(S("@all"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      const END = (blur = false) => tl.to(S("@all"), { opacity: 0, ...(blur ? { filter: "blur(6px)" } : {}), duration: 0.4, ease: "power2.in" }, C.d - 0.45);
      // 底图整体调暗 / 复原（面板压在底图上时降到 0）
      const MAPDIM = (t, o = 0) => tl.to(S("@map"), { opacity: o, duration: 0.45, ease: "power2.out" }, t);
      const MAPON = (t, o = 1) => tl.to(S("@map"), { opacity: o, duration: 0.45, ease: "power2.out" }, t);
      const MAP0 = (o) => tl.set(S("@map"), { opacity: o }, 0);
      const PIN = () => tl.set(S("@pin"), { opacity: 1 }, 0);
      // 慢呼吸：长句里保持画面在动
      const BREATHE = (s, t, d = 3) => tl.fromTo(S(s), { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.025, duration: d / 2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      // 叠放的文字切换
      const SW = (a, b, t, d = 0.3) => { OUT(a, t, d * 0.7); IN(b, t + d * 0.5, d); };
      // 场景内一个面板换下一个：旧的模糊淡出
      const SWAPOUT = (s, t) => tl.to(S(s), { opacity: 0, filter: "blur(8px)", duration: 0.4, ease: "power2.in" }, t);
      // ---- 场景代码 ----
