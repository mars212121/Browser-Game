import { GRID_COLS, GRID_ROWS, getTacticalActions, getCoverReduction } from '../engine/tactical.js';
import { escapeHtml, meterHtml } from './utils.js';

let tacticalRafId = null;

export function stopTacticalLoop() {
  if (tacticalRafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(tacticalRafId);
  }
  tacticalRafId = null;
}

export function renderTactical(container, combat, uiState, actions = {}) {
  stopTacticalLoop();
  const actionList = getTacticalActions(combat);
  const selectedAction = actionList.find((a) => a.id === uiState.selectedActionId) || null;
  const isLoud = combat.alertState === 'LOUD';

  container.innerHTML = `
    <section class="tactical-layout">
      <div class="tactical-left">
        <div class="plate plate-compact">
          <div class="plate-header">
            <div>
              <h2>${escapeHtml(combat.opTitle)}</h2>
              <span class="dim mono" style="font-size:0.73rem;">${escapeHtml(combat.districtName)} · Turn ${combat.turn}</span>
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <span class="stamp ${isLoud ? 'stamp-crimson' : 'stamp-clean'}">${isLoud ? `LOUD · Reinf ${Math.max(0, combat.reinforcementTurns)}t` : 'COVERT'}</span>
              <span class="stamp stamp-sodium">AP ${combat.player.ap}/${combat.player.maxAp}</span>
              <span class="stamp stamp-bastion">Focus ${combat.player.focus}/${combat.player.maxFocus}</span>
            </div>
          </div>
          <div class="canvas-stage">
            <canvas id="tactical-grid-canvas" width="800" height="480" aria-label="10 by 6 urban tactical grid"></canvas>
          </div>
          <div class="action-deck">
            <button id="btn-tac-move" class="action-card ${uiState.mode === 'move' ? 'is-selected' : ''}" type="button">
              <span class="action-hotkey">[M] MOVE</span>
              <strong class="display" style="font-size:0.9rem;">Reposition / Cover</strong>
              <span class="dim" style="font-size:0.74rem;">1 AP (≤2 tiles) or 2 AP (≤4). Avoid hazards.</span>
            </button>
            ${actionList.map((a, idx) => `
              <button data-tac-action="${escapeHtml(a.id)}" class="action-card ${uiState.mode === 'action' && uiState.selectedActionId === a.id ? 'is-selected' : ''}" type="button" ${a.disabled || combat.player.ap < a.ap || combat.player.focus < a.focus ? 'disabled' : ''}>
                <span class="action-hotkey">[${idx + 1}] ${a.ap} AP · ${a.focus > 0 ? `${a.focus} FOC` : '0 FOC'} · ${a.noise.toUpperCase()}</span>
                <strong class="display" style="font-size:0.88rem;">${escapeHtml(a.label)}</strong>
                <span class="dim" style="font-size:0.73rem;">${escapeHtml(a.desc)}</span>
              </button>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; justify-content:space-between; flex-wrap:wrap;">
            <span class="dim mono" style="font-size:0.74rem;">Mode: ${uiState.mode === 'move' ? 'Click highlighted tile to move' : `Target: ${escapeHtml(selectedAction?.label || '')} (Range ${selectedAction?.range ?? 0})`}</span>
            <div style="display:flex; gap:8px;">
              <button id="btn-tac-extract" class="btn btn-ghost btn-sm" type="button">Extract</button>
              <button id="btn-tac-endturn" class="btn btn-primary btn-sm" type="button">[Space] End Turn</button>
            </div>
          </div>
        </div>
      </div>

      <aside class="tactical-right">
        <div class="plate plate-compact">
          <div class="plate-header"><h3>Operative Status</h3><span class="stamp">HP ${combat.player.hp}/${combat.player.maxHp}</span></div>
          ${meterHtml(combat.player.hp, combat.player.maxHp, 'is-clean')}
          <div class="stat-row"><span class="dim">Ballistic Armor</span><span class="mono">${combat.player.armor}%</span></div>
          <div class="stat-row"><span class="dim">Cover Shield</span><span class="mono">${combat.player.guard}</span></div>
          <div class="stat-row"><span class="dim">Tile Cover</span><span class="mono">${Math.round(getCoverReduction(combat.grid, combat.player.x, combat.player.y) * 100)}%</span></div>
        </div>

        <div class="plate plate-compact">
          <div class="plate-header"><h3>Hostiles</h3><span class="stamp stamp-crimson">${combat.enemies.filter((e) => !e.dead && !e.arrested).length} Active</span></div>
          ${combat.enemies.map((e) => `
            <div class="plate-inset" style="padding:8px 10px;">
              <div style="display:flex; justify-content:space-between; gap:6px; align-items:center;">
                <strong style="font-size:0.86rem;">${escapeHtml(e.name)}</strong>
                <span class="stamp ${e.dead ? '' : (e.arrested ? 'stamp-bastion' : 'stamp-crimson')}">${e.dead ? 'Down' : (e.arrested ? 'Detained' : `${e.hp}/${e.maxHp}`)}</span>
              </div>
              <div class="dim mono" style="font-size:0.7rem; margin-top:2px;">${escapeHtml(e.role)} · (${e.x},${e.y}) · Dmg ${e.damage} · Rng ${e.range}${e.stunned > 0 ? ' · STUNNED' : ''}</div>
            </div>
          `).join('')}
        </div>

        <div class="plate plate-compact">
          <div class="plate-header"><h3>Tactical Log</h3></div>
          <div class="log-feed">
            ${combat.log.slice(0, 12).map((l) => `<div class="log-entry is-${escapeHtml(l.kind || 'intel')}">${escapeHtml(l.text)}</div>`).join('')}
          </div>
        </div>
      </aside>
    </section>
  `;

  const canvas = container.querySelector('#tactical-grid-canvas');
  startTacticalCanvas(canvas, combat, uiState, actionList, actions);

  container.querySelector('#btn-tac-move')?.addEventListener('click', () => actions.onSetMode?.('move', null));
  container.querySelectorAll('[data-tac-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const aid = btn.getAttribute('data-tac-action');
      const def = actionList.find((x) => x.id === aid);
      if (def?.self) actions.onExecuteSelf?.(aid);
      else actions.onSetMode?.('action', aid);
    });
  });
  container.querySelector('#btn-tac-endturn')?.addEventListener('click', () => actions.onEndTurn?.());
  container.querySelector('#btn-tac-extract')?.addEventListener('click', () => actions.onExtract?.());
}

function startTacticalCanvas(canvas, combat, uiState, actionList, actions) {
  if (!canvas || typeof window === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 800;
  const H = 480;
  const cellW = W / GRID_COLS;
  const cellH = H / GRID_ROWS;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const selectedAction = actionList.find((a) => a.id === uiState.selectedActionId) || null;
  let hover = uiState.hoverTile || null;

  const toTile = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((clientX - r.left) / Math.max(1, r.width)) * GRID_COLS);
    const y = Math.floor(((clientY - r.top) / Math.max(1, r.height)) * GRID_ROWS);
    if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return null;
    return { x, y };
  };

  canvas.onmousemove = (e) => { hover = toTile(e.clientX, e.clientY); };
  canvas.onmouseleave = () => { hover = null; };
  canvas.onclick = (e) => {
    const t = toTile(e.clientX, e.clientY);
    if (t) actions.onClickTile?.(t.x, t.y);
  };

  const draw = (now) => {
    if (!document.body.contains(canvas)) {
      stopTacticalLoop();
      return;
    }
    const sec = now * 0.001;

    ctx.fillStyle = '#090c10';
    ctx.fillRect(0, 0, W, H);

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const px = x * cellW;
        const py = y * cellH;
        const tile = combat.grid[y][x];
        const dist = Math.abs(x - combat.player.x) + Math.abs(y - combat.player.y);

        // Surface tint
        ctx.fillStyle = tile === 'shadow'
          ? '#070a0d'
          : tile === 'hazard'
            ? 'rgba(184, 58, 45, 0.14)'
            : ((x + y) % 2 === 0 ? '#11161d' : '#0f141a');
        ctx.fillRect(px, py, cellW, cellH);

        // Reachable move or attack highlight
        if (uiState.mode === 'move' && tile !== 'high_cover' && dist >= 1 && dist <= 4 && combat.player.ap >= (dist <= 2 ? 1 : 2)) {
          ctx.fillStyle = 'rgba(216, 154, 56, 0.08)';
          ctx.fillRect(px + 1, py + 1, cellW - 2, cellH - 2);
        } else if (uiState.mode === 'action' && selectedAction && !selectedAction.self && dist <= selectedAction.range) {
          ctx.fillStyle = selectedAction.noise === 'loud'
            ? 'rgba(184, 58, 45, 0.12)'
            : 'rgba(60, 132, 153, 0.13)';
          ctx.fillRect(px + 1, py + 1, cellW - 2, cellH - 2);
        }

        // Cover geometry
        if (tile === 'high_cover') {
          ctx.fillStyle = '#252e3a';
          ctx.fillRect(px + 8, py + 8, cellW - 16, cellH - 16);
          ctx.strokeStyle = 'rgba(230, 225, 213, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 8, py + 8, cellW - 16, cellH - 16);
          ctx.fillStyle = 'rgba(230, 225, 213, 0.55)';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('WALL', px + cellW / 2, py + cellH / 2 + 3);
        } else if (tile === 'low_cover') {
          ctx.fillStyle = 'rgba(216, 154, 56, 0.18)';
          ctx.fillRect(px + 14, py + cellH * 0.62, cellW - 28, 12);
          ctx.fillStyle = 'rgba(239, 185, 92, 0.72)';
          ctx.font = '500 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('COVER 35%', px + cellW / 2, py + cellH - 8);
        } else if (tile === 'shadow') {
          ctx.fillStyle = 'rgba(100, 174, 196, 0.4)';
          ctx.font = '500 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SHADOW', px + cellW / 2, py + cellH - 8);
        } else if (tile === 'hazard') {
          ctx.fillStyle = 'rgba(220, 86, 70, 0.7)';
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('HAZARD', px + cellW / 2, py + cellH - 8);
        }

        // Hairline grid border
        ctx.strokeStyle = 'rgba(230, 225, 213, 0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, cellW, cellH);
      }
    }

    // Hover outline
    if (hover) {
      ctx.strokeStyle = '#efb95c';
      ctx.lineWidth = 2;
      ctx.strokeRect(hover.x * cellW + 2, hover.y * cellH + 2, cellW - 4, cellH - 4);
    }

    // Subtle rain pass
    ctx.strokeStyle = 'rgba(230, 225, 213, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 71 + sec * 32) % W);
      const ry = ((i * 113 + sec * 210) % H);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + 11);
    }
    ctx.stroke();

    // Player token
    const plx = combat.player.x * cellW + cellW / 2;
    const ply = combat.player.y * cellH + cellH / 2;
    ctx.fillStyle = combat.player.isBastion ? '#3c8499' : '#d89a38';
    ctx.beginPath();
    ctx.arc(plx, ply, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e6e1d5';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#090c10';
    ctx.font = '700 12px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU', plx, ply + 4);

    // Enemy tokens
    for (const en of combat.enemies) {
      if (en.dead || en.arrested) continue;
      const ex = en.x * cellW + cellW / 2;
      const ey = en.y * cellH + cellH / 2;
      ctx.fillStyle = en.stunned > 0 ? '#7b7569' : '#b83a2d';
      ctx.beginPath();
      ctx.arc(ex, ey, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b0d10';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#e6e1d5';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${en.hp}`, ex, ey + 3.5);
    }

    tacticalRafId = requestAnimationFrame(draw);
  };

  tacticalRafId = requestAnimationFrame(draw);
}
