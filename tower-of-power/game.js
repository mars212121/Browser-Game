const smallAtlas = document.createElement('canvas');
const $ = (id) => document.getElementById(id),
  canvas = $('scene'),
  modal = $('modal');
function saved(key, fallback) {
  try {
    return Number(localStorage.getItem('towerPower.' + key)) || fallback;
  } catch {
    return fallback;
  }
}
function save(key, val) {
  try {
    localStorage.setItem('towerPower.' + key, val);
  } catch {}
}
const clamp = (x, l, h) => Math.min(h, Math.max(x, l));
let unlocked = clamp(saved('unlocked', 1), 1, LEVELS),
  state = makeLevel(unlocked),
  historyStack = [];
let drag = null,
  motion = null,
  guide = null,
  buttons = [],
  audio,
  muted = !!saved('mute', 0),
  noticeUntil = 0,
  particles = [];
const now = () => performance.now() * 0.001;
function sound(f, end, dur = 0.12, kind = 'sine') {
  if (muted) return;
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const a = audio.currentTime,
      o = audio.createOscillator(),
      g = audio.createGain();
    o.type = kind;
    o.frequency.setValueAtTime(f, a);
    o.frequency.exponentialRampToValueAtTime(end, a + dur);
    g.gain.setValueAtTime(0.065, a);
    g.gain.exponentialRampToValueAtTime(0.0001, a + dur);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(a + dur);
  } catch {}
}
function muteIcon() {
  $('sound').setAttribute('aria-pressed', String(!muted));
  $('waves').setAttribute('d', muted ? 'M16 9l6 6m0-6-6 6' : 'M16 9q3 3 0 6M19 5q6 7 0 14');
}
function say(msg, seconds = 0) {
  $('message').textContent = msg;
  noticeUntil = seconds ? now() + seconds : 0;
}
function promptMove() {
  const rooms = state.towers.flat();
  if (rooms.length === 1) say('Defeat the king to claim the tower!');
  else if (!state.moves && state.level === 1) say('Drag your knight to a weaker enemy');
  else if (!state.moves) say('Beat smaller foes. Save multipliers for later.');
  else if (!rooms.some((r) => !pickup(r) && r.type !== 'boss' && r.value < state.power))
    say('Collect a glowing item to grow stronger');
  else say('Tap any weaker enemy to take its power');
}
function sync() {
  $('value').textContent = state.power;
  $('value').style.fontSize = state.power > 999 ? '0.69em' : '1em';
  $('undo').disabled = !historyStack.length || !!motion;
  $('level').textContent = 'LEVEL ' + state.level + '  ▾';
  const rooms = [];
  state.towers.forEach((tower, i) =>
    tower.forEach((r, j) => {
      const x = centers[i + 1],
        y = base - F * j;
      rooms.push({ r, i, j, x, y, roof: j === tower.length - 1 });
    }),
  );
  buttons = rooms;
  $('targets').replaceChildren();
  for (const { x, y, r } of rooms) {
    const el = document.createElement('button');
    el.setAttribute('aria-label', r.type + ' ' + label(r));
    el.dataset.id = r.id;
    Object.assign(el.style, {
      left: x - U * 0.5 + 'px',
      top: y - F + 'px',
      width: U + 'px',
      height: F + 'px',
    });
    el.addEventListener('click', (e) => {
      if (!e.detail) choose(r.id);
    });
    $('targets').append(el);
  }
}
let logoSize;
function resize() {
  W = innerWidth;
  H = innerHeight;
  D = Math.min(devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(W * D);
  canvas.height = Math.round(H * D);
  const btn = clamp(Math.min(0.071 * H, 0.102 * W), 32, 53);
  document.body.style.setProperty('--btn', btn + 'px');
  topH = Math.max(btn + 18, Math.min(H * 0.174, 150));
  logoSize = Math.min((W - 4.7 * btn - 30) / 7.8, topH * 0.41, 62);
  if (W < 610 && H > 550) {
    logoSize = Math.min(W * 0.087, 38);
    topH = Math.max(logoSize + btn + 53, H * 0.172);
  }
  if (H < 490 || logoSize < 18) {
    logoSize = 0;
    topH = 50;
  }
  $('level').style.top =
    (logoSize ? logoSize + Math.max(14, H * 0.02) + (W < 610 && H > 550 ? btn + 1 : 1) : 9) + 'px';
  const bottom = Math.max(btn + 31, H * 0.171);
  F = Math.min((H - topH - bottom) / 4.24, W * 0.31);
  U = Math.min(F * 1.45, W * 0.218);
  const dx = U * 1.124;
  centers = [-1.51, -0.5, 0.5, 1.5].map((i) => W * 0.5 + i * dx);
  base = topH + 4.24 * F + (H - topH - bottom - 4.24 * F) * 0.62;
  background = document.createElement('canvas');
  background.width = canvas.width;
  background.height = canvas.height;
  c = background.getContext('2d');
  c.scale(D, D);
  landscape();
  centers.forEach((x, i) => island(x, base, U * (i ? 1 : 0.85), i === 0));
  c = canvas.getContext('2d');
  c.setTransform(D, 0, 0, D, 0, 0);
  drag = null;
  sync();
}
function title() {
  if (!logoSize) return;
  const s = logoSize,
    x = W * 0.5,
    y = parseFloat($('level').style.top) - s * 0.57 - 2;
  text(
    'TOWER OF POWER',
    x,
    y,
    s,
    grad(y - s * 0.39, s * 0.83, '#fffcd7', '#ffed86', '#ffcb25', '#ff880d'),
    '#202041',
    0.169,
  );
}
function burst(x, y, color) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * tau,
      v = Math.random() * F * 2.8;
    particles.push({
      x,
      y,
      vx: v * cos(a),
      vy: v * sin(a) - F * 1.6,
      t: now(),
      color: i % 3 ? color : '#ffd040',
      size: F * (0.025 + Math.random() * 0.055),
    });
  }
}
function particlesFrame(t) {
  particles = particles.filter((p) => t - p.t < 0.78);
  for (const p of particles) {
    const k = t - p.t;
    c.save();
    c.translate(p.x + p.vx * k, p.y + p.vy * k + F * 5 * k * k);
    c.rotate(k * 9);
    c.globalAlpha = 1 - k / 0.78;
    rect(0, 0, p.size, p.size * 0.8, p.color);
    c.restore();
  }
}
const figureSize = () => Math.min(0.636 * F, 0.734 * U);
function knight(x, y, t, pose = 0, standing = true) {
  const h = figureSize() * 1.17;
  if (standing) oval(x, y, h * 0.49, h * 0.079, '#22143173');
  if (state.gear.includes('sword')) glow(x + h * 0.4, y - h * 0.59, h * 0.55, '#fdf55db8');
  if (state.gear.includes('shield')) glow(x - h * 0.27, y - h * 0.28, h * 0.55, '#27eeffb8');
  sprite(0, pose || (sin(t * 3) > 0.3 ? 3 : 0), x, y, h);
  text(
    state.power,
    x,
    y - h * 1.116,
    Math.min(U * 0.38, F * 0.349),
    '#78faff',
    '#102453',
    0.169,
    U * 0.91,
  );
}
function targetArt(b, t) {
  let { x, y, r, roof } = b;
  if (motion && motion.i === b.i && motion.outcome !== 'lost' && motion.p > 0.52) {
    if (r === motion.r) return;
    // Drop upper floors with gravity, then settle the masonry after impact.
    const fall = clamp((motion.p - 0.52) / 0.33, 0, 1);
    if (b.j > motion.j)
      y += F * (fall * fall - 0.035 * Math.sin(clamp((motion.p - 0.85) / 0.15, 0, 1) * Math.PI));
    if (b.j === motion.j - 1 && motion.roof) roof = true;
  }
  const boss = r.type === 'boss',
    itemRoom = pickup(r);
  const foot = y - 0.069 * F;
  room(x, y, roof, boss, t);
  const size = figureSize() * (boss ? 1.26 : 1);
  if (guide === r.id || drag?.hover === r.id) {
    c.save();
    c.lineWidth = 4;
    c.strokeStyle = drag?.hover === r.id ? '#5ffaff' : '#fff148';
    c.shadowColor = c.strokeStyle;
    c.shadowBlur = 11;
    c.beginPath();
    c.roundRect(x - U * 0.475, y - F * 0.978, 0.95 * U, 0.94 * F, 0.095 * U);
    c.stroke();
    c.restore();
  }
  const phase = motion && motion.r === r ? motion.p : 0;
  if (phase > 0.48 && motion.outcome !== 'lost') return;
  const hit = phase > 0.36 && phase < 0.63;
  if (itemRoom) item(r.type, x, foot - size * 0.51, size * 0.78, t);
  else {
    const kind = boss ? 3 : r.type === 'guard' ? 2 : 1;
    oval(x, foot, size * 0.496, size * 0.063, '#29162287');
    sprite(
      kind,
      hit ? (motion.outcome === 'lost' ? 1 : 2) : sin(t * 2.3 + r.id) > 0.45 ? 3 : 0,
      x + (hit ? size * 0.12 : 0),
      foot,
      size,
    );
  }
  const n = Math.min(U * 0.325, F * 0.287) * (boss ? 1.22 : 1);
  const Y = foot - (itemRoom ? 0.99 : boss ? 1.19 : 1.124) * size;
  text(
    label(r),
    x,
    Y,
    n,
    itemRoom ? '#91ff62' : boss ? '#ffda33' : '#fffdf3',
    boss ? '#48152c' : '#23182c',
    0.188,
    U * 0.87,
  );
}
function arrow(t) {
  const target = buttons.find((b) => b.r.id === guide);
  if (!target) return;
  if (target.i > 0 || target.j > 0) {
    text('▼', target.x, target.y - F * (1.06 + sin(t * 4) * 0.04), F * 0.24, '#ffed57');
    return;
  }
  const x = centers[0] + U * 0.33,
    y = base - F * 0.39;
  const dx = target.x - x - U * 0.335,
    dy = target.y - y - F * 0.39;
  const a = Math.atan2(dy, dx);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const L = Math.hypot(dx, dy),
    r = Math.min(U, F) * 0.124;
  c.setLineDash([0.8 * r, 0.6 * r]);
  c.lineWidth = 0.44 * r;
  c.lineDashOffset = -t * r * 4;
  c.strokeStyle = '#fffcee';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(L, 0);
  c.stroke();
  c.translate(L + sin(t * 5) * r * 0.35, 0);
  c.strokeStyle = '#81431a';
  c.lineWidth = 0.31 * r;
  poly('#ffec32', r, 0, -r, -r, -0.6 * r, 0, -r, r);
  c.stroke();
  fill('#ffec32');
  c.restore();
}
function choose(id) {
  if (motion || modal.open) return;
  const b = buttons.find((o) => o.r.id === id);
  if (!b) return;
  const next = structuredClone(state),
    outcome = play(next, id);
  if (outcome === 'locked') {
    say('Clear all other rooms to challenge the king', 2.3);
    sound(170, 77);
    return;
  }
  motion = { ...b, next, outcome, time: now(), p: 0, impact: false };
  guide = null;
  $('undo').disabled = true;
  sound(260, 680, 0.16, 'triangle');
}
function animate(t) {
  const m = motion,
    p = m.p,
    hit = m.outcome === 'lost';
  const k = Math.min(1, p / 0.36, (1 - p) / 0.42);
  const x = centers[0] + k * (m.x - centers[0] - 0.23 * U),
    y = base - F * 0.046 + k * (m.y - base) - sin(k * Math.PI) * F * 0.81;
  knight(x, y, t, k < 0.93 ? 0 : hit ? 2 : 1, false);
  if (p > 0.38 && !m.impact) {
    m.impact = true;
    burst(m.x, m.y - F * 0.38, hit ? '#f3403d' : pickup(m.r) ? '#70fbea' : '#ffe1a4');
    if (!hit) {
      for (let i = 0; i < 9; i++) {
        particles.push({
          x: m.x + U * (Math.random() - 0.5),
          y: m.y - F * Math.random(),
          vx: F * (Math.random() - 0.5) * 3,
          vy: -Math.random() * F,
          t,
          color: i % 2 ? '#b8a09d' : '#695a74',
          size: 0.108 * F,
        });
      }
    }
    sound(
      hit ? 230 : pickup(m.r) ? 620 : 151,
      hit ? 36 : pickup(m.r) ? 1350 : 42,
      0.32,
      hit ? 'sawtooth' : 'triangle',
    );
  }
  if (p > 0.35 && p < 0.51) {
    c.save();
    c.lineWidth = 0.067 * F;
    c.strokeStyle = '#fffbcd';
    c.beginPath();
    c.arc(x, y - 0.32 * F, F * 0.53, -1.38, -1.38 + (p - 0.35) * 12);
    c.stroke();
    c.restore();
  }
  if (p > 0.48 && !hit) {
    const gain = m.next.power - state.power;
    text('+' + gain, x, y - figureSize() * 1.69, F * 0.28, '#adff5c', ink, 0.15, U);
  }
  if (p >= 1) {
    motion = null;
    if (!hit) {
      historyStack.push(state);
      state = m.next;
    }
    sync();
    promptMove();
    if (m.outcome === 'won') {
      unlocked = Math.max(unlocked, Math.min(LEVELS, state.level + 1));
      save('unlocked', unlocked);
      sound(480, 1300, 0.42);
      panel(
        'Tower conquered!',
        state.power + ' power · ' + state.moves + ' moves',
        state.level === LEVELS ? 'Play again' : 'Next tower',
        () => start((state.level % LEVELS) + 1),
        'Replay level',
        () => start(state.level),
      );
    } else if (hit)
      panel(
        'Outmatched!',
        state.power + ' power can’t beat ' + m.r.value + '. Pick a smaller number.',
        'Try another room',
        () => hint(),
        'Restart',
        () => start(state.level),
      );
    else if (m.outcome === 'stuck')
      panel(
        'Too soon!',
        'You need more power. Defeat weaker foes before using the multiplier.',
        'Undo move',
        () => {
          undo();
          hint();
        },
        'Restart',
        () => start(state.level),
      );
  }
}
function draw() {
  const t = now();
  if (noticeUntil && noticeUntil < t) promptMove();
  c.drawImage(background, 0, 0, W, H);
  title();
  if (motion) motion.p = clamp((t - motion.time) / 0.84, 0, 1);
  for (const b of buttons) targetArt(b, t);
  if (motion) animate(t);
  else if (drag?.moving) knight(drag.x, drag.y + 0.29 * F, t, 0, false);
  else {
    knight(centers[0], base - F * 0.051, t);
    arrow(t);
  }
  particlesFrame(t);
  requestAnimationFrame(draw);
}
function start(level) {
  state = makeLevel(level);
  motion = drag = null;
  guide = level === 1 ? 0 : null;
  historyStack = [];
  particles = [];
  sync();
  promptMove();
}
function undo() {
  if (!historyStack.length || motion) return;
  state = historyStack.pop();
  guide = null;
  sound(440, 200);
  sync();
  promptMove();
}
function hint() {
  if (motion) return;
  const step = solve(state.power, state.towers.flat()).steps[0];
  if (!step) {
    say('Undo the last multiplier to try again');
    return;
  }
  guide = step.id;
  sound(513, 766);
  say(
    pickup(step)
      ? 'Take the ' + label(step) + ' bonus'
      : 'Attack the ' + label(step) + ' power ' + (step.type === 'boss' ? 'king' : step.type),
  );
}
function panel(title, detail, yes, action, no, cancel) {
  modal.innerHTML = '<h2 id="heading">' + title + '</h2><p>' + detail + '</p>';
  function button(label, fn, cl) {
    const el = document.createElement('button');
    el.className = cl;
    el.textContent = label;
    el.onclick = () => {
      modal.close();
      fn();
    };
    modal.append(el);
  }
  button(yes, action, 'gold');
  button(no, cancel, '');
  modal.oncancel = (e) => {
    e.preventDefault();
    modal.close();
    if (title === 'Too soon!') undo();
    if (title === 'Tower conquered!') start(state.level);
  };
  modal.showModal();
}
$('restart').onclick = () => {
  if (motion) return;
  if (!state.moves) start(state.level);
  else
    panel(
      'Restart tower?',
      'This resets your current attempt.',
      'Restart',
      () => start(state.level),
      'Keep playing',
      () => {},
    );
};
$('undo').onclick = undo;
$('hint').onclick = hint;
$('level').onclick = () => {
  if (motion) return;
  modal.innerHTML =
    '<h2 id="heading">Choose a tower</h2><div id="levels"></div><button id="back">Back</button>';
  for (let i = 1; i <= LEVELS; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.disabled = i > unlocked;
    if (state.level === i) btn.className = 'gold';
    btn.onclick = () => {
      modal.close();
      start(i);
    };
    $('levels').append(btn);
  }
  $('back').onclick = () => modal.close();
  modal.oncancel = null;
  modal.showModal();
  $('levels').children[state.level - 1].scrollIntoView({ block: 'center' });
};
$('sound').onclick = () => {
  muted = !muted;
  save('mute', +muted);
  muteIcon();
  sound(420, 720);
};
function at(x, y) {
  return buttons.find((b) => Math.abs(x - b.x) < U * 0.54 && y > b.y - F && y <= b.y)?.r.id;
}
document.addEventListener('pointerdown', (e) => {
  if (
    modal.open ||
    motion ||
    !e.isPrimary ||
    e.button !== 0 ||
    !(e.target === canvas || $('targets').contains(e.target))
  )
    return;
  const x = e.clientX,
    y = e.clientY;
  drag = { x, y, x0: x, y0: y, id: e.pointerId, from: at(x, y) };
  canvas.setPointerCapture(e.pointerId);
});
canvas.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 7) drag.moving = true;
  if (drag.moving) drag.hover = at(drag.x, drag.y);
};
canvas.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const id = at(e.clientX, e.clientY);
  if (id !== undefined && (drag.moving || id === drag.from)) choose(id);
  drag = null;
};
canvas.onlostpointercapture = () => (drag = null);
document.addEventListener('keydown', (e) => {
  if (modal.open || motion || e.ctrlKey || e.metaKey) return;
  if (e.key === 'h') hint();
  if (e.key === 'z') undo();
});
async function boot() {
  await Promise.all([atlas.decode(), document.fonts.load('24px Lilita')]);
  smallAtlas.width = smallAtlas.height = 768;
  const ctx = smallAtlas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(atlas, 0, 0, 768, 768);
  resize();
  addEventListener('resize', resize);
  muteIcon();
  start(unlocked);
  draw();
}
boot().catch(() => say('Unable to load the artwork. Refresh to retry.'));
