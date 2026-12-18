# Working rules

These rules apply to everything under `/docs`.

1. **Super MVP only.** Build the smallest playable version. Don't expand scope without asking first.
2. **One system at a time.** Finish and check one system (e.g. combat, stats, gear) before starting the next.
3. **Decided vs proposed stays separate.** In `game-design.md`, only confirmed decisions go in *Decided*. Ideas go in *Proposed*. Open questions go in *Open*. Never mix them.
4. **Update `game-design.md` with every change.** It is the single source of truth; code follows it, not the other way round.
5. **Visuals are the top priority.** Stylised 2D cartoon fantasy (not pixel art). When trading off, choose the better look.
6. **Test at a portrait phone size** (e.g. 390x844) before calling anything done.
7. **Single-page browser game, no build step** for now: plain `index.html` served by GitHub Pages from `/docs` on `main`.
8. **Rig characters appear in the game via `rig/rig/manifest.json`.** After changing `docs/rig/characters/` run `tools/assemble.py` and `tools/validate.py` (from `docs/rig/`) and commit the regenerated manifest. Never hand-edit it. Hero and enemies come only from rig characters (see `game-design.md`).

## Rig wiring

- Code: the "rig" section of `index.html` (`RIG`, `rigInit`, `rigLoad`, `rigDraw`, `rigExtent`, `lookSanitize`, `renderLook`). It lazily loads the manifest, `master.json` and each character's `rig.json` and parts.
- GEAR tab (second of three tabs, Combat is a placeholder; code name `look`): one scrolling row per slot present in the manifest (weapon, shield, helmet, armour, body; the head always follows the body, there is no head row). Picks are saved in `S.look`. Cosmetic only: no link to stats.
- Enemies are rig characters flagged `"enemy": "small"` or `"big"` in `rig.json`; the generated manifest lists them under `enemies` and keeps them out of the GEAR tab. Normal enemies unlock by distance from `small`. Bosses rotate in unlock order from `big`. The generated combat map contains tuning and timing. Practice must never modify campaign saves. Art is capped at 1.6x. Hero default is `samurai`.
- Code-drawn character art is removed (no `drawHero`, `CHARS`, `#sheet`/`#generator`). Do not reintroduce it; if the rig has not loaded, nothing is drawn.
- Another agent edits `docs/rig/` concurrently: keep changes there minimal.
