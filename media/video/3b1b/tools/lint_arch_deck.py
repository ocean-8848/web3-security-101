#!/usr/bin/env python3
"""Format + content-density linter for 3b1b architecture decks (media/video/3b1b/arch/X*.json).

Usage: python3 media/video/3b1b/tools/lint_arch_deck.py arch/X15.json [...]
       add --summary to print one line per deck only.

Format gates (error): valid SVG, viewBox, unique ids, font-size >= 22, no CJK in .mono,
  banned wording, 3 plain-text quiz items.
Content gates (error unless noted), per slide:
  on-screen chars 80..400 (warn > 300 or < 120), drawn shapes >= 6, staged-reveal elements >= 3,
  speaker notes >= 120 chars, small-text ratio (font-size <= 24) <= 40% of <text> elements,
  slides that cite incident money/dates need a `sources` list.
Per deck: 15..32 slides (sized to cover the chapter, see coverage_arch_deck.py), >= 7 scenes, >= 2 slides marked "calc": true whose picture shows a
  worked calculation (digits plus an operator), each quiz answer >= 120 chars.
"""
import json, re, sys
import xml.etree.ElementTree as ET

BANNED = re.compile(r"域[①②③④⑤⑥]|六个保护域|保护域|域间")
CJK = re.compile(r"[\u4e00-\u9fff]")
NS = "{http://www.w3.org/2000/svg}"
SHAPES = {"path", "line", "circle", "polygon", "polyline", "ellipse", "rect"}
ANIM = re.compile(r"\b(a[1-4]|adraw|apop)\b")
# money amounts or dated incidents that need a citation
CITE = re.compile(r"\$\s?\d|\d[\d,.]*\s*(亿|万)?\s*美元|\b20\d\d\s*年\s*\d{1,2}\s*月|\b20\d\d-\d\d\b")
CALC_OP = re.compile(r"[=×÷+−\-*/<>≤≥≈%]")
SRC_URL = re.compile(r"^(https?://|\.\./\.\./index\.html#[a-z]\d\d)")


def tag(el):
    return el.tag.replace(NS, "")


def visible_text(el):
    return re.sub(r"\s+", "", "".join(el.itertext()))


def lint_one(path):
    spec = json.load(open(path, encoding="utf-8"))
    ch = spec["chapter"]
    errs, warns = [], []

    hits = BANNED.findall(json.dumps(spec, ensure_ascii=False))
    if hits:
        errs.append(f"banned wording: {sorted(set(hits))}")

    slides, quiz = spec.get("slides", []), spec.get("quiz", [])
    if not 15 <= len(slides) <= 32:
        errs.append(f"slide count {len(slides)} not in 15..32")
    scenes = {s.get("scene") for s in slides}
    if len(scenes) < 7:
        errs.append(f"only {len(scenes)} scenes (need >= 7)")
    if len(quiz) != 3:
        errs.append(f"expected 3 quiz items, got {len(quiz)}")
    for i, q in enumerate(quiz, 1):
        for k in ("q", "a"):
            if "<" in q.get(k, "") or "**" in q.get(k, ""):
                errs.append(f"quiz {i}.{k} has HTML or **")
        if len(q.get("a", "")) < 120:
            errs.append(f"quiz {i} answer {len(q.get('a', ''))} chars (< 120)")

    calc_ok = 0
    for idx, s in enumerate(slides, 1):
        lbl = f"s{idx:02d}"
        try:
            root = ET.fromstring(s["svg"])
        except ET.ParseError as e:
            errs.append(f"{lbl}: invalid XML {e}")
            continue
        if root.attrib.get("viewBox") != "0 0 1920 1080":
            errs.append(f"{lbl}: bad viewBox")
        ids = [el.attrib["id"] for el in root.iter() if "id" in el.attrib]
        dups = {x for x in ids if ids.count(x) > 1}
        if dups:
            errs.append(f"{lbl}: duplicate ids {sorted(dups)}")

        texts, small, chars, shapes, anim = [], 0, 0, 0, 0
        for el in root.iter():
            t = tag(el)
            if ANIM.search(el.attrib.get("class", "")):
                anim += 1
            if t in SHAPES:
                w, h = el.attrib.get("width"), el.attrib.get("height")
                if not (t == "rect" and w == "1920" and h == "1080"):
                    shapes += 1
            if t != "text":
                continue
            txt = visible_text(el)
            texts.append(txt)
            chars += len(txt)
            m = re.match(r"(\d+(?:\.\d+)?)", el.attrib.get("font-size", "24"))
            fs = float(m.group(1)) if m else 24.0
            if fs < 22:
                errs.append(f"{lbl}: font-size {fs} < 22 ('{txt[:16]}')")
            if fs <= 24:
                small += 1
            for sub in [el, *el.iter()]:
                if "mono" in sub.attrib.get("class", "").split() and CJK.search("".join(sub.itertext())):
                    errs.append(f"{lbl}: CJK inside .mono ('{txt[:16]}')")
                    break
            x, y = float(el.attrib.get("x", "960")), float(el.attrib.get("y", "540"))
            if not (45 <= x <= 1875 and 45 <= y <= 1035):
                warns.append(f"{lbl}: text near edge ({x:.0f},{y:.0f})")

        if chars > 400:
            errs.append(f"{lbl}: {chars} on-screen chars (> 400)")
        elif chars > 300:
            warns.append(f"{lbl}: {chars} on-screen chars (> 300)")
        if chars < 80:
            errs.append(f"{lbl}: {chars} on-screen chars (< 80)")
        elif chars < 120:
            warns.append(f"{lbl}: {chars} on-screen chars (< 120)")
        if shapes < 6:
            errs.append(f"{lbl}: {shapes} drawn shapes (< 6)")
        if anim < 3:
            errs.append(f"{lbl}: {anim} staged-reveal elements (< 3)")
        if texts and small / len(texts) > 0.40:
            errs.append(f"{lbl}: small text {small}/{len(texts)} = {small / len(texts):.0%} (> 40%)")
        notes = "".join(s.get("notes", []))
        if len(notes) < 120:
            errs.append(f"{lbl}: notes {len(notes)} chars (< 120)")

        cited = CITE.search("".join(texts) + notes + "".join(s.get("points", [])))
        srcs = s.get("sources") or []
        if cited and not srcs:
            errs.append(f"{lbl}: cites '{cited.group(0)}' but has no sources")
        for src in srcs:
            if not (src.get("t") and SRC_URL.match(src.get("u", ""))):
                errs.append(f"{lbl}: bad source entry {src}")

        if s.get("calc"):
            digits = sum(1 for t in texts if re.search(r"\d", t))
            if digits >= 3 and any(CALC_OP.search(t) and re.search(r"\d", t) for t in texts):
                calc_ok += 1
            else:
                errs.append(f"{lbl}: marked calc but picture shows no worked numbers")
    if calc_ok < 2:
        errs.append(f"only {calc_ok} valid calc slides (need >= 2)")

    ok = "PASS" if not errs else "FAIL"
    print(f"[{ok}] {ch}: {len(slides)} slides, {len(scenes)} scenes | errs={len(errs)} warns={len(warns)}")
    if "--summary" not in sys.argv:
        for e in errs:
            print(f"  ERR : {e}")
        for w in warns[:10]:
            print(f"  WARN: {w}")
    return len(errs)


def main():
    paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    total = sum(lint_one(p) for p in paths)
    sys.exit(1 if total else 0)


if __name__ == "__main__":
    main()
