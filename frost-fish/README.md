# Frost Catch

A standalone fishing and market game. Open `index.html` in a modern browser. The page includes everything needed to play offline.

## Controls

- Swipe toward the tail or hold the action button to remove the skin.
- Hold to feed the slicer. Release to cool down, or wait out a jam.
- Tap the highlighted pads or the shop button to spend your earnings.
- Time the harpoon when the sight turns green. Gold hits land a premium fish. Hold to reel it in.
- Space performs the main action. Escape pauses the game. The pause menu also controls sound.

The quota grows from two to five fish per day. Each fish adds cash with every portion. Progress stays in this browser's local storage when available.

## Source

Run `node test.cjs` to simulate the game and `node build.cjs` to update the standalone page after edits. No npm install is needed. The simulation lives in `game.js`, Canvas scenery and the fish in `art.js`, and the controls, animation, sound effects and saving in `main.js`. UI markup is in `shell.html`.

The original character and environment models are in `models.py`. To regenerate the sprite sheet on Linux, run `blender -b -P models.py` with Blender 4.3, then `convert /tmp/dock.png -quality 87 dock.webp` with ImageMagick. Lilita One is included under the SIL Open Font License in OFL.txt.
