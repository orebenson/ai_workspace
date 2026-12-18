# Tiny  /  Character kit

See [OUTLINE.md](OUTLINE.md) for the visual standard and four-way review. Open **index.html** locally in a modern browser. Pick a character, toggle joints, preview motions, swap gear or export the current frame. Turn off joint markers before export. **lineup.png** shows the original outfits. Each character's **assembled.png** is a transparent 896 × 832 idle pose at 4×.

## Contents and provenance

- characters/<id>/native holds the supplied PNGs, sheet and sheet crop coordinates unchanged. The crop coordinates describe the exploded sheet only.
- parts contains Lanczos 4× versions. Enlarging the originals adds no new detail. Closely cut features can retain sheet artefacts.
- rig.json holds each character's rest joints, anchors, expression layers and sizes. rig/master.json controls shared conventions. rig/variants.json records measurements from the three original members of each family.
- references contains the supplied knight, warrior and dwarf previews. Those guided manual placement. Crown, skeleton and goblin poses are inferred from their parts. All joint positions, rotation ranges and motions are authored estimates. No animation data came with the sheets.
- AGENTS.md is the generation and review guide. GODOT.md describes the runtime mapping.

## Editing

Use Python 3.10+ with Pillow installed. Run these from the unpacked folder.

    python tools/assemble.py 17_grey_knight wide weapon=05_mace shield=none torso=07_blond
    python tools/assemble.py 08_blue_hair open head=18_silver_knight
    python tools/author.py 08_blue_hair 19_new_hero my_cutouts
    python tools/assemble.py
    python tools/validate.py

The first two commands write pose.png. The third creates a new folder from a donor. Supply replacement PNGs under matching names. Omitted parts inherit the donor. The last two rebuild the lineup, all assembled images and offline viewer, then check the rigs. Edit tools/view.html for viewer changes. The standalone index embeds the PNGs and JSON so it also works without a server.

## Equipment

Swap weapons, shields and torsos by ID. The recipient controls weapon tilt. Head swaps include eyes and expression pieces because helmets and hair are baked into existing heads. Some outfits include belts or armour within the torso. No separate hidden skin exists underneath. Future independent helmet and armour layers can use the reserved slots. Match their fit to a specific head or body. Wide helmets, horns, beards and large weapons may collide across families. Inspect swaps and animated extremes before shipping. The viewer demonstrates simple joint oscillations. It includes no foot locking, inverse kinematics or authored combat timing.

## Template rules and far-side equipment

Start with 19_samurai. The gripping hand and weapon pass behind the body. Choose Weapon → None to see the same hand art at the wrist. The native folder preserves the earlier hand interior source. Use parts for runtime images.

    python tools/author.py 19_samurai 20_ronin my_cutouts
    python tools/assemble.py
    python tools/validate.py

Include hand_fill.png for newly illustrated hands. Read AGENTS.md for the mask requirements. The original 18 templates retain their original art. Shared depth order applies to all 20.

Choose 20 Crescent Samurai for the full kit. Armour includes the cuirass, both shoulder guards and greaves, each following its own bone. Helmet controls the kabuto. Accessory can hide the gold crest independently. Removing the kabuto also hides its crest. The same armour fits 19 Samurai. Use Unarmed to inspect the wrist pose and Unequipped to see the complete base. Both samurai generate bare hands from skin_sample when no replacement fill is supplied.

## Version 5 • Full local distribution

Open index.html directly after extracting the entire folder. The viewer contains all textures. Choose Loadout, Expression and Motion. Reset restores the armed pose. The viewer expands for long weapons. Texture limits depend on browser and available memory. Export stills using the Python tool when a browser cannot allocate a large canvas.

    python tools/assemble.py 19_samurai open state=unequipped
    python tools/assemble.py 19_samurai wide state=unarmed

Running tools/assemble.py without arguments rebuilds the viewer, lineup and exports for all authored rigs. Each new character folder has armed.png, unarmed.png, unequipped.png, exports.json and comparison.png. The four columns are donor, armed, unarmed, unequipped. Ground coordinates in exports.json include expansion for long weapons. The samurai wears base clothing with no separate armour or shield, so the final two poses match. The original 18 retain baked outfits. Loadout controls hide detachable items only.

For a new cutout painted to its edges without an existing outline, run:

    python tools/outline.py fill.png outlined.png

This applies the standard 14 px inward stroke at 4× without changing alpha. Never apply it to existing outlined art, closed lids, hand fills or fine internal marks. Inspect edges and thin sections following OUTLINE.md. Existing artwork is preserved. The validator checks geometry and exports. Stroke, highlights, layering and visual similarity require manual review.

Use Python 3.10+ and Pillow. All assets, guides and scripts are local. No GitHub connection is required.
