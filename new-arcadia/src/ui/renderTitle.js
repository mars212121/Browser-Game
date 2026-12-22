import { escapeHtml, formatMoney } from './utils.js';

let titleRafId = null;

export function stopTitleBackdrop() {
  if (titleRafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(titleRafId);
  }
  titleRafId = null;
}

function startTitleBackdrop(canvas) {
  stopTitleBackdrop();
  if (!canvas || typeof window === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    height = Math.max(360, Math.floor(rect.height || window.innerHeight));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  // Deterministic skyline towers & Ironworks cranes
  const buildings = Array.from({ length: 34 }, (_, i) => ({
    xFrac: i / 34,
    wFrac: 0.024 + ((i * 17) % 19) * 0.0014,
    hFrac: 0.12 + ((i * 29 + 7) % 31) * 0.011,
    hasLitRow: i % 2 === 0,
    seed: i * 13 + 3
  }));

  const raindrops = Array.from({ length: 110 }, (_, i) => ({
    x: ((i * 97 + 23) % 1000) / 1000,
    y: ((i * 163 + 47) % 1000) / 1000,
    len: 10 + (i % 4) * 5,
    spd: 0.24 + (i % 5) * 0.06
  }));

  const cranes = [0.09, 0.16, 0.23, 0.78, 0.87];

  const drawFrame = (now) => {
    if (!document.body.contains(canvas)) {
      stopTitleBackdrop();
      return;
    }
    if (Math.abs((canvas.clientWidth || 0) - width) > 4 || Math.abs((canvas.clientHeight || 0) - height) > 4) {
      resize();
    }

    const t = now * 0.001;
    const horizonY = height * 0.68;

    // Night estuary sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#07090c');
    sky.addColorStop(0.55, '#0f141c');
    sky.addColorStop(1, '#1d1812');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    // Foggy sodium harbor bloom
    const glow = ctx.createRadialGradient(width * 0.5, horizonY, 20, width * 0.5, horizonY, Math.max(width * 0.55, 360));
    glow.addColorStop(0, 'rgba(216, 154, 56, 0.20)');
    glow.addColorStop(0.45, 'rgba(216, 154, 56, 0.06)');
    glow.addColorStop(1, 'rgba(11, 13, 16, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, horizonY + 80);

    // Skyline silhouettes
    for (const b of buildings) {
      const bx = b.xFrac * width;
      const bw = b.wFrac * width + 6;
      const bh = b.hFrac * height;
      ctx.fillStyle = '#090c10';
      ctx.fillRect(bx, horizonY - bh, bw, bh);

      if (b.hasLitRow) {
        ctx.fillStyle = 'rgba(239, 185, 92, 0.22)';
        for (let wy = horizonY - bh + 10; wy < horizonY - 8; wy += 12) {
          for (let wx = bx + 4; wx < bx + bw - 5; wx += 8) {
            if (((Math.floor(wx + wy + b.seed)) % 7) === 0) {
              ctx.fillRect(wx, wy, 2.5, 2);
            }
          }
        }
      }
    }

    // Ironworks gantry cranes with blinking red warning lights
    ctx.strokeStyle = '#141921';
    ctx.lineWidth = 2;
    for (let i = 0; i < cranes.length; i++) {
      const cx = cranes[i] * width;
      const ch = height * (0.20 + (i % 2) * 0.06);
      ctx.beginPath();
      ctx.moveTo(cx, horizonY);
      ctx.lineTo(cx, horizonY - ch);
      ctx.lineTo(cx + (i < 3 ? 42 : -42), horizonY - ch + 8);
      ctx.stroke();

      const blink = Math.sin(t * 2.3 + i * 1.4) > 0.25 ? 0.95 : 0.25;
      ctx.fillStyle = `rgba(220, 86, 70, ${blink})`;
      ctx.beginPath();
      ctx.arc(cx, horizonY - ch, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Maglev bridge & gliding light trail
    const bridgeY = horizonY - 28;
    ctx.fillStyle = 'rgba(12, 16, 22, 0.9)';
    ctx.fillRect(0, bridgeY, width, 4);
    const trainX = ((t * 95) % (width + 240)) - 120;
    const trainGrad = ctx.createLinearGradient(trainX - 80, bridgeY, trainX + 20, bridgeY);
    trainGrad.addColorStop(0, 'rgba(239, 185, 92, 0)');
    trainGrad.addColorStop(0.85, 'rgba(239, 185, 92, 0.78)');
    trainGrad.addColorStop(1, 'rgba(230, 225, 213, 0.92)');
    ctx.fillStyle = trainGrad;
    ctx.fillRect(trainX - 80, bridgeY - 1, 100, 3);

    // Estuary water reflections
    const water = ctx.createLinearGradient(0, horizonY, 0, height);
    water.addColorStop(0, '#0f1419');
    water.addColorStop(1, '#050709');
    ctx.fillStyle = water;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    for (let i = 0; i < 36; i++) {
      const rx = ((i * 83 + 17) % 1000) / 1000 * width;
      const ry = horizonY + 8 + ((i * 41) % Math.max(40, Math.floor(height - horizonY - 12)));
      const rw = 18 + Math.sin(t * 1.4 + i) * 14 + (ry - horizonY) * 0.14;
      const isCrimson = i % 5 === 0;
      ctx.fillStyle = isCrimson
        ? 'rgba(184, 58, 45, 0.12)'
        : 'rgba(216, 154, 56, 0.11)';
      ctx.fillRect(rx - rw / 2, ry, rw, 1.8);
    }

    // Diagonal rain streaks
    ctx.strokeStyle = 'rgba(230, 225, 213, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const r of raindrops) {
      const ry = ((r.y + t * r.spd) % 1) * height;
      const rx = ((r.x - t * r.spd * 0.08 + 10) % 1) * width;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + r.len);
    }
    ctx.stroke();

    titleRafId = requestAnimationFrame(drawFrame);
  };

  titleRafId = requestAnimationFrame(drawFrame);
}

export function renderTitle(container, { hasSave = false, savedSummary = null, flashpoints = [] } = {}, actions = {}) {
  const continueHtml = hasSave && savedSummary
    ? `
      <button id="btn-continue" class="btn btn-primary" type="button">
        Continue Dossier: ${escapeHtml(savedSummary.callsign)} · Night ${savedSummary.night}
      </button>
    `
    : '';

  const continueMeta = hasSave && savedSummary
    ? `<p class="dim mono" style="font-size:0.75rem; margin-top:8px;">Active File: ${escapeHtml(savedSummary.name)} (${escapeHtml(savedSummary.rank)}) · Clean ${escapeHtml(formatMoney(savedSummary.cleanCash))} · Dirty ${escapeHtml(formatMoney(savedSummary.dirtyCash))}</p>`
    : '';

  const flashHtml = flashpoints.map((fp) => `
    <button data-flashpoint="${escapeHtml(fp.id)}" class="choice-card" type="button">
      <div class="choice-card-top">
        <strong class="choice-title">${escapeHtml(fp.title)}</strong>
        <span class="stamp ${fp.mode === 'negotiation' ? 'stamp-bastion' : 'stamp-sodium'}">${escapeHtml(fp.mode)}</span>
      </div>
      <span class="dim" style="font-size:0.82rem;">${escapeHtml(fp.summary)}</span>
    </button>
  `).join('');

  container.innerHTML = `
    <section class="title-viewport">
      <canvas id="title-estuary-canvas" class="title-canvas" aria-hidden="true"></canvas>
      <div class="title-panel">
        <div class="title-eyebrow">New Haven State · 12.5 Million Souls · 60% Regional Cargo</div>
        <h1 class="title-wordmark">New Arcadia</h1>
        <p class="title-subtitle">Shadows of New Haven — Navigate five boroughs of dirty badges, smuggling piers, laundering shells, and silent knives. Choose your academy. Own the estuary.</p>
        <div class="title-cta-row">
          ${continueHtml}
          <button id="btn-new-campaign" class="btn ${hasSave ? '' : 'btn-primary'}" type="button">New Campaign</button>
          <button id="btn-open-archives" class="btn btn-ghost" type="button">Classified Archives</button>
          <button id="btn-import-dossier" class="btn btn-ghost" type="button">Import Dossier</button>
        </div>
        ${continueMeta}
        <hr class="title-divider">
        <div class="dim mono" style="font-size:0.72rem; letter-spacing:0.12em; text-transform:uppercase; margin-bottom:10px;">
          Direct Flashpoint Scenarios (Jump straight into action)
        </div>
        <div class="flashpoint-grid">
          ${flashHtml}
        </div>
      </div>
    </section>
  `;

  startTitleBackdrop(container.querySelector('#title-estuary-canvas'));
  container.querySelector('#btn-continue')?.addEventListener('click', () => actions.onContinue?.());
  container.querySelector('#btn-new-campaign')?.addEventListener('click', () => actions.onNewCampaign?.());
  container.querySelector('#btn-open-archives')?.addEventListener('click', () => actions.onOpenArchives?.());
  container.querySelector('#btn-import-dossier')?.addEventListener('click', () => actions.onImport?.());
  container.querySelectorAll('[data-flashpoint]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onLaunchFlashpoint?.(btn.getAttribute('data-flashpoint')));
  });
}
