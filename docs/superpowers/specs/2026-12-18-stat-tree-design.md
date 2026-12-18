# Stat web: design (draft for walkthrough, v2)

Status: **draft proposal**, rewritten after owner feedback (2026-12-18). Names and numbers are placeholders. Nothing moves to `game-design.md` Decided until confirmed.

## Owner direction (v2)

- No tiers. Stats are interdependent, one web, not layers.
- The list shows **nothing** about locked stats: no counts, no hints, no "???".
- The game should feel **infinite**.
- Special moves unlock only from specific stat combinations, never from a tier.
- Stats can be maxed out. Free respec stays. A stat appears only after its combination of other stats is reached.

## Intent

The player discovers stats by experimenting. Raising some stats together causes a new stat to appear; raising that one can cause more. The player never sees what they have not found. There is always another combination to try.

## Core idea: a big catalogue, each stat unlocked by a combination

There is one catalogue of stats. Every stat has an **unlock recipe**: two or three other stats at minimum levels. When the player's stats match a recipe, that stat appears. Nothing is derived from or merged with its prerequisites: it is simply a new stat with its own effect.

**Seeds** (authored, 10): the four starting stats and six early unlocks.

| Stat | Appears when | Effect |
|---|---|---|
| Strength, Vitality, Agility, Luck | from the start | damage, max HP, attack and dash speed, special-move chance and a little crit |
| Crit | Strength 4 and Agility 4 | crit chance and damage |
| Guard | Strength 4 and Vitality 4 | damage reduction |
| Leech | Vitality 6 and Luck 4 | heal from damage |
| Flurry | Agility 4 and Luck 4 | chance of an extra combo hit |
| Dodge | Vitality 4 and Agility 4 | chance to avoid a hit |
| Plunder | Strength 4 and Luck 4 | bonus XP per kill |

**The rest of the catalogue** is large (hundreds, growing over time) and is built from parts, not hand-written one by one:
- Each stat is a *trigger* plus an *effect*, from small lists. Triggers: on hit, on crit, on kill, on dash, when hit, when low on HP, on combo finish, on a special move. Effects: heal, shield, damage burst, haste, bleed, knockback, bonus XP, special-move cooldown refund. Example: "Crit Siphon: on crit, heal".
- Names come from word lists keyed to the trigger and effect.
- Each stat's unlock recipe is a fixed choice of 2 or 3 other stats from the catalogue at set levels. The recipes are generated from a seed, so the web is the same for every player and every device, and it can be inspected and tuned in one place.
- Recipes can point at any stat, including ones the player finds only later. There are no layers: depth is whatever the web happens to make it.
- Adding more triggers, effects or word lists makes the catalogue bigger without new code, so the game can keep feeling endless.

## Interdependence

- Any stat can be a prerequisite of any other. There is no ordering.
- Stats also give small **synergy bonuses** to the stats in their unlock recipe, so investing in a cluster of related stats is better than spreading points.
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

Move recipes may also use catalogue stats later. More moves can be added over time as the combat gets more spectacle.

## Caps

Every stat has a maximum level. Seeds: Strength, Vitality, Agility, Luck 20; other seeds 10; other catalogue stats 5 or so; moves 5. A capped stat shows MAX in gold and gives a small flat bonus. Points: 3 at start, +1 per level, with no end. Total capacity of the web is unbounded, so a build is always a choice.

## UI

- One scrolling list, **newest discovery first**, with a glow on a new stat and a toast ("New stat: Crit Siphon").
- Each row: name, level (current/cap), one-line effect, +/- buttons. Moves get an icon.
- Nothing is shown about locked stats: no counters, no placeholders, no hints.
- A free "Respec all" button.
- Because the list can grow long, the player can pin stats to the top (open question).

## Data and code

- Seeds, moves and the generated catalogue are one table in `index.html` (or built at load from the word lists and a seed): id, name, trigger, effect, unlock recipe, cap.
- Stat levels are saved in `S.stats` keyed by ID. A stat the player has not unlocked is not saved; unlocking is computed from levels, so a stat reappears once its recipe is met.
- `unlocked()` and `enforceUnlocks()` generalise to: find every stat whose recipe is met by current levels, repeat until stable (this is also the cascade).
- To keep the check cheap on a phone, only stats whose recipe mentions a stat the player has at least 1 level in are tested.

## Constraints

- Super MVP: build the seeds and the unlock loop first (three seeds already exist), then the generated catalogue, then moves with the combat phases.
- Effects need the combat from `2026-12-18-combat-spectacle-design.md`: triggers like "on dash" and "on combo finish" only exist once that combat does.
- Numbers need playtesting.

## Risks

- Generated stats can read as bland or confusing, and recipes can feel random. Mitigation: a small set of clear triggers and effects with good names, tested by reading many generated results.
- Balance: with generated effects, some stats will be much stronger. Mitigation: cap effect size per trigger and effect, simulate many builds.
- A long list on a phone. Mitigation: newest first, optional pinning.
- Discovery with no hints may frustrate some players. This is the owner's call; the only guidance is the glow and toast when something appears.

## Open questions

1. Is the generated catalogue (trigger plus effect, with recipes made from a seed) the right way to get "infinite", or would you rather I author a large list by hand?
2. Should a recipe be able to need a stat the player cannot yet see, or only stats already unlocked? (My default: any stat, which makes some discoveries chain.)
3. Stat names and the 10 moves: what to change?
4. Should pinning be in, or is newest-first enough?
5. Should moves also fire from a visible button or tap, or only automatically?
