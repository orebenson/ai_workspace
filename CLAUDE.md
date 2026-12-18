# Onward: engineering rules

Before generating or changing game visuals, follow the mandatory rig workflows in [AGENTS.md](AGENTS.md).

## Repo map (read this first)
- `docs/` is the GitHub Pages root (served from `main`). Nothing outside `docs/` is published.
- `docs/index.html` is the game: one file, canvas, no build step. Design is in `docs/game-design.md`, rules in `docs/CLAUDE.md`.
- `docs/rig/` is the character rig studio, served at `/rig/` separately from the game. Start with `docs/rig/AGENTS.md` (how to build or edit a character), `README.md`, `OUTLINE.md`, `GODOT.md`. Data: `rig/*.json` (master, locks, scale, variants), per-character `characters/<id>/rig.json`. Tools: `tools/*.py` (run from `docs/rig/`, Pillow required). Characters 01-18 are the purchased Tiny Style pack, archived under `docs/rig/references/originals/`. Use only active donors in `docs/rig/characters/` for new characters.
- `docs/superpowers/specs/` holds design specs.
- The rig is wired into the game (hero, enemies, GEAR tab); see `docs/CLAUDE.md` "Rig wiring". Another agent edits `docs/rig/` concurrently: keep changes there minimal.

Game rules and scope live in `docs/CLAUDE.md`. The single source of truth for design, open research questions and design tasks is `docs/game-design.md`. Read it for design context and add design research notes there. Read `docs/CLAUDE.md` for game rules and `docs/rig/AGENTS.md` for rig-specific work. Do not copy design tasks into GitHub issues or duplicate these instructions here.

Engineering habits adapted from the Karpathy-derived CLAUDE.md (MIT), tuned for a single-file canvas game.

## 1. Think before coding
- State assumptions. If a request has more than one reasonable reading, say so and ask.
- Mention a simpler approach if one exists.

## 2. Simplicity first
- Write the minimum code that solves the request. Nothing speculative (fits "Super MVP").
- No abstractions for single-use code, no unrequested options.

## 3. Surgical changes
- Touch only what the task needs. Match the existing style in `docs/index.html`.
- Mention unrelated problems; do not fix them. Remove only orphans your own change created.

## 4. Goal-driven
- For multi-step work, state a short plan where each step has a check.

## 5. Verify before saying done
- Load `docs/index.html` in a browser at 390x844 (portrait phone).
- Check the console for errors.
- Screenshot any visual change and look at it.

## 6. Keep the design doc in step
- Update `docs/game-design.md` with every change.
- Keep Decided, Proposed and Open separate.

## 7. Guardrails
- No new files, dependencies or build step without asking.
- Never hardcode secrets.
- Comments explain why, not what.
- Commit messages: short, bulleted.
