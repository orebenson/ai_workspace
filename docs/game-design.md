# Game Design (single source of truth)

Name: **Onward**.

> Sections are strictly separated: **Decided** = confirmed by the owner. **Proposed** = ideas/placeholders in the prototype that are not confirmed. **Open** = not yet decided.

## Decided

### Concept
- Endless side-scrolling auto-battler RPG.
- Mobile-first, **portrait only**, single-player.
- 2D side view. One character, **no companions**.
- Effectively infinite horizontal world, **no discrete stages**. A shared world rig assembles scenery and the continuous walking platform from swappable parts across biomes.
- Combat is **automatic**.
- Progression is **permanent**. **No offline progression.**

### Art direction
- Stylised 2D cartoon fantasy, **not pixel art**.
- Inspirations: Mini Warriors (main), Stick War, Risk of Rain.
- **Strictly rig characters (owner, 2026-12-18):** the hero and all enemies come only from characters in the rig (`docs/rig/`). No code-drawn characters.

### Character rig decisions
- Paint ears into the head texture for every character. Leave the ear open into the cheek like Samurai and keep Orc Warrior’s pointed silhouette. The rig validator checks that the skin connects and rejects separate ear parts and bones.
- Arm pivots sit inside the shoulders. Sleeves and shoulder guards follow those joints while wrist and grip positions stay fixed at rest. Use descriptive names without numeric prefixes for characters and gear.
- The active roster starts with Samurai and Crescent Samurai. Keep the original 18 in the reference archive. Match both base poses at the cheeks, chin, cuffs and wrists. Tuck the far cuff toward the torso. Align the visible gold cuff centres within one logical pixel in the base pose. At rest it covers 22–26% of the sword fist and 25–29% of the relaxed fist before other layers. Leave a short visible handle below the sword guard.
- At 4×, target 14 px for silhouettes and 5–7 px for interior lines. The armoured samurai wears a removable kabuto, crescent crest, cuirass, shoulder guards, skirt and greaves over a complete clothed base.
- Keep the samurai design and calibrated eyes. Use the pack's skeleton, outlines and eye proportions. Vary silhouettes through hair, clothing and body shapes within approved templates. Allow expression, eyebrow and eye colour options.
- Render rounded fingerless fists at 94% about their centres. The near fist overlaps its cuff. The far cuff overlaps the far fist, which covers the weapon handle. Sample bare skin from the face, with one cel shadow and one small highlight. Gloves replace the fill within the same contour. The hand covers the handle, leaving the pommel visible where the body allows.
- Equipment targets include separate weapons, helmets, armour and accessories over complete hair and clothing. Two-handed weapons need two dedicated grip points that follow the weapon together.
- The creator should support AI-assisted authoring, visual editing and random generation by class, faction, rarity and theme. Reject invalid proportions, outlines, hand placement and equipment alignment before accepting a design.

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

### UI
- Menu panel is wood-brown with sharp corners (no purple, no rounded corners).
- Top HUD is minimal: health bar (with the number) and current distance side by side. No level, best distance or XP bar.
- Menu has two tabs: Stats and Gear. The Gear tab is the customisation picker (formerly the Look tab; code names stay `look`). The old stat-gear (random item drops with stats) is removed.
- Gear tab pickers (weapon, shield, helmet, armour) show only the part each card changes. The Body card shows the whole character including its head: head and body are one pick (owner, 2026-12-18), no mixing.
- Gear tab row order: weapon, shield, armour parts (helmet, armour), body. No head row and no accessory row.
- Menu items (tabs, rows, cards, buttons) share a hard drop shadow for depth.
- No ground shadow under the hero or enemies.
- Text uses Russo One (simple, blocky), embedded in `index.html` so it works offline.

### Tech
- Web-based for now.
- Single-page browser game, no build step (see `CLAUDE.md`).

## Proposed (implemented in the prototype as placeholders, not confirmed)

- **Base stats:** Strength (damage), Vitality (max HP), Agility (attack speed), Luck (no effect now: its only use was item drop chance).
- **Unlocked stats:** Crit (needs Str 4 + Agi 4), Guard (needs Str 4 + Vit 4), Leech (needs Vit 6 + Luck 4). Dropping below a requirement relocks the stat and refunds its points.
- **Points:** 3 at start, +1 per level.
- **XP/level:** kills give XP; level-up heals fully.
- **Enemies:** random size and trait multipliers (HP, damage, speed). Level scales with distance.
- **Enemy art:** every enemy is drawn from a rig character flagged `"enemy"` in its `rig.json` (listed in the manifest under `enemies.small` / `enemies.big`), chosen at spawn; mini-bosses use `big`. No hue shift. Art is capped at 1.6x size (hitbox and stats unchanged). First roster, newly painted rather than recoloured: `ghoul`, `bandit_raider`, `orc_warrior` (small) and `ogre_brute` (big).
- **Mini-boss:** a large enemy every 500 m, to demonstrate stat reallocation. Real boss design is open.
- **Death:** respawn at full HP, lose 100 m of progress.
- **Save:** browser `localStorage`.
- **HUD/menu:** canvas world on top, tabbed panel (Stats / Gear) below.

- **Visual style:** the rig owns character art (see Decided). The world rig uses layered vector art. Combat effects are next.
- **World prototype:** Emerald Meadows, Amber Reach, Frostpeak and Twilight Grotto each occupy 220 m. Palettes blend over 80 m. The route repeats with different scenery placements. Terrain stays level for combat. Preview and export biome rigs from [the studio](world/).

- **Character art pipeline:** hero and enemies are drawn from rig characters (layered parts from the rig kit in `rig/`, viewable at `/rig/`). The hero comes from the rig (default `samurai`) by a JS port of the studio's bone/layer logic (`rigDraw` in `index.html`); the loadout lives in `S.look` and is cosmetic only. Enemies are drawn from rig goblins too. There is no code-drawn fallback: if the rig files have not loaded (or fail to load) no hero or enemies are drawn, while the world, HUD and HP bars keep running. The GEAR tab (code name `look`: `S.look`, `#look`, `renderLook`) lists one scrollable row per rig slot present in `manifest.json` (Weapon, Shield, Helmet, Armour, Head, Body; no accessory row; optional slots have a ✕ none card); picks are saved in `S.look`, thumbnails are drawn lazily and cached, and unknown or failed ids in a saved loadout fall back to the default (or none).

### Standalone cosmetic gear

The Gear tab and studio offer Dawn Guard, Jade Ranger and Ember Oni helmets and armour. Each can pair with Sunblade, Jade Sabre, Oni Club, Tide Axe, Storm Maul or Thorn Lance. Weapon appearance does not change damage, timing or range.

### Enemy roster plan

Start with the current four enemies. Give each a recognisable attack before adding further bodies. Keep movement, wind-up, contact and recovery visible at portrait size. Timings below are initial playtest values.

| Enemy | Visual cue | Attack and recovery | Rig work |
| --- | --- | --- | --- |
| Bandit Raider | Dagger pulled against the chest | One quick cut after 0.3 s, then 0.7 s recovery | Existing strike and short blade |
| Ghoul | Low crouch, raised club | Two light hits 0.25 s apart after a 0.5 s crouch, then a long pause | Repeat the strike, cancel hit two on death |
| Orc Warrior | Axe drawn overhead | Heavy chop after 0.75 s, then 1 s recovery | Existing arm and grip with a longer wind-up |
| Ogre Brute | Both feet plant before the club rises | Mini-boss slam after 1.1 s, then 1.5 s recovery | Existing big rig with a body dip and dust at impact |
| Thorn Sentinel | Long spear levels at the hero | One thrust from beyond melee range | New small human rig using Thorn Lance and a forward thrust clip |
| Cinder Archer | Bow bends and the arrow glows | Shoot from behind a melee ally. Close to short range when alone | New small rig with two grip points, bow draw and projectile |
| Hollow Wisp | Floating lantern expands | Pulse once, then dim during recovery | Separate flying skeleton, hover anchor and hit bounds |

**Delivery order**

1. Add attack profiles keyed by enemy ID. Start with Bandit and Orc. Use a shared attack clock for animation and damage. Test an interrupted wind-up and a frame that skips over contact. Add Ghoul and Ogre once those pass.
2. Add Sentinel before Archer. Separate the hero's melee reach from the enemy stop distance first. They currently share eRange, which would let a short sword hit a distant archer. Test a lone ranged enemy and a mixed group of three for stalls. Keep the hero moving until a target is in melee range.
3. Prototype Wisp with its own silhouette checks. Keep the humanoid shoulder and cuff rules intact. Verify health bars, flight height and boss scale against the HUD at 390 × 844.

For each addition, compare time to defeat and damage taken against the current encounter at the same level and stats. Check that the warning remains readable in a group and that each hit lands once. Use the existing small and big manifest pools and keep enemy art out of player Gear.

## Proposed next steps (one system at a time, not confirmed)

1. Combat feel: attack swing and trail, hit-stop, enemy knockback and death animations, clearer damage numbers.
2. Mini-boss and respec loop: verify a boss is only beatable after a stat rebuild.
3. Confirm the Proposed items above so they can move to Decided.

4. Combat spectacle (draft plan, updated after owner interview; not yet confirmed as a whole): see `superpowers/specs/2026-12-18-combat-spectacle-design.md`. Auto-combat must be visually striking (impact, choreography, camera).
5. Stat tree (draft, not confirmed): a loop-free unlock tree, nothing shown about locked stats, caps on every stat, special moves listed as hard-to-unlock stats. See `superpowers/specs/2026-12-18-stat-tree-design.md`.

Features are being discussed in a separate planning chat; nothing here is added to Decided until confirmed.

## Open

- Gear progression
- Enemy progression
- Bosses
- Difficulty
- Inventory / UI
- Whether gear should affect stats (the GEAR tab is cosmetic only for now), and what the Luck stat should do now that item drops are gone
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
- Rig wiring: hero and enemies drawn from rig characters (`rigDraw`), LOOK tab with a row per manifest slot, generated `rig/manifest.json`, goblin enemies; owner decided rig characters only (code-drawn art removed); `docs/reference/` removed.
- Removed all code-drawn character art (`drawHero`, `CHARS`/`renderChar`, `STYLE` kit) and the `#sheet` / `#generator` dev pages; gear card icons are now per-slot glyphs.
- UI pass: wood menu with sharp corners, minimal top HUD (health + distance), Look cards show just the part.
- UI: Look rows reordered (weapon, shield, armour parts, head, body); drop shadows added to tabs, rows and cards.
- UI: removed the Look tab accessory row and the ground shadow under characters (hero and enemies).
- Removed the old stat-gear tab, item drops and rarity/inventory code; the Look tab is now the Gear tab (two tabs: Stats, Gear).
- Added rig character `roman_legionnaire` (fair-skinned woman Roman soldier, authored from `crescent_samurai`: crested helmet, steel lorica, red tunic, gladius, scutum; no accessory). Replaces the earlier `jade_ronin` concept.
- Added a draft combat-spectacle plan (`superpowers/specs/2026-12-18-combat-spectacle-design.md`); nothing decided yet.
- Combat-spectacle plan updated with the owner's interview answers (new enemies first, dash-and-combo hero, packs plus big singles, sound in Phase 1, stat-combo special moves later).
- Added a draft stat-tree plan (`superpowers/specs/2026-12-18-stat-tree-design.md`, rewritten after owner feedback: plain unlocks, no loops, moves as stats); nothing decided yet.
- New enemy roster in the rig (ghoul, bandit_raider, orc_warrior, ogre_brute) replaces the goblins; manifest gains `enemies` and the game reads it. Heads, weapons and clothing details are newly painted; bodies keep the locked rig geometry.
- Gear tab: head and body merged into one Body pick (no head row); saved mixed looks are normalised to the body's head. Enemy heads made slightly smaller.
- Combat spacing and enemy attacks: enemies stop at a weapon-reach distance, the hero swings before they arrive, and enemies swing their weapon with a visible wind-up. Added a temporary UPDATE button (cache-busting reload); impact effects stay parked in the combat plan.
- Mobile: `touch-action: manipulation` and a `gesturestart` block stop iPhone double-tap and pinch zoom (not testable here on a real iPhone).
- Bug fixes: enemies could stand at attack range forever without swinging (a floating-point gap of ~0 counted as still approaching); enemies with no usable art (stale cached manifest or failed load) no longer spawn, so only-the-HP-bar enemies cannot appear.

- Added the world rig, continuous terrain, biome transitions and a separate studio for previewing and exporting biome configurations.
- Stats and Gear now sit on wooden planks with visible grain, brass tab details and gold selection highlights.
