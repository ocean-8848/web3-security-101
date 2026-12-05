#!/usr/bin/env python3
"""Turn an architecture deck (arch/XNN.json) into a HyperFrames episode project.

Usage: python3 tools/deck_to_video.py arch/X03.json [out dir]
       (default out dir: arch-video/XNN)

One slide = one scene. The slide's `notes` become that scene's narration lines; its SVG is the
picture. The deck's reveal classes become GSAP tweens timed on the narration:

  stage order   .a1  .a2  .adraw  .a3  .apop  .a4     (same order as the deck viewer)

Elements with no reveal class are on screen from the first frame of the slide. Stage k of m is
placed at position k·n/m along the slide's n narration lines (line start + fraction of the line),
so the drawing builds up while the voice talks about it. A title card scene is added in front.

Then, as for the hand-made episodes:
  python3 tools/tts.py <out>              # voice + cues, writes timings into the scenes
  python3 tools/subset_font.py tools/.cache/NotoSansSC.ttf <out>
  cd <out> && npx hyperframes render . -o ../../output/raw/<name>.mp4
  python3 tools/burn_subs.py <out> output/raw/<name>.mp4 output/<name>.mp4 output/<name>.srt

Re-running this script rewrites the scenes and narration.json; tts.py caches unchanged lines.
"""
import html, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SKELETON = os.path.join(ROOT, "EP01-security-landscape")

deck_path = os.path.abspath(sys.argv[1])
deck = json.load(open(deck_path))
num = deck["chapter"].upper()                       # "X03"
out = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "arch-video", num)
os.makedirs(os.path.join(out, "compositions"), exist_ok=True)
os.makedirs(os.path.join(out, "assets", "fonts"), exist_ok=True)
for f in os.listdir(os.path.join(out, "compositions")):  # stale scenes from an older deck
    if f.endswith(".html"):
        os.remove(os.path.join(out, "compositions", f))

# Project skeleton (same HyperFrames version and config as the main series).
shutil.copy(os.path.join(SKELETON, "hyperframes.json"), out)
pkg = json.load(open(os.path.join(SKELETON, "package.json")))
pkg["name"] = f"arch-{num.lower()}"
json.dump(pkg, open(os.path.join(out, "package.json"), "w"), indent=2)
json.dump({"id": f"arch-{num}", "name": f"arch-{num}"}, open(os.path.join(out, "meta.json"), "w"), indent=2)

title = deck["title"]
short = re.split(r"[：:]", title)[0]
group_of = lambda n: ("01 · 通用底座" if n <= 13 else "02 · 交易所（CEX 与 DEX）" if n <= 25
                      else "03 · 公链与项目方" if n <= 30 else "04 · 生态服务与垂直赛道")
chap_no = int(num[1:])

STAGES = ["a1", "a2", "adraw", "a3", "apop", "a4"]
FADE = 0.4

STYLE = """
    @font-face { font-family: "NotoSC"; src: url("assets/fonts/noto-sc.woff2") format("woff2"); font-weight: 100 900; }
    #root { position: absolute; inset: 0; background: #0f1117; overflow: hidden; }
    #root .pic { position: absolute; inset: 0; }
    #root svg { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
    #root text { font-family: "NotoSC", sans-serif; }
    #root text.mono, #root .mono text, #root text .mono { font-family: ui-monospace, "SF Mono", Menlo, monospace; }
"""

SCRIPT = """
  <script>
    (function () {
      const C = /*CUES*/{"d": 10, "L": [[0.6, 9]]}/*END*/;
      const ID = "%(id)s", L = C.L, n = L.length;
      const root = document.querySelector('[data-composition-id="' + ID + '"]');
      const at = (p) => { const j = Math.min(Math.floor(p), n - 1), f = Math.min(p - j, 1); return L[j][0] + f * (L[j][1] - L[j][0]); };
      const tl = gsap.timeline({ paused: true });
      const pic = root.querySelector(".pic");
      tl.fromTo(pic, { opacity: 0 }, { opacity: 1, duration: %(fade)s, ease: "power2.out" }, 0);
      // slow push-in over the whole slide, so a long explanation never sits on a frozen frame
      tl.fromTo(pic, { scale: 1 }, { scale: 1.035, transformOrigin: "50%% 50%%", duration: C.d, ease: "none" }, 0);
      const order = %(stages)s;
      const stages = order.map((c) => [c, Array.from(root.querySelectorAll("." + c))]).filter((s) => s[1].length);
      const m = stages.length;
      stages.forEach(([c, els], k) => {
        // first stage lands with the first line; the rest spread over the narration
        const t0 = k === 0 ? Math.max(0.15, L[0][0] - 0.2) : at((k * n) / m);
        const gap = Math.min(0.12, 1.2 / els.length);
        els.forEach((el, i) => {
          const t = t0 + i * gap;
          if (c === "adraw") {
            tl.fromTo(el, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, t);
          } else if (c === "apop") {
            tl.from(el, { opacity: 0, scale: 0.6, transformOrigin: "50%% 50%%", duration: 0.45, ease: "back.out(2)" }, t);
          } else {
            tl.from(el, { opacity: 0, y: 14, duration: 0.55, ease: "power3.out" }, t);
          }
        });
      });
      tl.to(pic, { opacity: 0, duration: %(fade)s, ease: "power2.in" }, C.d - %(fade)s);
      window.__timelines[ID] = tl;
    })();
  </script>
"""


def scene_html(sid, svg, extra=""):
    # The deck viewer's CSS reveal classes would fight GSAP: keep the class names (GSAP selects
    # by them) but nothing in this file styles them.
    return f"""<template>
  <style>{STYLE}  </style>
  <div id="root" data-composition-id="{sid}" data-duration="10" data-width="1920" data-height="1080">
    <div class="pic">
{svg}
{extra}
    </div>
  </div>
{SCRIPT % {"id": sid, "fade": FADE, "stages": json.dumps(STAGES)}}</template>
"""


def sources_svg(srcs):
    if not srcs:
        return ""
    t = "来源：" + " · ".join(s["t"] for s in srcs)
    return (f'<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" style="pointer-events:none">'
            f'<text x="1850" y="1052" font-size="22" fill="#6b6f7a" text-anchor="end">{html.escape(t)}</text></svg>')


scenes = []

# Title card.
tid = "title"
card = f"""<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
  <rect width="1920" height="1080" fill="#0f1117"/>
  <text class="a1" x="960" y="380" font-size="34" fill="#8a8f99" text-anchor="middle" letter-spacing="4">Web3 安全架构与安全运营 · {html.escape(group_of(chap_no))}</text>
  <line class="adraw" pathLength="1" x1="660" y1="440" x2="1260" y2="440" stroke="#58C4DD" stroke-width="3"/>
  <text class="a2" x="960" y="560" font-size="88" fill="#e8e6df" text-anchor="middle" font-weight="800">{num} · {html.escape(short)}</text>
  <text class="a3" x="960" y="660" font-size="36" fill="#8a8f99" text-anchor="middle">{html.escape(title[len(short):].lstrip("：: "))}</text>
</svg>"""
open(os.path.join(out, "compositions", f"{tid}.html"), "w").write(scene_html(tid, card))
scenes.append({"id": tid, "lines": [f"Web3 安全架构与安全运营，第 {chap_no} 章：{short}。"]})

for i, s in enumerate(deck["slides"], 1):
    sid = f"s{i:02d}"
    svg = s["svg"].strip()
    open(os.path.join(out, "compositions", f"{sid}.html"), "w").write(scene_html(sid, svg, sources_svg(s.get("sources"))))
    scenes.append({"id": sid, "title": s["title"], "lines": [l.strip() for l in s["notes"] if l.strip()]})

narr_path = os.path.join(out, "narration.json")
json.dump({"voice": "zh-CN-YunxiNeural", "rate": "+5%", "pitch": "+3Hz", "source": os.path.relpath(deck_path, out),
           "scenes": scenes}, open(narr_path, "w"), ensure_ascii=False, indent=2)

hosts = "\n".join(
    f'      <div id="{sc["id"]}" data-composition-id="{sc["id"]}" data-composition-src="compositions/{sc["id"]}.html" '
    f'data-start="0" data-duration="10" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>'
    for sc in scenes)
index = f"""<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      /* {num} {html.escape(title)} · 由 tools/deck_to_video.py 从 arch/{num}.json 生成，不要手改。 */
      @font-face {{ font-family: "NotoSC"; src: url("assets/fonts/noto-sc.woff2") format("woff2"); font-weight: 100 900; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0f1117; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #0f1117; font-family: "NotoSC", sans-serif; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="10" data-width="1920" data-height="1080">
{hosts}
      <audio id="narration" class="clip" src="assets/narration.wav" data-start="0" data-duration="10" data-track-index="2" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
open(os.path.join(out, "index.html"), "w").write(index)
chars = sum(len("".join(sc["lines"])) for sc in scenes)
print(f"{out}: {len(scenes)} scenes, {chars} chars of narration (≈ {chars / 300:.1f} min)")
