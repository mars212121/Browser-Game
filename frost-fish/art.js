// Axial projection of the salmon. In local space +Y runs down the spine.
const turn = 0.721,
  dx = Math.sin(turn),
  dy = Math.cos(turn),
  tau = Math.PI * 2,
  { sin, cos, PI } = Math;
let c, worldW, worldH, zoom, camX, camY, BG, sea, visitors;
const ring = [133, 346],
  gun = [415, 421],
  dockPads = [
    [250, 331, 0],
    [55, 537, 3],
    [244, 246, 2],
  ];
function local(x, y, r = 0, s = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(s, s);
}
function fill(col) {
  c.fillStyle = col;
  c.fill();
}
function stroke(col, width) {
  c.lineWidth = width;
  c.strokeStyle = col;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.stroke();
}
function rect(x, y, w, h, col, r = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(col);
}
function oval(x, y, w, h, col, r = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, r, 0, tau);
  fill(col);
}
function line(col, width, ...p) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  stroke(col, width);
}
function shape(col, ...p) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  fill(col);
}
function grad(x, y, x2, y2, ...colors) {
  const g = c.createLinearGradient(x, y, x2, y2);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function glow(x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + '00');
  oval(x, y, r, r, g);
}
function print(str, x, y, size, color = '#fff', border = '#152643', max = 400) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.font = size + 'px Dock, sans-serif';
  c.lineWidth = size * 0.155;
  c.strokeStyle = border;
  c.strokeText(str, x, y + 1.4, max);
  c.strokeText(str, x, y, max);
  c.fillStyle = color;
  c.fillText(str, x, y, max);
  c.restore();
}
function sprite(n, x, y, size, anchor = 0.805) {
  c.drawImage(
    atlas,
    (n % 4) * 400,
    Math.floor(n / 4) * 400,
    400,
    400,
    x - size / 2,
    y - size * anchor,
    size,
    size,
  );
}
function shadow(x, y, w, h) {
  oval(x - w * 0.47, y - h * 0.47, w * 1.27, h * 1.02, '#2b225330', 0.38);
  oval(x, y, w * 0.77, h * 0.74, '#37223e3d');
}
function cash(x, y, s = 1, rot = 0) {
  local(x, y, rot, s);
  rect(-17, -10, 34, 23, '#116a31', 3);
  rect(-17, -11, 34, 20, '#32be1d', 3);
  rect(-14, -9, 28, 16, '#79f32c', 2);
  oval(0, -1, 8.5, 8.5, '#128139');
  print('$', 0, -1, 14, '#deff62', '#18892e');
  c.restore();
}
function face(x, y, w, h) {
  local(x, y);
  c.scale(w, h);
  c.beginPath();
  c.roundRect(-1, -1, 2, 2, 0.72);
  fill(grad(-1, -0.2, 0.87, 0.67, '#ffb234', '#ff5716', '#e52a0d', '#ff6610', '#e43411'));
  stroke('#ffcca2', 0.028);
  c.save();
  c.clip();
  for (let i = 0; i < 2; i++) {
    local(0, 0, i * PI);
    for (let j = 1; j < 14; j++) {
      let a = j * 0.092;
      c.beginPath();
      c.moveTo(0.002, -a * 1.62);
      c.bezierCurveTo(a * 0.53, -a * 1.33, a * 0.22, -a * 0.09, a, -0.042);
      c.bezierCurveTo(a * 0.15, -0.13, a * 0.48, -a * 1.47, 0, -a * 1.57);
      fill('#ffeab3d9');
      c.beginPath();
      c.moveTo(0, -a * 1.6);
      c.bezierCurveTo(-a * 0.45, -a * 1.32, -a * 0.24, -0.09, -a, -0.046);
      stroke('#fff1caad', 0.018);
    }
    c.restore();
  }
  line('#ffedd0', 0.06, -1, 0.001, 0, -0.04, 1, 0.03);
  oval(0, -0.02, 0.104, 0.115, '#ffdda6');
  oval(0, -0.023, 0.045, 0.054, '#ffaf77');
  c.restore();
  c.restore();
}
function steak(x, y, r, angle = 0) {
  local(x, y, angle);
  oval(0, 3, r, r * 0.733, '#ff7116');
  face(0, 0, r, r * 0.69);
  c.restore();
}
function tail(t, f) {
  local(sin(t * 7) * f * 10, 1, sin(t * 7) * f * 0.29);
  for (let k of [-1, 1]) {
    c.save();
    c.scale(k, 1);
    c.beginPath();
    c.moveTo(-5, 2);
    c.bezierCurveTo(6, -15, 36, -7, 66, -41);
    c.quadraticCurveTo(67, -4, 13, 18);
    c.lineTo(-4, 10);
    fill(grad(0, -37, 30, 15, '#147abe', '#29b8ee', '#8de7fd'));
    stroke('#b2efff', 1.1);
    for (let j = 0; j < 5; j++) {
      c.beginPath();
      c.moveTo(8, 4);
      c.quadraticCurveTo(41, -4, 59, -12 - j * 4);
      stroke('#d4ffff5a', 0.88);
    }
    c.restore();
  }
  c.restore();
}
function rad(v) {
  return 12 + 70 * Math.pow(Math.sin(PI * 0.5 * clamp(v)), 0.865);
}
function profile(end, L) {
  c.beginPath();
  for (let i = 0; i <= 32; i++) {
    const v = (i / 32) * end;
    c.lineTo(-rad(v), L * v);
  }
  for (let i = 32; i >= 0; i--) {
    const v = (i / 32) * end;
    c.lineTo(rad(v), L * v);
  }
  c.closePath();
}
function meat(L) {
  profile(1, L);
  fill(grad(-84, 0, 83, 0, '#9f260a', '#ff4c0c', '#ff7e12', '#ffa737', '#ff5620', '#e52c0b', '#ff9422'));
  c.save();
  c.clip();
  for (let j = 0; j < 46; j++) {
    const v = 1 - j / 45,
      r = rad(v),
      y = v * L;
    c.beginPath();
    c.moveTo(-r - 1, y + 3);
    c.bezierCurveTo(-r * 0.78, y - r * 0.31, -r * 0.84, y - r * 0.62, -r * 0.12, y - r * 0.72);
    c.bezierCurveTo(r * 0.17, y - r * 0.75, r * 0.42, y - r * 0.41, r * 0.58, y - r * 0.33);
    c.quadraticCurveTo(r * 0.98, y - r * 0.02, r + 2, y + 4);
    stroke(j % 2 ? '#ffecc6cf' : '#ffd19bd9', 1.28);
  }
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(43, L * 0.4, 54, L + 5);
  stroke('#ffca86', 3);
  rect(
    -82,
    0,
    164,
    L,
    grad(-82, 0, 82, 0, '#6f101d77', '#fc941722', '#ffffff21', '#fc5d0400', '#ff650000'),
  );
  c.restore();
  face(0, L, 82, 55);
}
function fin(x, y, s, k = 1) {
  local(x, y, 0, s);
  c.scale(k, 1);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(30, 4, 34, -45);
  c.quadraticCurveTo(4, -37, -8, -11);
  fill(grad(0, -45, 0, 0, '#0c6ebe', '#43cafa', '#a1e9ff'));
  stroke('#9ce5ff', 1);
  for (let j = 1; j < 6; j++) {
    c.beginPath();
    c.moveTo(1, -5);
    c.quadraticCurveTo(17, -12, 30, -20 - j * 4);
    stroke('#d1faff68', 1);
  }
  c.restore();
}
function skin(end, L, alive, rare = false) {
  for (const side of [-1, 1]) {
    if (end > 0.35) fin(side * rad(0.35) * 0.91, 0.35 * L, 1, side);
    if (end > 0.81) fin(side * rad(0.81) * 0.91, 0.81 * L, 1.39, side);
  }
  const cols = rare
    ? ['#d36202', '#ffbd0d', '#ffda49', '#fff6b3', '#ffc422', '#ec7510']
    : ['#1176b9', '#42b9e5', '#98ebff', '#b3f1ff', '#4fc6f4', '#1174bf'];
  const g = grad(-82, 0, 82, 0, ...cols);
  profile(end, L);
  if (!alive) {
    const w = rad(end);
    c.beginPath();
    for (let j = 0; j <= 24; j++) {
      const k = (end * j) / 24;
      c.lineTo(-rad(k), k * L);
    }
    c.bezierCurveTo(-w, end * L - w * 0.88, w, end * L - w * 0.88, w, end * L);
    for (let j = 24; j >= 0; j--) {
      const k = (end * j) / 24;
      c.lineTo(rad(k), k * L);
    }
    c.closePath();
  }
  fill(g);
  c.save();
  c.clip();
  for (let i = 0; i < 69; i++) {
    let y = (i * 47.79) % L,
      x = ((i * 41) % 113) - 61;
    oval(x, y, 1.3 + (i % 3), 0.9 + (i % 2), i % 4 === 0 ? '#0561a329' : '#ffffff43');
  }
  c.restore();
  if (end > 0.575) fin(0, L * 0.554, 1.5);
  if (alive) {
    c.beginPath();
    c.moveTo(-82, L - 22);
    c.bezierCurveTo(-89, L + 51, -45, L + 107, 0, L + 111);
    c.bezierCurveTo(45, L + 107, 89, L + 51, 82, L - 22);
    fill(g);
    for (let i of [-1, 1]) {
      oval(i * 51, L + 44, 17, 21, '#e3fbff');
      oval(i * 51, L + 48, 14, 17, '#064589');
      oval(i * 51, L + 50, 10, 14, '#042855');
      oval(i * 51 - 3, L + 44, 4.4, 5, '#fff');
      c.beginPath();
      c.moveTo(i * 40, L + 72);
      c.quadraticCurveTo(i * 60, L + 75, i * 80, L + 24);
      stroke('#12559555', 4);
    }
    c.beginPath();
    c.moveTo(-38, L + 89);
    c.quadraticCurveTo(0, L + 107, 38, L + 89);
    stroke('#24609d', 3);
  }
}
function peeler(u, L, t, moving) {
  const y = u * L,
    w = rad(u);
  local(0, y);
  for (let side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 2; j++) {
      let a = sin(t * 15 + j * 3 + side * 2) * (moving ? 15 : 3);
      local(w * (0.12 + 0.47 * j), -w * 0.48 + j * 15 + a * 0.34, -0.67 + 0.61 * j);
      const length = 27 + w * 0.339;
      c.beginPath();
      c.moveTo(-14, 9);
      c.bezierCurveTo(-7, -41, length * 0.85, -68 - a, length, -38 - a);
      c.quadraticCurveTo(length + 3, -16 - a * 0.72, length - 14, -7);
      c.quadraticCurveTo(length * 0.47, -30 - a * 0.33, 14, 10);
      fill(grad(-16, -45, length, -18, '#ec4312', '#ff982d', '#ff511d', '#8e2a24'));
      stroke('#ffcca0', 1);
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(-9 + i * 8, 6);
        c.quadraticCurveTo(18, -53 - a * 0.51, length - 4, -40 + i * 6 - a * 0.78);
        stroke('#ffe4b7b5', 1.15);
      }
      c.beginPath();
      c.moveTo(length, -38 - a);
      c.quadraticCurveTo(length + 21, -21 - a, length - 14, -7);
      c.quadraticCurveTo(length + 2, -30, length, -38 - a);
      fill(grad(0, -33, 0, 0, '#075581', '#5cbfd5', '#cef5ff'));
      c.restore();
    }
    c.restore();
  }
  c.beginPath();
  c.ellipse(0, 0, w + 6, w * 0.661, 0, PI, tau);
  stroke('#30445c', 10);
  stroke('#afc9db', 7);
  stroke('#e9fbff', 2);
  line('#293555', 10, -w - 6, 0, -w - 17, 11);
  if (moving)
    for (let i = 0; i < 22; i++) {
      let v = (t * 3 + i * 0.363) % 1;
      oval(
        (w + 32 * v) * sin(i * 14),
        -cos(i * 1.54) * w * 0.4 - v * 79,
        2 * (1 - v),
        3 * (1 - v),
        i % 2 ? '#fff4d7' : '#ff9127',
      );
    }
  c.restore();
}
function machine(t, running) {
  for (let k of [-1, 1]) {
    rect(k * 36 - 9, -5, 18, 54, grad(k * 36 - 9, 0, k * 36 + 9, 0, '#ae4511', '#ffa118', '#ffca39'), 3);
    rect(k * 36 - 12, 35, 24, 14, '#b35e0b', 3);
  }
  oval(0, -11, 50, 36, '#90899b');
  oval(0, -6, 49, 35, '#4d5161');
  oval(0, -1, 48, 34, '#f7f7f7');
  oval(0, -1, 42, 29, '#273449');
  for (let i = 0; i < 16; i++) {
    let a = (i * PI) / 8 + (running ? t * 5 : 0);
    local(43 * cos(a), 30 * sin(a), a);
    rect(-5, -7, 9, 14, i % 2 ? '#ff9b00' : '#58657d', 2);
    c.restore();
  }
}
function post(x, y, size = 1) {
  oval(x - 14, y - 7, 23, 7, '#34204626', 0.4);
  local(x, y, 0, size);
  oval(0, -1, 9, 6, '#703921');
  rect(-9, -52, 18, 52, grad(-9, 0, 9, 0, '#7e4529', '#974a2a', '#b45b2d', '#dc8643', '#ffbd76'), 2);
  oval(0, -51, 9, 6.4, '#713219');
  oval(0, -52, 8.6, 5.8, '#ffcc87');
  oval(0, -52, 5, 3, '#e49b54');
  oval(0, -52, 4, 2.3, '#ffcc87');
  c.restore();
}
function pine(x, y, r) {
  shadow(x, y, r * 0.31, r * 0.129);
  sprite(12, x, y, r, 0.85);
}
function deck() {
  let seed = 362;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const l = -900,
    r = 1630,
    shore = (x) => x * 0.94 - 28,
    edge = (x) => 838 - 0.47 * x;
  rect(
    l,
    -850,
    2600,
    2450,
    grad(-345, 612, 376, -150, '#1787be', '#07abd7', '#37dbe5', '#0b88d9', '#0656b0', '#033995'),
  );
  for (let j = 0; j < 3500; j++) {
    const x = l + random() * 2600,
      y = -750 + random() * 2300;
    oval(x, y, random() * 22 + 1, random() * 2, '#b9fffc1c', -0.4);
  }
  // Snow shelf above the turquoise shallows
  const tip = 614;
  for (let dz of [148, 99, 55, 20, 0]) {
    shape(
      dz === 0
        ? '#edf6ff'
        : dz === 20
          ? '#b3c5e3'
          : dz === 55
            ? '#8d9bc4'
            : dz === 99
              ? '#6b8fbb'
              : '#39b2d2',
      l,
      shore(l) + dz,
      tip,
      shore(tip) + dz,
      l,
      edge(l) + dz,
    );
  }
  for (let x = l; x < tip; x += 16 + random() * 54) {
    const sy = edge(x);
    shape(
      '#62739b4b',
      x,
      sy + 30,
      x + 13,
      sy + 15,
      x + 29,
      sy + 39,
      x + 35,
      sy + 74,
      x + 13,
      sy + 101,
      x - 9,
      sy + 96,
    );
  }
  for (let i = 0; i < 900; i++) {
    const x = random() * (tip - l) + l;
    oval(x, shore(x) + random() * 9, random() * 28 + 2, random() * 4 + 1, '#ffffff81', 0.754);
  }
  for (let i = 0; i < 48; i++) {
    const x = -820 + random() * 745;
    pine(x, shore(x) + 55 + random() * 380, 78 + random() * 152);
  }
  for (let i = 0; i < 32; i++) {
    const x = -785 + random() * 681;
    pine(x, 450 + random() * 387, 121 + random() * 114);
  }
  // Salmon-colored work surface
  c.beginPath();
  c.moveTo(-154, 377);
  c.lineTo(176, 197);
  c.quadraticCurveTo(185, 190, 208, 209);
  c.lineTo(528, 517);
  c.quadraticCurveTo(557, 548, 528, 564);
  c.lineTo(168, 737);
  c.quadraticCurveTo(143, 748, 130, 735);
  c.lineTo(-162, 426);
  c.closePath();
  c.shadowColor = '#cc8d9c';
  c.shadowBlur = 24;
  fill(grad(78, 217, 251, 719, '#c08888', '#d79996', '#e5b2a6', '#e3ada6'));
  c.shadowBlur = 0;
  c.save();
  c.clip();
  for (let i = 0; i < 19500; i++) {
    const x = random() * 690 - 160,
      y = random() * 544 + 190;
    rect(x, y, random() * 1.74 + 0.47, random() * 1.66 + 0.43, i % 2 ? '#88496815' : '#ffe9c839');
  }
  c.restore();
  for (let i = 0; i < 5; i++) pine(50 - i * 59, 44 - i * 36, 110 + i * 18);
  for (let i = 0; i < 7; i++) pine(-168 + 56 * i, 780 + sin(i * 17) * 54, 111 + random() * 68);
  for (const [x, y] of [
    [-12, 737],
    [35, 770],
    [563, 651],
    [-136, 651],
    [505, 688],
    [614, 615],
  ])
    sprite(14, x, y, 78, 0.58);
  // Ladder
  for (let j = 0; j < 7; j++) line('#734327', 13, 170, 778 + j * 19, 227, 752 + j * 19);
  for (let j = 0; j < 2; j++) {
    let x = 170 + j * 57,
      y = 756 - j * 26;
    line('#6a3219', 18, x, y, x, y + 157);
    line('#d17f36', 13, x + 2, y, x + 2, y + 157);
    line('#ffbb69', 3, x + 7, y, x + 7, y + 157);
    oval(x, y, 8, 6, '#f5ae55');
  }
  for (let i = 0; i < 5; i++) post(190 - i * 16.5, 198 + i * 8.6, 1.04);
  for (let i = 0; i < 14; i++) post(-12 + i * 11.3, 582 + i * 12.3, 0.91);
  for (let i = 0; i < 7; i++) post(-103 + i * 11, 431 + i * 12, 0.91);
  sprite(15, -12, 631, 97);
  sprite(15, 488, 576, 91);
}
function crowd() {
  for (let row = 0; row < 12; row++)
    for (let j = -7; j <= 6; j++) {
      const x = -10 + 27 * j + (row % 2) * 13.5,
        y = 42 + row * 22.4 - 0.00218 * x * x;
      if (x < -193 || x > 169 || y < 23 || y < x * 0.94 + 59) continue;
      shadow(x, y, 14, 6);
      sprite((j + row * 3) % 11 === 0 ? 11 : (j + row) % 4 === 0 ? 10 : 8 + (row % 2), x, y, 62);
    }
}
function fence() {
  function pt(i, y) {
    let a = (i * PI) / 26;
    return [-14 + 194 * cos(a), 190 + 125 * sin(a) - y];
  }
  for (let h of [1, 17, 34]) {
    c.beginPath();
    for (let j = 0; j <= 26; j++) c.lineTo(...pt(j, h));
    stroke('#572e23', 6);
    stroke('#c47b42', 2.8);
  }
  for (let j = 0; j <= 26; j++) {
    const [x, y] = pt(j, 0);
    line('#572e23', 5, x, y, x, y - 34);
    line('#bd7636', 2, x + 1, y, x + 1, y - 34);
  }
}
function speech(x, y, t) {
  y += sin(t * 3.3 + x) * 2.3;
  shape('#452d3f', x - 7, y + 16, x - 1, y + 31, x + 8, y + 16);
  oval(x, y, 24, 22, '#442a3b');
  oval(x, y, 22, 20, 'white');
  shape('#fff', x - 7, y + 13, x - 1, y + 27, x + 7, y + 12);
  steak(x, y - 1, 14, -0.42);
}
function cacheScene() {
  const cc = c;
  BG = document.createElement('canvas');
  const dpi = clamp(zoom * devicePixelRatio, 1, 1.35);
  BG.width = 2600 * dpi;
  BG.height = 2450 * dpi;
  c = BG.getContext('2d');
  c.scale(dpi, dpi);
  c.translate(900, 850);
  deck();
  crowd();
  fence();
  c = cc;
}
function pad(x, y, i) {
  const ok = S.cash >= price(S, i) && S.up[i] < 5;
  local(x, y);
  if (ok) glow(0, 0, 74, '#80ff66cd');
  c.save();
  c.transform(0.89, -0.39, 0.59, 0.61, 0, 0);
  rect(-42, -37, 84, 74, ok ? '#2a914b' : '#46313fbf', 9);
  stroke('#fff8ea85', 1);
  c.setLineDash([11, 23]);
  stroke('#fff7e1', 2.5);
  c.restore();
  if (i === 0) {
    oval(-1, -8, 13, 10, '#ffe5a8');
    oval(-1, -8, 10, 7, '#68708b');
    for (let k = 0; k < 8; k++) {
      let a = (k * PI) / 4 + time;
      line('#fff', 1.8, -1, -8, -1 + cos(a) * 11, -8 + sin(a) * 9);
    }
  } else if (i === 3) {
    for (let j = 0; j < 2; j++)
      line('#fff4d5', 6, -16 + 12 * j, -11, -9 + 12 * j, -17, -1 + 12 * j, -12);
  } else cash(0, -9, 0.96, -0.36);
  if (S.up[i] === 5) print('MAX', 0, 10, 16);
  else {
    cash(-14, 11, 0.52, -0.32);
    print(price(S, i), 10, 9, 18);
  }
  c.restore();
}
function water(t) {
  for (let i = 0; i < 114; i++) {
    let x = ((i * 137) % 1550) - 381,
      y = ((i * 61) % 1263) - 660;
    if (y > x * 0.94 - 49 && y < edgeY(x)) continue;
    let b = sin(t * 1.62 + i * 7);
    oval(x + b * 7, y, 10 + b * 6, 1.32, '#b0fcff55', -0.41);
    if (b > 0.9) {
      line('#c4fbff98', 2, x - 5, y, x + 5, y);
      line('#c4fbff98', 1.3, x, y - 5, x, y + 5);
    }
  }
}
function edgeY(x) {
  return 978 - 0.47 * x;
}
