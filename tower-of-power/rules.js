const LEVELS = 200;
function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function makeLevel(level) {
  const rand = rng((level * 6163) ^ 734291);
  const pick = (n) => Math.floor(rand() * n);
  const start = level === 1 ? 5 : 4 + pick(6) + Math.floor(level / 20);
  const rooms = [];
  function add(type, value) {
    rooms.push({ id: rooms.length, type, value });
  }
  if (level === 1) {
    add('goblin', 3);
    add('guard', 41);
    add('sword', 5);
    add('guard', 68);
    add('goblin', 12);
    add('goblin', 7);
    add('rune', 2);
    add('guard', 115);
  } else {
    let p = start;
    const length = level < 6 ? 8 : level < 16 ? 9 : 10;
    const boost = 2 + pick(2);
    for (let i = 0; i < length; i++) {
      if (i === boost || (i === 7 && level >= 10)) {
        const factor = level % 5 === 0 && i === boost ? 3 : 2;
        add('rune', factor);
        p *= factor;
      } else {
        const value = Math.max(1, Math.floor(p * (0.37 + rand() * 0.52)));
        add(
          i === 1 && level % 3 !== 0
            ? 'sword'
            : i === 5 && level % 2 === 0
              ? 'shield'
              : i % 3 === 0
                ? 'goblin'
                : 'guard',
          value,
        );
        p += value;
      }
    }
    for (let i = rooms.length - 1; i > 0; i--) {
      let j = pick(i + 1);
      [rooms[i], rooms[j]] = [rooms[j], rooms[i]];
    }
  }
  const sizes = [
    [2, 3, 4],
    [3, 3, 4],
    [3, 4, 4],
  ][rooms.length - 8];
  let k = 0;
  const towers = sizes.map((n, i) => rooms.slice(k, (k += n - (i === 2 ? 1 : 0))));
  // Opponents can be fought in any order. Hold each multiplier until no additive moves remain.
  const maxPower = solve(start, rooms).power;
  const boss = {
    type: 'boss',
    value: level === 1 ? 265 : Math.floor(maxPower * (0.85 + 0.14 * rand())),
    id: rooms.length,
  };
  towers[2].push(boss);
  return { level, start, power: start, towers, hero: -1, gear: [], moves: 0 };
}
const pickup = (r) => ['sword', 'shield', 'rune'].includes(r.type);
function solve(power, list) {
  const rest = list.filter((r) => r.type !== 'boss'),
    steps = [];
  while (rest.length) {
    const runes = rest.filter((r) => r.type === 'rune');
    if (runes.length > 1 && !rest.some((r) => r.type !== 'rune' && (pickup(r) || power > r.value))) {
      const best = runes
        .map((r) => {
          const tail = solve(
            power * r.value,
            rest.filter((x) => x !== r),
          );
          return { steps: [r, ...tail.steps], power: tail.power };
        })
        .sort((a, b) => b.steps.length - a.steps.length || b.power - a.power)[0];
      power = best.power;
      steps.push(...best.steps);
      rest.length -= best.steps.length;
      break;
    }
    const r =
      rest
        .filter((r) => r.type !== 'rune' && (pickup(r) || power > r.value))
        .sort((a, b) => Number(pickup(a)) - Number(pickup(b)) || a.value - b.value)[0] ||
      rest.filter((r) => r.type === 'rune').sort((a, b) => a.value - b.value)[0];
    if (!r) break;
    power = r.type === 'rune' ? power * r.value : power + r.value;
    steps.push(r);
    rest.splice(rest.indexOf(r), 1);
  }
  const boss = list.find((r) => r.type === 'boss');
  if (boss && !rest.length && power > boss.value) steps.push(boss);
  return { steps, power, possible: steps.length === list.length };
}
function play(s, id) {
  const rooms = s.towers.flat(),
    r = rooms.find((room) => room.id === id);
  if (!r || (r.type === 'boss' && rooms.length > 1)) return 'locked';
  if (!pickup(r) && s.power <= r.value) return 'lost';
  s.hero = s.towers.findIndex((t) => t.includes(r));
  s.towers[s.hero] = s.towers[s.hero].filter((room) => room !== r);
  s.moves++;
  if (r.type === 'sword' || r.type === 'shield') s.gear.push(r.type);
  s.power = r.type === 'rune' ? s.power * r.value : s.power + r.value;
  if (r.type === 'boss') return 'won';
  return solve(s.power, s.towers.flat()).possible ? 'ok' : 'stuck';
}
