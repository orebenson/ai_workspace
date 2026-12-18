# Combat spectacle: design and plan (draft for walkthrough)

Status: **draft, nothing here is decided.** Nothing moves to `game-design.md` Decided until the owner confirms it.

## Why

Combat is automatic, so watching it is the whole game. Today it is boring to watch (owner, 2026-12-18). Automatic combat has to be visually striking to be worth watching.

## What it looks like today (from `index.html`)

- The hero walks until an enemy is in reach, stops dead at x=95, and plays one 0.28 s `strike` per attack. Enemies walk up and stand still facing the hero. At most 3 enemies, fought one at a time.
- Hit feedback is a 0.12 s white flash, 4 white dots and a floating number. Screen shake only fires when the hero is hit.
- A dead enemy plays no death animation: it idles for 0.6 s with a colour burst, then vanishes.
- The camera is fixed. No hit-stop, knockback, weapon trail, impact flash or sound.
- The rig only has three clips (`idle`, `walk`, `strike`), so any extra motion has to come from code (moving, rotating and squashing the whole drawn character), not new animation.

## Goals

- A kill feels like an event: weight, impact, a clear payoff.
- Fights have rhythm and variety (combos, packs, boss telegraphs), not one swing repeated.
- Still fully automatic, still the rig art, still a single file with no build step.
- Runs smoothly on a mid-range phone at 390x844.

## Non-goals (for this plan)

- Player-controlled combat, new skills or abilities, new stats, loot, new rig clips or art.
- Changing balance (damage, HP, spawn rates). Timings change, numbers do not.

## Approaches

**A. Impact juice only.** Add hit-stop, knockback, impact flashes, a slash arc, scaled shake and a proper death animation to the current one-on-one loop.
Cheapest and safest. But the fight is still two characters standing still, so it gets a punchier version of the same boredom.

**B. Juice plus choreography (recommended).** A, plus a change to how fights move: the hero lunges into enemies, chains a 3-hit combo, enemies arrive in packs and get cut through, enemies telegraph their attacks, and the camera reacts to big moments.
Fixes the "standing still" problem, which A cannot. More work and more tuning.

**C. Skill cinematics.** A or B, plus periodic ultimate moves (full-screen slash, slow-mo, zoom).
Very striking, but it implies new abilities, which is a bigger design decision. Park it until B is judged.

Recommendation: A first as the foundation, then the choreography half of B. Revisit C after seeing it.

## Plan (one system at a time; each phase is playable and checked before the next)

### Phase 1: Impact
- Hit-stop: freeze the world about 60 ms on a normal hit, 120 ms on a crit or kill.
- Knockback and squash on the enemy when hit; the hero recoils a little when hit.
- Impact flash (radial burst) plus a slash arc at the hit point, in the weapon's direction.
- Screen shake scaled to damage (also on the hero's hits, not only when hurt).
- Death animation: enemy launches, spins, fades with a colour burst; a boss gets a bigger one.
- Damage numbers pop in with scale, crits bigger with a brief colour flash.
- Particle cap and object reuse to protect frame rate.
- Check: record frame sequences with Playwright at 390x844 (hit, crit, kill) and look at them. Measure frame time with 3 enemies on screen.

### Phase 2: Choreography
- Hero lunge: short dash toward the target at the start of each attack, then a small settle back.
- Combo: 3 attacks in a rhythm (light, light, heavy). The heavy one has a longer wind-up, a bigger lunge and a bigger hit-stop. Attack speed (Agility) speeds the rhythm up; it does not change the shape.
- Packs: enemies arrive in groups (3 to 6, smaller ones) with staggered entrances. The hero targets the nearest one and the others queue.
- Enemy telegraph: a brief wind-up (lean back, flash) before their hit so you can see it coming.
- Weapon trail: a fading ribbon behind the weapon tip, taken from the rig's weapon transform.
- Check: same frame-sequence review, plus a 30 s play-through for pacing.

### Phase 3: Camera and boss
- Small zoom punch on heavy hits and kills; slight pan toward the fight.
- Boss: entrance (zoom out, shake, name card), telegraphed slam with a ground shockwave, big death.
- Environment reacts: dust on footsteps and lunges, speed lines on dashes.
- Check: boss encounter frame sequence; confirm no HUD overlap at 390x844.

### Phase 4 (optional): Audio
- Synthesised hit, crit and kill sounds with Web Audio (no audio files), mute toggle, off until first tap (browser rule).
- Check: works after first tap, no console errors, mute persists.

## Constraints

- Only `docs/index.html` changes (no new files, dependencies or build step). `docs/rig/` is not touched.
- Rig art only; effects (flashes, trails, particles) are canvas drawing, not characters.
- `rigDraw` would need a small addition for whole-character rotate, squash and offset so one clip can look like many moves. Not a rig change.
- Performance budget: stay smooth on a mid-range phone. The per-layer hue filter on enemies is already a cost, so packs must be tuned against it.
- Update `game-design.md` with each phase, with decided and proposed kept separate.

## Risks

- Hit-stop and slow-mo make fights feel slower. Keep the stop short and scale it so Agility builds still feel fast.
- Packs plus effects could be too heavy for phones. Cap enemies and particles and test.
- Fast effects can be too busy to read. Check that hero HP and damage stay legible.

## Open questions (to walk through)

1. Tone: snappy arcade (fast, light) or heavy and weighty (slower, bigger hits)?
2. Is packs of enemies acceptable, or do you want to keep one-on-one duels?
3. Is slow-mo and screen zoom on crits and bosses fine, or too much?
4. Sound: yes, no, or later?
5. After Phase 2, do you want the skill-cinematics idea (C), or is that out?
