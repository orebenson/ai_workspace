# Stat tree: design (draft for walkthrough)

Status: **draft proposal.** The owner asked for it on 2026-12-18; every number and name below is a placeholder to react to. Nothing moves to `game-design.md` Decided until confirmed.

## Intent

Stats should feel almost infinite, like a skill tree you keep discovering. The player starts with a few stats, and new ones appear only when certain combinations of old stats are reached. Stats can be maxed out. Some combinations unlock **special moves** that fire occasionally in combat (see `2026-12-18-combat-spectacle-design.md`).

## Kept from the earlier decisions

- Simple list UI with +/- buttons.
- Some stat combinations unlock new stats, and a new stat is **hidden until its combination is met**.
- Free reallocation at any time (this is how the player beats bosses they can't otherwise beat). Dropping a prerequisite below its requirement relocks the stat and refunds its points, and this cascades down the tree.

## Rules

1. **Tiers.** Tier 0 = 4 base stats (always visible). Each higher tier needs stats from the tier below. Tier 5 is the deepest.
2. **Hidden until unlocked.** A locked stat is not shown. The list shows only a counter such as "9 hidden stats" so the player knows there is more, but never what. When a stat unlocks it appears with a "NEW" glow and a toast.
3. **Requirements.** Each stat needs 2 or 3 prerequisites at a minimum level (for example Crit needs Strength 4 and Agility 4). Requirements rise with tier.
4. **Caps.** Every stat has a maximum level: base stats 20, tier 1 stats 10, tier 2 stats 8, tier 3 stats 6, tier 4 stats 5, tier 5 stats 3. At the cap the row shows MAX and the + button turns off. Maxing a stat grants a small flat bonus, shown in gold ("mastery").
5. **Points.** Same as now: 3 at start, +1 per level. The whole tree needs far more points than a player will have for hours, so builds are always a choice, and free respec makes every choice safe.
6. **Specials.** Tier 3 and above include *move* stats. Each unlocks one special move. A move can fire on a combo finisher with a chance of `5% + 3% per level of that stat + Luck bonus`, with a cooldown (so it is occasional, not constant).
7. **Cascade.** Respec cascades: lowering a stat that something depends on relocks that stat, its points are refunded, and anything depending on that relocks too.

## Tier 0: base stats

| Stat | Effect | Note |
|---|---|---|
| Strength | Damage | as now |
| Vitality | Max HP | as now |
| Agility | Attack speed and dash speed | as now |
| Luck | Special-move chance and a little crit chance | gives Luck the purpose it lost with item drops |

## Tier 1: pairs of base stats (6, one per pair)

| Stat | Needs | Effect |
|---|---|---|
| Crit | Str 4, Agi 4 | crit chance and damage (exists) |
| Guard | Str 4, Vit 4 | damage reduction (exists) |
| Leech | Vit 6, Luck 4 | heal from damage (exists) |
| Flurry | Agi 4, Luck 4 | chance of an extra hit in the combo |
| Dodge | Vit 4, Agi 4 | chance to avoid a hit; the dash is harder to hit |
| Plunder | Str 4, Luck 4 | bonus XP per kill |

## Tier 2: tier 1 plus a base stat (8)

| Stat | Needs | Effect |
|---|---|---|
| Execute | Crit 4, Str 8 | extra damage to enemies below 30% HP |
| Bleed | Crit 4, Agi 8 | hits cause damage over time |
| Thorns | Guard 4, Vit 8 | reflect a share of damage taken |
| Bulwark | Guard 4, Str 8 | a short shield after each dash |
| Second Wind | Leech 4, Vit 8 | once per fight, heal when below 25% HP |
| Bloodlust | Leech 4, Crit 4 | each kill adds a stacking damage bonus |
| Phantom Step | Dodge 4, Flurry 4 | the dash passes through enemies without being hit |
| Fortune | Plunder 4, Luck 8 | raises special-move chance |

## Tier 3: move stats and strong passives (8)

| Stat | Needs | Effect |
|---|---|---|
| **Whirlwind** (move) | Crit 6, Flurry 6 | spin that hits every enemy around the hero |
| **Shockwave** (move) | Guard 6, Execute 4 | ground slam that knocks back the whole pack |
| **Phantom Barrage** (move) | Phantom Step 4, Flurry 6 | a burst of 8 fast slashes with afterimages |
| **Blood Rite** (move) | Bloodlust 4, Leech 6 | heavy strike that heals for the damage dealt |
| **Shield Charge** (move) | Bulwark 4, Dodge 6 | shield dash that bowls through enemies |
| Executioner | Execute 6, Bleed 4 | kills below 15% HP are instant |
| Iron Will | Thorns 4, Second Wind 4 | cannot die from a single hit above 50% HP |
| Bounty | Fortune 4, Plunder 6 | bonus XP and a small heal on a kill streak |

## Tier 4: combinations of tier 3 (5)

| Stat | Needs | Effect |
|---|---|---|
| Tempest | Whirlwind 4, Phantom Barrage 4 | Whirlwind and Barrage can chain |
| Cataclysm | Shockwave 4, Blood Rite 4 | Shockwave also heals per enemy hit |
| Juggernaut | Shield Charge 4, Iron Will 4 | Shield Charge leaves a damaging trail |
| Reaper | Executioner 4, Bounty 4 | kills refund special-move cooldown |
| Resonance | any three tier 3 stats at 3 | every special move has a bigger chance |

## Tier 5: capstones (3)

| Stat | Needs | Effect |
|---|---|---|
| **Cataclysmic Storm** (move) | Tempest 3, Cataclysm 3 | a full-screen cinematic finisher |
| **Unbreakable** | Juggernaut 3, Resonance 3 | a brief invulnerable super form |
| **Endless Hunt** | Reaper 3, Resonance 3 | the combo never fully resets while enemies remain |

Total: 4 + 6 + 8 + 8 + 5 + 3 = 34 stats. The pattern is the point: adding more later means adding rows with prerequisites, not new code.

## UI

- Stats tab: one scrolling list grouped by tier. Hidden stats are not shown, only the counter. New stats animate in. Capped stats show MAX in gold.
- Each row: name, level (current/cap), one-line effect, +/- buttons. Move stats get a small icon.
- A "Respec all" button (free) refunds every point.

## Data

- One table in `index.html` (`DERIVED` extended): id, name, tier, prerequisites, cap, effect. The existing `unlocked()` and `enforceUnlocks()` generalise to a loop that repeats until nothing changes (for the cascade).
- Save format: the existing `S.stats` object; stats absent from older saves read as 0.

## Constraints

- Super MVP: ship the tiers in order (tier 0 to 1 first, since three already exist), not all 34 at once.
- Effects must hook into the combat described in `2026-12-18-combat-spectacle-design.md`. Dodge, Thorns, Bleed and the moves have no meaning until that combat exists, so those stats are built with Phase 1 to 4 of that plan.
- Numbers are placeholders and need playtesting.

## Risks

- A long list can overwhelm a small phone screen: the hidden-until-unlocked rule keeps it short early, and tier groups keep it scannable.
- Too many passive stats are invisible: prefer effects the player can see (shields, trails, afterimages).
- Cascade relocks may surprise players: show a short toast when a stat relocks.

## Open questions

1. Are the stat names and the 6 special moves what you imagine? Which would you change?
2. Cap sizes (20, 10, 8, 6, 5, 3): is "maxing out" too quick or too slow?
3. Should maxing a stat give a visible reward (gold name, aura on the hero), or only a flat bonus?
4. Should hidden stats show a hint when you are close (for example "a stat is nearly unlocked"), or stay a total surprise?
5. Should a player's Luck stat stay the main lever for special-move frequency, or should each move have its own frequency stat?
