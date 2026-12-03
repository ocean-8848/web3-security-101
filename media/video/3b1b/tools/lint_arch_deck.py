#!/usr/bin/env python3
"""Automated QA linter for 3b1b vector architecture deck JSON files.

Usage: python3 media/video/3b1b/tools/lint_arch_deck.py media/video/3b1b/arch/X15.json [...]
"""
import json, re, sys
import xml.etree.ElementTree as ET

BANNED = re.compile(r"域[①②③④⑤⑥]|六个保护域|保护域|域间")
CJK = re.compile(r"[\u4e00-\u9fff]")


def text_of(el):
    return "".join(el.itertext()).strip()


def lint_one(path):
    spec = json.load(open(path, encoding="utf-8"))
    ch = spec["chapter"]
    errs, warns = [], []

    raw_text = json.dumps(spec, ensure_ascii=False)
    m_ban = BANNED.findall(raw_text)
    if m_ban:
        errs.append(f"banned domain wording found: {sorted(set(m_ban))}")

    slides = spec.get("slides", [])
    quiz = spec.get("quiz", [])
    if not (14 <= len(slides) <= 19):
        warns.append(f"slide count {len(slides)} outside target 14-19")
    if len(quiz) != 3:
        errs.append(f"expected 3 quiz items, got {len(quiz)}")
    for i, q in enumerate(quiz, 1):
        for k in ("q", "a"):
            v = q.get(k, "")
            if "<" in v or "**" in v:
                errs.append(f"quiz {i}.{k} contains raw HTML or markdown **")

    for idx, s in enumerate(slides, 1):
        lbl = f"{ch} s{idx:02d}"
        try:
            root = ET.fromstring(s["svg"])
        except ET.ParseError as e:
            errs.append(f"{lbl}: invalid XML {e}")
            continue
        if root.attrib.get("viewBox") != "0 0 1920 1080":
            errs.append(f"{lbl}: bad viewBox {root.attrib.get('viewBox')}")
        ids = [el.attrib["id"] for el in root.iter() if "id" in el.attrib]
        dups = {x for x in ids if ids.count(x) > 1}
        if dups:
            errs.append(f"{lbl}: duplicate ids {dups}")

        for el in root.iter():
            tag = el.tag.split("}")[-1]
            if tag == "text":
                fs_raw = el.attrib.get("font-size", "24")
                m_fs = re.match(r"(\d+(?:\.\d+)?)", fs_raw)
                fs = float(m_fs.group(1)) if m_fs else 24.0
                if fs < 22:
                    errs.append(f"{lbl}: font-size {fs} < 22 ('{text_of(el)[:20]}')")
                cls = el.attrib.get("class", "")
                if "mono" in cls.split() and CJK.search(text_of(el)):
                    errs.append(f"{lbl}: CJK inside .mono ('{text_of(el)[:25]}')")
                x = float(el.attrib.get("x", "960"))
                y = float(el.attrib.get("y", "540"))
                if x < 45 or x > 1875 or y < 45 or y > 1035:
                    warns.append(f"{lbl}: text near/out of bounds ({x},{y}) '{text_of(el)[:18]}'")
            elif tag == "rect":
                w = float(el.attrib.get("width", "0"))
                h = float(el.attrib.get("height", "0"))
                x = float(el.attrib.get("x", "0"))
                y = float(el.attrib.get("y", "0"))
                if not (w == 1920 and h == 1080):
                    if x < 35 or x + w > 1885 or y < 35 or y + h > 1045:
                        warns.append(f"{lbl}: rect near/out of bounds x={x}..{x+w} y={y}..{y+h}")

    status = "PASS" if not errs else "FAIL"
    print(f"[{status}] {path}: {len(slides)} slides, {len(quiz)} quiz | errs={len(errs)} warns={len(warns)}")
    for e in errs:
        print(f"  ERR : {e}")
    for w in warns[:8]:
        print(f"  WARN: {w}")
    return len(errs)


def main():
    total_errs = 0
    for p in sys.argv[1:]:
        total_errs += lint_one(p)
    sys.exit(1 if total_errs else 0)


if __name__ == "__main__":
    main()
