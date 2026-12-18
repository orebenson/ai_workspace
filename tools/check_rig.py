#!/usr/bin/env python3
"""Fail if any part in a rig folder is off its rig.json target size; render an assembled preview to LOOK at.
usage: check_rig.py docs/assets/hero preview.png"""
import sys, json
from PIL import Image
d, outp = sys.argv[1], sys.argv[2]
rig = json.load(open(d + "/rig.json")); K = rig["scale"]; bad = 0
for n, (tw, th) in rig["parts"].items():
    try: im = Image.open(f"{d}/{n}.png")
    except FileNotFoundError: print("MISSING", n); bad += 1; continue
    area = (im.width * im.height) / (tw * th * K * K)
    if abs(area - 1) > .10: print(f"BAD AREA {n}: {im.size} vs target {tw*K}x{th*K} (area x{area:.2f})"); bad += 1
    if not .5 < (im.width / im.height) / (tw / th) < 2: print(f"ODD ASPECT {n}: {im.size} vs {tw*K}x{th*K}"); bad += 1
hb = None
S = 3; W = Image.new("RGBA", (260 * S, 220 * S), (40, 110, 120, 255))
for n in rig["draw_order"]:
    x, y = rig["layout"][n]; im = Image.open(f"{d}/{n}.png"); im = im.resize((round(im.width * S / K), round(im.height * S / K)), Image.LANCZOS)
    W.alpha_composite(im, (round(130 * S + x * S - im.width / 2), round(205 * S + y * S - im.height / 2)))
bb = W.getbbox(); h_all = None
ys = [rig["layout"][n][1] - Image.open(f"{d}/{n}.png").height / K / 2 for n in rig["draw_order"]]
top = min(ys); hd = Image.open(f"{d}/head.png").height / K; frac = hd / (0 - top)
lo, hi = rig["reference"]["head_height_fraction"]
if not lo <= frac <= hi: print(f"BAD PROPORTION: head is {frac:.0%} of total height, reference says {lo:.0%}-{hi:.0%}"); bad += 1
else: print(f"head = {frac:.0%} of total height (reference {lo:.0%}-{hi:.0%})")
W.convert("RGB").save(outp); print("preview ->", outp, "| FAIL" if bad else "| OK"); sys.exit(1 if bad else 0)
