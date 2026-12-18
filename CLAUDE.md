# Onward: engineering rules

Game rules and scope live in `docs/CLAUDE.md`. The single source of truth for design is `docs/game-design.md`. Read both before changing anything. Do not copy them here.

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
