#!/usr/bin/env python3
"""Build self-contained vector 3b1b-style HTML slides for Web3 安全架构与安全运营 (X00-X39).

Usage:
  python3 media/video/3b1b/tools/make_arch_deck.py media/video/3b1b/arch/X01.json
  python3 media/video/3b1b/tools/make_arch_deck.py --all
"""
import glob, html, json, os, re, sys
import xml.etree.ElementTree as ET

TOOLS = os.path.dirname(os.path.abspath(__file__))
VIDEO_3B1B = os.path.dirname(TOOLS)
MEDIA = os.path.dirname(os.path.dirname(VIDEO_3B1B))
OUT_DIR = os.path.join(MEDIA, "decks", "3b1b")
TPL_PATH = os.path.join(TOOLS, "deck-viewer-svg.html")


def validate_svg(svg_str, label):
    assert "<script" not in svg_str.lower(), f"{label}: <script> not allowed in SVG"
    try:
        root = ET.fromstring(svg_str)
    except ET.ParseError as e:
        raise AssertionError(f"{label}: invalid SVG XML: {e}") from e
    tag = root.tag.split("}")[-1]
    assert tag == "svg", f"{label}: root tag must be <svg>, got {tag}"
    vb = root.attrib.get("viewBox", "")
    assert vb == "0 0 1920 1080", f"{label}: viewBox must be '0 0 1920 1080', got '{vb}'"
    # Check duplicate IDs inside one SVG
    ids = [el.attrib["id"] for el in root.iter() if "id" in el.attrib]
    dups = {i for i in ids if ids.count(i) > 1}
    assert not dups, f"{label}: duplicate SVG ids {dups}"
    # Warn if any font-size < 20
    tiny = []
    for el in root.iter():
        fs = el.attrib.get("font-size")
        if fs:
            m = re.match(r"(\d+(?:\.\d+)?)", fs)
            if m and float(m.group(1)) < 20:
                tiny.append(fs)
    if tiny:
        print(f"  WARNING {label}: tiny font-size found: {tiny}")


def build_one(spec_path):
    spec = json.load(open(spec_path, encoding="utf-8"))
    ch = spec["chapter"]
    assert re.match(r"^x\d\d$", ch), f"{spec_path}: chapter must match xNN, got {ch}"
    assert spec.get("title"), f"{spec_path}: missing title"
    sections = spec["sections"]
    slides = spec["slides"]
    quiz = spec.get("quiz", [])
    assert 12 <= len(slides) <= 32, f"{spec_path}: expected 12-32 slides, got {len(slides)}"
    assert len(quiz) == 3, f"{spec_path}: expected exactly 3 quiz items, got {len(quiz)}"

    for idx, s in enumerate(slides, 1):
        lbl = f"{ch} slide {idx} ({s.get('title', '')})"
        assert s["scene"] in sections, f"{lbl}: unknown scene '{s['scene']}'"
        assert s.get("title"), f"{lbl}: missing title"
        assert 1 <= len(s.get("points", [])) <= 3, f"{lbl}: points must have 1-3 items"
        assert 1 <= len(s.get("notes", [])) <= 8, f"{lbl}: notes must have 1-8 lines"
        assert s.get("svg"), f"{lbl}: missing svg"
        validate_svg(s["svg"], lbl)

    for idx, q in enumerate(quiz, 1):
        assert q.get("q") and q.get("a"), f"{ch} quiz {idx}: missing q or a"

    data = dict(
        chapter=ch,
        title=spec["title"],
        sections=sections,
        slides=[
            dict(
                scene=s["scene"],
                title=s["title"],
                points=s["points"],
                notes=s["notes"],
                svg=s["svg"],
                **({"sources": s["sources"]} if s.get("sources") else {}),
            )
            for s in slides
        ],
        quiz=quiz,
    )
    tpl = open(TPL_PATH, encoding="utf-8").read()
    page = tpl.replace("/*DECK_DATA*/null", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")) \
              .replace("{{TITLE}}", html.escape(spec["title"]))
    os.makedirs(OUT_DIR, exist_ok=True)
    out_path = os.path.join(OUT_DIR, f"{ch}.html")
    open(out_path, "w", encoding="utf-8").write(page)
    print(f"{out_path}: {len(slides)} slides + {len(quiz)} quiz ({len(page) / 1024:.1f} KB)")


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        sys.exit(1)
    if args[0] == "--all":
        paths = sorted(glob.glob(os.path.join(VIDEO_3B1B, "arch", "X*.json")))
        assert paths, "No arch/X*.json files found"
        for p in paths:
            build_one(p)
    else:
        for p in args:
            build_one(p)


if __name__ == "__main__":
    main()
