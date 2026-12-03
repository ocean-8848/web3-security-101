#!/usr/bin/env python3
"""Coverage check: does a 3b1b deck cover its source chapter?

Usage: python3 media/video/3b1b/tools/coverage_arch_deck.py [--summary] arch/X18.json [...]

Each slide declares the chapter sections it teaches:  "covers": ["§3.2", "§6.4", "开场"]
Required sections (from handbook/architecture/XNN-*.md):
  - every numbered H2 except 术语表 / 动手练习与思考题 / 上手路径 / 评估检查点 (those are
    covered by the quiz and the answer slide, or are lookup material), plus the 开场;
  - every H3 under an H2 whose title contains 参考架构 / 落地做法 / 运营 / 失效案例 / 架构 /
    机制 / 控制 (the teaching core).
A section counts as covered if a slide lists it, or lists one of its H3 children (for H2s).
A slide may list at most 3 sections, and must actually teach them on screen.
Exit 1 if any required section is uncovered.
"""
import glob, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
SKIP_H2 = re.compile(r"术语表|动手练习|思考题|上手路径|评估检查点|延伸阅读|参考资料")
CORE_H2 = re.compile(r"参考架构|落地做法|运营|失效案例|架构|机制|控制|恢复|验收|门禁")


def sections(md):
    req, h2 = [], None
    for line in open(md, encoding="utf-8"):
        m2 = re.match(r"^## (.+)", line)
        m3 = re.match(r"^### (\d+\.\d+(?:\.\d+)?)\s*(.*)", line)
        if m2:
            title = m2.group(1).strip()
            num = re.match(r"(\d+)\.", title)
            h2 = None
            if title.startswith("开场"):
                req.append(("开场", title))
            elif num and not SKIP_H2.search(title):
                h2 = (f"§{num.group(1)}", title)
                req.append(h2)
            elif num:
                h2 = None
            core = bool(h2 and CORE_H2.search(h2[1]))
            cur_core = core
        elif m3 and h2 and cur_core:
            req.append((f"§{m3.group(1)}", m3.group(2).strip()))
    return req


def check(path, summary):
    spec = json.load(open(path, encoding="utf-8"))
    ch = spec["chapter"].upper()
    md = glob.glob(os.path.join(ROOT, "handbook", "architecture", f"{ch}-*.md"))
    if not md:
        print(f"[SKIP] {ch}: no chapter file")
        return 0
    req = sections(md[0])
    covered, over = set(), []
    for i, s in enumerate(spec["slides"], 1):
        if len(s.get("covers", [])) > 3:
            over.append(i)
        for c in s.get("covers", [])[:3]:
            c = c.strip()
            covered.add(c)
            m = re.match(r"§(\d+)\.", c)
            if m:
                covered.add(f"§{m.group(1)}")
    missing = [(k, t) for k, t in req if k not in covered]
    pct = 100 * (len(req) - len(missing)) / max(1, len(req))
    ok = "PASS" if not missing and not over else "FAIL"
    if over:
        print(f"  slides list > 3 sections (only first 3 count): {over}")
    print(f"[{ok}] {ch}: {len(req) - len(missing)}/{len(req)} sections covered ({pct:.0f}%), {len(spec['slides'])} slides")
    if missing and not summary:
        for k, t in missing:
            print(f"  MISSING {k} {t}")
    return len(missing) + len(over)


def main():
    summary = "--summary" in sys.argv
    paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    sys.exit(1 if sum(check(p, summary) for p in paths) else 0)


if __name__ == "__main__":
    main()
