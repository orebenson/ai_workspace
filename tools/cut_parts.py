#!/usr/bin/env python3
"""Cut a green-screen part sheet into transparent PNGs, normalised to rig.json target sizes.
usage: cut_parts.py sheet.png outdir rig.json name1 name2 ... (names in reading order: rows top->bottom, left->right)"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
import json
src, out, rigp, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
rig = json.load(open(rigp)); K = rig["scale"]
im = np.asarray(Image.open(src).convert("RGB")).astype(int)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
green = (g > 150) & (g - np.maximum(r, b) > 70)          # background
alpha = np.where(green, 0, 255).astype(np.uint8)
alpha = ndi.binary_opening(alpha > 0, iterations=1).astype(np.uint8) * 255
# despill: pull green fringe on edge pixels toward the neighbour max(r,b)
spill = (g > np.maximum(r, b) + 12)
rgb = im.copy(); rgb[..., 1] = np.where(spill, np.maximum(r, b) + 8, g)
lab, n = ndi.label(alpha > 0, structure=np.ones((3, 3)))
objs = [(i + 1, s) for i, s in enumerate(ndi.find_objects(lab)) if (lab[s] == i + 1).sum() > 300]
# order: group into rows by y-centre, then left to right
objs.sort(key=lambda o: (o[1][0].start + o[1][0].stop) / 2)
rows, cur = [], []
for o in objs:
    cy = (o[1][0].start + o[1][0].stop) / 2
    if cur and cy - np.mean([(c[1][0].start + c[1][0].stop) / 2 for c in cur]) > 90: rows.append(cur); cur = []
    cur.append(o)
rows.append(cur)
ordered = [o for row in rows for o in sorted(row, key=lambda o: o[1][1].start)]
print(len(ordered), "parts found,", len(names), "names given")
if len(ordered) != len(names): sys.exit("count mismatch")
import os; os.makedirs(out, exist_ok=True)
for (i, s), name in zip(ordered, names):
    m = (lab[s] == i)
    a = np.where(m, 255, 0).astype(np.uint8)
    tile = np.dstack([np.clip(rgb[s], 0, 255).astype(np.uint8), a])
    img = Image.fromarray(tile, "RGBA")
    tw, th = rig["parts"][name]                       # normalise: scale so the area matches the target, keep aspect
    f = (tw * th * K * K / (img.width * img.height)) ** .5
    img = img.resize((max(1, round(img.width * f)), max(1, round(img.height * f))), Image.LANCZOS)
    img.save(f"{out}/{name}.png"); print(f"{name}: {tile.shape[1]}x{tile.shape[0]} -> {img.width}x{img.height} (x{f:.2f})")
