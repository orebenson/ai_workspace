---
name: sprite-gen
description: Generate game sprites (characters, enemies, props) as transparent PNGs in the Onward art style using a free image model. Use when asked to generate, regenerate or add a sprite/enemy/hero image for the game.
---

# sprite-gen

Free, keyless sprite generation. Uses Pollinations (FLUX) by default; set `HF_TOKEN` to use Hugging Face FLUX instead.

```bash
python3 .claude/skills/sprite-gen/scripts/gen_sprite.py "goblin with wooden club" --name goblin --seed 7
```

- Output: `docs/assets/<name>.png` (transparent, tightly cropped, 256px tall by default).
- The style is locked in `STYLE` at the top of the script (cartoon fantasy, thick dark outline, cel shading, chibi, facing left). Do not put style words in the subject prompt; change `STYLE` once instead.
- Same `--seed` + same prompt = same image. Use `--tries 4` to get candidates (`<name>-1.png`..) and pick the best by eye.
- Always view the result (Read the PNG) before wiring it into `docs/index.html`.
- Per `docs/CLAUDE.md`: not pixel art; test at 390x844; record changes in `docs/game-design.md`.
