const vm = require('node:vm'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const { fresh, buy, tick, aim, target, nextDay } = vm.runInNewContext(
  fs.readFileSync(__dirname + '/game.js', 'utf8') + ';({fresh,buy,tick,aim,target,nextDay})',
);
const s = fresh();
let received = 0,
  steaks = 0,
  jams = 0;
function event(type, m) {
  if (type === 'portion') {
    received += m;
    steaks++;
  }
  if (type === 'steam') jams++;
}
function run(seconds, held = true) {
  for (let i = 0; i < 60 * seconds; i++) tick(s, 1 / 60, held, event);
}
assert(!buy(s, 0));
run(3.7);
assert.equal(s.phase, 'push');
run(2.5);
assert(s.jam);
run(1.7, false);
assert(!s.jam);
run(3.5);
assert.equal(s.phase, 'aim');
run(3.5);
aim(s, event);
assert.equal(s.phase, 'miss');
run(0.6);
assert.equal(s.phase, 'aim');
for (let i = 0; i < 14; i++) {
  while (s.phase !== 'end') {
    assert.equal(s.phase, 'aim');
    while (Math.abs(s.swim) > 12 || s.timer < 0.54) run(1 / 60, false);
    aim(s, event);
    assert.equal(s.grade, 3);
    run(4.0);
    assert.equal(s.phase, 'cut');
    run(15);
  }
  assert.equal(s.fish, target(s));
  assert.equal(s.cash, received);
  assert.equal(s.total, steaks);
  nextDay(s);
  assert.equal(s.fish, 0);
}
for (let i = 0; i < 4; i++) {
  for (let n = 0; n < 5; n++) assert(buy(s, i));
  assert(!buy(s, i));
}
assert(jams > 0);
console.log(
  '14 complete days verified:',
  steaks,
  'portions, all upgrades, aiming, cooling, payout and daily reset.',
);
