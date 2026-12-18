# Game Design (single source of truth)

Name: **Onward**.

> Sections are strictly separated: **Decided** = confirmed by the owner. **Proposed** = ideas/placeholders in the prototype that are not confirmed. **Open** = not yet decided.

## Decided

### Concept
- Endless side-scrolling auto-battler RPG.
- Mobile-first, **portrait only**, single-player.
- 2D side view. One character, **no companions**.
- Effectively infinite horizontal world, **no discrete stages**.
- Combat is **automatic**.
- Progression is **permanent**. **No offline progression.**

### Art direction
- Stylised 2D cartoon fantasy, **not pixel art**.
- Inspirations: Mini Warriors (main), Stick War, Risk of Rain.
- **Strictly rig characters (owner, 2026-12-18):** the hero and all enemies come only from characters in the rig (`docs/rig/`). No code-drawn characters.

### Stats
- Simple list UI with +/- buttons.
- Some stat combinations unlock new stats.
- Stats can be **reallocated freely at any time**. This is how the player beats bosses they can't otherwise beat.

### Gear
- Separate from the stat tree.
- Armour is rare but not too rare.
- Armour is made of interchangeable sections, drawn as swappable sprite layers.
- Customisation menu: a vertical stack of rows; each row is a side-scrolling list of unlocked options.

### Randomisation
- Enemy attributes and equipment stats are randomly generated where practical.

### Tech
- Web-based for now.
- Single-page browser game, no build step (see `CLAUDE.md`).

## Proposed (implemented in the prototype as placeholders, not confirmed)

- **Base stats:** Strength (damage), Vitality (max HP), Agility (attack speed), Luck (drop chance).
- **Unlocked stats:** Crit (needs Str 4 + Agi 4), Guard (needs Str 4 + Vit 4), Leech (needs Vit 6 + Luck 4). Dropping below a requirement relocks the stat and refunds its points.
- **Points:** 3 at start, +1 per level.
- **XP/level:** kills give XP; level-up heals fully.
- **Gear slots:** Head, Body, Legs, Weapon. Each has 4 visual styles; a drop gets a random style, rarity (common/uncommon/rare/epic) and tint, and rolled stats (damage, HP, guard).
- **Drop rate:** about 8% per kill, scaled by Luck.
- **Enemies:** types slime / goblin / skull with random hue, size and trait multipliers (HP, damage, speed). Level scales with distance.
- **Enemy art:** every enemy (any type, mini-boss included) is drawn from one of the rig goblins (`13_horned_goblin`, `14_mohawk_goblin`, `15_spotted_goblin`), chosen at spawn, with a +-40 degree hue shift per enemy so they stay green-ish. The rig art of a mini-boss is capped at 1.6x so it fits under the HUD (hitbox and stats keep the full size). Types, stats and hurt/death effects are unchanged; if the art has not loaded yet nothing is drawn for that enemy (the code-drawn fallback is being removed).
- **Mini-boss:** a large enemy every 500 m, to demonstrate stat reallocation. Real boss design is open.
- **Death:** respawn at full HP, lose 100 m of progress.
- **Save:** browser `localStorage`.
- **HUD/menu:** canvas world on top, tabbed panel (Stats / Gear) below.

- **Visual style (step 1 of the visual upgrade, see `superpowers/specs/2026-12-18-visual-upgrade-design.md`):** characters were drawn in code (being removed), chibi proportions (head about half the height, small body, oversized weapon), cel-shaded fills (highlight band, base, shade side) with a dark outline. Superseded by the rig (see Decided). Next: parallax background, then combat effects.

- **Sprite generator (locked style):** all characters are drawn through one `STYLE` kit and shared part helpers (`leafEar`, `bigEye`, `teeth`, `cel`, `outline`); enemies live in a `CHARS` registry rendered by `renderChar`. Open `index.html#generator` to preview them and tap a sprite to download a transparent PNG. Goblin redrawn toward the SpriteCook test (leaf ears, ragged tunic, club, bandaged feet, fangs). No paid image generation is used.

- **Hero redesign (in progress, base first, then armour, then weapons):** superseded: the rig now owns character art (the old `docs/reference/` was removed by the owner on 2026-12-18). The old target was: thick near-black outline, flat fills with one shade, head about half the height, spiky hair, heavy brows). Base hero done; gear layers still use the old shapes and will be restyled next.

- **Character art pipeline:** characters will be built from layered parts using the rig kit in `rig/` (viewable at `/rig/`). The hero is now drawn from the rig (default `19_samurai`) by a JS port of the studio's bone/layer logic (`rigDraw` in `index.html`); the loadout lives in `S.look` and is cosmetic only. Enemies are drawn from rig goblins too. The code-drawn hero/enemy fallback is being removed; until then it is used only if the rig files fail to load. A third LOOK tab lists one scrollable row per rig slot present in `manifest.json` (Body, Head, Weapon, Shield, Helmet, Armour, Accessory; optional slots have a ✕ none card); picks are saved in `S.look`, thumbnails are drawn lazily and cached, and unknown or failed ids in a saved loadout fall back to the default (or none).

## Proposed next steps (one system at a time, not confirmed)

1. Combat feel: attack swing and trail, hit-stop, enemy knockback and death animations, clearer damage numbers.
2. Gear drop pacing: drop rate is low for judging the customisation menu; consider early guaranteed drops.
3. Mini-boss and respec loop: verify a boss is only beatable after a stat rebuild.
4. Confirm the Proposed items above so they can move to Decided.

Features are being discussed in a separate planning chat; nothing here is added to Decided until confirmed.

## Open

- Gear progression
- Enemy progression
- Bosses
- Difficulty
- Inventory / UI
- Whether looks should be tied to gear (the LOOK tab is cosmetic only for now)
- Engine (staying web-based for now)
- Monetisation

## Change log

- Initial setup: rules, design doc, playable prototype (movement, auto-combat, stats, gear layers).
- Game named **Onward**.
- Added proposed next steps; repo is `orebenson/onward`, Pages serves `/docs` from `main`.
- Visual upgrade step 1: chibi cel-shaded hero and enemies (hero, goblin, skull, slime); reference images added.
- Added character sheet: open `index.html#sheet` to see hero (idle/walk/swing), all gear styles (common and epic) and enemies on one screen. Hero face now sits under a larger hair/helmet mass.
- Sprite generator: shared `STYLE` kit, `CHARS` registry, goblin redraw, `#generator` view with PNG export.
- Hero base redrawn in the tiny-warriors style (spiky hair, brows, flatter shading, thicker outline).
- Repo reorganised: character rig kit moved to `docs/rig/` (web-viewable at `/rig/`), old hero-part tools removed, root CLAUDE.md now has a repo map.
- Rig wiring: hero and enemies drawn from rig characters (`rigDraw`), LOOK tab with a row per manifest slot, generated `rig/manifest.json`, goblin enemies; owner decided rig characters only (code-drawn art being removed); `docs/reference/` removed.
