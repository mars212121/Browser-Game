import { mulberry32, formatGateLabel, isGatePositive } from './math';
import {
  BRIDGE_HALF_WORLD,
  WORLD_SCALE,
  computeShoulderCamera,
  computeSquadSlotOffset,
  simSizeToWorld,
  toWorldX,
  toWorldZ,
  type CameraPose,
} from './projection3d';
import {
  WEAPONS,
  type CrateEntity,
  type EnemyEntity,
  type GameState,
  type GateEntity,
} from './types';

const MAX_SQUAD_RIGS = 60;
const MAX_GATE_TEX = 20;
const MAX_CRATE_TEX = 8;
const MAX_SPRITE_TEX = 16;
const PYLON_COUNT = 14;
const PYLON_SPACING = 6.8;
const FOV_RAD = (52 * Math.PI) / 180;
const NEAR_CLIP = 0.2;
const FAR_CLIP = 130;

const HORIZON_HEX = '#3a3123';
const HORIZON_RGB: readonly [number, number, number] = [0.227, 0.192, 0.137];

type RGB = readonly [number, number, number];
type GateTier = 'blue' | 'gold' | 'red';

function hexToRgb(hex: string): RGB {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const num = Number.parseInt(clean, 16);
  if (!Number.isFinite(num)) return [1, 1, 1];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const COLOR_MAP: Record<string, RGB> = {
  leader: hexToRgb('#288bff'),
  unit: hexToRgb('#176ee8'),
  helmetTrim: hexToRgb('#0f4fb8'),
  pauldron: hexToRgb('#d4984a'),
  visor: hexToRgb('#fde68a'),
  runner: hexToRgb('#e11924'),
  bruiser: hexToRgb('#aa0d17'),
  boss: hexToRgb('#800912'),
  enemyArmor: hexToRgb('#5c0a10'),
  eye: hexToRgb('#fef08a'),
  flash: hexToRgb('#ffffff'),
  gold: hexToRgb('#facc15'),
  gunDark: hexToRgb('#1e293b'),
  curbTop: hexToRgb('#7d6746'),
  curbSide: hexToRgb('#5c4b32'),
  canyonFloor: hexToRgb('#17130f'),
  cliffDark: hexToRgb('#2d271f'),
  cliffMid: hexToRgb('#3e362a'),
  cliffLight: hexToRgb('#524737'),
  gateBlue: hexToRgb('#1277f0'),
  gateGold: hexToRgb('#e6a100'),
  gateRed: hexToRgb('#d91828'),
  boardFrame: hexToRgb('#dbe2eb'),
  boardFoot: hexToRgb('#4f3822'),
  tracerOuter: hexToRgb('#ff8c00'),
  tracerCore: hexToRgb('#fff7c2'),
  railOuter: hexToRgb('#c084fc'),
  railCore: hexToRgb('#faf5ff'),
  hpBack: hexToRgb('#111827'),
  hpFill: hexToRgb('#ef4444'),
  hpBoss: hexToRgb('#facc15'),
};

// Column-major 4x4 matrix math
function mat4Perspective(out: Float32Array, fovRad: number, aspect: number, near: number, far: number): void {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(0.1, aspect);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
}

function mat4LookAt(
  out: Float32Array,
  ex: number,
  ey: number,
  ez: number,
  tx: number,
  ty: number,
  tz: number,
): void {
  let zx = ex - tx;
  let zy = ey - ty;
  let zz = ez - tz;
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen;
  zy /= zLen;
  zz /= zLen;

  // up = (0, 1, 0), cross(up, z) = (zz, 0, -zx)
  let xx = zz;
  let xy = 0;
  let xz = -zx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen;
  xy /= xLen;
  xz /= xLen;

  // y = cross(z, x)
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = xy;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * ex + xy * ey + xz * ez);
  out[13] = -(yx * ex + yy * ey + yz * ez);
  out[14] = -(zx * ex + zy * ey + zz * ez);
  out[15] = 1;
}

function mat4Multiply(out: Float32Array, a: Float32Array, b: Float32Array): void {
  for (let col = 0; col < 4; col += 1) {
    const c = col * 4;
    const b0 = b[c] ?? 0;
    const b1 = b[c + 1] ?? 0;
    const b2 = b[c + 2] ?? 0;
    const b3 = b[c + 3] ?? 0;
    out[c] = (a[0] ?? 0) * b0 + (a[4] ?? 0) * b1 + (a[8] ?? 0) * b2 + (a[12] ?? 0) * b3;
    out[c + 1] = (a[1] ?? 0) * b0 + (a[5] ?? 0) * b1 + (a[9] ?? 0) * b2 + (a[13] ?? 0) * b3;
    out[c + 2] = (a[2] ?? 0) * b0 + (a[6] ?? 0) * b1 + (a[10] ?? 0) * b2 + (a[14] ?? 0) * b3;
    out[c + 3] = (a[3] ?? 0) * b0 + (a[7] ?? 0) * b1 + (a[11] ?? 0) * b2 + (a[15] ?? 0) * b3;
  }
}

function mat4Model(
  out: Float32Array,
  tx: number,
  ty: number,
  tz: number,
  rx: number,
  ry: number,
  rz: number,
  sx: number,
  sy: number,
  sz: number,
): void {
  const c1 = Math.cos(rx);
  const s1 = Math.sin(rx);
  const c2 = Math.cos(ry);
  const s2 = Math.sin(ry);
  const c3 = Math.cos(rz);
  const s3 = Math.sin(rz);

  // R = Ry * Rx * Rz, scaled per column by (sx, sy, sz)
  out[0] = (c2 * c3 + s2 * s3 * s1) * sx;
  out[1] = s3 * c1 * sx;
  out[2] = (-s2 * c3 + c2 * s3 * s1) * sx;
  out[3] = 0;

  out[4] = (-c2 * s3 + s2 * c3 * s1) * sy;
  out[5] = c3 * c1 * sy;
  out[6] = (s2 * s3 + c2 * c3 * s1) * sy;
  out[7] = 0;

  out[8] = s2 * c1 * sz;
  out[9] = -s1 * sz;
  out[10] = c2 * c1 * sz;
  out[11] = 0;

  out[12] = tx;
  out[13] = ty;
  out[14] = tz;
  out[15] = 1;
}

interface MeshBuffers {
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  indexCount: number;
  stride: number;
}

interface MeshData {
  vertices: Float32Array;
  indices: Uint16Array;
  stride: number;
}

function buildBoxMesh(): MeshData {
  // 24 vertices: pos(3) + normal(3)
  const v = [
    // Front (+Z)
    -0.5, -0.5, 0.5, 0, 0, 1, 0.5, -0.5, 0.5, 0, 0, 1, 0.5, 0.5, 0.5, 0, 0, 1, -0.5, 0.5, 0.5, 0, 0, 1,
    // Back (-Z)
    0.5, -0.5, -0.5, 0, 0, -1, -0.5, -0.5, -0.5, 0, 0, -1, -0.5, 0.5, -0.5, 0, 0, -1, 0.5, 0.5, -0.5, 0, 0, -1,
    // Top (+Y)
    -0.5, 0.5, 0.5, 0, 1, 0, 0.5, 0.5, 0.5, 0, 1, 0, 0.5, 0.5, -0.5, 0, 1, 0, -0.5, 0.5, -0.5, 0, 1, 0,
    // Bottom (-Y)
    -0.5, -0.5, -0.5, 0, -1, 0, 0.5, -0.5, -0.5, 0, -1, 0, 0.5, -0.5, 0.5, 0, -1, 0, -0.5, -0.5, 0.5, 0, -1, 0,
    // Right (+X)
    0.5, -0.5, 0.5, 1, 0, 0, 0.5, -0.5, -0.5, 1, 0, 0, 0.5, 0.5, -0.5, 1, 0, 0, 0.5, 0.5, 0.5, 1, 0, 0,
    // Left (-X)
    -0.5, -0.5, -0.5, -1, 0, 0, -0.5, -0.5, 0.5, -1, 0, 0, -0.5, 0.5, 0.5, -1, 0, 0, -0.5, 0.5, -0.5, -1, 0, 0,
  ];
  const idx: number[] = [];
  for (let f = 0; f < 6; f += 1) {
    const b = f * 4;
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return { vertices: new Float32Array(v), indices: new Uint16Array(idx), stride: 6 };
}

function buildSphereMesh(latBands = 10, lonBands = 14): MeshData {
  const verts: number[] = [];
  const idx: number[] = [];
  for (let lat = 0; lat <= latBands; lat += 1) {
    const theta = (lat * Math.PI) / latBands;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    for (let lon = 0; lon <= lonBands; lon += 1) {
      const phi = (lon * 2 * Math.PI) / lonBands;
      const nx = Math.cos(phi) * sinT;
      const ny = cosT;
      const nz = Math.sin(phi) * sinT;
      verts.push(nx * 0.5, ny * 0.5, nz * 0.5, nx, ny, nz);
    }
  }
  const row = lonBands + 1;
  for (let lat = 0; lat < latBands; lat += 1) {
    for (let lon = 0; lon < lonBands; lon += 1) {
      const a = lat * row + lon;
      const b = a + row;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  return { vertices: new Float32Array(verts), indices: new Uint16Array(idx), stride: 6 };
}

function buildCylinderMesh(segments = 10): MeshData {
  const verts: number[] = [];
  const idx: number[] = [];
  // Side vertices
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    verts.push(c * 0.5, 0.5, s * 0.5, c, 0, s);
    verts.push(c * 0.5, -0.5, s * 0.5, c, 0, s);
  }
  for (let i = 0; i < segments; i += 1) {
    const b = i * 2;
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }
  // Top cap
  const topCenter = verts.length / 6;
  verts.push(0, 0.5, 0, 0, 1, 0);
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    verts.push(Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5, 0, 1, 0);
  }
  for (let i = 1; i <= segments; i += 1) {
    idx.push(topCenter, topCenter + i + 1, topCenter + i);
  }
  // Bottom cap
  const botCenter = verts.length / 6;
  verts.push(0, -0.5, 0, 0, -1, 0);
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    verts.push(Math.cos(a) * 0.5, -0.5, Math.sin(a) * 0.5, 0, -1, 0);
  }
  for (let i = 1; i <= segments; i += 1) {
    idx.push(botCenter, botCenter + i, botCenter + i + 1);
  }
  return { vertices: new Float32Array(verts), indices: new Uint16Array(idx), stride: 6 };
}

function buildConeMesh(segments = 8): MeshData {
  const verts: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const len = Math.hypot(c, 0.5, s) || 1;
    verts.push(0, 0.5, 0, c / len, 0.5 / len, s / len);
    verts.push(c * 0.5, -0.5, s * 0.5, c / len, 0.5 / len, s / len);
  }
  for (let i = 0; i < segments; i += 1) {
    const b = i * 2;
    idx.push(b, b + 1, b + 3);
  }
  return { vertices: new Float32Array(verts), indices: new Uint16Array(idx), stride: 6 };
}

function buildQuadXYMesh(): MeshData {
  // pos(3) + uv(2), facing +Z, canvas-top UV(0,0) at (+Y)
  const v = [
    -0.5, -0.5, 0, 0, 1,
    0.5, -0.5, 0, 1, 1,
    0.5, 0.5, 0, 1, 0,
    -0.5, 0.5, 0, 0, 0,
  ];
  return { vertices: new Float32Array(v), indices: new Uint16Array([0, 1, 2, 0, 2, 3]), stride: 5 };
}

function buildQuadXZMesh(): MeshData {
  // pos(3) + uv(2), horizontal ground facing +Y
  const v = [
    -0.5, 0, -0.5, 0, 0,
    0.5, 0, -0.5, 1, 0,
    0.5, 0, 0.5, 1, 1,
    -0.5, 0, 0.5, 0, 1,
  ];
  return { vertices: new Float32Array(v), indices: new Uint16Array([0, 3, 2, 0, 2, 1]), stride: 5 };
}

const SOLID_VS = `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform mat4 uViewProj;
uniform mat4 uModel;
varying vec3 vNormal;
varying vec3 vWorldPos;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vec3 c0 = uModel[0].xyz;
  vec3 c1 = uModel[1].xyz;
  vec3 c2 = uModel[2].xyz;
  vec3 nc0 = c0 / max(dot(c0, c0), 0.0001);
  vec3 nc1 = c1 / max(dot(c1, c1), 0.0001);
  vec3 nc2 = c2 / max(dot(c2, c2), 0.0001);
  vNormal = normalize(nc0 * aNormal.x + nc1 * aNormal.y + nc2 * aNormal.z);
  gl_Position = uViewProj * wp;
}`;

const SOLID_FS = `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uEmissive;
uniform vec3 uCamPos;
uniform vec3 uFogColor;
uniform float uUseFog;
varying vec3 vNormal;
varying vec3 vWorldPos;
void main() {
  vec3 n = normalize(vNormal);
  vec3 sunDir = normalize(vec3(0.32, 0.90, 0.30));
  float diff = max(dot(n, sunDir), 0.0);
  float hemi = 0.52 + 0.28 * n.y;
  vec3 viewDir = normalize(uCamPos - vWorldPos);
  vec3 halfVec = normalize(sunDir + viewDir);
  float spec = pow(max(dot(n, halfVec), 0.0), 22.0) * 0.34;
  vec3 lit = uColor * (hemi + diff * 0.72) * vec3(1.03, 0.99, 0.92) + vec3(spec) * vec3(1.0, 0.96, 0.88) + uEmissive;
  // Rough, matte rock on the outer walls.
  if (abs(vWorldPos.x) > 6.2 && uUseFog > 0.5) {
    vec3 p = vWorldPos * vec3(4., 1.4, 3.);
    float strata = sin(p.y + sin(p.x + p.z)) * 0.08 + sin(p.x * 2. + p.y) * 0.06;
    lit = uColor * (0.56 + diff * 0.65 + strata);
  }
  if (uUseFog > 0.5) {
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = clamp((dist - 55.0) / 48.0, 0.0, 1.0);
    lit = mix(lit, uFogColor, fogFactor);
  }
  gl_FragColor = vec4(lit, 1.0);
}`;

const TEX_VS = `
attribute vec3 aPos;
attribute vec2 aUv;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform vec2 uUvScale;
uniform vec2 uUvOffset;
varying vec2 vUv;
varying vec3 vWorldPos;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vUv = aUv * uUvScale + uUvOffset;
  gl_Position = uViewProj * wp;
}`;

const TEX_FS = `
precision mediump float;
uniform sampler2D uTex;
uniform float uOpacity;
uniform vec3 uCamPos;
uniform vec3 uFogColor;
uniform float uUseFog;
varying vec2 vUv;
varying vec3 vWorldPos;
void main() {
  vec4 tex = texture2D(uTex, vUv);
  if (tex.a < 0.02) discard;
  vec3 col = tex.rgb;
  if (uUseFog > 0.5) {
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = clamp((dist - 55.0) / 48.0, 0.0, 1.0);
    col = mix(col, uFogColor, fogFactor);
  }
  gl_FragColor = vec4(col, tex.a * uOpacity);
}`;

interface CachedTexture {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: WebGLTexture | null;
  lastKey: string;
}

const ARCADE_FONT = '"Arial Black", Impact, system-ui, sans-serif';

function getGateTier(gate: GateEntity): GateTier {
  if (gate.op === 'mul' || (gate.op === 'add' && gate.value >= 15)) {
    return 'gold';
  }
  return isGatePositive(gate.op) ? 'blue' : 'red';
}

function gateHeight(gate: GateEntity): number {
  return getGateTier(gate) === 'blue' && simSizeToWorld(gate.width) < 4 ? 1.38 : 2.22;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function makeOffscreenCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize offscreen 2D canvas context.');
  }
  return { canvas, ctx };
}

function paintRoadCanvas(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Periodic value noise keeps the scrolling seam invisible at all distances.
  const random = mulberry32(493);
  const pixels = ctx.createImageData(w, h);
  const layers = [4, 8, 16, 32, 64, 128].map((rows) => {
    const cols = rows * 2;
    const field = Float32Array.from({ length: rows * cols }, () => random() - 0.5);
    return (u: number, v: number) => {
      const x = u * cols, y = v * rows;
      const i = Math.floor(x), j = Math.floor(y);
      const sample = (row: number) => {
        const k = (row % rows) * cols;
        return field[k + i]! * (1 - x + i) + field[k + (i + 1) % cols]! * (x - i);
      };
      return sample(j) * (1 - y + j) + sample(j + 1) * (y - j);
    };
  });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h;
      const edge = Math.abs(2 * u - 1);
      const sand = Math.pow(edge, 2) * 58 - Math.pow(edge, 18) * 80;
      let grain = (random() - 0.5) * 48;
      for (const layer of layers) grain += layer(u, v) * 16;
      const k = (y * w + x) * 4;
      pixels.data[k] = 137 + sand + grain;
      pixels.data[k + 1] = 113 + sand * 0.74 + grain;
      pixels.data[k + 2] = 84 + sand * 0.29 + grain;
      pixels.data[k + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.strokeStyle = 'rgba(255,232,193,0.32)';
  for (let i = 0; i < 1300; i++) {
    const x = random() * w, y = random() * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + random() * 7, y + random() * 9 - 4.5);
    ctx.stroke();
  }
}

function paintSkyCanvas(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#241e16');
  grad.addColorStop(0.55, HORIZON_HEX);
  grad.addColorStop(1, '#4d402d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm canyon dust haze along horizon
  const glow = ctx.createRadialGradient(w / 2, h * 0.72, 8, w / 2, h * 0.72, w * 0.58);
  glow.addColorStop(0, 'rgba(184, 152, 98, 0.24)');
  glow.addColorStop(1, 'rgba(58, 49, 35, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function paintShadowCanvas(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  grad.addColorStop(0, 'rgba(20, 15, 10, 0.62)');
  grad.addColorStop(0.65, 'rgba(20, 15, 10, 0.26)');
  grad.addColorStop(1, 'rgba(20, 15, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function paintGateCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  label: string,
  tier: GateTier,
  progressBucket: number,
): void {
  ctx.clearRect(0, 0, w, h);
  const topCol = tier === 'gold' ? '#ffe01f' : tier === 'blue' ? '#1fa0ff' : '#ff303e';
  const botCol = tier === 'gold' ? '#f2a600' : tier === 'blue' ? '#0d6de8' : '#c91224';
  const borderCol = tier === 'gold' ? '#8f5800' : tier === 'blue' ? '#0b3575' : '#6f0a12';

  roundedRectPath(ctx, 4, 4, w - 8, h - 8, 16);
  const grad = ctx.createLinearGradient(0, 4, 0, h - 4);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);
  ctx.fillStyle = grad;
  ctx.fill();

  // Glossy top bevel strip
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(4, 4, w - 8, h * 0.08);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.fillRect(4, h - 18, w - 8, 14);
  ctx.restore();

  roundedRectPath(ctx, 6, 6, w - 12, h - 12, 14);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 6;
  ctx.stroke();

  if (progressBucket > 0) {
    ctx.fillStyle = 'rgba(17, 17, 17, 0.6)';
    ctx.fillRect(16, h - 19, w - 32, 9);
    ctx.fillStyle = tier === 'gold' ? '#ffffff' : '#fde047';
    ctx.fillRect(16, h - 19, ((w - 32) * progressBucket) / 10, 9);
  }

  ctx.font = `900 108px ${ARCADE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#111111';
  ctx.strokeText(label, w / 2, h / 2 + 1, w - 34);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, w / 2, h / 2 - 2, w - 34);
}

function paintCrateCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weaponId: GameState['weapon'],
  hpDisplay: number,
): void {
  ctx.clearRect(0, 0, w, h);

  // Outer molded plastic frame shadow + bevel
  roundedRectPath(ctx, 4, 4, w - 8, h - 8, 22);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  ctx.stroke();

  roundedRectPath(ctx, 13, 12, w - 26, h - 26, 15);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Comic weapon illustration in upper 66%
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#111827';
  const cx = w / 2;
  const cy = h * 0.41;

  if (weaponId === 'shotgun') {
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    // Wooden stock
    ctx.fillStyle = '#b45309';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-88, 18);
    ctx.lineTo(-34, 4);
    ctx.lineTo(-26, 20);
    ctx.lineTo(-82, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Receiver & twin barrel
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-34, -10, 122, 16);
    ctx.strokeRect(-34, -10, 122, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-16, 4, 86, 10);
    ctx.strokeRect(-16, 4, 86, 10);
    // Pump grip
    ctx.fillStyle = '#92400e';
    ctx.fillRect(10, 6, 40, 14);
    ctx.strokeRect(10, 6, 40, 14);
    // Muzzle flash tip
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(86, -12, 10, 22);
    ctx.strokeRect(86, -12, 10, 22);
  } else if (weaponId === 'minigun') {
    // Buff comic heavy gunner silhouette with rotary cannon
    ctx.translate(cx, cy + 12);
    ctx.scale(0.82, 0.74);
    ctx.lineWidth = 5;
    ctx.fillStyle = '#e2e8f0';
    // Legs
    ctx.fillRect(-26, 10, 20, 32);
    ctx.strokeRect(-26, 10, 20, 32);
    ctx.fillRect(6, 10, 20, 32);
    ctx.strokeRect(6, 10, 20, 32);
    // Broad armored torso & shoulders
    roundedRectPath(ctx, -46, -42, 92, 56, 20);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    ctx.stroke();
    // Ammo bandolier across chest
    ctx.beginPath();
    ctx.moveTo(-36, -34);
    ctx.lineTo(30, 8);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#111827';
    ctx.stroke();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#facc15';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 5;
    // Helmet
    ctx.beginPath();
    ctx.arc(0, -52, 19, Math.PI, 0);
    ctx.lineTo(24, -48);
    ctx.lineTo(-24, -48);
    ctx.closePath();
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.stroke();
    // Rotary minigun across waist
    ctx.fillStyle = '#475569';
    ctx.fillRect(-14, -10, 86, 18);
    ctx.strokeRect(-14, -10, 86, 18);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(28, -14, 48, 5);
    ctx.fillRect(28, 3, 48, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-30, -4, 20, 22);
    ctx.strokeRect(-30, -4, 20, 22);
  } else if (weaponId === 'railgun') {
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);
    ctx.lineWidth = 5;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-76, -12, 148, 28);
    ctx.strokeRect(-76, -12, 148, 28);
    // Glowing violet rail core
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-16, -4, 92, 12);
    ctx.strokeRect(-16, -4, 92, 12);
    // Coil rings
    ctx.fillStyle = '#e2e8f0';
    for (const rx of [6, 30, 54]) {
      ctx.fillRect(rx, -18, 11, 40);
      ctx.strokeRect(rx, -18, 11, 40);
    }
    // Grip
    ctx.fillStyle = '#334155';
    ctx.fillRect(-46, 16, 18, 24);
    ctx.strokeRect(-46, 16, 18, 24);
  } else {
    ctx.translate(cx, cy);
    ctx.rotate(-0.15);
    ctx.lineWidth = 5;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-72, -8, 144, 16);
    ctx.strokeRect(-72, -8, 144, 16);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-14, 8, 14, 24);
    ctx.strokeRect(-14, 8, 14, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-20, -18, 42, 10);
    ctx.strokeRect(-20, -18, 42, 10);
  }
  ctx.restore();

  // Subtle weapon name caption at top
  const label = WEAPONS[weaponId].name;
  ctx.fillStyle = '#334155';
  ctx.font = `900 22px ${ARCADE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, w / 2, 28);

  // Giant bold white HP number with thick black outline
  const hpText = String(hpDisplay);
  ctx.font = `900 72px ${ARCADE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#111111';
  ctx.strokeText(hpText, w / 2, h - 42, w - 36);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(hpText, w / 2, h - 44, w - 36);
}

function paintBadgeCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, text: string): void {
  ctx.clearRect(0, 0, w, h);
  roundedRectPath(ctx, 6, 5, w - 12, h - 10, (h - 10) / 2);
  const grad = ctx.createLinearGradient(0, 5, 0, h - 5);
  grad.addColorStop(0, '#38a3ff');
  grad.addColorStop(1, '#1264e8');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.fillRect(6, 5, w - 12, h * 0.35);
  ctx.restore();

  roundedRectPath(ctx, 6, 5, w - 12, h - 10, (h - 10) / 2);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0b192c';
  ctx.stroke();

  ctx.font = `900 42px ${ARCADE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#111111';
  ctx.strokeText(text, w / 2, h / 2 + 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, w / 2, h / 2 + 1);
}

function paintBossHpCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, text: string): void {
  ctx.clearRect(0, 0, w, h);
  ctx.font = `900 48px ${ARCADE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#111111';
  ctx.strokeText(text, w / 2, h / 2 + 1, w - 16);
  ctx.fillStyle = '#fef08a';
  ctx.fillText(text, w / 2, h / 2, w - 16);
}

function paintFloatingCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  color: string,
): void {
  ctx.clearRect(0, 0, w, h);
  ctx.font = `900 40px ${ARCADE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#111111';
  ctx.strokeText(text, w / 2, h / 2);
  ctx.fillStyle = color;
  ctx.fillText(text, w / 2, h / 2);
}

interface SolidUniforms {
  uViewProj: WebGLUniformLocation | null;
  uModel: WebGLUniformLocation | null;
  uColor: WebGLUniformLocation | null;
  uEmissive: WebGLUniformLocation | null;
  uCamPos: WebGLUniformLocation | null;
  uFogColor: WebGLUniformLocation | null;
  uUseFog: WebGLUniformLocation | null;
}

interface TexUniforms {
  uViewProj: WebGLUniformLocation | null;
  uModel: WebGLUniformLocation | null;
  uTex: WebGLUniformLocation | null;
  uOpacity: WebGLUniformLocation | null;
  uUvScale: WebGLUniformLocation | null;
  uUvOffset: WebGLUniformLocation | null;
  uCamPos: WebGLUniformLocation | null;
  uFogColor: WebGLUniformLocation | null;
  uUseFog: WebGLUniformLocation | null;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not create WebGL shader.');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? 'unknown error';
    gl.deleteShader(shader);
    throw new Error(`WebGL shader compile failed: ${info}`);
  }
  return shader;
}

function linkProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('Could not create WebGL program.');
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) ?? 'unknown error';
    gl.deleteProgram(prog);
    throw new Error(`WebGL program link failed: ${info}`);
  }
  return prog;
}

function uploadMesh(gl: WebGLRenderingContext, data: MeshData): MeshBuffers {
  const vbo = gl.createBuffer();
  const ibo = gl.createBuffer();
  if (!vbo || !ibo) throw new Error('Could not create WebGL buffers.');
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
  return { vbo, ibo, indexCount: data.indices.length, stride: data.stride };
}

function createGlTexture(
  gl: WebGLRenderingContext,
  source: HTMLCanvasElement,
  repeat: boolean,
): WebGLTexture {
  const tex = gl.createTexture();
  if (!tex) throw new Error('Could not create WebGL texture.');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  if (repeat) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  return tex;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  scale: number;
  depth: number;
}

/**
 * Hardware-accelerated zero-dependency WebGL 3D renderer with automatic
 * 2D Canvas perspective fallback when WebGL is unavailable.
 */
export class BridgeRenderer3D {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private fallbackCtx: CanvasRenderingContext2D | null = null;

  private solidProg: WebGLProgram | null = null;
  private texProg: WebGLProgram | null = null;
  private solidPosLoc = -1;
  private solidNormLoc = -1;
  private texPosLoc = -1;
  private texUvLoc = -1;
  private solidU: SolidUniforms | null = null;
  private texU: TexUniforms | null = null;

  private boxMesh: MeshBuffers | null = null;
  private sphereMesh: MeshBuffers | null = null;
  private cylMesh: MeshBuffers | null = null;
  private coneMesh: MeshBuffers | null = null;
  private quadXY: MeshBuffers | null = null;
  private quadXZ: MeshBuffers | null = null;

  private roadTex: WebGLTexture | null = null;
  private skyTex: WebGLTexture | null = null;
  private shadowTex: WebGLTexture | null = null;
  private readonly gateCaches: CachedTexture[] = [];
  private readonly crateCaches: CachedTexture[] = [];
  private readonly spriteCaches: CachedTexture[] = [];
  private readonly badgeCache: CachedTexture;
  private readonly bossHpCache: CachedTexture;

  private readonly projMat = new Float32Array(16);
  private readonly viewMat = new Float32Array(16);
  private readonly viewProjMat = new Float32Array(16);
  private readonly modelMat = new Float32Array(16);

  private cssWidth = 390;
  private cssHeight = 693;
  private lastSquadCount = 0;
  private badgePopFrames = 0;
  private contextLost = false;
  private disposed = false;

  private readonly onContextLost: (event: Event) => void;
  private readonly onContextRestored: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.badgeCache = { ...makeOffscreenCanvas(128, 64), tex: null, lastKey: '' };
    this.bossHpCache = { ...makeOffscreenCanvas(192, 64), tex: null, lastKey: '' };

    for (let i = 0; i < MAX_GATE_TEX; i += 1) {
      this.gateCaches.push({ ...makeOffscreenCanvas(320, 140), tex: null, lastKey: '' });
    }
    for (let i = 0; i < MAX_CRATE_TEX; i += 1) {
      this.crateCaches.push({ ...makeOffscreenCanvas(256, 208), tex: null, lastKey: '' });
    }
    for (let i = 0; i < MAX_SPRITE_TEX; i += 1) {
      this.spriteCaches.push({ ...makeOffscreenCanvas(256, 64), tex: null, lastKey: '' });
    }

    this.onContextLost = (event: Event) => {
      event.preventDefault();
      this.contextLost = true;
    };
    this.onContextRestored = () => {
      this.contextLost = false;
      this.initGlResources();
    };

    try {
      const attrs: WebGLContextAttributes = {
        alpha: false,
        antialias: true,
        depth: true,
        powerPreference: 'high-performance',
      };
      this.gl =
        (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null) ??
        (canvas.getContext('experimental-webgl', attrs) as WebGLRenderingContext | null);
    } catch {
      this.gl = null;
    }

    if (this.gl) {
      try {
        this.initGlResources();
        this.canvas.addEventListener('webglcontextlost', this.onContextLost);
        this.canvas.addEventListener('webglcontextrestored', this.onContextRestored);
      } catch {
        this.gl = null;
      }
    }

    if (!this.gl) {
      this.fallbackCtx = canvas.getContext('2d');
    }

    this.resize(this.cssWidth, this.cssHeight);
  }

  private initGlResources(): void {
    const gl = this.gl;
    if (!gl) return;

    const solidProg = linkProgram(gl, SOLID_VS, SOLID_FS);
    const texProg = linkProgram(gl, TEX_VS, TEX_FS);
    this.solidProg = solidProg;
    this.texProg = texProg;

    this.solidPosLoc = gl.getAttribLocation(solidProg, 'aPos');
    this.solidNormLoc = gl.getAttribLocation(solidProg, 'aNormal');
    this.texPosLoc = gl.getAttribLocation(texProg, 'aPos');
    this.texUvLoc = gl.getAttribLocation(texProg, 'aUv');

    this.solidU = {
      uViewProj: gl.getUniformLocation(solidProg, 'uViewProj'),
      uModel: gl.getUniformLocation(solidProg, 'uModel'),
      uColor: gl.getUniformLocation(solidProg, 'uColor'),
      uEmissive: gl.getUniformLocation(solidProg, 'uEmissive'),
      uCamPos: gl.getUniformLocation(solidProg, 'uCamPos'),
      uFogColor: gl.getUniformLocation(solidProg, 'uFogColor'),
      uUseFog: gl.getUniformLocation(solidProg, 'uUseFog'),
    };

    this.texU = {
      uViewProj: gl.getUniformLocation(texProg, 'uViewProj'),
      uModel: gl.getUniformLocation(texProg, 'uModel'),
      uTex: gl.getUniformLocation(texProg, 'uTex'),
      uOpacity: gl.getUniformLocation(texProg, 'uOpacity'),
      uUvScale: gl.getUniformLocation(texProg, 'uUvScale'),
      uUvOffset: gl.getUniformLocation(texProg, 'uUvOffset'),
      uCamPos: gl.getUniformLocation(texProg, 'uCamPos'),
      uFogColor: gl.getUniformLocation(texProg, 'uFogColor'),
      uUseFog: gl.getUniformLocation(texProg, 'uUseFog'),
    };

    this.boxMesh = uploadMesh(gl, buildBoxMesh());
    this.sphereMesh = uploadMesh(gl, buildSphereMesh());
    this.cylMesh = uploadMesh(gl, buildCylinderMesh());
    this.coneMesh = uploadMesh(gl, buildConeMesh());
    this.quadXY = uploadMesh(gl, buildQuadXYMesh());
    this.quadXZ = uploadMesh(gl, buildQuadXZMesh());

    const road = makeOffscreenCanvas(1024, 512);
    paintRoadCanvas(road.ctx, road.canvas.width, road.canvas.height);
    this.roadTex = createGlTexture(gl, road.canvas, true);

    const sky = makeOffscreenCanvas(256, 128);
    paintSkyCanvas(sky.ctx, 256, 128);
    this.skyTex = createGlTexture(gl, sky.canvas, false);

    const shadow = makeOffscreenCanvas(64, 64);
    paintShadowCanvas(shadow.ctx, 64, 64);
    this.shadowTex = createGlTexture(gl, shadow.canvas, false);

    this.badgeCache.tex = createGlTexture(gl, this.badgeCache.canvas, false);
    this.badgeCache.lastKey = '';
    this.bossHpCache.tex = createGlTexture(gl, this.bossHpCache.canvas, false);
    this.bossHpCache.lastKey = '';

    for (const c of this.gateCaches) {
      c.tex = createGlTexture(gl, c.canvas, false);
      c.lastKey = '';
    }
    for (const c of this.crateCaches) {
      c.tex = createGlTexture(gl, c.canvas, false);
      c.lastKey = '';
    }
    for (const c of this.spriteCaches) {
      c.tex = createGlTexture(gl, c.canvas, false);
      c.lastKey = '';
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearColor(HORIZON_RGB[0], HORIZON_RGB[1], HORIZON_RGB[2], 1);
  }

  public resize(width: number, height: number): void {
    if (this.disposed || width <= 0 || height <= 0) return;
    this.cssWidth = width;
    this.cssHeight = height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.max(1, Math.round(width * dpr));
    const ph = Math.max(1, Math.round(height * dpr));
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    if (this.gl) {
      this.gl.viewport(0, 0, pw, ph);
    }
    if (this.fallbackCtx) {
      this.fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  private useSolidProgram(camPos: { x: number; y: number; z: number }): void {
    const gl = this.gl;
    if (!gl || !this.solidProg || !this.solidU) return;
    gl.useProgram(this.solidProg);
    gl.uniformMatrix4fv(this.solidU.uViewProj, false, this.viewProjMat);
    gl.uniform3f(this.solidU.uCamPos, camPos.x, camPos.y, camPos.z);
    gl.uniform3f(this.solidU.uFogColor, HORIZON_RGB[0], HORIZON_RGB[1], HORIZON_RGB[2]);
    gl.uniform1f(this.solidU.uUseFog, 1);
    if (this.texUvLoc >= 0) gl.disableVertexAttribArray(this.texUvLoc);
    gl.enableVertexAttribArray(this.solidPosLoc);
    gl.enableVertexAttribArray(this.solidNormLoc);
  }

  private drawSolid(
    mesh: MeshBuffers | null,
    tx: number,
    ty: number,
    tz: number,
    rx: number,
    ry: number,
    rz: number,
    sx: number,
    sy: number,
    sz: number,
    color: RGB,
    emissive: RGB = [0, 0, 0],
    useFog = true,
  ): void {
    const gl = this.gl;
    if (!gl || !mesh || !this.solidU) return;

    mat4Model(this.modelMat, tx, ty, tz, rx, ry, rz, sx, sy, sz);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    gl.vertexAttribPointer(this.solidPosLoc, 3, gl.FLOAT, false, mesh.stride * 4, 0);
    gl.vertexAttribPointer(this.solidNormLoc, 3, gl.FLOAT, false, mesh.stride * 4, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
    gl.uniformMatrix4fv(this.solidU.uModel, false, this.modelMat);
    gl.uniform3f(this.solidU.uColor, color[0], color[1], color[2]);
    gl.uniform3f(this.solidU.uEmissive, emissive[0], emissive[1], emissive[2]);
    gl.uniform1f(this.solidU.uUseFog, useFog ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
  }

  private useTexProgram(camPos: { x: number; y: number; z: number }): void {
    const gl = this.gl;
    if (!gl || !this.texProg || !this.texU) return;
    gl.useProgram(this.texProg);
    gl.uniformMatrix4fv(this.texU.uViewProj, false, this.viewProjMat);
    gl.uniform3f(this.texU.uCamPos, camPos.x, camPos.y, camPos.z);
    gl.uniform3f(this.texU.uFogColor, HORIZON_RGB[0], HORIZON_RGB[1], HORIZON_RGB[2]);
    gl.uniform1i(this.texU.uTex, 0);
    if (this.solidNormLoc >= 0) gl.disableVertexAttribArray(this.solidNormLoc);
    gl.enableVertexAttribArray(this.texPosLoc);
    gl.enableVertexAttribArray(this.texUvLoc);
  }

  private drawTex(
    mesh: MeshBuffers | null,
    tex: WebGLTexture | null,
    tx: number,
    ty: number,
    tz: number,
    rx: number,
    ry: number,
    rz: number,
    sx: number,
    sy: number,
    sz: number,
    opacity = 1,
    uvScaleX = 1,
    uvScaleY = 1,
    uvOffsetX = 0,
    uvOffsetY = 0,
    useFog = true,
  ): void {
    const gl = this.gl;
    if (!gl || !mesh || !tex || !this.texU) return;

    mat4Model(this.modelMat, tx, ty, tz, rx, ry, rz, sx, sy, sz);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    gl.vertexAttribPointer(this.texPosLoc, 3, gl.FLOAT, false, mesh.stride * 4, 0);
    gl.vertexAttribPointer(this.texUvLoc, 2, gl.FLOAT, false, mesh.stride * 4, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
    gl.uniformMatrix4fv(this.texU.uModel, false, this.modelMat);
    gl.uniform1f(this.texU.uOpacity, opacity);
    gl.uniform2f(this.texU.uUvScale, uvScaleX, uvScaleY);
    gl.uniform2f(this.texU.uUvOffset, uvOffsetX, uvOffsetY);
    gl.uniform1f(this.texU.uUseFog, useFog ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
  }

  private uploadCacheTexture(cache: CachedTexture): void {
    const gl = this.gl;
    if (!gl || !cache.tex) return;
    gl.bindTexture(gl.TEXTURE_2D, cache.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cache.canvas);
  }

  private drawStickmanGL(
    wx: number,
    bob: number,
    wz: number,
    yaw: number,
    scale: number,
    bodyColor: RGB,
    stride: number,
    role: 'player' | 'enemy',
    kind: EnemyEntity['kind'] | 'player',
    weaponId: GameState['weapon'],
    recoilZ: number,
    attackCooldown: number,
    runPhase: number,
  ): void {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);

    const drawLocal = (
      mesh: MeshBuffers | null,
      lx: number,
      ly: number,
      lz: number,
      rx: number,
      ry: number,
      rz: number,
      sx: number,
      syScale: number,
      sz: number,
      col: RGB,
      emissive: RGB = [0, 0, 0],
    ): void => {
      const px = wx + (lx * cy + lz * sy) * scale;
      const py = bob + ly * scale;
      const pz = wz + (-lx * sy + lz * cy) * scale;
      this.drawSolid(
        mesh,
        px,
        py,
        pz,
        rx,
        yaw + ry,
        rz,
        sx * scale,
        syScale * scale,
        sz * scale,
        col,
        emissive,
      );
    };

    const drawLimb = (
      px: number,
      py: number,
      pz: number,
      len: number,
      thick: number,
      angleX: number,
      rollZ = 0,
      col: RGB = bodyColor,
    ): void => {
      const half = len / 2;
      drawLocal(
        this.cylMesh,
        px,
        py - half * Math.cos(angleX),
        pz - half * Math.sin(angleX),
        angleX,
        0,
        rollZ,
        thick,
        len,
        thick,
        col,
      );
    };

    const isPlayer = role === 'player';
    const isFlashing = bodyColor === COLOR_MAP.flash;
    const helmTrim = isFlashing ? COLOR_MAP.flash! : isPlayer ? COLOR_MAP.helmetTrim! : COLOR_MAP.enemyArmor!;
    const shoulderCol = isFlashing
      ? COLOR_MAP.flash!
      : kind === 'bruiser'
        ? COLOR_MAP.pauldron!
        : kind === 'boss'
          ? COLOR_MAP.gold!
          : isPlayer ? COLOR_MAP.unit! : COLOR_MAP.enemyArmor!;

    // Chunky helmet dome + brim + armored tunic torso
    drawLocal(this.sphereMesh, 0, 1.56, 0, 0, 0, 0, 0.56, 0.5, 0.56, bodyColor);
    drawLocal(this.cylMesh, 0, 1.48, 0, 0, 0, 0, 0.58, 0.11, 0.58, helmTrim);
    drawLocal(this.cylMesh, 0, 1.02, 0, 0, 0, 0, 0.51, 0.72, 0.43, bodyColor);

    // Armored shoulder pauldrons
    const padW = kind === 'boss' ? 0.3 : 0.24;
    drawLocal(this.boxMesh, -0.27, 1.24, 0, 0, 0, 0.15, padW, 0.21, padW, shoulderCol);
    drawLocal(this.boxMesh, 0.27, 1.24, 0, 0, 0, -0.15, padW, 0.21, padW, shoulderCol);

    if (isPlayer) {
      // Helmet top crest ridge + warm gold visor accent on front
      drawLocal(this.boxMesh, 0, 1.72, -0.02, 0, 0, 0, 0.1, 0.1, 0.32, COLOR_MAP.pauldron!);
      drawLocal(this.boxMesh, 0, 1.46, -0.22, 0, 0, 0, 0.26, 0.08, 0.08, COLOR_MAP.visor!, [0.2, 0.16, 0.05]);
    } else {
      drawLocal(this.boxMesh, -0.1, 1.45, -0.23, 0, 0, 0, 0.09, 0.06, 0.07, COLOR_MAP.eye!, [0.75, 0.62, 0.12]);
      drawLocal(this.boxMesh, 0.1, 1.45, -0.23, 0, 0, 0, 0.09, 0.06, 0.07, COLOR_MAP.eye!, [0.75, 0.62, 0.12]);
    }

    if (isPlayer) {
      // Raised collar, webbing and boot soles read from the chase camera.
      drawLocal(this.boxMesh, 0, 1.04, 0.21, 0, 0, 0, 0.37, 0.44, 0.18, helmTrim);
      drawLocal(this.boxMesh, 0, 1.14, 0.31, 0, 0, 0, 0.34, 0.13, 0.04, bodyColor);
      for (const side of [-1, 1]) {
        const angle = -side * stride * 0.72;
        drawLocal(this.boxMesh, side * 0.13, 0.72 - 0.64 * Math.cos(angle),
          -0.64 * Math.sin(angle) - 0.05, angle, 0, 0, 0.21, 0.19, 0.34, COLOR_MAP.gunDark!);
      }
    }

    // Sturdy animated sprint legs
    drawLimb(-0.13, 0.72, 0, 0.7, 0.21, stride * 0.72);
    drawLimb(0.13, 0.72, 0, 0.7, 0.21, -stride * 0.72);

    if (isPlayer) {
      // Forward aiming stance holding dark steel weapon toward -Z
      drawLimb(-0.24, 1.24, 0, 0.56, 0.125, Math.PI / 2 - 0.16, -0.16);
      drawLimb(0.24, 1.24, 0, 0.56, 0.125, Math.PI / 2 - 0.12, 0.12);

      const wzOff = -0.46 + recoilZ;
      const barrelThick = weaponId === 'minigun' ? 0.12 : weaponId === 'shotgun' ? 0.1 : 0.075;
      const barrelLen = weaponId === 'railgun' ? 0.92 : weaponId === 'shotgun' ? 0.54 : 0.68;

      drawLocal(this.boxMesh, 0.14, 1.15, wzOff, 0, 0, 0, 0.14, 0.17, 0.52, COLOR_MAP.gunDark!);
      drawLocal(
        this.cylMesh,
        0.14,
        1.19,
        wzOff - 0.25 - barrelLen * 0.42,
        Math.PI / 2,
        0,
        0,
        barrelThick,
        barrelLen,
        barrelThick,
        COLOR_MAP.gunDark!,
      );
      const trimCol = weaponId === 'railgun' ? COLOR_MAP.railOuter! : COLOR_MAP.tracerOuter!;
      drawLocal(this.boxMesh, 0.14, 1.26, wzOff - 0.04, 0, 0, 0, 0.14, 0.06, 0.34, trimCol, [
        trimCol[0] * 0.4,
        trimCol[1] * 0.4,
        trimCol[2] * 0.4,
      ]);
    } else if (kind === 'boss') {
      const slamSwing = attackCooldown > 0.35 ? 2.15 : 0.95 + Math.sin(runPhase * 0.7) * 0.35;
      drawLimb(-0.3, 1.24, 0, 0.64, 0.16, slamSwing);
      drawLimb(0.3, 1.24, 0, 0.64, 0.16, slamSwing);

      // Towering 3-spike golden war-crown
      drawLocal(this.coneMesh, -0.17, 1.88, 0, 0, 0, 0.32, 0.18, 0.34, 0.18, COLOR_MAP.gold!, [0.35, 0.25, 0.03]);
      drawLocal(this.coneMesh, 0.17, 1.88, 0, 0, 0, -0.32, 0.18, 0.34, 0.18, COLOR_MAP.gold!, [0.35, 0.25, 0.03]);
      drawLocal(this.coneMesh, 0, 1.96, -0.04, 0, 0, 0, 0.2, 0.42, 0.2, COLOR_MAP.gold!, [0.35, 0.25, 0.03]);
    } else {
      drawLimb(-0.26, 1.24, 0, 0.56, 0.13, 0.9 - stride * 0.5);
      drawLimb(0.26, 1.24, 0, 0.56, 0.13, 0.9 + stride * 0.5);

      if (kind === 'bruiser') {
        drawLocal(this.boxMesh, -0.36, 1.02, -0.34, 0, 0, 0, 0.6, 0.88, 0.14, COLOR_MAP.gunDark!);
        drawLocal(this.coneMesh, -0.27, 1.44, 0, 0, 0, 0.2, 0.14, 0.24, 0.14, COLOR_MAP.gold!);
        drawLocal(this.coneMesh, 0.27, 1.44, 0, 0, 0, -0.2, 0.14, 0.24, 0.14, COLOR_MAP.gold!);
      } else {
        // Runner forward iron pike
        drawLocal(this.cylMesh, 0.26, 1.12, -0.45, Math.PI / 2 - 0.15, 0, 0, 0.055, 0.95, 0.055, COLOR_MAP.gunDark!);
      }
    }
  }

  public render(state: GameState): void {
    if (this.disposed || this.contextLost) return;

    if (state.phase === 'title') {
      this.badgePopFrames = 0;
    } else if (state.squadCount > this.lastSquadCount) {
      this.badgePopFrames = 14;
    } else if (this.badgePopFrames > 0) {
      this.badgePopFrames -= 1;
    }
    this.lastSquadCount = state.squadCount;

    const pose = computeShoulderCamera({
      squadX: state.squadX,
      squadCount: state.squadCount,
      shakeTime: state.shakeTime,
      shakeIntensity: state.shakeIntensity,
      tickCount: state.tickCount,
    });

    if (this.gl) {
      this.renderGL(state, pose);
    } else if (this.fallbackCtx) {
      this.renderFallback2D(this.fallbackCtx, state, pose);
    }
  }

  private renderGL(state: GameState, pose: CameraPose): void {
    const gl = this.gl;
    if (!gl) return;

    const aspect = this.cssWidth / Math.max(1, this.cssHeight);
    mat4Perspective(this.projMat, FOV_RAD, aspect, NEAR_CLIP, FAR_CLIP);
    mat4LookAt(
      this.viewMat,
      pose.position.x,
      pose.position.y,
      pose.position.z,
      pose.lookAt.x,
      pose.lookAt.y,
      pose.lookAt.z,
    );
    mat4Multiply(this.viewProjMat, this.projMat, this.viewMat);

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    const worldDist = state.distance * WORLD_SCALE;

    // 1. Warm dusty canyon backdrop + extended sandy road deck
    this.useTexProgram(pose.position);
    gl.depthMask(false);
    this.drawTex(this.quadXY, this.skyTex, 0, 10, -78, 0, 0, 0, 96, 44, 1, 1, 1, 1, 0, 0, false);
    gl.depthMask(true);

    this.drawTex(
      this.quadXZ,
      this.roadTex,
      0,
      0,
      -40,
      0,
      0,
      0,
      BRIDGE_HALF_WORLD * 2,
      1,
      110,
      1,
      1,
      17,
      0,
      -(worldDist * 17 / 110),
      true,
    );

    // 2. Canyon chasm floor, beveled stone curbs & scrolling craggy cliff walls
    this.useSolidProgram(pose.position);
    this.drawSolid(this.boxMesh, 0, -8, -40, 0, 0, 0, 95, 0.6, 120, COLOR_MAP.canyonFloor!);

    for (const side of [-1, 1]) {
      // Narrow inner raised stone curb wall
      this.drawSolid(
        this.boxMesh,
        side * (BRIDGE_HALF_WORLD + 0.21),
        0.36,
        -40,
        0,
        0,
        0,
        0.42,
        0.78,
        110,
        COLOR_MAP.curbSide!,
      );
      // Narrow sandy-stone ledge cap
      this.drawSolid(
        this.boxMesh,
        side * (BRIDGE_HALF_WORLD + 0.48),
        0.72,
        -40,
        0,
        0,
        0,
        0.86,
        0.22,
        110,
        COLOR_MAP.curbTop!,
      );
      // Steep outer canyon drop wall
      this.drawSolid(
        this.boxMesh,
        side * (BRIDGE_HALF_WORLD + 0.88),
        -3.6,
        -40,
        0,
        0,
        0,
        0.7,
        8.4,
        110,
        COLOR_MAP.cliffDark!,
      );
    }

    // Zero-pop scrolling rocky cliff buttresses, craggy peaks & parapet stones anchored to world index
    const baseIndex = Math.floor(worldDist / PYLON_SPACING);
    for (let i = -1; i < PYLON_COUNT; i += 1) {
      const worldIndex = baseIndex + i;
      const pz = 10 + (worldDist - worldIndex * PYLON_SPACING);
      for (const side of [-1, 1]) {
        const seed = Math.abs(worldIndex * 17 + (side > 0 ? 5 : 13));
        // Staggered rocky parapet chunk breaking up the straight curb edge
        const pH = 0.14 + (seed % 5) * 0.04;
        const pW = 0.44 + ((seed * 3) % 5) * 0.06;
        const pD = 2.6 + (seed % 4) * 0.65;
        const pCol = seed % 2 === 0 ? COLOR_MAP.curbSide! : COLOR_MAP.cliffMid!;
        this.drawSolid(
          this.boxMesh,
          side * (BRIDGE_HALF_WORLD + 0.72),
          0.74 + pH * 0.35,
          pz + ((seed % 3) - 1) * 1.1,
          0,
          side * ((seed % 5) - 2) * 0.06,
          side * 0.05,
          pW,
          pH,
          pD,
          pCol,
        );

        const h1 = 12 + (seed % 9);
        const w1 = 2.8 + ((seed * 3) % 16) * 0.1;
        const d1 = 4.6 + ((seed * 5) % 24) * 0.1;
        const x1 = side * (BRIDGE_HALF_WORLD + 2.9 + (seed % 4) * 0.45);
        const col1 = seed % 3 === 0 ? COLOR_MAP.cliffMid! : COLOR_MAP.cliffDark!;
        const tilt1 = side * (0.06 + (seed % 3) * 0.04);
        this.drawSolid(this.boxMesh, x1, h1 * 0.34 - 4.2, pz, 0, ((seed % 5) - 2) * 0.1, tilt1, w1, h1, d1, col1);

        // Jagged craggy rock peak jutting beside the buttress
        const peakH = 11 + ((seed * 7) % 8);
        const peakW = 3.2 + ((seed * 5) % 12) * 0.16;
        const peakX = side * (BRIDGE_HALF_WORLD + 2.6 + ((seed + 1) % 3) * 0.7);
        const peakCol = seed % 2 === 0 ? COLOR_MAP.cliffMid! : COLOR_MAP.cliffDark!;
        this.drawSolid(
          this.coneMesh,
          peakX,
          peakH * 0.32 - 1.2,
          pz + 2.2 - (seed % 3) * 1.4,
          ((seed % 3) - 1) * 0.08,
          seed * 0.7,
          -tilt1 * 0.8,
          peakW,
          peakH,
          peakW * 1.15,
          peakCol,
        );

        const h2 = 15 + ((seed * 7) % 7);
        const w2 = 3.4 + ((seed * 11) % 14) * 0.1;
        const d2 = 5.0 + ((seed * 3) % 20) * 0.1;
        const x2 = side * (BRIDGE_HALF_WORLD + 4.9 + ((seed + 2) % 3) * 0.55);
        const col2 = seed % 2 === 0 ? COLOR_MAP.cliffLight! : COLOR_MAP.cliffMid!;
        this.drawSolid(this.boxMesh, x2, h2 * 0.36 - 4.0, pz - 1.6, 0, side * 0.14, -tilt1 * 0.6, w2, h2, d2, col2);
      }
    }

    // 3. Soft ground contact shadows
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    this.useTexProgram(pose.position);

    const visibleUnits = Math.min(MAX_SQUAD_RIGS, state.squadCount);
    const squadWx = toWorldX(state.squadX);
    for (let i = 0; i < visibleUnits; i += 1) {
      const slot = computeSquadSlotOffset(i, visibleUnits);
      const sx = Math.max(-BRIDGE_HALF_WORLD + 0.5, Math.min(BRIDGE_HALF_WORLD - 0.5, squadWx + slot.x));
      this.drawTex(this.quadXZ, this.shadowTex, sx, 0.025, slot.z, 0, 0, 0, 1.05, 1, 1.05, 0.85);
    }
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue;
      const sc = enemy.kind === 'boss' ? 2.65 : enemy.kind === 'bruiser' ? 1.55 : 1.18;
      this.drawTex(this.quadXZ, this.shadowTex, toWorldX(enemy.x), 0.025, toWorldZ(enemy.y), 0, 0, 0, 0.95 * sc, 1, 0.95 * sc, 0.9);
    }
    for (const crate of state.crates) {
      if (crate.hp <= 0) continue;
      this.drawTex(this.quadXZ, this.shadowTex, toWorldX(crate.x), 0.025, toWorldZ(crate.y), 0, 0, 0, 2.9, 1, 1.1, 0.85);
    }
    for (const gate of state.gates) {
      if (gate.consumed) continue;
      const worldWidth = Math.max(1.2, simSizeToWorld(gate.width));
      this.drawTex(
        this.quadXZ,
        this.shadowTex,
        toWorldX(gate.x + gate.width / 2),
        0.025,
        toWorldZ(gate.y),
        0,
        0,
        0,
        worldWidth + 0.3,
        1,
        1.0,
        0.72,
      );
    }

    gl.disable(gl.BLEND);
    gl.depthMask(true);

    // 4. Opaque 3D soldiers, gate frames, standing weapon boards, fiery tracers, particles
    this.useSolidProgram(pose.position);

    const runPhasePlayer = state.tickCount * 0.28;
    const recoilZ = state.muzzleFlash > 0 ? 0.12 : 0;
    for (let i = 0; i < visibleUnits; i += 1) {
      const slot = computeSquadSlotOffset(i, visibleUnits);
      const ux = Math.max(-BRIDGE_HALF_WORLD + 0.5, Math.min(BRIDGE_HALF_WORLD - 0.5, squadWx + slot.x));
      const stride = Math.sin(runPhasePlayer + i * 0.85);
      const bob = Math.abs(Math.cos(runPhasePlayer + i * 0.85)) * 0.08;
      this.drawStickmanGL(
        ux,
        bob,
        slot.z,
        0,
        1.18,
        i === 0 ? COLOR_MAP.leader! : COLOR_MAP.unit!,
        stride,
        'player',
        'player',
        state.weapon,
        recoilZ,
        0,
        runPhasePlayer,
      );
    }

    // Fiery muzzle flash bursts along front firing line (clamped inside curbs, weapon-colored)
    if (state.muzzleFlash > 0 && state.squadCount > 0) {
      const flashCount = Math.min(3, Math.max(2, Math.ceil(visibleUnits / 4)));
      const outer = state.weapon === 'railgun' ? COLOR_MAP.railOuter! : COLOR_MAP.tracerOuter!;
      const core = state.weapon === 'railgun' ? COLOR_MAP.railCore! : COLOR_MAP.tracerCore!;
      for (let f = 0; f < flashCount; f += 1) {
        const fx = Math.max(
          -BRIDGE_HALF_WORLD + 0.55,
          Math.min(BRIDGE_HALF_WORLD - 0.55, squadWx + (f - (flashCount - 1) / 2) * 0.65 + 0.12),
        );
        this.drawSolid(
          this.sphereMesh,
          fx,
          1.38,
          -1.05,
          0,
          0,
          0,
          0.2,
          0.2,
          0.55,
          outer,
          [outer[0] * 0.95, outer[1] * 0.8, outer[2] * 0.65],
          false,
        );
        this.drawSolid(
          this.sphereMesh,
          fx,
          1.38,
          -1.08,
          0,
          0,
          0,
          0.13,
          0.13,
          0.36,
          core,
          [core[0], core[1], core[2]],
          false,
        );
      }
    }

    // Enemies + 3D HP bars
    const runPhaseEnemy = state.tickCount * 0.24;
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue;
      const scale = enemy.kind === 'boss' ? 2.65 : enemy.kind === 'bruiser' ? 1.55 : 1.18;
      const col =
        enemy.hitFlash > 0
          ? COLOR_MAP.flash!
          : enemy.kind === 'boss'
            ? COLOR_MAP.boss!
            : enemy.kind === 'bruiser'
              ? COLOR_MAP.bruiser!
              : COLOR_MAP.runner!;
      const stride = Math.sin(runPhaseEnemy + enemy.id * 1.1);
      const bob = Math.abs(Math.cos(runPhaseEnemy + enemy.id * 1.1)) * 0.08 * scale;
      this.drawStickmanGL(
        toWorldX(enemy.x),
        bob,
        toWorldZ(enemy.y),
        Math.PI,
        scale,
        col,
        stride,
        'enemy',
        enemy.kind,
        state.weapon,
        0,
        enemy.attackCooldown,
        runPhaseEnemy,
      );

      if (enemy.kind !== 'runner') {
        const ratio = Math.max(0.02, Math.min(1, enemy.hp / Math.max(1, enemy.maxHp)));
        const ex = toWorldX(enemy.x);
        const ez = toWorldZ(enemy.y);
        const hy = bob + 2.22 * scale;
        const barW = 1.2 * scale;
        this.drawSolid(this.boxMesh, ex, hy, ez, 0, 0, 0, barW, 0.16 * scale, 0.05, COLOR_MAP.hpBack!, [0.05, 0.05, 0.08]);
        this.drawSolid(
          this.boxMesh,
          ex - ((1 - ratio) * barW) / 2,
          hy,
          ez + 0.04,
          0,
          0,
          0,
          barW * ratio,
          0.12 * scale,
          0.05,
          enemy.kind === 'boss' ? COLOR_MAP.hpBoss! : COLOR_MAP.hpFill!,
          enemy.kind === 'boss' ? [0.55, 0.4, 0.05] : [0.5, 0.1, 0.1],
        );
      }
    }

    // Chunky taller tier-colored gate frames with ground-mounted feet
    for (const gate of state.gates) {
      if (gate.consumed) continue;
      const worldWidth = Math.max(1.2, simSizeToWorld(gate.width));
      const cx = toWorldX(gate.x + gate.width / 2);
      const gz = toWorldZ(gate.y);
      const height = gateHeight(gate);
      const tier = getGateTier(gate);
      const frameCol =
        tier === 'gold'
          ? COLOR_MAP.gateGold!
          : tier === 'blue'
            ? COLOR_MAP.gateBlue!
            : COLOR_MAP.gateRed!;
      for (const side of [-1, 1]) {
        const px = cx + (side * worldWidth) / 2;
        this.drawSolid(this.boxMesh, px, height / 2, gz, 0, 0, 0, 0.14, height, 0.14, frameCol);
        this.drawSolid(this.boxMesh, px, 0.12, gz, 0, 0, 0, 0.29, 0.17, 0.34, frameCol);
      }
      this.drawSolid(this.boxMesh, cx, height - 0.04, gz, 0, 0, 0, worldWidth + 0.14, 0.07, 0.26, frameCol, [
        frameCol[0] * 0.25,
        frameCol[1] * 0.25,
        frameCol[2] * 0.25,
      ]);
    }

    // Standing white rounded-rectangle comic weapon boards
    for (const crate of state.crates) {
      if (crate.hp <= 0) continue;
      const cx = toWorldX(crate.x);
      const cz = toWorldZ(crate.y);
      const zKick = crate.hitFlash > 0 ? -0.14 : 0;
      const slabCol = crate.hitFlash > 0 ? COLOR_MAP.flash! : COLOR_MAP.boardFrame!;
      const slabEmissive: RGB = crate.hitFlash > 0 ? [0.65, 0.55, 0.3] : [0.06, 0.06, 0.06];
      this.drawSolid(this.boxMesh, cx, 1.52, cz + zKick, 0, 0, 0, 3.46, 2.9, 0.24, slabCol, slabEmissive);
      this.drawSolid(this.boxMesh, cx - 1.06, 0.18, cz + zKick + 0.06, 0, 0, 0, 0.34, 0.36, 0.48, COLOR_MAP.boardFoot!);
      this.drawSolid(this.boxMesh, cx + 1.06, 0.18, cz + zKick + 0.06, 0, 0, 0, 0.34, 0.36, 0.48, COLOR_MAP.boardFoot!);

      if (crate.hitFlash > 0) {
        const sparkX = cx + ((state.tickCount * 13 + crate.id * 7) % 12 - 6) * 0.11;
        const sparkY = 1.05 + ((state.tickCount * 9 + crate.id * 5) % 8 - 4) * 0.09;
        this.drawSolid(
          this.sphereMesh,
          sparkX,
          sparkY,
          cz + zKick + 0.28,
          0,
          0,
          0,
          0.58,
          0.58,
          0.3,
          COLOR_MAP.tracerOuter!,
          [1.0, 0.65, 0.1],
          false,
        );
        this.drawSolid(
          this.sphereMesh,
          sparkX,
          sparkY,
          cz + zKick + 0.34,
          0,
          0,
          0,
          0.32,
          0.32,
          0.22,
          COLOR_MAP.tracerCore!,
          [1.0, 0.98, 0.78],
          false,
        );
      }
    }

    // Tapered fiery flame-dart rounds (trailing cone + hot teardrop nose + subtle Z stagger)
    const railHex = WEAPONS.railgun.color.toLowerCase();
    for (const b of state.bullets) {
      const isRail = b.color.toLowerCase() === railHex;
      const outer = isRail ? COLOR_MAP.railOuter! : COLOR_MAP.tracerOuter!;
      const core = isRail ? COLOR_MAP.railCore! : COLOR_MAP.tracerCore!;
      const bx = toWorldX(b.x);
      const bz = toWorldZ(b.y);
      const dirLen = Math.hypot(b.vx, b.vy) || 1;
      const dx = b.vx / dirLen;
      const dz = b.vy / dirLen;
      const tailYaw = Math.atan2(-dx, -dz);
      const zJit = (((b.id * 37) % 9) - 4) * 0.08;
      this.drawSolid(
        this.coneMesh,
        bx - dx * 0.24,
        1.24,
        bz + zJit - dz * 0.24,
        Math.PI / 2,
        tailYaw,
        0,
        0.22,
        1.05,
        0.22,
        outer,
        [outer[0] * 0.9, outer[1] * 0.72, outer[2] * 0.25],
        false,
      );
      this.drawSolid(
        this.sphereMesh,
        bx + dx * 0.22,
        1.26,
        bz + zJit + dz * 0.22,
        0,
        tailYaw,
        0,
        0.17,
        0.16,
        0.42,
        core,
        [core[0], core[1], core[2]],
        false,
      );
    }

    // Bigger glowing explosion particles
    for (const p of state.particles) {
      const lifeRatio = Math.max(0.05, p.life / Math.max(0.01, p.maxLife));
      const col = hexToRgb(p.color);
      const sz = 0.34 * lifeRatio * (p.size / 3);
      this.drawSolid(
        this.boxMesh,
        toWorldX(p.x),
        0.85 + (1 - lifeRatio) * 1.6,
        toWorldZ(p.y),
        lifeRatio * 3,
        lifeRatio * 4,
        0,
        sz,
        sz,
        sz,
        col,
        [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72],
        false,
      );
    }

    // 5. Textured comic weapon boards, glossy math gates, squad badge, boss HP & floating popups
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    this.useTexProgram(pose.position);

    // Standing comic weapon board front textures (sorted far-to-near)
    const activeCrates = state.crates.filter((c) => c.hp > 0).slice(0, this.crateCaches.length);
    activeCrates.sort((a, b) => a.y - b.y);
    for (let i = 0; i < activeCrates.length; i += 1) {
      const crate = activeCrates[i];
      const cache = this.crateCaches[i];
      if (!crate || !cache) continue;
      const hpDisplay = Math.max(1, Math.ceil(crate.hp));
      const key = `${crate.rewardWeapon}|${hpDisplay}`;
      if (cache.lastKey !== key) {
        cache.lastKey = key;
        paintCrateCanvas(cache.ctx, cache.canvas.width, cache.canvas.height, crate.rewardWeapon, hpDisplay);
        this.uploadCacheTexture(cache);
      }
      const zKick = crate.hitFlash > 0 ? -0.14 : 0;
      this.drawTex(
        this.quadXY,
        cache.tex,
        toWorldX(crate.x),
        1.52,
        toWorldZ(crate.y) + zKick + 0.145,
        0,
        0,
        0,
        3.64,
        3.04,
        1,
        1,
      );
    }

    // Glossy rounded math gates (sorted far-to-near)
    const activeGates = state.gates.filter((g) => !g.consumed).slice(0, this.gateCaches.length);
    activeGates.sort((a, b) => a.y - b.y);
    for (let i = 0; i < activeGates.length; i += 1) {
      const gate = activeGates[i];
      const cache = this.gateCaches[i];
      if (!gate || !cache) continue;
      const label = formatGateLabel(gate.op, gate.value);
      const tier = getGateTier(gate);
      const ratio =
        gate.op === 'add' || gate.op === 'sub'
          ? Math.min(1, gate.hitProgress / Math.max(1, gate.hitsPerIncrement))
          : 0;
      const bucket = Math.round(ratio * 10);
      const key = `${label}|${tier}|${bucket}`;
      if (cache.lastKey !== key) {
        cache.lastKey = key;
        paintGateCanvas(cache.ctx, cache.canvas.width, cache.canvas.height, label, tier, bucket);
        this.uploadCacheTexture(cache);
      }
      const worldWidth = Math.max(1.2, simSizeToWorld(gate.width));
      this.drawTex(
        this.quadXY,
        cache.tex,
        toWorldX(gate.x + gate.width / 2),
        gateHeight(gate) / 2,
        toWorldZ(gate.y),
        0,
        0,
        0,
        worldWidth,
        gateHeight(gate) - 0.1,
        1,
        0.97,
      );
    }

    // Floating HUD overlays (disable depth test, tilt back toward high camera)
    gl.disable(gl.DEPTH_TEST);

    if (state.squadCount > 0) {
      const badgeKey = String(state.squadCount);
      if (this.badgeCache.lastKey !== badgeKey) {
        this.badgeCache.lastKey = badgeKey;
        paintBadgeCanvas(
          this.badgeCache.ctx,
          this.badgeCache.canvas.width,
          this.badgeCache.canvas.height,
          badgeKey,
        );
        this.uploadCacheTexture(this.badgeCache);
      }
      const popScale =
        this.badgePopFrames > 0 ? 1 + Math.sin((this.badgePopFrames / 14) * Math.PI) * 0.28 : 1;
      this.drawTex(
        this.quadXY,
        this.badgeCache.tex,
        squadWx,
        0.65,
        3.1,
        -0.58,
        0,
        0,
        1.04 * popScale,
        0.52 * popScale,
        1,
        1,
        1,
        1,
        0,
        0,
        false,
      );
    }

    // Boss overhead numeric HP label
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0 || enemy.kind !== 'boss') continue;
      const bossKey = String(Math.max(0, Math.ceil(enemy.hp)));
      if (this.bossHpCache.lastKey !== bossKey) {
        this.bossHpCache.lastKey = bossKey;
        paintBossHpCanvas(
          this.bossHpCache.ctx,
          this.bossHpCache.canvas.width,
          this.bossHpCache.canvas.height,
          bossKey,
        );
        this.uploadCacheTexture(this.bossHpCache);
      }
      const scale = 2.65;
      const bob = Math.abs(Math.cos(runPhaseEnemy + enemy.id * 1.1)) * 0.08 * scale;
      this.drawTex(
        this.quadXY,
        this.bossHpCache.tex,
        toWorldX(enemy.x),
        bob + 2.55 * scale,
        toWorldZ(enemy.y),
        -0.58,
        0,
        0,
        2.8,
        0.92,
        1,
        1,
        1,
        1,
        0,
        0,
        false,
      );
    }

    for (let i = 0; i < state.floatingTexts.length && i < this.spriteCaches.length; i += 1) {
      const ft = state.floatingTexts[i];
      const cache = this.spriteCaches[i];
      if (!ft || !cache || ft.life <= 0) continue;
      const key = `${ft.text}|${ft.color}`;
      if (cache.lastKey !== key) {
        cache.lastKey = key;
        paintFloatingCanvas(cache.ctx, cache.canvas.width, cache.canvas.height, ft.text, ft.color);
        this.uploadCacheTexture(cache);
      }
      const alpha = Math.max(0, ft.life / Math.max(0.01, ft.maxLife));
      const lift = (1 - alpha) * 1.5;
      this.drawTex(
        this.quadXY,
        cache.tex,
        toWorldX(ft.x),
        2.95 + lift,
        toWorldZ(ft.y),
        -0.58,
        0,
        0,
        3.4,
        0.85,
        1,
        alpha,
        1,
        1,
        0,
        0,
        false,
      );
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  private renderFallback2D(ctx: CanvasRenderingContext2D, state: GameState, pose: CameraPose): void {
    const w = this.cssWidth;
    const h = this.cssHeight;
    const focal = h / (2 * Math.tan(FOV_RAD / 2));

    let fx = pose.lookAt.x - pose.position.x;
    let fy = pose.lookAt.y - pose.position.y;
    let fz = pose.lookAt.z - pose.position.z;
    const fLen = Math.hypot(fx, fy, fz) || 1;
    fx /= fLen;
    fy /= fLen;
    fz /= fLen;

    let rx = -fz;
    const ry = 0;
    let rz = fx;
    const rLen = Math.hypot(rx, rz) || 1;
    rx /= rLen;
    rz /= rLen;

    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    const project = (wx: number, wy: number, wz: number): ProjectedPoint | null => {
      const dx = wx - pose.position.x;
      const dy = wy - pose.position.y;
      const dz = wz - pose.position.z;
      const depth = dx * fx + dy * fy + dz * fz;
      if (depth <= NEAR_CLIP) return null;
      const px = dx * rx + dy * ry + dz * rz;
      const py = dx * ux + dy * uy + dz * uz;
      const scale = focal / depth;
      return { sx: w / 2 + px * scale, sy: h / 2 - py * scale, scale, depth };
    };

    // Dark rocky canyon flank background
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#241e16');
    skyGrad.addColorStop(0.5, '#3a3123');
    skyGrad.addColorStop(1, '#1d1711');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Sandy-tan canyon road trapezoid + raised stone curbs
    const farL = project(-BRIDGE_HALF_WORLD, 0, -68);
    const farR = project(BRIDGE_HALF_WORLD, 0, -68);
    const nearR = project(BRIDGE_HALF_WORLD, 0, 10);
    const nearL = project(-BRIDGE_HALF_WORLD, 0, 10);
    if (farL && farR && nearR && nearL) {
      ctx.fillStyle = '#9e8458';
      ctx.beginPath();
      ctx.moveTo(farL.sx, farL.sy);
      ctx.lineTo(farR.sx, farR.sy);
      ctx.lineTo(nearR.sx, nearR.sy);
      ctx.lineTo(nearL.sx, nearL.sy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#78623d';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(farL.sx, farL.sy);
      ctx.lineTo(nearL.sx, nearL.sy);
      ctx.moveTo(farR.sx, farR.sy);
      ctx.lineTo(nearR.sx, nearR.sy);
      ctx.stroke();
    }

    // Scrolling subtle dust bands
    const bandSpacing = 5.4;
    const bandOff = (state.distance * WORLD_SCALE) % bandSpacing;
    ctx.strokeStyle = 'rgba(72, 55, 32, 0.25)';
    ctx.lineWidth = 2;
    for (let z = -62 + bandOff; z < 8; z += bandSpacing) {
      const a = project(-BRIDGE_HALF_WORLD * 0.9, 0.02, z);
      const b = project(BRIDGE_HALF_WORLD * 0.9, 0.02, z);
      if (a && b) {
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
    }

    // Collect drawables sorted back-to-front
    const drawList: Array<{ z: number; draw(): void }> = [];

    for (const gate of state.gates) {
      if (gate.consumed) continue;
      drawList.push({
        z: toWorldZ(gate.y),
        draw: () => this.drawGate2D(ctx, gate, project),
      });
    }
    for (const crate of state.crates) {
      if (crate.hp <= 0) continue;
      drawList.push({
        z: toWorldZ(crate.y),
        draw: () => this.drawCrate2D(ctx, crate, project),
      });
    }
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue;
      const z = toWorldZ(enemy.y);
      drawList.push({
        z,
        draw: () => {
          const sc = enemy.kind === 'boss' ? 2.65 : enemy.kind === 'bruiser' ? 1.55 : 1.18;
          const col =
            enemy.hitFlash > 0
              ? '#ffffff'
              : enemy.kind === 'boss'
                ? '#800912'
                : enemy.kind === 'bruiser'
                  ? '#aa0d17'
                  : '#e11924';
          this.drawStickman2D(
            ctx,
            toWorldX(enemy.x),
            z,
            sc,
            col,
            enemy.kind === 'boss' ? '#facc15' : '#5c0a10',
            Math.sin(state.tickCount * 0.24 + enemy.id),
            project,
          );
          if (enemy.kind === 'boss') {
            const hp = project(toWorldX(enemy.x), 2.55 * sc, z);
            if (hp) {
              ctx.font = `900 18px ${ARCADE_FONT}`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.lineWidth = 4;
              ctx.strokeStyle = '#111111';
              const txt = String(Math.max(0, Math.ceil(enemy.hp)));
              ctx.strokeText(txt, hp.sx, hp.sy);
              ctx.fillStyle = '#fef08a';
              ctx.fillText(txt, hp.sx, hp.sy);
            }
          }
        },
      });
    }

    const visibleUnits = Math.min(MAX_SQUAD_RIGS, state.squadCount);
    const squadWx = toWorldX(state.squadX);
    for (let i = 0; i < visibleUnits; i += 1) {
      const slot = computeSquadSlotOffset(i, visibleUnits);
      const sx = Math.max(-BRIDGE_HALF_WORLD + 0.5, Math.min(BRIDGE_HALF_WORLD - 0.5, squadWx + slot.x));
      drawList.push({
        z: slot.z,
        draw: () =>
          this.drawStickman2D(
            ctx,
            sx,
            slot.z,
            1.18,
            i === 0 ? '#288bff' : '#176ee8',
            '#d4984a',
            Math.sin(state.tickCount * 0.28 + i * 0.85),
            project,
          ),
      });
    }

    drawList.sort((a, b) => a.z - b.z);
    for (const item of drawList) item.draw();

    // Fiery golden bullets
    const railHex = WEAPONS.railgun.color.toLowerCase();
    for (const b of state.bullets) {
      const p = project(toWorldX(b.x), 1.2, toWorldZ(b.y));
      if (!p) continue;
      const isRail = b.color.toLowerCase() === railHex;
      const r = Math.max(3, p.scale * 0.16);
      ctx.fillStyle = isRail ? '#c084fc' : '#ff8c00';
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, r * 0.8, r * 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isRail ? '#faf5ff' : '#fff7c2';
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, r * 0.4, r * 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Squad badge
    if (state.squadCount > 0) {
      const bp = project(squadWx, 2.85, 0);
      if (bp) {
        const popScale =
          this.badgePopFrames > 0 ? 1 + Math.sin((this.badgePopFrames / 14) * Math.PI) * 0.28 : 1;
        const bw = 50 * popScale;
        const bh = 25 * popScale;
        roundedRectPath(ctx, bp.sx - bw / 2, bp.sy - bh / 2, bw, bh, bh / 2);
        ctx.fillStyle = '#1d7cf2';
        ctx.fill();
        ctx.strokeStyle = '#0b192c';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.font = `900 ${Math.round(14 * popScale)}px ${ARCADE_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#111111';
        ctx.strokeText(String(state.squadCount), bp.sx, bp.sy + 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(String(state.squadCount), bp.sx, bp.sy + 1);
      }
    }

    // Floating combat text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 16px ${ARCADE_FONT}`;
    for (const ft of state.floatingTexts) {
      const alpha = Math.max(0, ft.life / Math.max(0.01, ft.maxLife));
      const fp = project(toWorldX(ft.x), 2.95 + (1 - alpha) * 1.5, toWorldZ(ft.y));
      if (!fp) continue;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#111111';
      ctx.strokeText(ft.text, fp.sx, fp.sy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fp.sx, fp.sy);
    }
    ctx.globalAlpha = 1;
  }

  private drawStickman2D(
    ctx: CanvasRenderingContext2D,
    wx: number,
    wz: number,
    scale: number,
    color: string,
    shoulderColor: string,
    stride: number,
    project: (x: number, y: number, z: number) => ProjectedPoint | null,
  ): void {
    const foot = project(wx, 0, wz);
    const hip = project(wx, 0.72 * scale, wz);
    const neck = project(wx, 1.32 * scale, wz);
    const head = project(wx, 1.56 * scale, wz);
    if (!foot || !hip || !neck || !head) return;

    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3, hip.scale * 0.16 * scale);

    ctx.beginPath();
    ctx.moveTo(hip.sx - hip.scale * 0.12 * scale, hip.sy);
    ctx.lineTo(foot.sx - foot.scale * 0.16 * scale, foot.sy - Math.max(0, stride) * foot.scale * 0.12);
    ctx.moveTo(hip.sx + hip.scale * 0.12 * scale, hip.sy);
    ctx.lineTo(foot.sx + foot.scale * 0.16 * scale, foot.sy - Math.max(0, -stride) * foot.scale * 0.12);
    ctx.moveTo(hip.sx, hip.sy);
    ctx.lineTo(neck.sx, neck.sy);
    ctx.stroke();

    // Shoulder armor bar
    ctx.strokeStyle = shoulderColor;
    ctx.lineWidth = Math.max(3, neck.scale * 0.18 * scale);
    ctx.beginPath();
    ctx.moveTo(neck.sx - neck.scale * 0.25 * scale, neck.sy);
    ctx.lineTo(neck.sx + neck.scale * 0.25 * scale, neck.sy);
    ctx.stroke();

    // Helmet head
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(head.sx, head.sy, Math.max(4, head.scale * 0.26 * scale), 0, Math.PI * 2);
    ctx.fill();
  }

  private drawGate2D(
    ctx: CanvasRenderingContext2D,
    gate: GateEntity,
    project: (x: number, y: number, z: number) => ProjectedPoint | null,
  ): void {
    const z = toWorldZ(gate.y);
    const lBot = project(toWorldX(gate.x), 0, z);
    const rTop = project(toWorldX(gate.x + gate.width), 1.85, z);
    if (!lBot || !rTop) return;

    const tier = getGateTier(gate);
    const x = Math.min(lBot.sx, rTop.sx);
    const y = Math.min(lBot.sy, rTop.sy);
    const gw = Math.abs(rTop.sx - lBot.sx);
    const gh = Math.abs(lBot.sy - rTop.sy);

    roundedRectPath(ctx, x, y, gw, gh, Math.min(10, gh * 0.2));
    ctx.fillStyle = tier === 'gold' ? '#f5b800' : tier === 'blue' ? '#1687fa' : '#e62232';
    ctx.fill();
    ctx.strokeStyle = tier === 'gold' ? '#8f5800' : tier === 'blue' ? '#0b3575' : '#6f0a12';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const label = formatGateLabel(gate.op, gate.value);
    ctx.font = `900 ${Math.max(12, Math.round(gh * 0.56))}px ${ARCADE_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#111111';
    ctx.strokeText(label, x + gw / 2, y + gh / 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + gw / 2, y + gh / 2);
  }

  private drawCrate2D(
    ctx: CanvasRenderingContext2D,
    crate: CrateEntity,
    project: (x: number, y: number, z: number) => ProjectedPoint | null,
  ): void {
    const p = project(toWorldX(crate.x), 1.05, toWorldZ(crate.y));
    if (!p) return;
    const bw = Math.max(26, p.scale * 2.4);
    const bh = bw * 0.8;
    roundedRectPath(ctx, p.sx - bw / 2, p.sy - bh / 2, bw, bh, 6);
    ctx.fillStyle = crate.hitFlash > 0 ? '#fef08a' : '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = `900 ${Math.max(8, Math.round(bh * 0.16))}px ${ARCADE_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(WEAPONS[crate.rewardWeapon].name, p.sx, p.sy - bh * 0.2);

    const hpText = String(Math.max(1, Math.ceil(crate.hp)));
    ctx.font = `900 ${Math.max(12, Math.round(bh * 0.42))}px ${ARCADE_FONT}`;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#111111';
    ctx.strokeText(hpText, p.sx, p.sy + bh * 0.18);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(hpText, p.sx, p.sy + bh * 0.18);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);

    const gl = this.gl;
    if (gl) {
      for (const m of [this.boxMesh, this.sphereMesh, this.cylMesh, this.coneMesh, this.quadXY, this.quadXZ]) {
        if (m) {
          gl.deleteBuffer(m.vbo);
          gl.deleteBuffer(m.ibo);
        }
      }
      for (const t of [this.roadTex, this.skyTex, this.shadowTex, this.badgeCache.tex, this.bossHpCache.tex]) {
        if (t) gl.deleteTexture(t);
      }
      for (const list of [this.gateCaches, this.crateCaches, this.spriteCaches]) {
        for (const c of list) {
          if (c.tex) gl.deleteTexture(c.tex);
        }
      }
      if (this.solidProg) gl.deleteProgram(this.solidProg);
      if (this.texProg) gl.deleteProgram(this.texProg);
    }
  }
}
