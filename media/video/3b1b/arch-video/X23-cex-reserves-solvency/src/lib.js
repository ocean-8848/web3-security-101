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
      // 天平：deg > 0 右盘（储备）下沉，deg < 0 左盘（负债）下沉；支点 960 740，半臂 400
      const TILTA = (deg) => { const dy = 400 * Math.sin(deg * Math.PI / 180); return dy; };
      const TILT = (deg, t, d = 0.9) => {
        const dy = TILTA(deg);
        tl.to(S("@beam"), { attr: { transform: "rotate(" + deg + " 960 740)" }, duration: d, ease: "power2.inOut" }, t);
        tl.to(S("@pLy"), { attr: { transform: "translate(0 " + (-dy) + ")" }, duration: d, ease: "power2.inOut" }, t);
        tl.to(S("@pRy"), { attr: { transform: "translate(0 " + dy + ")" }, duration: d, ease: "power2.inOut" }, t);
      };
      const TILT0 = (deg) => { const dy = TILTA(deg);
        tl.set(S("@beam"), { attr: { transform: "rotate(" + deg + " 960 740)" } }, 0);
        tl.set(S("@pLy"), { attr: { transform: "translate(0 " + (-dy) + ")" } }, 0);
        tl.set(S("@pRy"), { attr: { transform: "translate(0 " + dy + ")" } }, 0); };
      // 两侧堆叠高度（底边 662）：k = "L" | "R"
      const STK = (k, h, t, d = 0.8) => tl.to(S("@st" + k), { attr: { y: 662 - h, height: h }, duration: d, ease: "power2.inOut" }, t);
      const STK0 = (k, h) => tl.set(S("@st" + k), { attr: { y: 662 - h, height: h } }, 0);
      // 托盘上的分段：SEG0("R", i, 底高, 高, 颜色, 填充透明度, 虚线)
      const SEG0 = (k, i, b, h, c, fo = 0.5, dash = "none") => tl.set(S("@s" + k + i), { attr: { y: 662 - b - h, height: h, fill: c, "fill-opacity": fo, stroke: c, "stroke-dasharray": dash } }, 0);
      // 镜头：整架天平平移缩放（场景里的 @ov 叠加层跟着一起动）；SIDE = 缩到左半边，给右侧面板让位
      const CAM = (x, y, s, t, d = 1.0) => { tl.to(Q("@cam, @ov"), { attr: { transform: "translate(" + x + " " + y + ") scale(" + s + ")" }, duration: d, ease: "power2.inOut" }, t); tl.to(S("@lbl2"), { opacity: s < 1 ? 0 : 1, duration: 0.3 }, s < 1 ? t : t + d * 0.7); };
      const CAM0 = (x, y, s) => { tl.set(Q("@cam, @ov"), { attr: { transform: "translate(" + x + " " + y + ") scale(" + s + ")" } }, 0); tl.set(S("@lbl2"), { opacity: s < 1 ? 0 : 1 }, 0); };
      const SIDE = [-191, 128, 0.72];
      // 叠放的文字切换（数字变化）
      const SW = (a, b, t, d = 0.3) => { OUT(a, t, d * 0.7); IN(b, t + d * 0.5, d); };
      // 右上三个胶囊：0 欠多少 · 1 真有多少 · 2 凭什么信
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
