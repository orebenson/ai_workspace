#!/usr/bin/env python3
"""Generate a style-locked transparent sprite PNG. Keyless (Pollinations) or HF_TOKEN (Hugging Face FLUX)."""
import argparse, io, os, re, sys, time, urllib.error, urllib.parse, urllib.request, collections
from PIL import Image

STYLE = ("stylised 2D cartoon fantasy game sprite, chibi proportions with a big head, thick dark purple outline, "
         "flat cel shading with simple highlights, clean vector look, full body, side view facing left, "
         "single character centered, plain solid bright green #00ff00 background, no shadow, no text")
BG = (0, 255, 0)

def fetch(prompt, w, h, seed):
    tok = os.environ.get("HF_TOKEN")
    if tok:
        req = urllib.request.Request(
            "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
            data=('{"inputs":%s,"parameters":{"seed":%d,"width":%d,"height":%d}}' % (__import__("json").dumps(prompt), seed, w, h)).encode(),
            headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
    else:
        q = urllib.parse.urlencode({"width": w, "height": h, "seed": seed, "model": "flux", "nologo": "true"})
        req = urllib.request.Request("https://image.pollinations.ai/prompt/%s?%s" % (urllib.parse.quote(prompt), q),
                                     headers={"User-Agent": "sprite-gen"})
    for attempt in range(4):  # Pollinations free tier: 1 image / 45 s per network -> wait and retry
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return Image.open(io.BytesIO(r.read())).convert("RGB")
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf8", "ignore")
            if e.code not in (402, 429, 503) or attempt == 3: raise SystemExit("HTTP %d: %s" % (e.code, body[:200]))
            m = re.search(r"Retry after (\d+)s", body); wait = int(m.group(1)) + 2 if m else 46
            print("rate limited, waiting %ds..." % wait, file=sys.stderr); time.sleep(wait)

def key_out(im, tol=110):
    """Flood-fill the green background from the edges to transparent, then despill and trim."""
    w, h = im.size; px = im.load()
    def near(c): return sum(abs(c[i] - BG[i]) for i in range(3)) < tol * 1.6 or (c[1] > 150 and c[0] < 120 and c[2] < 120)
    seen = set(); dq = collections.deque((x, y) for x in range(w) for y in (0, h - 1)); dq.extend((x, y) for y in range(h) for x in (0, w - 1))
    out = im.convert("RGBA"); op = out.load()
    while dq:
        x, y = dq.popleft()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h) or not near(px[x, y]): continue
        seen.add((x, y)); op[x, y] = (0, 0, 0, 0)
        dq.extend(((x+1, y), (x-1, y), (x, y+1), (x, y-1)))
    for y in range(h):  # despill green fringe on edge pixels
        for x in range(w):
            r, g, b, a = op[x, y]
            if a and g > max(r, b) + 25 and any(op[nx, ny][3] == 0 for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)) if 0 <= nx < w and 0 <= ny < h):
                op[x, y] = (r, max(r, b) + 10, b, 255)
    return out.crop(out.getbbox())

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("subject"); ap.add_argument("--name", required=True)
    ap.add_argument("--seed", type=int, default=1); ap.add_argument("--tries", type=int, default=1)
    ap.add_argument("--size", type=int, default=256, help="output height in px"); ap.add_argument("--out", default="docs/assets")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    for i in range(a.tries):
        im = key_out(fetch("%s, %s" % (a.subject, STYLE), 1024, 1024, a.seed + i))
        im = im.resize((max(1, round(im.width * a.size / im.height)), a.size), Image.LANCZOS)
        path = os.path.join(a.out, a.name + ("-%d" % (i + 1) if a.tries > 1 else "") + ".png")
        im.save(path); print(path, im.size)

if __name__ == "__main__":
    sys.exit(main())
