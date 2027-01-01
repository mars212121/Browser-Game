const $ = (id) => document.getElementById(id),
  canvas = $('view'),
  panel = $('panel');
const key = 'frost-catch.1';
let S = fresh(),
  muted = false,
  pressed = false,
  ready = false,
  last = 0,
  time = 0,
  pointer,
  space = false,
  pan = 0,
  particles = [],
  audio,
  toast = '',
  until = 0,
  cacheKey = '',
  lastSave = 0;
try {
  const stored = JSON.parse(localStorage.getItem(key));
  if (stored?.game?.up?.length === 4) {
    S = stored.game;
    muted = stored.muted;
  }
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ game: S, muted }));
  } catch {}
}
function say(str, seconds = 1.2) {
  toast = str;
  until = time + seconds;
}
function sound(hz, end, d = 0.14, form = 'sine') {
  if (muted) return;
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const a = audio.currentTime,
      o = audio.createOscillator(),
      g = audio.createGain();
    o.type = form;
    o.frequency.setValueAtTime(hz, a);
    o.frequency.exponentialRampToValueAtTime(end, a + d);
    g.gain.setValueAtTime(0.069, a);
    g.gain.exponentialRampToValueAtTime(0.0001, a + d);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(a + d);
  } catch {}
}
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++)
    particles.push({
      kind: 'spark',
      x,
      y,
      color,
      born: time,
      life: Math.random() * 0.4 + 0.32,
      a: Math.random() * tau,
      v: Math.random() * 166,
    });
}
function event(type, v) {
  if (type === 'portion') {
    const tx = -30 + Math.random() * 185,
      ty = 210 + Math.random() * 48;
    particles.push({ kind: 'steak', x: tx, y: ty, born: time, life: 0.55 });
    particles.push({ kind: 'cash', x: tx, y: ty, born: time + 0.34, life: 0.74, v });
    sound(490 + (S.done % 4) * 66, 980, 0.15);
  } else if (type === 'steam') {
    sound(190, 52, 0.56, 'sawtooth');
    say('Overheated! Cooling down…', 1.5);
  } else if (type === 'splash') {
    sound(295, 65, 0.35, 'triangle');
    say('Miss! Wait for green', 0.88);
  } else if (type === 'hit') {
    sound(110, 39, 0.36, 'square');
    say(['', 'Hooked!', 'Great catch!', 'Perfect catch!'][v], 0.67);
  } else if (type === 'day') {
    summary();
  } else {
    sound(211, 696, 0.36);
    if (type === 'land') burst(353, 515, '#e6faff', 26);
  }
  save();
}
function effects() {
  particles = particles.filter((o) => time - o.born < o.life);
  for (let o of particles) {
    let f = (time - o.born) / o.life;
    if (f < 0) continue;
    c.save();
    c.globalAlpha = clamp((1 - f) * 5);
    if (o.kind === 'steak') {
      steak(lerp(128, o.x, f), lerp(340, o.y, f) - 65 * sin(f * PI), 21, 4 * f);
    } else if (o.kind === 'cash') {
      let x = lerp(o.x, 244, f),
        y = lerp(o.y, 244, f) - 84 * sin(f * PI);
      cash(x, y, 1.21, -0.43 + sin(f * 12) * 0.45);
      print('+$' + o.v, x, y - 24, 19, '#9fff49');
    } else {
      oval(
        o.x + f * cos(o.a) * o.v,
        o.y + f * sin(o.a) * o.v + 86 * f * f,
        4 * (1 - f),
        6 * (1 - f),
        o.color,
      );
    }
    c.restore();
  }
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  zoom = Math.min(w / 476, h / 855);
  worldW = w / zoom;
  worldH = h / zoom;
  const dpr = Math.min(devicePixelRatio, 2.5);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  c = canvas.getContext('2d');
  c.setTransform(zoom * dpr, 0, 0, zoom * dpr, 0, 0);
  if (!BG) cacheScene();
  if (panel.open) scene(time);
}
function worker(index, x, y, size) {
  size *= 1.105;
  oval(x - 19, y - 9, 32, 10, '#461b4630', 0.42);
  shadow(x, y - 1, size * 0.23, size * 0.102);
  sprite(index, x, y, size);
}
function load(t) {
  const cutting = S.phase === 'cut',
    changing = S.phase === 'change',
    pushing = S.phase === 'push',
    landing = S.phase === 'land';
  const f = landing ? clamp(S.timer / 0.9) : 1;
  const retracted = S.feed;
  const d = 1 - S.cut,
    L = 296 * (1 - retracted),
    scale = clamp(1.22 * (1 - retracted) ** 0.54);
  const running = pushing && !S.jam && pressed;
  const cutX = ring[0] + L * d * dx - (rad(d) + 38) * dy;
  const cutY = ring[1] + L * d * dy + (rad(d) + 33) * dx + 26;
  const walk = [0, 1, 0, 2][Math.floor(t * 9) % 4];
  const k = clamp(S.timer / 0.7);
  const endX = ring[0] + dx * (L + 53 * scale + 36),
    endY = ring[1] + dy * (L + 53 * scale + 37) + 14;
  const px = changing ? lerp(420, endX, k) : pushing ? endX : 420;
  const py = changing ? lerp(505, endY, k) : pushing ? endY : 505;
  local(...ring, -turn);
  if (!landing || f > 0.72) {
    c.save();
    c.scale(1, Math.max(0.17, 1 - retracted));
    oval(-29, 162, 94 * scale, 187, '#4826573b');
    oval(-13, 160, 76 * scale, 176, '#4826572c');
    c.restore();
  }
  machine(t, running);
  if (landing) {
    const q = (1 - f) ** 2;
    c.translate(267 * q, -131 * q - 120 * sin(f * PI));
    c.scale(1 - 0.32 * q, 1 - 0.32 * q);
  }
  if (cutting || landing) tail(t, 0.4);
  if (scale > 0.001) {
    c.save();
    c.scale(scale, scale);
    const span = L / scale;
    meat(span);
    if (d > 0) {
      skin(d, span, false, S.grade === 3);
      if (cutting) peeler(d, span, t, pressed);
    }
    c.restore();
  }
  if (pushing || changing) {
    c.beginPath();
    c.ellipse(0, 0, 44, 33, 0, PI, tau);
    stroke('#26354d', 14);
    stroke('#f5c328', 10);
    for (let j = 0; j < 7; j++) {
      let a = PI + ((j / 7 + (running ? t * 2 : 0)) % 1) * PI;
      line('#374051', 6, 41 * cos(a), 30 * sin(a), 46 * cos(a), 36 * sin(a));
    }
  }
  c.restore();
  if (cutting) {
    worker(pressed ? 3 : 0, cutX, cutY, 76);
    if (pressed) line('#365881', 6, cutX + 13, cutY - 30, cutX + 17, cutY - 34);
  } else {
    const u = changing ? k : 1;
    worker(changing ? walk : 0, lerp(105, 42, u), lerp(391, 473, u), 70);
  }
  worker(changing ? 4 + walk : pushing ? 7 : 4, px, py, 86);
  if (S.heat > 0.54) {
    glow(130, 334, S.jam ? 68 : 44, '#ff2016bf');
    for (let j = 0; j < 12; j++) {
      const v = (t * 0.83 + j * 0.261) % 1;
      c.save();
      c.globalAlpha = (1 - v) * 0.5;
      oval(122 + 12 * cos(5 * v + j), 332 - 94 * v, 9 + v * 12, 11 + v * 8, '#edfaff');
      c.restore();
    }
  }
  if (S.jam) print('HOT!', 132, 283, 29, '#ff703a');
}
function swim(t) {
  const active = ['aim', 'hook', 'reel', 'miss'].includes(S.phase);
  const hooked = ['hook', 'reel', 'land'].includes(S.phase);
  const off = active ? S.swim : ((time * 49 + 300) % 875) - 346;
  const goalX = 595,
    goalY = 251;
  const q = S.phase === 'land' ? 1 : hooked ? S.reel : 0;
  const x = active ? lerp(goalX + dx * off, gun[0] + 36, q) : 468 + off * dx;
  const y = active ? lerp(goalY + dy * off, gun[1] - 89, q) : 180 + off * dy;
  if (S.phase === 'land') return;
  const sc = active ? 0.81 - 0.21 * q : 0.85;
  local(x, y, -turn, sc);
  c.save();
  c.translate(-15, 22);
  oval(-6, 0, 83, 180, '#03276c74');
  c.restore();
  for (let j = 0; j < 6; j++) {
    c.beginPath();
    c.ellipse(0, 35, 85 + j * 4, 170 + j * 4, 0, 0.81 + sin(t * 2 + j), 2.6 + sin(t * 2 + j));
    stroke('#aeeeff65', 2);
  }
  c.translate(0, -144);
  tail(t, hooked ? 1.27 : 0.62);
  skin(1, 197, true, hooked && S.grade === 3);
  for (let j = 0; j < 70; j++) {
    const r = (t * 1.2 + j * 0.381) % 1;
    c.globalAlpha = (1 - r) * 0.7;
    oval((j % 2 ? 1 : -1) * (20 + 56 * r) + sin(j * 24) * 14, -r * 78, 1 + (j % 3), 6, '#dbffff');
  }
  c.restore();
  if ((!active || pan > 0.76) && x + camX < worldW + 30 && x + camX > -30 && y + camY > 190) {
    print(
      1500 + 100 * Math.min(S.day - 1, 40) + ' lb',
      clamp(x, 76 - camX, worldW - 76 - camX),
      y - 119 * sc,
      30,
      '#ff579c',
      '#6f174a',
      138,
    );
  }
  if (S.phase === 'aim' || S.phase === 'miss') {
    const ok = Math.abs(S.swim) <= 104 && S.phase === 'aim',
      good = Math.abs(S.swim) <= 28;
    const col = ok ? (good ? '#ffe831' : '#7cff42') : '#fff';
    c.save();
    c.setLineDash([7, 9]);
    line(col, 3, gun[0], gun[1], goalX, goalY);
    c.restore();
    local(goalX, goalY);
    c.beginPath();
    c.arc(0, 0, 51, 0, tau);
    stroke('#14345799', 9);
    stroke(col, 5);
    for (let j = 0; j < 4; j++) {
      c.rotate(PI / 2);
      line(col, 5, 37, 0, 65, 0);
    }
    oval(0, 0, 5, 5, col);
    c.restore();
    if (S.phase === 'miss') glow(goalX, goalY, 76, '#ffffffa5');
  } else if (hooked) {
    line('#143548', 6, gun[0], gun[1], x, y);
    line('#ffd271', 3, gun[0], gun[1], x, y);
    glow(x, y, 29, '#ffcf439c');
  }
}
function scene(t) {
  const fishing = ['aim', 'miss', 'hook', 'reel'].includes(S.phase);
  pan = fishing
    ? 1 - (S.phase === 'aim' ? Math.max(0, 1 - S.timer / 0.52) ** 3 : 0)
    : S.phase === 'land'
      ? (1 - clamp(S.timer / 0.78)) ** 2
      : 0;
  camX = (worldW - 480) * 0.5 - pan * 275;
  camY = worldH * 0.5 - 410 + pan * 151;
  c.save();
  c.translate(camX, camY);
  rect(-worldW, -worldH, 3 * worldW, 3 * worldH, '#097ebc');
  c.drawImage(BG, -900, -850, 2600, 2450);
  water(t);
  if (S.phase !== 'end') swim(t);
  for (let j = 0; j < 3; j++) {
    const x = 42 + 59 * j,
      y = 224 - 39 * j;
    if (S.phase !== 'push' || j > S.feed * 3 - 0.8) speech(x, y, t);
    else if (!S.jam) print('✓', x, y + 24 * sin(t * 2 + j), 33, '#a1ff40', '#117540');
  }
  for (let padInfo of dockPads) pad(...padInfo);
  shadow(...gun, 42, 17);
  sprite(13, gun[0], gun[1], 133, 0.73);
  if (fishing) {
    worker(0, 42, 477, 70);
    worker(4, 380, 472, 86);
    local(...ring, -turn);
    machine(t, false);
    c.restore();
  } else if (S.phase === 'end' || S.phase === 'finish') {
    local(...ring, -turn);
    machine(t, false);
    c.restore();
    worker(4, 186, 441, 86);
    worker(0, 43, 477, 70);
  } else load(t);
  effects();
  c.restore();
}
function hud() {
  const readyToBuy = S.up.some((n, i) => n < 5 && price(S, i) <= S.cash);
  const near = Math.abs(S.swim) <= 104;
  const actions = {
    cut: ['HOLD TO CUT', 'Swipe toward the tail or hold to fillet', S.cut],
    change: ['GET READY', 'Move the fillet into the slicer', 0],
    push: S.jam
      ? ['COOLING…', 'Let the slicer cool', 0]
      : [
          'HOLD TO PUSH',
          S.heat > 0.64 ? 'Release to cool the slicer' : 'Serve the crowd • Release to cool',
          S.feed,
        ],
    finish: ['SOLD!', 'Catch served • ' + S.total + ' portions sold', 1],
    aim: ['FIRE HARPOON', near ? 'Fire now!' : 'Wait for the sight to turn green', near ? 1 : 0],
    miss: ['RELOADING', 'Wait for the sight to turn green', 0],
    hook: ['HOOKED!', 'Get ready to reel', 1],
    reel: ['HOLD TO REEL', 'Bring the catch to the ice', S.reel],
    land: ['LANDED', 'Next catch coming up', 0],
    end: ['NEXT DAY', 'Orders complete', 1],
  };
  const [label, note, v] = actions[S.phase],
    msg = time < until ? toast : note;
  const k = [label, msg, S.cash, S.fish, S.day, readyToBuy].join('|');
  if (cacheKey !== k) {
    cacheKey = k;
    $('cash').textContent = S.cash >= 10000 ? (S.cash / 1000).toFixed(1) + 'k' : S.cash;
    $('shop').classList.toggle('ready', readyToBuy);
    $('verb').textContent = label;
    $('note').textContent = msg;
    $('day').textContent = 'DAY ' + S.day;
    $('fishrow').innerHTML = Array.from(
      { length: target(S) },
      (_, i) =>
        '<svg class="' +
        (i < S.fish ? 'on' : '') +
        '" viewBox="0 0 24 20"><path d="M1 9Q8 0 18 8L23 4V16L18 12Q7 20 1 9M6 8a1.5 1.5 0 1 0 .1 0" fill-rule="evenodd"/></svg>',
    ).join('');
    $('fishrow').setAttribute('aria-label', S.fish + ' of ' + target(S) + ' orders filled');
    $('meter').style.display = S.phase === 'push' ? 'block' : 'none';
  }
  $('bar').style.transform = 'scaleX(' + v + ')';
  $('meter').firstElementChild.style.clipPath = 'inset(0 ' + (1 - S.heat) * 100 + '% 0 0)';
  $('action').classList.toggle('held', pressed);
}
function frame(ms) {
  const dt = clamp((ms - last) / 1000, 0, 0.064);
  last = ms;
  if (!panel.open) {
    time += dt;
    pressed = !!pointer || space;
    const was = S.cut,
      wasPhase = S.phase;
    tick(S, dt, pressed, event);
    if (wasPhase !== S.phase) save();
    if (Math.floor(was * 22) !== Math.floor(S.cut * 22)) sound(157, 60, 0.089, 'triangle');
    if (time - lastSave > 0.7) {
      save();
      lastSave = time;
    }
    scene(time);
    hud();
  }
  requestAnimationFrame(frame);
}
function clearInput() {
  pointer = null;
  space = pressed = false;
}
function open(title, body) {
  clearInput();
  panel.innerHTML = '<h2 id="title">' + title + '</h2>' + body;
  if (!panel.open) panel.showModal();
}
function close() {
  panel.close();
  clearInput();
  save();
}
function option(txt, fn, cl = '') {
  const el = document.createElement('button');
  el.innerHTML = txt;
  el.className = cl;
  el.onclick = fn;
  panel.append(el);
  return el;
}
function shop() {
  open('Dock upgrades', '<p>$' + S.cash + ' available</p>');
  levels.forEach(([name, desc], i) => {
    const max = S.up[i] === 5,
      cost = price(S, i);
    const el = option(
      '<span>' +
        name +
        ' · ' +
        S.up[i] +
        '/5<small>' +
        desc +
        '</small></span><strong>' +
        (max ? 'MAX' : '$' + cost) +
        '</strong>',
      () => {
        if (buy(S, i)) {
          sound(437, 1060);
          save();
          shop();
        }
      },
      'up',
    );
    el.disabled = max || cost > S.cash;
  });
  option('Back to dock', close, 'gold');
}
function pause() {
  open(
    'Frost Catch',
    '<p>Swipe up the fish or hold to cut. Push the fillet through the slicer, releasing before it overheats. Every portion earns cash.</p><p>Fire when the sight turns green. A gold hit brings in a premium catch. Hold to reel it in.</p><small>Tap the dock pads to upgrade. Space also works for each action.</small>',
  );
  option('Sound ' + (muted ? 'off' : 'on'), () => {
    muted = !muted;
    sound(520, 930);
    save();
    pause();
  });
  option('Resume', close, 'gold');
}
function summary() {
  open(
    'Day ' + S.day + ' complete!',
    '<p>' +
      S.fish +
      ' fish served today</p><p>' +
      S.total +
      ' portions sold in total<br>$' +
      S.cash +
      ' in the bank</p>',
  );
  option(
    'Start day ' + (S.day + 1),
    () => {
      nextDay(S);
      close();
    },
    'gold',
  );
}
function begin() {
  if (S.phase === 'aim') {
    if (S.timer < 0.53) say('Line up the sight first', 0.52);
    else aim(S, event);
  } else if (S.phase === 'end') summary();
  else sound(211, 387, 0.08);
}
function down(e) {
  if (!ready || panel.open || !e.isPrimary || e.button !== 0) return;
  const x = e.clientX / zoom - camX,
    y = e.clientY / zoom - camY;
  if (e.target === canvas && pan < 0.02) {
    for (const [a, b, i] of dockPads)
      if (Math.hypot(x - a, y - b) < 38) {
        if (buy(S, i)) {
          say(levels[i][0] + ' upgraded!');
          sound(497, 1131);
          burst(a, b, '#9eff4f', 18);
          save();
        } else shop();
        return;
      }
  }
  e.preventDefault();
  e.target.setPointerCapture(e.pointerId);
  pointer = { id: e.pointerId, x, y, cut: S.cut, swipe: e.target === canvas && S.phase === 'cut' };
  begin();
}
function move(e) {
  if (pointer?.id !== e.pointerId || !pointer.swipe || S.phase !== 'cut') return;
  const u = (pointer.x - e.clientX / zoom + camX) * dx + (pointer.y - e.clientY / zoom + camY) * dy;
  S.cut = Math.max(S.cut, Math.min(1, pointer.cut + u / 296));
}
function up(e) {
  if (pointer?.id === e.pointerId) pointer = null;
}
async function init() {
  await Promise.all([atlas.decode(), document.fonts.load('22px Dock')]);
  resize();
  ready = true;
  addEventListener('resize', resize);
  for (const el of [canvas, $('action')]) {
    el.onpointerdown = down;
    el.onpointermove = move;
    el.onpointercancel = el.onlostpointercapture = el.onpointerup = up;
  }
  $('action').onclick = (e) => {
    if (!e.detail) begin();
  };
  $('shop').onclick = $('bank').onclick = shop;
  $('pause').onclick = pause;
  panel.oncancel = (e) => {
    e.preventDefault();
    if (S.phase !== 'end') close();
  };
  addEventListener('keydown', (e) => {
    if (panel.open || e.repeat) return;
    if (e.code === 'Space') {
      e.preventDefault();
      space = true;
      begin();
    }
    if (e.code === 'Escape') pause();
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'Space') space = false;
  });
  addEventListener('blur', clearInput);
  addEventListener('pagehide', save);
  if (S.phase === 'end') {
    scene(time);
    hud();
    summary();
  }
  requestAnimationFrame(frame);
}
init().catch((err) => {
  $('note').textContent = 'Reload to retry loading the dock';
  console.error(err);
});
