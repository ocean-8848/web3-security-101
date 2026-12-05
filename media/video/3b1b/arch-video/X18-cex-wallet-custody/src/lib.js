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
      // 水箱染红 / 复原（map.svg 里的 r-<c|w|h>）
      const RED = (z, t, d = 0.45, o = 0.34) => tl.to(S("@r-" + z), { opacity: o, duration: d, ease: "power2.out" }, t);
      const CLEAR = (z, t, d = 0.45) => tl.to(S("@r-" + z), { opacity: 0, duration: d, ease: "power2.inOut" }, t);
      // 水位：f = 0–1（水箱内高度比例）
      const TK = { c: [250, 620], w: [420, 900], h: [640, 900] };
      const LVA = (k, f) => { const [a, b] = TK[k], H = (b - a - 12) * f; return { y: b - 6 - H, height: H }; };
      const LV = (k, f, t, d = 0.8) => tl.to(S("@wl-" + k), { attr: LVA(k, f), duration: d, ease: "power2.inOut" }, t);
      const LV0 = (k, f) => tl.set(S("@wl-" + k), { attr: LVA(k, f) }, 0);
      // 管道流动（f-<cw|dw|wh|hu>）：颜色 + 虚线流动（可跳转）
      const FL = (k, t, c = "#F0B90B", d = 2.0) => {
        tl.set(S("@f-" + k), { stroke: c, opacity: 1, strokeDasharray: "0.05 0.05" }, t);
        tl.fromTo(S("@f-" + k), { strokeDashoffset: 0 }, { strokeDashoffset: -0.5, duration: d, ease: "none", immediateRender: false }, t);
      };
      const UNFL = (k, t) => tl.to(S("@f-" + k), { opacity: 0, duration: 0.3 }, t);
      // 阀门颜色：绿 = 控制、红 = 失守、橙 = 关闭 / 暂停、灰 = 无
      const VAL = (k, c, t, d = 0.3) => { tl.to(S("@vc-" + k), { stroke: c, duration: d }, t); tl.to(S("@vb-" + k), { fill: c, duration: d }, t); tl.to(S("@vl-" + k), { fill: c, duration: d }, t); };
      const VAL0 = (k, c) => { tl.set(S("@vc-" + k), { stroke: c }, 0); tl.set(S("@vb-" + k), { fill: c }, 0); tl.set(S("@vl-" + k), { fill: c }, 0); };
      // 右上四个胶囊：0 多快 · 1 多少 · 2 谁 · 3 核对
      const CHON = { stroke: "#83C167", fill: "#111a11" };
      const CHIPS0 = (...on) => { tl.set(S("@chips"), { opacity: 1 }, 0); on.forEach((i) => { tl.set(S("@chb-" + i), CHON, 0); tl.set(S("@cht-" + i), { fill: "#83C167" }, 0); }); };
      const CHIP = (i, t) => { tl.to(S("@chb-" + i), { ...CHON, duration: 0.3 }, t); tl.to(S("@cht-" + i), { fill: "#83C167", duration: 0.3 }, t); PULSE("@ch-" + i, t + 0.1, 1.15, 1); };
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
