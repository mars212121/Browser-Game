import { escapeHtml } from './utils.js';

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
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    height = Math.max(320, Math.floor(rect.height || window.innerHeight));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  const stars = Array.from({ length: 68 }, (_, i) => ({
    x: ((i * 73 + 19) % 997) / 997,
    y: ((i * 137 + 41) % 991) / 991,
    r: (i % 3 === 0 ? 1.4 : 0.8),
    phase: i * 0.7
  }));

  const drawFrame = (now) => {
    if (!document.body.contains(canvas)) {
      stopTitleBackdrop();
      return;
    }

    const t = now * 0.00025;
    if (Math.abs((canvas.clientWidth || 0) - width) > 4 || Math.abs((canvas.clientHeight || 0) - height) > 4) {
      resize();
    }

    // Obsidian night sky
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#090b0e');
    sky.addColorStop(0.65, '#11151b');
    sky.addColorStop(1, '#181410');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Horizon Sallow Flame ember glow
    const horizon = ctx.createRadialGradient(
      width * 0.5,
      height * 1.05,
      20,
      width * 0.5,
      height * 1.0,
      Math.max(width * 0.65, 420)
    );
    horizon.addColorStop(0, 'rgba(226, 182, 102, 0.24)');
    horizon.addColorStop(0.45, 'rgba(200, 150, 67, 0.09)');
    horizon.addColorStop(1, 'rgba(13, 15, 18, 0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, width, height);

    // Subtle stars
    for (const s of stars) {
      const alpha = 0.2 + 0.28 * Math.sin(t * 5 + s.phase);
      ctx.fillStyle = `rgba(230, 223, 209, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height * 0.78, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Astrolabe brass rings centered behind panel
    const cx = width * 0.5;
    const cy = height * 0.44;
    const baseR = Math.min(width, height) * 0.42;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer dashed ring
    ctx.save();
    ctx.rotate(t * 0.35);
    ctx.strokeStyle = 'rgba(200, 150, 67, 0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner brass track
    ctx.save();
    ctx.rotate(-t * 0.55);
    ctx.strokeStyle = 'rgba(207, 216, 224, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Moon Kael (silver-white, slower orbit)
    const kaelAngle = -Math.PI * 0.32 + t * 0.25;
    const kx = Math.cos(kaelAngle) * baseR * 1.15;
    const ky = Math.sin(kaelAngle) * baseR * 0.72;
    const kaelGlow = ctx.createRadialGradient(kx, ky, 4, kx, ky, 48);
    kaelGlow.addColorStop(0, 'rgba(207, 216, 224, 0.55)');
    kaelGlow.addColorStop(0.45, 'rgba(207, 216, 224, 0.12)');
    kaelGlow.addColorStop(1, 'rgba(207, 216, 224, 0)');
    ctx.fillStyle = kaelGlow;
    ctx.beginPath();
    ctx.arc(kx, ky, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cfd8e0';
    ctx.beginPath();
    ctx.arc(kx, ky, 13, 0, Math.PI * 2);
    ctx.fill();

    // Moon Dross (rust-crimson, faster orbit)
    const drossAngle = Math.PI * 0.78 + t * 0.65;
    const dx = Math.cos(drossAngle) * baseR * 0.86;
    const dy = Math.sin(drossAngle) * baseR * 0.54;
    const drossGlow = ctx.createRadialGradient(dx, dy, 3, dx, dy, 38);
    drossGlow.addColorStop(0, 'rgba(191, 67, 55, 0.52)');
    drossGlow.addColorStop(0.45, 'rgba(191, 67, 55, 0.14)');
    drossGlow.addColorStop(1, 'rgba(191, 67, 55, 0)');
    ctx.fillStyle = drossGlow;
    ctx.beginPath();
    ctx.arc(dx, dy, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#bf4337';
    ctx.beginPath();
    ctx.arc(dx, dy, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    titleRafId = requestAnimationFrame(drawFrame);
  };

  titleRafId = requestAnimationFrame(drawFrame);
}

export function renderTitle(container, { hasSave = false, savedSummary = null, skirmishPresets = [] } = {}, actions = {}) {
  const presets = skirmishPresets || [];

  const continueHtml = hasSave && savedSummary
    ? `<button id="btn-continue-game" class="btn btn-primary" type="button">
         Continue (${escapeHtml(savedSummary.name)} · Rank ${escapeHtml(savedSummary.guildRank)} · Day ${savedSummary.day})
       </button>`
    : '';

  container.innerHTML = `
    <section class="title-hero">
      <canvas id="title-backdrop-canvas" class="title-canvas" aria-hidden="true"></canvas>
      <div class="title-panel plate">
        <div class="title-kicker">CARTOGRAPHIC DIVISION FIELD TERMINAL · ARDENTIA LEDGER</div>
        <h1>ÆRITH: AFFINITY</h1>
        <p class="muted" style="margin-top:10px; font-size:1.06rem; max-width:68ch;">
          Wake from the 72-hour Burn with scarred veins and a forged Adventurer Card.
          Read hostile intent before a claw drops, spend Oceanus current down to bleeding Mana Debt,
          and anchor your Domain into stone.
        </p>

        <div class="title-actions">
          ${continueHtml}
          <button id="btn-new-awakening" class="btn ${hasSave ? '' : 'btn-primary'}" type="button">
            New Awakening
          </button>
          <button id="btn-import-save" class="btn btn-ghost" type="button">
            Import Chronicle
          </button>
          <button id="btn-title-compendium" class="btn btn-oceanus" type="button">
            Cartographic Archive
          </button>
        </div>

        <div class="plate-sub" style="margin-top:16px; border-color:var(--amber-dim);">
          <div class="badge-row" style="justify-content:space-between; margin-bottom:6px;">
            <strong style="font-family:var(--font-display); letter-spacing:0.08em; color:var(--amber-bright);">
              FEATURED PROTAGONIST · GIDEON BANE
            </strong>
            <div class="badge-row">
              <span class="stamp stamp-amber">Battle Zenith [War World]</span>
              <span class="stamp stamp-verdant">Warmonger (Elite)</span>
              <span class="stamp">High Human · SS Willpower</span>
            </div>
          </div>
          <div class="muted" style="font-size:0.9rem; margin-bottom:10px;">
            Age 107 · The Combat Sovereign. Wears Scales of the Taken Wyrm and pushes Battle Energy through Escalation Response and Ascendant States ("Conquer" — <em>The Apex</em>).
          </div>
          <div class="badge-row">
            <button id="btn-play-gideon-canon" class="btn btn-primary btn-sm" type="button">
              Play as Gideon Bane (Rank S · Peak Sovereign)
            </button>
            <button id="btn-play-gideon-young" class="btn btn-sm" type="button">
              Play as Gideon Bane (F-Rank · Young Burn)
            </button>
          </div>
        </div>

        <hr class="divider">

        <div>
          <div class="badge-row" style="justify-content:space-between; margin-bottom:6px;">
            <h2 style="font-size:0.96rem; letter-spacing:0.12em;">Sovereign Trial Skirmishes</h2>
            <span class="stamp stamp-amber">Direct Tactical Scenarios</span>
          </div>
          <p class="dim" style="font-size:0.9rem; margin-bottom:8px;">
            Drop straight into upper-ladder combat to test Sovereign Release Commands, Flight, False Domains, and Domain Clashes.
          </p>
          <div class="preset-strip">
            ${presets.map((p) => `
              <button class="choice-card" type="button" data-preset-id="${escapeHtml(p.id)}">
                <div class="choice-card-top">
                  <span class="choice-title">${escapeHtml(p.title)}</span>
                </div>
                <div class="badge-row">
                  <span class="stamp stamp-amber">${escapeHtml(p.tierLabel)}</span>
                </div>
                <div style="font-size:0.86rem; color:var(--ink-secondary);">${escapeHtml(p.affinitiesLabel)}</div>
                <div class="mono dim" style="font-size:0.74rem;">${escapeHtml(p.enemyLabel)}</div>
                <div style="font-size:0.85rem; color:var(--ink-muted);">${escapeHtml(p.subtitle)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = container.querySelector('#title-backdrop-canvas');
  startTitleBackdrop(canvas);

  container.querySelector('#btn-new-awakening')?.addEventListener('click', () => {
    actions.onNewAwakening?.();
  });
  container.querySelector('#btn-continue-game')?.addEventListener('click', () => {
    actions.onContinueGame?.();
  });
  container.querySelector('#btn-import-save')?.addEventListener('click', () => {
    actions.onOpenImport?.();
  });
  container.querySelector('#btn-title-compendium')?.addEventListener('click', () => {
    actions.onOpenCompendium?.();
  });
  container.querySelector('#btn-play-gideon-canon')?.addEventListener('click', () => {
    actions.onPlayGideonCanon?.();
  });
  container.querySelector('#btn-play-gideon-young')?.addEventListener('click', () => {
    actions.onPlayGideonYoung?.();
  });

  container.querySelectorAll('[data-preset-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preset-id');
      actions.onLaunchSkirmish?.(id);
    });
  });
}
