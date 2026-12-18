# Game Design (single source of truth)

Working title: **Endless March** (placeholder).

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
- **Mini-boss:** a large enemy every 500 m, to demonstrate stat reallocation. Real boss design is open.
- **Death:** respawn at full HP, lose 100 m of progress.
- **Save:** browser `localStorage`.
- **HUD/menu:** canvas world on top, tabbed panel (Stats / Gear) below.

## Open

- Gear progression
- Enemy progression
- Bosses
- Difficulty
- Inventory / UI
- Engine (staying web-based for now)
- Monetisation

## Change log

- Initial setup: rules, design doc, playable prototype (movement, auto-combat, stats, gear layers).
