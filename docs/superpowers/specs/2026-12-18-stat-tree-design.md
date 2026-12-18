# Stat web: design (draft for walkthrough, v2)

Status: **draft proposal**, rewritten after owner feedback (2026-12-18). Names and numbers are placeholders. Nothing moves to `game-design.md` Decided until confirmed.

## Owner direction (v2)

- No tiers. Stats are interdependent, one web, not layers.
- The list shows **nothing** about locked stats: no counts, no hints, no "???".
- The game should feel **infinite**.
- Special moves unlock only from specific stat combinations, never from a tier.
- Stats can be maxed out. Free respec stays. A stat appears only after its combination of other stats is reached.

## Intent

The player discovers stats by experimenting. Raising some stats together causes a new stat to appear; raising that one causes more. The player never sees what they have not found. There is always another combination to try.

## Core idea: authored seeds plus generated fusions

**Seed stats** (authored, 10): the four starting stats and six first discoveries.

| Stat | Appears when | Effect |
|---|---|---|
| Strength, Vitality, Agility, Luck | from the start | damage, max HP, attack and dash speed, special-move chance and a little crit |
| Crit | Strength 4 and Agility 4 | crit chance and damage |
| Guard | Strength 4 and Vitality 4 | damage reduction |
| Leech | Vitality 6 and Luck 4 | heal from damage |
| Flurry | Agility 4 and Luck 4 | chance of an extra combo hit |
| Dodge | Vitality 4 and Agility 4 | chance to avoid a hit |
| Plunder | Strength 4 and Luck 4 | bonus XP per kill |

**Fusion stats** (generated, effectively unlimited): any two stats the player has, at level 3 or more, may fuse into a new stat. The result is deterministic: it comes from a hash of the two parent IDs, so it is the same on every device and every save.

- **Does a pair fuse at all?** The hash decides (about 1 pair in 3), so unlocks feel like discoveries, not a guaranteed menu. A pair that does not fuse never will.
- **What does it do?** Each stat has a *trigger* and an *effect* from small lists. A fusion takes the trigger of one parent and the effect of the other:
  - Triggers: on hit, on crit, on kill, on dash, when hit, when low on HP, on combo finish, on a special move.
  - Effects: heal, shield, damage burst, haste, bleed, knockback, bonus XP, special-move cooldown refund.
  - Example: Crit (trigger: on crit) + Leech (effect: heal) = "on crit, heal".
- **Name:** built from word lists keyed to the trigger and effect, so a fusion reads naturally ("Crit Siphon", "Dash Ward").
- **Strength:** the effect's size scales with the fusion's level. Parents' levels set the cap.
- **Fusions fuse too.** A fusion inherits one trigger and one effect, so fusing two fusions gives a new pair, with a stronger size for a rarer result. There is no depth limit, which is where the infinity comes from.

This gives thousands of possible stats from a few dozen authored words and effects, without hand-writing each. Adding a new trigger or effect later multiplies the space.

## Interdependence

- Any stat can be a prerequisite of any other. There is no ordering.
- Stats also give small **synergy bonuses** to the stats they fused from and to, so investing in a cluster of related stats is better than spreading points.
- If a prerequisite drops below its requirement, the stat relocks and its points are refunded; this cascades to anything that depended on it (free respec makes this safe). A short toast says what relocked.

## Special moves (combination-only)

A special move is **authored** (it needs its own animation and effects). It appears when the player's stats match its recipe: specific stats at specific levels, in any order, with no tier and no depth. Once unlocked it behaves like a stat: it has a level that raises its power and how often it fires, and a cap.

On a combo finisher a move may fire with a chance of `5% + 3% per move level + Luck bonus`, with a cooldown, so it is occasional.

| Move | Recipe (placeholder) | What it does |
|---|---|---|
| Whirlwind | Crit 6 + Flurry 6 | spin hitting every nearby enemy |
| Shockwave | Strength 10 + Guard 6 | ground slam that knocks back the pack |
| Phantom Barrage | Agility 10 + Dodge 6 | burst of fast slashes with afterimages |
| Blood Rite | Leech 6 + Crit 4 + Vitality 8 | heavy strike that heals for the damage dealt |
| Shield Charge | Guard 6 + Dodge 4 + Vitality 10 | shield dash bowling through enemies |
| Guillotine | Crit 8 + Strength 12 | one huge strike that crits |
| Meteor Strike | Strength 12 + Luck 8 | impact from above, area damage |
| Chain Lightning | Agility 8 + Luck 8 + Flurry 4 | arcs between enemies |
| Last Stand | Vitality 12 + Guard 8 + Leech 4 | surge of power that fires more often at low HP |
| Time Slip | Dodge 8 + Luck 8 | brief slow-mo while the hero slips through enemies |

Recipes may also use fused stats later, once they exist. More moves can be added over time as the combat gets more spectacle.

## Caps

Every stat has a maximum level. Seeds: Strength, Vitality, Agility, Luck 20; other seeds 10; fusions 5 plus a few by luck of the hash; moves 5. A capped stat shows MAX in gold and gives a small flat bonus. Points: 3 at start, +1 per level, with no end. Total capacity of the web is unbounded, so a build is always a choice.

## UI

- One scrolling list, **newest discovery first**, with a glow on a new stat and a toast ("New stat: Crit Siphon").
- Each row: name, level (current/cap), one-line effect, +/- buttons. Moves get an icon.
- Nothing is shown about locked stats: no counters, no placeholders, no hints.
- A free "Respec all" button.
- Because the list can grow long, the player can pin stats to the top (open question).

## Data and code

- Seeds and moves are two small tables in `index.html`. Fusions are computed from `hash(idA, idB)`; no table.
- Stat levels are saved in `S.stats` keyed by ID (a fusion's ID is its two parent IDs joined). An unlocked-but-zero stat is not saved; it reappears when its prerequisites are met, because unlocking is computed from levels.
- `unlocked()` and `enforceUnlocks()` generalise to: compute every stat that is unlocked from current levels, repeat until stable (this is also the cascade).
- Candidate fusions are the pairs among stats at level 3 or more, a small number, so the check is cheap.

## Constraints

- Super MVP: build seeds and the unlock loop first (three seeds already exist), then fusions, then moves with the combat phases.
- Effects need the combat from `2026-12-18-combat-spectacle-design.md`: triggers like "on dash" and "on combo finish" only exist once that combat does.
- Numbers need playtesting.

## Risks

- Generated stats can read as bland or confusing. Mitigation: a small set of clear triggers and effects with good names, tested by reading many generated results.
- Balance: with generated effects, some fusions will be much stronger. Mitigation: cap effect size per trigger and effect, simulate many builds.
- A long list on a phone. Mitigation: newest first, optional pinning.
- Discovery with no hints may frustrate some players. This is the owner's call; the only guidance is the glow and toast when something appears.

## Open questions

1. Is "fusion = trigger of one parent + effect of the other" the right way to generate stats, or should fusions be mostly bigger numbers?
2. Stat names and the 10 moves: what to change?
3. Should pinning be in, or is newest-first enough?
4. Should fusions of fusions get rarer or stronger, or both?
5. Should moves also fire from a visible button or tap, or only automatically?
