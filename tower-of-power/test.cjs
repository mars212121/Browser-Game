const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const { makeLevel, solve, play, LEVELS } = vm.runInNewContext(
  fs.readFileSync(__dirname + '/rules.js', 'utf8') + ';({makeLevel,solve,play,LEVELS})',
);
for (let level = 1; level <= LEVELS; level++) {
  const s = makeLevel(level);
  assert.equal(play(s, s.towers[2].at(-1).id), 'locked');
  while (s.towers.flat().length) {
    const moves = solve(s.power, s.towers.flat());
    assert(moves.possible, 'level ' + level);
    assert.equal(play(s, moves.steps[0].id), moves.steps.length === 1 ? 'won' : 'ok');
  }
}
const s = makeLevel(1);
assert.equal(play(s, 5), 'lost');
assert.equal(play(s, 0), 'ok');
assert.equal(s.power, 8);
assert.equal(play(s, 6), 'stuck');
console.log(LEVELS + ' towers solved. Boss locks, wrong moves, +3 and early multiplier checked.');
