// A shift starts with a catch already on the dock. The next one must be landed.
const levels = [
  ['Deckhand', 'Knife speed', 15],
  ['Chiller', 'Slower heating', 24],
  ['Market', 'Extra cash per portion', 60],
  ['Winch', 'Faster pushing and reeling', 80],
];
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x)),
  lerp = (a, b, t) => a + (b - a) * t;
function fresh() {
  return {
    cash: 0,
    day: 1,
    total: 0,
    phase: 'cut',
    cut: 0.145,
    feed: 0,
    fish: 0,
    heat: 0,
    jam: false,
    done: 0,
    grade: 1,
    up: [0, 0, 0, 0],
    reel: 0,
    swim: -210,
    timer: 0,
  };
}
function price(s, i) {
  return Math.round(levels[i][2] * 1.75 ** s.up[i]);
}
function buy(s, i) {
  if (s.phase === 'end' || s.up[i] >= 5 || s.cash < price(s, i)) return false;
  s.cash -= price(s, i);
  s.up[i]++;
  return true;
}
function target(s) {
  return 2 + Math.min(3, Math.floor((s.day - 1) / 3));
}
function portions(s) {
  return 14 + Math.min(8, s.day) + 3 * (s.grade - 1);
}
function shift(s, p) {
  s.phase = p;
  s.timer = 0;
}
function nextDay(s) {
  if (s.phase !== 'end') return;
  s.fish = 0;
  s.day++;
  s.swim = -220;
  shift(s, 'aim');
}
function aim(s, emit) {
  if (s.phase !== 'aim' || s.timer < 0.53) return;
  const distance = Math.abs(s.swim);
  if (distance > 104) {
    shift(s, 'miss');
    emit('splash');
    return;
  }
  s.grade = distance <= 28 ? 3 : distance <= 61 ? 2 : 1;
  s.reel = 0;
  shift(s, 'hook');
  emit('hit', s.grade);
}
function tick(s, dt, pressed, emit) {
  s.timer += dt;
  if (s.phase === 'cut') {
    if (pressed || s.cut >= 1) {
      s.cut = clamp(s.cut + (dt * (1 + 0.27 * s.up[0])) / 3.05);
      if (s.cut === 1) {
        shift(s, 'change');
        emit('clean');
      }
    }
  } else if (s.phase === 'change') {
    if (s.timer > 0.75) shift(s, 'push');
  } else if (s.phase === 'push') {
    if (pressed && !s.jam) {
      const speed = 1 + s.up[3] * 0.23;
      s.feed = clamp(s.feed + (dt * speed) / (4 + s.grade * 0.44));
      s.heat = clamp(s.heat + (dt * 0.414) / (1 + s.up[1] * 0.34));
      while (s.done < Math.floor(s.feed * portions(s))) {
        const pay = 2 + s.up[2] + (s.grade === 3 ? 1 : 0);
        s.cash += pay;
        s.total++;
        s.done++;
        emit('portion', pay);
      }
      if (s.feed === 1) {
        s.fish++;
        s.heat = 0;
        shift(s, 'finish');
        emit('sold');
      } else if (s.heat === 1) {
        s.jam = true;
        emit('steam');
      }
    } else {
      s.heat = clamp(s.heat - dt * (s.jam ? 0.64 : 0.99));
      if (s.heat === 0) s.jam = false;
    }
  } else if (s.phase === 'finish') {
    if (s.timer > 1.12) {
      if (s.fish >= target(s)) {
        shift(s, 'end');
        emit('day');
      } else {
        s.swim = -260;
        shift(s, 'aim');
      }
    }
  } else if (s.phase === 'aim' || s.phase === 'miss') {
    s.swim += dt * (114 + Math.min(52, 5 * s.day));
    if (s.swim > 389) s.swim = -355;
    if (s.phase === 'miss' && s.timer > 0.46) shift(s, 'aim');
  } else if (s.phase === 'hook') {
    if (s.timer > 0.43) shift(s, 'reel');
  } else if (s.phase === 'reel') {
    if (pressed) s.reel = clamp(s.reel + (dt * (1 + s.up[3] * 0.19)) / 1.94);
    if (s.reel === 1) {
      s.feed = s.cut = s.done = 0;
      shift(s, 'land');
      emit('land');
    }
  } else if (s.phase === 'land' && s.timer > 0.9) shift(s, 'cut');
}
