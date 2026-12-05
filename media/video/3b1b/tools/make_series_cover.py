#!/usr/bin/env python3
"""B 站合集封面：专题一 · 通用底座。输出 16:10（1920×1200）和 4:3（1600×1200）。

Usage: python3 tools/make_series_cover.py [out dir]
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, "tools", ".cache", "NotoSansSC.ttf")
BG, INK, MUTE, BLUE, GOLD, GREEN = "#0f1117", "#f2efe8", "#9aa0ab", "#58C4DD", "#F0B90B", "#83C167"
NAMES = ["导读", "安全治理", "标准合规", "生产基建", "软件供应链", "研发与 AI", "移动客户端",
         "检测响应", "韧性验证", "威胁情报", "人员安全", "团队建设", "密钥仪式", "漏洞赏金"]


def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def cover(W, H, path):
    S = 2  # 超采样
    im = Image.new("RGB", (W * S, H * S), BG)
    glow = Image.new("RGB", im.size, BG)
    ImageDraw.Draw(glow).ellipse([W * S * 0.45, -H * S * 0.35, W * S * 1.25, H * S * 0.6], fill="#17303c")
    im = Image.blend(im, glow.filter(ImageFilter.GaussianBlur(160 * S)), 0.9)
    d = ImageDraw.Draw(im)
    s = lambda *v: [x * S for x in v]
    F = lambda n, w="Bold": font(n * S, w)
    X = 96

    d.text(s(X, 82), "Web3 安全架构与安全运营", font=F(54, "Medium"), fill=MUTE)
    tag = "专题一"
    tw = d.textlength(tag, font=F(52, "Black")) / S
    d.rounded_rectangle(s(X, 182, X + tw + 64, 270), radius=14 * S, fill=GOLD)
    d.text(s(X + 32, 226), tag, font=F(52, "Black"), fill=BG, anchor="lm")

    title = "通用底座"
    size = 250
    while d.textlength(title, font=F(size, "Black")) / S > W - 2 * X:
        size -= 4
    d.text(s(X - 8, 418), title, font=F(size, "Black"), fill=INK, anchor="lm")

    y = 628
    d.text(s(X, y), "机构安全体系", font=F(88, "Black"), fill=INK, anchor="lm")
    x = X + d.textlength("机构安全体系", font=F(88, "Black")) / S
    d.text(s(x, y), "怎么搭", font=F(88, "Black"), fill=GOLD, anchor="lm")

    # 14 集地块：7 × 2
    cols, gap = 7, 18
    bw = (W - 2 * X - gap * (cols - 1)) / cols
    bh, top = 150, 720
    for i, n in enumerate(NAMES):
        cx = X + (i % cols) * (bw + gap)
        cy = top + (i // cols) * (bh + gap)
        c = GREEN if i == 0 else BLUE
        d.rounded_rectangle(s(cx, cy, cx + bw, cy + bh), radius=18 * S,
                            fill="#14231a" if i == 0 else "#122029", outline=c, width=4 * S)
        fs = 38
        while d.textlength(n, font=F(fs)) / S > bw - 22:
            fs -= 2
        d.text(s(cx + bw / 2, cy + bh / 2), n, font=F(fs), fill=INK, anchor="mm")

    y = H - 100
    d.rectangle(s(X, y - 38, X + 10, y + 38), fill=GOLD)
    d.text(s(X + 38, y), "14 集 · 约 3 小时", font=F(56, "Black"), fill=INK, anchor="lm")
    d.text(s(W - X, y), "需求 → 架构 → 验收 → 恢复", font=F(44, "Medium"), fill=BLUE, anchor="rm")

    im.resize((W, H), Image.LANCZOS).save(path, quality=95)
    print(path)


out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "output", "bilibili", "topic1")
os.makedirs(out, exist_ok=True)
cover(1920, 1200, os.path.join(out, "cover-16x10.jpg"))
cover(1600, 1200, os.path.join(out, "cover-4x3.jpg"))
