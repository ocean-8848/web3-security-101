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
      // 常驻底图：控制台（五根拉杆 × 四盏灯）+ 右侧协议合约与前端入口
      // 灯：lp{r}{c}，r 0 上线 · 1 改参数 · 2 升级 · 3 花金库 · 4 暂停；c 0 门禁 · 1 延迟 · 2 监控 · 3 演练
      
      const LAMP0 = (...rc) => rc.forEach(([r, c, col = "#83C167"]) => { tl.set(S("@lp" + r + c), { attr: { stroke: col, fill: col, "fill-opacity": 0.85 } }, 0); if (r === 4 && c === 1) tl.set(S("@lpq"), { opacity: 1 }, 0); });
      const LAMP = (r, c, t, col = "#83C167") => {
        tl.to(S("@lp" + r + c), { attr: { stroke: col, fill: col, "fill-opacity": 0.85 }, duration: 0.35 }, t);
        tl.fromTo(S("@lh" + r + c), { opacity: 0.9, attr: { r: 26 } }, { opacity: 0, attr: { r: 60 }, duration: 0.7, ease: "power2.out", immediateRender: false }, t);
        if (r === 4 && c === 1) IN("@lpq", t + 0.15, 0.3);
      };
      // 亮灯计数：叠放的数字 cn0–cn20，CNT0(n) 设初值，CNT(a, b, t) 从 a 切到 b
      const CNT0 = (n) => { for (let i = 0; i <= 20; i++) tl.set(S("@cn" + i), { opacity: i === n ? 1 : 0 }, 0); };
      const CNT = (a, b, t) => { tl.to(S("@cn" + a), { opacity: 0, duration: 0.15 }, t); tl.fromTo(S("@cn" + b), { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: false }, t + 0.17); PULSE("@cnt", t + 0.2, 1.12, 1); };
      // 拉杆高亮：拉下 / 复位（只动内层 @lv{r}k）
      const PULL = (r, t, d = 0.5) => tl.to(S("@lv" + r + "k"), { attr: { cy: 66 }, duration: d, ease: "power2.inOut" }, t);
      const PULL0 = (r) => tl.set(S("@lv" + r + "k"), { attr: { cy: 66 } }, 0);
      const UNPULL = (r, t, d = 0.5) => tl.to(S("@lv" + r + "k"), { attr: { cy: 14 }, duration: d, ease: "power2.inOut" }, t);
      const ROWHI = (r, t) => { tl.to(S("@rn" + r), { fill: "#B48EF0", duration: 0.3 }, t); PULSE("@row" + r, t, 1.05, 1); };
      // 右侧（合约 + 连线 + 前端）可整体隐去，给右侧面板让位
      const RIGHTOFF = (t) => OUT("@right", t, 0.35);
      const RIGHTON = (t) => tl.to(S("@right"), { opacity: 1, duration: 0.45, ease: "power2.out" }, t);
      const RIGHT0 = (o) => tl.set(S("@right"), { opacity: o }, 0);
      // 右上三个胶囊：0 谁能改 · 1 怎么改 · 2 谁能停
      // 叠放的文字切换（数字变化）
      const SW = (a, b, t, d = 0.3) => { OUT(a, t, d * 0.7); IN(b, t + d * 0.5, d); };
      const CHON = { stroke: "#83C167", fill: "#111a11" };
      const CHIPS0 = (...on) => { tl.set(S("@chips"), { opacity: 1 }, 0); on.forEach((i) => { tl.set(S("@chb-" + i), CHON, 0); tl.set(S("@cht-" + i), { fill: "#83C167" }, 0); }); };
      const CHIP = (i, t) => { tl.to(S("@chb-" + i), { ...CHON, duration: 0.3 }, t); tl.to(S("@cht-" + i), { fill: "#83C167", duration: 0.3 }, t); PULSE("@ch-" + i, t + 0.1, 1.15, 1); };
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
