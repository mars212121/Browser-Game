# Tower of Power

Open `index.html` in a browser. The game contains its artwork, typeface, and sound effects and can run offline.

Drag the blue knight to a room, tap it, or use Tab and Enter. You must have **more** power than an enemy to absorb its strength. Equipment adds power and purple crystals multiply it. Clearing a room drops the floors above. Defeat the king last. H suggests a move and Z undoes one. The level menu replays unlocked towers. Progress and mute settings stay in local storage when available.

## Development

- Run `node test.cjs` to verify all 200 puzzles.
- Edit `shell.html`, `art.js`, `game.js` and `rules.js`, then run `node build.cjs` to rebuild the standalone page.
- To regenerate the original character atlas on Linux, use Blender 4.3 with `blender -b -P models.py`, then ImageMagick with `convert /tmp/knights.png -quality 88 knights.webp`. The rows hold the knight, goblin, guard and king. The columns hold neutral, attack, hit and idle poses.
- Lilita One is distributed under the SIL Open Font License in OFL.txt.
