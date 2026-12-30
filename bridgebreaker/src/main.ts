import './style.css';
import { SoundSynth } from './engine/audio';
import { clamp } from './engine/math';
import { pointerRatioToBridgeX } from './engine/projection3d';
import { BridgeRenderer3D } from './engine/renderer3d';
import { createCanyonRush, createInitialState, stepSimulation } from './engine/simulation';
import {
  getUpgradeCost,
  loadSave,
  MAX_BANKED_SCRAP,
  persistSave,
  purchaseUpgrade,
  type KeyValueStore,
} from './engine/storage';
import {
  BRIDGE_LEFT,
  BRIDGE_RIGHT,
  FIXED_DT,
  MAX_FRAME_DT,
  UPGRADE_SPECS,
  WEAPONS,
  WORLD_WIDTH,
  type GameState,
  type InputState,
  type SaveData,
  type UpgradeKey,
} from './engine/types';

function mustGet<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element: #${id}`);
  return el as T;
}

function getSafeLocalStorage(): KeyValueStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const canvas = mustGet<HTMLCanvasElement>('game-canvas');
const renderer = new BridgeRenderer3D(canvas);

const hudStage = mustGet<HTMLSpanElement>('hud-stage');
const hudWeapon = mustGet<HTMLSpanElement>('hud-weapon');
const hudScrap = mustGet<HTMLSpanElement>('hud-scrap');
const hudProgress = mustGet<HTMLDivElement>('hud-progress');
const btnMute = mustGet<HTMLButtonElement>('btn-mute');
const touchControls = mustGet<HTMLDivElement>('touch-controls');
const btnLeft = mustGet<HTMLButtonElement>('btn-left');
const btnRight = mustGet<HTMLButtonElement>('btn-right');

const overlay = mustGet<HTMLDivElement>('overlay');
const overlayEyebrow = mustGet<HTMLParagraphElement>('overlay-eyebrow');
const overlayTitle = mustGet<HTMLHeadingElement>('overlay-title');
const overlaySubtitle = mustGet<HTMLParagraphElement>('overlay-subtitle');
const overlayStats = mustGet<HTMLDivElement>('overlay-stats');
const statKills = mustGet<HTMLElement>('stat-kills');
const statScrap = mustGet<HTMLElement>('stat-scrap');
const statBank = mustGet<HTMLElement>('stat-bank');
const armoryBank = mustGet<HTMLSpanElement>('armory-bank');
const upgradeList = mustGet<HTMLDivElement>('upgrade-list');
const btnPlay = mustGet<HTMLButtonElement>('btn-play');

const store = getSafeLocalStorage();
let save: SaveData = loadSave(store);
const synth = new SoundSynth(save.muted);

let state: GameState = createInitialState(save.highestStage, save.upgrades);
state.phase = 'title';
let runRewardSettled = true;

const input: InputState = {
  pointerActive: false,
  pointerWorldX: WORLD_WIDTH / 2,
  moveAxis: 0,
};

const heldKeys = new Set<string>();
let padLeftHeld = false;
let padRightHeld = false;
let dragStartClientX = 0;
let dragStartSquadX = WORLD_WIDTH / 2;
let hasDragged = false;
let lastCssWidth = 0;
let lastCssHeight = 0;

function resizeViewport(): void {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width || canvas.clientWidth));
  const h = Math.max(1, Math.round(rect.height || canvas.clientHeight));
  if (w !== lastCssWidth || h !== lastCssHeight) {
    lastCssWidth = w;
    lastCssHeight = h;
    renderer.resize(w, h);
  }
}

function updateMuteLabel(): void {
  btnMute.textContent = save.muted ? 'SFX: OFF' : 'SFX: ON';
}

function recomputeMoveAxis(): void {
  const left = heldKeys.has('ArrowLeft') || heldKeys.has('KeyA') || padLeftHeld;
  const right = heldKeys.has('ArrowRight') || heldKeys.has('KeyD') || padRightHeld;
  input.moveAxis = left === right ? 0 : left ? -1 : 1;
  btnLeft.classList.toggle('active', padLeftHeld);
  btnRight.classList.toggle('active', padRightHeld);
}

function clearInputs(): void {
  heldKeys.clear();
  padLeftHeld = false;
  padRightHeld = false;
  input.pointerActive = false;
  hasDragged = false;
  recomputeMoveAxis();
}

function renderArmory(): void {
  armoryBank.textContent = `${save.scrap} SCRAP`;
  upgradeList.replaceChildren();

  for (const spec of UPGRADE_SPECS) {
    const level = save.upgrades[spec.key];
    const maxed = level >= spec.maxLevel;
    const cost = getUpgradeCost(spec.key, level);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'upgrade-btn';
    btn.disabled = maxed || save.scrap < cost;

    const top = document.createElement('div');
    top.className = 'upgrade-top';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = spec.label;

    const lvSpan = document.createElement('span');
    lvSpan.textContent = `Lv ${level}/${spec.maxLevel}`;
    top.append(nameSpan, lvSpan);

    const desc = document.createElement('span');
    desc.className = 'upgrade-desc';
    desc.textContent = spec.shortEffect;

    const costSpan = document.createElement('span');
    costSpan.className = 'upgrade-cost';
    costSpan.textContent = maxed ? 'MAXED' : `${cost} SCRAP`;

    btn.append(top, desc, costSpan);
    btn.addEventListener('click', () => handleUpgradeClick(spec.key));
    upgradeList.append(btn);
  }
}

function handleUpgradeClick(key: UpgradeKey): void {
  synth.unlock();
  const result = purchaseUpgrade(save, key);
  if (!result.ok) return;
  save = result.save;
  persistSave(store, save);
  synth.playEvents(['gatePositive']);
  renderArmory();
  syncHud();
}

function syncHud(): void {
  hudStage.textContent = `STAGE ${state.stage} · SQUAD ${state.squadCount}`;
  hudWeapon.textContent = WEAPONS[state.weapon].name;
  hudScrap.textContent = `${save.scrap + (state.phase === 'playing' ? state.runScrap : 0)} SCRAP`;
  const pct = state.bossSpawned
    ? 100
    : Math.max(0, Math.min(100, (state.distance / state.stageLength) * 100));
  hudProgress.style.width = `${pct.toFixed(1)}%`;
}

function showOverlay(): void {
  overlay.hidden = false;
  touchControls.hidden = true;
  clearInputs();
  renderArmory();

  if (state.phase === 'title') {
    overlayEyebrow.textContent = 'ZERO BASE-BUILDING. ZERO FAKE ADS.';
    overlayTitle.textContent = 'BRIDGEBREAKER 3D';
    overlaySubtitle.textContent =
      'Drag, tap ◀/▶, or use A/D to strafe your 3D stickman squad. Shoot red gates to flip them blue, crack weapon crates, and drop the bridge boss.';
    overlayStats.hidden = true;
    btnPlay.textContent = `DEPLOY STAGE ${save.highestStage}`;
  } else if (state.phase === 'victory') {
    overlayEyebrow.textContent = `STAGE ${state.stage} CLEARED`;
    overlayTitle.textContent = 'BRIDGE SECURED';
    overlaySubtitle.textContent =
      'Boss neutralized. Upgrade your squad in the Armory or push straight into the next bridge.';
    overlayStats.hidden = false;
    statKills.textContent = String(state.kills);
    statScrap.textContent = `+${state.runScrap}`;
    statBank.textContent = String(save.scrap);
    btnPlay.textContent = `NEXT: STAGE ${save.highestStage}`;
  } else if (state.phase === 'defeat') {
    overlayEyebrow.textContent = `STAGE ${state.stage} OVERRUN`;
    overlayTitle.textContent = 'SQUAD WIPED';
    overlaySubtitle.textContent =
      'You kept every scrap from that run. Spend it on Firepower or Reinforcements and roll back out.';
    overlayStats.hidden = false;
    statKills.textContent = String(state.kills);
    statScrap.textContent = `+${state.runScrap}`;
    statBank.textContent = String(save.scrap);
    btnPlay.textContent = `RETRY STAGE ${save.highestStage}`;
  }
}

function startRun(rush = false): void {
  synth.unlock();
  state = (rush ? createCanyonRush : createInitialState)(save.highestStage, save.upgrades);
  runRewardSettled = false;
  overlay.hidden = true;
  touchControls.hidden = false;
  clearInputs();
  syncHud();
  try {
    canvas.focus({ preventScroll: true });
  } catch {
    // Ignore focus errors in restricted frames.
  }
}

function settleCompletedRun(): void {
  if (runRewardSettled) return;
  runRewardSettled = true;

  save = {
    ...save,
    scrap: Math.min(MAX_BANKED_SCRAP, save.scrap + state.runScrap),
    highestStage:
      state.phase === 'victory'
        ? Math.min(999, Math.max(save.highestStage, state.stage + 1))
        : save.highestStage,
  };
  persistSave(store, save);
  syncHud();
  showOverlay();
}

function pointerToWorldX(clientX: number): number {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0) return WORLD_WIDTH / 2;
  return pointerRatioToBridgeX((clientX - rect.left) / rect.width);
}

function beginDrag(clientX: number): void {
  synth.unlock();
  try {
    canvas.focus({ preventScroll: true });
  } catch {
    // Ignore focus errors in restricted frames.
  }
  input.pointerActive = true;
  dragStartClientX = clientX;
  dragStartSquadX = state.squadX;
  hasDragged = false;
  input.pointerWorldX = pointerToWorldX(clientX);
}

function moveDrag(clientX: number): void {
  if (!input.pointerActive) return;
  const dx = clientX - dragStartClientX;
  if (Math.abs(dx) >= 5) {
    hasDragged = true;
  }
  if (hasDragged) {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width || canvas.clientWidth);
    const deltaWorld = (dx / width) * (BRIDGE_RIGHT - BRIDGE_LEFT) * 1.15;
    input.pointerWorldX = clamp(dragStartSquadX + deltaWorld, BRIDGE_LEFT, BRIDGE_RIGHT);
  } else {
    input.pointerWorldX = pointerToWorldX(clientX);
  }
}

function endDrag(): void {
  input.pointerActive = false;
  hasDragged = false;
}

canvas.addEventListener('pointerdown', (ev) => {
  if (state.phase !== 'playing') return;
  beginDrag(ev.clientX);
  try {
    canvas.setPointerCapture(ev.pointerId);
  } catch {
    // Ignore pointer capture failures on synthetic or restricted events.
  }
});

canvas.addEventListener('pointermove', (ev) => {
  if (!input.pointerActive) return;
  moveDrag(ev.clientX);
});

function releasePointer(ev: PointerEvent): void {
  endDrag();
  try {
    if (canvas.hasPointerCapture(ev.pointerId)) {
      canvas.releasePointerCapture(ev.pointerId);
    }
  } catch {
    // Ignore release errors.
  }
}

canvas.addEventListener('pointerup', releasePointer);
canvas.addEventListener('pointercancel', releasePointer);

// Non-passive touch listeners keep horizontal drags inside the iframe on iOS / WKWebView
canvas.addEventListener(
  'touchstart',
  (ev) => {
    if (state.phase !== 'playing') return;
    const touch = ev.touches[0];
    if (!touch) return;
    ev.preventDefault();
    beginDrag(touch.clientX);
  },
  { passive: false },
);

canvas.addEventListener(
  'touchmove',
  (ev) => {
    if (state.phase !== 'playing') return;
    const touch = ev.touches[0];
    if (!touch) return;
    ev.preventDefault();
    moveDrag(touch.clientX);
  },
  { passive: false },
);

canvas.addEventListener(
  'touchend',
  () => {
    if (state.phase === 'playing') {
      endDrag();
    }
  },
  { passive: false },
);

canvas.addEventListener('touchcancel', endDrag);

function bindStrafeButton(btn: HTMLButtonElement, side: 'left' | 'right'): void {
  const setHeld = (held: boolean): void => {
    if (side === 'left') {
      padLeftHeld = held;
    } else {
      padRightHeld = held;
    }
    if (held) {
      synth.unlock();
      input.pointerActive = false;
    }
    recomputeMoveAxis();
  };

  btn.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    setHeld(true);
  });
  btn.addEventListener('pointerup', (ev) => {
    ev.preventDefault();
    setHeld(false);
  });
  btn.addEventListener('pointerleave', () => setHeld(false));
  btn.addEventListener('pointercancel', () => setHeld(false));

  btn.addEventListener(
    'touchstart',
    (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      setHeld(true);
    },
    { passive: false },
  );
  btn.addEventListener(
    'touchend',
    (ev) => {
      ev.preventDefault();
      setHeld(false);
    },
    { passive: false },
  );
  btn.addEventListener('touchcancel', () => setHeld(false));
}

bindStrafeButton(btnLeft, 'left');
bindStrafeButton(btnRight, 'right');

window.addEventListener('keydown', (ev) => {
  if (
    ev.code === 'ArrowLeft' ||
    ev.code === 'KeyA' ||
    ev.code === 'ArrowRight' ||
    ev.code === 'KeyD'
  ) {
    if (state.phase === 'playing') {
      ev.preventDefault();
    }
    heldKeys.add(ev.code);
    input.pointerActive = false;
    recomputeMoveAxis();
  } else if ((ev.code === 'Space' || ev.code === 'Enter') && state.phase !== 'playing') {
    if (ev.target instanceof HTMLButtonElement) return;
    ev.preventDefault();
    startRun();
  }
});

window.addEventListener('keyup', (ev) => {
  if (heldKeys.delete(ev.code)) {
    recomputeMoveAxis();
  }
});

window.addEventListener('blur', clearInputs);

btnMute.addEventListener('click', () => {
  save = { ...save, muted: !save.muted };
  synth.setMuted(save.muted);
  if (!save.muted) synth.unlock();
  persistSave(store, save);
  updateMuteLabel();
});

btnPlay.addEventListener('click', () => startRun());
mustGet<HTMLButtonElement>('btn-ad').addEventListener('click', () => startRun(true));
window.addEventListener('resize', resizeViewport);

const resizeObserver =
  typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resizeViewport()) : null;
resizeObserver?.observe(canvas);

window.addEventListener('beforeunload', () => {
  resizeObserver?.disconnect();
  renderer.dispose();
});

// Boot
resizeViewport();
updateMuteLabel();
syncHud();
showOverlay();

let lastTime = performance.now();
let accumulator = 0;

function frame(now: number): void {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w > 0 && h > 0 && (w !== lastCssWidth || h !== lastCssHeight)) {
    resizeViewport();
  }

  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const clampedDt = Math.min(MAX_FRAME_DT, Math.max(0, rawDt));

  if (state.phase === 'playing') {
    accumulator += clampedDt;
    let steps = 0;
    while (accumulator >= FIXED_DT && steps < 5) {
      stepSimulation(state, FIXED_DT, input);
      synth.playEvents(state.soundQueue);
      accumulator -= FIXED_DT;
      steps += 1;
      if (state.phase !== 'playing') {
        accumulator = 0;
        settleCompletedRun();
        break;
      }
    }
    syncHud();
  } else {
    accumulator = 0;
  }

  renderer.render(state);
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
