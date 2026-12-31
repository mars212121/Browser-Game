// Hand-painted sky layers and stonework. Rebuild the background only on resize.
let c, W, H, D, U, F, base, centers, topH, background;
const tau = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos;
const ink = '#1f1a32';
function fill(color) {
  c.fillStyle = color;
  c.fill();
}
function rect(x, y, w, h, col, r = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(col);
}
function oval(x, y, rx, ry, col, tilt = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, tau);
  fill(col);
}
function poly(col, ...p) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  fill(col);
}
function grad(y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function glow(x, y, r, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, a);
  g.addColorStop(1, a.slice(0, 7) + '00');
  oval(x, y, r, r, g);
}
function text(str, x, y, size, color = '#fff', border = ink, width = 0.15, max = 10000) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.font = size + 'px Lilita, sans-serif';
  c.lineWidth = size * width;
  if (width) {
    c.strokeStyle = border;
    c.strokeText(str, x, y + size * 0.061, max);
    c.strokeText(str, x, y, max);
  }
  c.fillStyle = color;
  c.fillText(str, x, y, max);
  c.restore();
}
function pine(x, y, h, col, col2) {
  for (let i = 0; i < 4; i++) {
    const b = y - i * h * 0.178,
      l = h * (0.59 - i * 0.046),
      d = h * (0.3 - i * 0.056);
    poly(col, x - d, b, x, b - l, x + d, b, x, b - 0.04 * h);
    poly(col2, x - d, b, x, b - l, x - 0.03 * h, b - 0.128 * h);
  }
}
function castle(x, y, h, col) {
  for (const [dx, dy, w] of [
    [-0.34, 0.62, 0.19],
    [0.34, 0.51, 0.16],
    [0, 1, 0.23],
    [-0.14, 0.47, 0.28],
    [0.205, 0.68, 0.135],
  ]) {
    let X = x + dx * h,
      Y = y - dy * h,
      B = w * h;
    rect(X - B / 2, Y, B, dy * h, col);
    poly(col, X - B * 0.68, Y, X, Y - B * 1.68, X + B * 0.68, Y);
    rect(X - B / 2, Y, B * 0.37, dy * h, '#faffed2b');
    rect(X - 1, Y - B * 1.9, 1, B * 0.68, col);
    poly(col, X, Y - B * 1.87, X + B * 0.58, Y - B * 1.73, X, Y - B * 1.61);
    for (let i = -1; i < 2; i++)
      rect(X + i * B * 0.28 - B * 0.05, Y + B * 0.19, B * 0.09, B * 0.35, '#184d7a33', 1);
  }
}
function landscape() {
  const rand = rng(23561),
    s = H / 800;
  rect(0, 0, W, H, grad(0, H, '#167cdd', '#50c3f7', '#adebff', '#fdf6c1', '#72c6bd', '#237698'));
  glow(W * 0.27, H * 0.38, 0.54 * H, '#ffffc998');
  for (let i = 0; i < 21; i++) {
    const x = rand() * W,
      y = H * (0.14 + 0.42 * rand()),
      r = H * (0.015 + rand() * 0.039);
    c.save();
    c.globalAlpha = 0.32 + rand() * 0.51;
    const g = grad(y - 1.6 * r, 2 * r, '#fffdec', '#faffff', '#ddf8ff20');
    c.beginPath();
    for (let j = -4; j <= 4; j++) {
      const R = r * (1 - Math.abs(j) * 0.2) * (0.65 + rand() * 0.68);
      c.moveTo(x + j * r * 0.61 + R, y);
      c.ellipse(x + j * r * 0.61, y, R, R * 1.3, 0, 0, tau);
    }
    fill(g);
    oval(x, y + r * 0.19, r * 3.5, 0.22 * r, '#fffef9ad');
    c.restore();
  }
  for (let i = 0; i < 12; i++) {
    let x = W * rand(),
      y = H * (0.13 + rand() * 0.36),
      d = (rand() + 0.43) * 5 * s;
    poly(
      '#235e947d',
      x - d * 2,
      y - d,
      x - d * 0.42,
      y - d * 0.58,
      x,
      y,
      x + d,
      y - d,
      x + d * 2,
      y - d,
      x,
      y + d * 0.47,
    );
  }
  for (let i = 0; i < 3; i++) {
    const y = (0.54 + i * 0.115) * H;
    for (let x = -0.21 * H; x < W + 0.25 * H; x += H * 0.127) {
      let h = H * (0.09 + 0.22 * rand()),
        r = 0.17 * H;
      const ty = y - h + Math.sin(x * 0.018) * H * 0.06;
      const a = ['#86c6e6', '#579fca', '#3387a3'][i],
        b = ['#b2e0ec', '#8ecdd6', '#50abae'][i];
      poly(
        a,
        x - r * 1.5,
        y + H * 0.12,
        x - r * 0.32,
        ty + h * 0.22,
        x,
        ty,
        x + r * 0.17,
        ty + 0.11 * h,
        x + r * 0.32,
        ty + 0.37 * h,
        x + r * 1.5,
        y + H * 0.12,
      );
      poly(
        b,
        x - r * 1.5,
        y + H * 0.12,
        x - r * 0.32,
        ty + h * 0.22,
        x,
        ty,
        x - r * 0.18,
        ty + 0.42 * h,
        x - r * 0.05,
        ty + 0.32 * h,
        x - r * 0.52,
        y,
      );
      if (i === 0)
        poly(
          '#ecfbff',
          x - r * 0.34,
          ty + h * 0.24,
          x,
          ty,
          x + r * 0.17,
          ty + 0.11 * h,
          x + r * 0.27,
          ty + 0.29 * h,
          x + r * 0.07,
          ty + h * 0.18,
          x - r * 0.02,
          ty + h * 0.24,
          x - r * 0.105,
          ty + h * 0.15,
        );
    }
    rect(0, y, W, H - y, ['#86c6e6', '#579fca', '#3387a3'][i]);
    if (i === 1) castle(W * 0.126, H * 0.652, Math.min(0.173 * H, W * 0.17), '#4d91b6');
    rect(
      0,
      y - H * 0.21,
      W,
      H * 0.31,
      grad(y - H * 0.21, H * 0.31, '#dbffff00', '#caf8fa90', '#bef4f5'),
    );
  }
  for (let i = 0; i < 3; i++) {
    const dark = ['#3087a0', '#196580', '#103955'][i],
      light = ['#58afb0', '#298392', '#19576b'][i];
    for (let x = -30; x < W + 50; x += s * (11 + i * 6)) {
      let y = H * (0.81 + i * 0.12 + 0.033 * sin(x * 0.015) - 0.09 * Math.abs((2 * x) / W - 1));
      rect(x, y - 5, s * 26, H, dark);
      pine(x + rand() * s * 22, y, (38 + rand() * 95) * s * (0.56 + i * 0.32), dark, light);
    }
  }
  for (let i = 0; i < 130; i++) {
    let x = W * rand(),
      y = H - H * rand() * 0.056;
    oval(x, y, 21 * s, 64 * s, i % 2 ? '#103655' : '#125064', rand() * 2 - 1);
  }
}
function stone(x, y, w, h, shade = 0) {
  const p = shade
    ? ['#8da2b6', '#57617d', '#363854', '#cdd6c6']
    : ['#fff2c2', '#dfae78', '#85544a', '#ffffde'];
  const d = Math.min(w, h) * 0.18;
  rect(x, y, w, h, p[2], d);
  rect(x, y, w, h * 0.8, grad(y, h, p[0], p[1]), d);
  rect(x + d * 0.5, y, w - d, d * 0.52, p[3], d * 0.3);
  poly('#713f432b', x + w * 0.7, y + h * 0.8, x + w * 0.96, y + d, x + w * 0.96, y + h * 0.8);
}
function island(x, y, w, hero) {
  const R = rng(Math.floor(x * 7));
  c.save();
  c.translate(x, y);
  c.scale(w, w);
  poly(
    '#232446',
    -0.5,
    0,
    0.48,
    0,
    0.39,
    0.72,
    0.19,
    1.04,
    0.09,
    1.5,
    -0.14,
    1.17,
    -0.29,
    1.11,
    -0.49,
    0.6,
  );
  for (let j = -2; j < 3; j++) {
    let a = j * 0.19,
      l = 0.48 + R() * 0.44 + (0.4 - Math.abs(a));
    poly('#333550', a - 0.12, 0.03, a + 0.12, 0.03, a + 0.103, l * 0.77, a, l, a - 0.09, l * 0.68);
    poly(j < 0 ? '#716077' : '#4a4867', a - 0.12, 0.03, a, 0.03, a - 0.04, l * 0.8, a - 0.104, l * 0.64);
  }
  for (let i = 0; i < 48; i++) {
    let X = R() - 0.51,
      Y = (0.2 + R() * 0.22) * (0.94 - Math.abs(X));
    oval(X, Y, 0.095, 0.077, '#145445');
    oval(X, Y - 0.046, 0.096, 0.075, i % 3 ? '#359337' : '#4aaf36');
    if (i % 5 === 0)
      for (let j = 0; j < 7; j++)
        oval(
          X + sin(j) * 0.018,
          Y + 0.041 * j,
          0.026,
          0.045,
          j % 2 ? '#63bd39' : '#358941',
          j % 2 ? 0.72 : -0.66,
        );
  }
  for (let j = -3; j <= 3; j++) stone(j * 0.154 - 0.076, 0, 0.154, 0.121);
  for (let i = 0; i < 47; i++) {
    let X = R() - 0.5,
      Y = R() * 0.051 - 0.014;
    if (hero || Math.abs(X) > 0.4) {
      oval(X, Y, 0.073, 0.05, '#579918');
      oval(X, Y - 0.019, 0.064, 0.045, i % 3 ? '#a7de28' : '#daec46');
      if (i % 6 === 0) oval(X, Y - 0.066, 0.021, 0.022, i % 2 ? '#fff9ca' : '#ffae12');
    }
  }
  c.restore();
}
function torch(x, y, s, t) {
  rect(x - 0.034 * s, y, 0.068 * s, 0.16 * s, '#3a2026');
  rect(x - 0.065 * s, y, 0.13 * s, 0.046 * s, '#ed992c', s * 0.01);
  glow(x, y - s * 0.067, s * 0.36, '#ff950ba9');
  for (let i = 0; i < 3; i++) {
    let a = (0.065 - 0.015 * i) * s;
    oval(x, y - a, a * 0.89, a * 1.55, ['#ff5d19', '#ffb920', '#fffda5'][i], sin(t * 11 + x) * 0.16);
    poly(
      i ? '#ffde35' : '#ff6223',
      x - a,
      y - a,
      x + a,
      y - a,
      x + sin(t * 13 + x) * a * 0.54,
      y - a * 3.45,
    );
  }
}
function room(x, y, roof, boss, t) {
  const w = U,
    h = F;
  c.save();
  c.translate(x, y);
  if (!roof) {
    rect(-w * 0.479, -h, w * 0.958, h, '#443550');
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        let X = -0.462 * w + j * 0.231 * w;
        rect(X, -h + i * h * 0.2, 0.23 * w - 1, 0.2 * h - 1, (i + j) % 2 ? '#51435c' : '#51415a', 2);
      }
    c.beginPath();
    c.moveTo(-w * 0.345, 0);
    c.lineTo(-w * 0.345, -h * 0.486);
    c.bezierCurveTo(-w * 0.345, -h * 0.993, w * 0.345, -h * 0.993, w * 0.345, -h * 0.486);
    c.lineTo(w * 0.345, 0);
    c.lineWidth = 0.054 * w;
    c.strokeStyle = '#74627a';
    c.stroke();
    fill(grad(-h, h, '#151834', '#302445', '#9d5240'));
    for (let side of [-1, 1]) {
      for (let j = 0; j < 5; j++)
        stone(side * w * 0.418 - w * 0.063, -h + j * h * 0.193, w * 0.126, h * 0.19, 1);
      torch(side * w * 0.402, -h * 0.405, Math.min(w, h) * 0.72, t);
    }
  } else {
    for (let i = -2; i <= 2; i++) {
      stone(i * w * 0.185 - w * 0.092, -h * 0.24, w * 0.185, h * 0.22, 1);
      if (i % 2 === 0) stone(i * w * 0.185 - w * 0.092, -h * 0.367, w * 0.184, h * 0.145, 1);
    }
    for (const side of [-1, 1]) {
      const X = side * w * 0.415;
      const H = h * (boss ? 1.06 : 0.73);
      rect(X - w * 0.014, -H, w * 0.028, H * 0.78, '#79382a');
      oval(X, -H, w * 0.037, w * 0.042, '#ffd04b');
      c.save();
      c.translate(X, -H + 0.05 * h);
      c.scale(side, 1);
      const flutter = sin(t * 3.5 + x) * h * 0.042;
      poly(
        boss ? '#78155f' : '#b31830',
        0,
        0,
        w * 0.32,
        flutter - h * 0.04,
        w * 0.24,
        h * 0.087 + flutter,
        w * 0.34,
        h * 0.177 + flutter,
        0,
        0.198 * h,
      );
      poly(
        boss ? '#cc2d83' : '#ff4b31',
        0,
        0,
        w * 0.32,
        flutter - h * 0.04,
        w * 0.216,
        h * 0.087 + flutter,
        0,
        0.144 * h,
      );
      poly(
        '#ffd650',
        w * 0.053,
        h * 0.09,
        w * 0.111,
        h * 0.029,
        w * 0.172,
        h * 0.087,
        w * 0.111,
        h * 0.147,
      );
      c.restore();
    }
  }
  rect(-w * 0.5, -h * 0.065, w, h * 0.116, '#30273a', 3);
  for (let j = 0; j < 5; j++) stone(-w * 0.5 + j * 0.2 * w, -h * 0.068, w * 0.2 - 1, h * 0.104);
  rect(-w * 0.5, -h * 0.068, w, h * 0.019, '#ffefbb', 2);
  for (let i of [-1, 1]) {
    stone(i * w * 0.435 - 0.078 * w, -h * 0.143, 0.156 * w, h * 0.157);
    if (!roof) stone(i * w * 0.427 - 0.08 * w, -h * 0.96, 0.16 * w, h * 0.139);
  }
  c.restore();
}
function label(r) {
  return (r.type === 'rune' ? '×' : pickup(r) ? '+' : '') + r.value;
}
function item(type, x, y, a, t) {
  c.save();
  c.translate(x, y + sin(t * 3) * a * 0.038);
  c.scale(a, a);
  glow(0, 0, 0.76, '#ffe264b5');
  if (type === 'sword') {
    c.rotate(0.645);
    poly('#533720', -0.14, 0.25, -0.14, -0.39, 0, -0.64, 0.14, -0.39, 0.14, 0.25);
    poly('#fff', -0.11, 0.25, -0.11, -0.36, 0, -0.57, 0.11, -0.36, 0.11, 0.25);
    poly('#70cbff', 0, 0.22, 0, -0.57, 0.11, -0.36, 0.11, 0.22);
    rect(-0.084, 0.19, 0.168, 0.393, '#63312d', 0.02);
    rect(-0.041, 0.21, 0.082, 0.31, '#aa472a');
    rect(-0.331, 0.143, 0.662, 0.151, '#964533', 0.044);
    rect(-0.33, 0.11, 0.66, 0.127, '#ffdd46', 0.035);
    oval(0, 0.55, 0.112, 0.084, '#ffb623');
    oval(0, 0.17, 0.115, 0.115, '#ffe16c');
    oval(0, 0.17, 0.074, 0.074, '#1bd6ed');
  } else if (type === 'shield') {
    for (let i = 0; i < 3; i++) {
      poly(
        ['#714126', '#ffcc35', '#2c85e0'][i],
        -0.47,
        -0.35,
        0,
        -0.54,
        0.47,
        -0.35,
        0.41,
        0.18,
        0,
        0.57,
        -0.41,
        0.18,
      );
      c.scale(0.83, 0.83);
    }
    poly('#fff4bf', 0, -0.4, 0.25, 0, 0, 0.4, -0.25, 0);
  } else {
    for (let i = 0; i < 2; i++) {
      poly(
        i ? '#9426ee' : '#ffc61d',
        0,
        -0.68,
        0.488,
        -0.087,
        0.39,
        0.256,
        0,
        0.65,
        -0.393,
        0.256,
        -0.488,
        -0.087,
      );
      c.scale(0.84, 0.84);
    }
    poly('#eda3ff', 0, -0.68, 0.14, -0.094, 0, 0.29, -0.39, -0.12);
    poly('#6520cd', 0.14, -0.094, 0.55, -0.1, 0, 0.65);
    poly('#fff', -0.21, -0.11, 0, -0.48, -0.05, -0.12);
  }
  c.restore();
}
function sprite(kind, pose, x, y, height, alpha = 1) {
  const size = height * 1.38;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  if (kind) c.scale(-1, 1);
  const source = size * D < 235 ? smallAtlas : atlas;
  const tile = source.width / 4;
  c.drawImage(source, tile * pose, tile * kind, tile, tile, -size * 0.5, -size * 0.845, size, size);
  c.restore();
}
