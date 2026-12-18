# Building a Tiny character

Start by reading rig/master.json, rig/variants.json and a chosen donor rig.json. Open the donor's native/sheet.png, assembled.png, lineup.png and any matching references preview. Use the supplied character pack as the only art standard. Ignore earlier generated adventurer experiments.

## Choose a template

Use 08_blue_hair for a bare human, 17_grey_knight for a plumed helmet, 01_crown_sword for crown wearers, 05_mace for dwarves, 11_skeleton for a bare skull or 14_mohawk_goblin for goblins. Choose another family member if its silhouette is closer. Keep the template ID in the new rig. Keep the original 18 folders and measured profile ranges intact.

## Art brief for a new design

Read OUTLINE.md before authoring or accepting new art. It defines the mandatory outer stroke, material shading and four-way comparison. Its visual checks supplement the current geometry validator. Preserve the original 18 native assets and the current calibrated eyes. Use the donor sheet, assembled view and matching references together.

Keep eye sockets blank on the head. Include no baked equipment on newly modular bodies. Complete covered shapes. Supply separate helmet and armour overlays only when requested. Fit the helmet opening above and around all expression states. Draw a weapon horizontally with grip at left, tip at right. Do not paint the hand onto it. Do not redraw existing assets for assembly.

## Coordinate contract

- Canvas 224 × 208, ground (104,190), positive x right and y down. All positions and sizes are logical units. Multiply by 4 once for texture pixels. Preserve transparent margins in the assembled frame.
- left means screen left, the near side. right is the far side. Use the corresponding arm, hand, boot and eye. The weapon belongs to grip and shield to guard. Keep both boot bottoms at ground height.
- bones lists absolute rest positions. Local offset = child rest minus parent rest. A bone inherits parent motion. Positive angles rotate clockwise. Clamp animated deltas to the master's limits. Apply the sprite's rest rotation after the bone transform.
- anchor is the part-local point aligned to its bone. It is also the rotation pivot. For face pieces it references the neck and can lie outside the PNG. At zero rotation the image origin is bone minus anchor. For any angle the centre is bone plus the rotated vector from anchor to half size.
- head_box is [left,top,width,height]. head_fraction = head height / (ground y minus head top), excluding equipment. Compare to the corresponding family interval, including hair or plume. Keep the head over the shoulders and the torso short. A single global head fraction would distort dwarves and bare skulls.
- face_uv stores normalized near and far landmarks. For a new head the target is head origin plus UV times size, separately per axis. Preserve the donor's expression offsets from face_landmarks. The near eye has greater area. Keep pupils looking right. For any unrotated face part, anchor = neck minus target centre plus half size. Round to logical pixels. Use the donor's complete open, closed or wide group, never combine states. Some brows are integrated.
- Use the global draw order. Expand face to matching face_STATE_* keys in donor order. A whole-head swap uses the donor face and the recipient neck. For helmet or armour overlays anchor directly to neck or body. To author one on the full canvas, crop the layer and subtract its crop origin from the joint to obtain anchor. For hand equipment use the actual handle centre, not the blade centre.

## V5 • Locked geometry

Pick an approved scale_template from rig/locks.json. The file freezes rest bones, part transforms, face placement and alpha masks. Never regenerate it to pass a candidate. rig/scale.json reports measured extents. A template may change colours and interior clothing artwork. Preserve the exact canvas, outline geometry, alpha coverage, anchor, size and angle for every limb, torso and eye state. Preserve the calibrated eyes of 19_samurai when using it. Hair may vary on the donor head canvas. Keep the cheeks and eye opening aligned. Helmet and weapon textures may use other multiples of four. Fit their pivots by hand. Review all expressions for occlusion.

### Hands

Recreate the interior art with a small cel shadow and optional single highlight. Keep the exact original rounded silhouette. No fingers, thumb, knuckles, notches or crease marks. Provide a transparent hand_fill.png in the replacement folder, or separate hand_left.png and hand_right.png fills. Use a near-black border and a solid contiguous interior with red channel above 40 for the automatic scanline mapper. tools/hands.py fits the interior into the template contour and restores its original alpha byte for byte. Review shading at native scale. Omitting these files inherits the donor artwork.

Use identical right-hand pixels whether equipped or empty. Change only the pivot. Samurai hand sizes at 4× are 112 × 104 on canvas. At alpha >=128 the left hand measures 108 × 100 and the right 107 × 100. The held pivot is (14,13) in logical units. Do not shrink the hand for gear.

### Far-side grip

The right arm, weapon and right hand are on the far side. Use rig/master.json draw_order. The hand covers the weapon shaft. The torso, head and near arm cover both when overlapping. Let the body hide the pommel where appropriate. The shield remains nearest. Parent hand_grip and weapon to grip. Apply the same tilt and motion to both. Use the weapon anchor on the handle centreline with at least three logical units of extension beyond the hand before body occlusion. Inspect the resulting contact at native size. Use hand_right on wrist_right when empty.

### Build

Run tools/author.py as in README, then tools/assemble.py and tools/validate.py. Compare all expressions with the donor in index.html. Review unarmed, katana, short weapon and motion extremes. Check for gaps, visible fingers, incorrect depth and clipping. Retain the original source sheets and the rebuilt viewer.

## Required exports

Use separate armour, helmet, accessory, weapon and shield slots over a complete clothed base. Do not use a baked helmet as a removable layer. No maximum weapon length. Keep grip and body geometry fixed. Use tools/outline.py on newly painted, unoutlined silhouettes where suitable and record the OUTLINE.md checks. Build all three loadouts and review comparison.png at the same scale before approval. The original samurai expression strip is preserved as expressions.png.

## Game wiring

The game (`docs/index.html`, `rigDraw`) draws the hero and enemies from these rigs. A character appears in the game once its folder has a `rig.json` and parts, `tools/assemble.py` has been run and `tools/validate.py` passes. Commit the regenerated `rig/manifest.json` with it. The manifest is generated: never hand-edit it. The LOOK tab shows a row per slot found in it. Enemies use `13_horned_goblin`, `14_mohawk_goblin` and `15_spotted_goblin`; the hero defaults to `19_samurai`. Keep those folders valid.
