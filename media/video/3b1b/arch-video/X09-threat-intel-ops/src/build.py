#!/usr/bin/env python3
"""Assemble compositions/*.html and index.html from src/.

Usage: python3 src/build.py            (run from anywhere; re-run after editing src/ or after tts.py)

Each scene src/scenes/<id>.html has two parts separated by a line `//--JS--`:
  1. SVG drawn on top of the shared map (may be empty);
  2. the scene's GSAP code, which runs after src/lib.js (so it can use tl, at, IN, RED, CNT …).
A scene that starts with the line `//NOMAP` gets no map.
{P} is replaced by the scene prefix "<id>-", so ids stay unique across scenes.
Timings come from cues.json (written by tools/tts.py), so build after synthesizing the voice.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
narr = json.load(open(os.path.join(EP, "narration.json")))
cues = json.load(open(os.path.join(EP, "cues.json")))
by_id = {s["id"]: s for s in cues["scenes"]}
MAP = open(os.path.join(HERE, "map.svg")).read()
MAP = re.sub(r"<!--.*?-->", "", MAP, flags=re.S)
LIB = open(os.path.join(HERE, "lib.js")).read()

STYLE = """    @font-face { font-family: "NotoSC"; src: url("assets/fonts/noto-sc.woff2") format("woff2"); font-weight: 100 900; }
    #root { position: absolute; inset: 0; background: #0f1117; overflow: hidden; }
    #root svg { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
    #root text { font-family: "NotoSC", sans-serif; }
    #root .mono, #root .mono text { font-family: ui-monospace, "SF Mono", Menlo, monospace; }
    #root .h { opacity: 0; }
    #root .dr { stroke-dasharray: 1; stroke-dashoffset: 1; }"""

os.makedirs(os.path.join(EP, "compositions"), exist_ok=True)
for sc in narr["scenes"]:
    sid = sc["id"]
    sp = os.path.join(HERE, "scenes", f"{sid}.html")
    src = open(sp).read() if os.path.exists(sp) else "//--JS--\n      END();\n"  # not written yet: bare map
    nomap = src.startswith("//NOMAP")
    if nomap:
        src = src.split("\n", 1)[1]
    svg, js = src.split("//--JS--", 1)
    cue = by_id[sid]
    block = "/*CUES*/" + json.dumps({"d": cue["duration"], "L": [[l["s"], l["e"]] for l in cue["lines"]]}) + "/*END*/"
    lib = re.sub(r"/\*CUES\*/.*?/\*END\*/", block, LIB, flags=re.S)
    body = ("" if nomap else MAP) + svg
    html = f"""<template>
  <style>
{STYLE}
  </style>
  <div id="root" data-composition-id="{sid}" data-duration="{cue['duration']}" data-width="1920" data-height="1080">
    <svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <g id="{{P}}all">
{body}
      </g>
    </svg>
  </div>
  <script>
    (function () {{
{lib}
{js}
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
""".replace("{P}", sid + "-")
    open(os.path.join(EP, "compositions", f"{sid}.html"), "w").write(html)

hosts = "\n".join(
    f'      <div id="{s["id"]}" data-composition-id="{s["id"]}" data-composition-src="compositions/{s["id"]}.html" '
    f'data-start="{s["start"]}" data-duration="{s["duration"]}" data-track-index="1" data-track-kind="graphics" '
    f'data-width="1920" data-height="1080"></div>' for s in cues["scenes"])
D = cues["duration"]
index = f"""<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      /* 威胁情报与链上情报运营 · 3b1b 风格。颜色语义全片固定，见 STORYBOARD.md §2。由 src/build.py 生成。 */
      @font-face {{ font-family: "NotoSC"; src: url("assets/fonts/noto-sc.woff2") format("woff2"); font-weight: 100 900; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0f1117; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #0f1117; font-family: "NotoSC", sans-serif; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{D}" data-width="1920" data-height="1080">
{hosts}
      <audio id="narration" class="clip" src="assets/narration.wav" data-start="0" data-duration="{D}" data-track-index="2" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
open(os.path.join(EP, "index.html"), "w").write(index)
print("built", len(narr["scenes"]), "scenes,", D, "s")
