import { REALMS } from '../data/realms.js';
import { getAffinity } from '../data/affinities.js';
import { computeAffinityInteraction } from '../engine/polarity.js';
import { getEffectiveStats } from '../engine/progression.js';
import {
  GRID_COLS,
  GRID_ROWS,
  TERRAIN_TYPES,
  getPlayerActionList,
  getReachableTiles,
  getValidTargets,
  getTileDomainStatus,
  canOpenDomain
} from '../engine/combat.js';
import { escapeHtml, getRealmBadgeStyle } from './utils.js';

let combatRafId = null;

export function stopCombatLoop() {
  if (combatRafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(combatRafId);
  }
  combatRafId = null;
}

function buildInspectorHtml(combat, uiState, actionsList) {
  const cp = combat.player;
  const stats = getEffectiveStats(combat.sourcePlayer);
  const hx = uiState.hoverTile?.x ?? cp.x;
  const hy = uiState.hoverTile?.y ?? cp.y;
  const tileId = combat.grid?.[hy]?.[hx] || 'stone';
  const tile = TERRAIN_TYPES[tileId] || TERRAIN_TYPES.stone;
  const domStatus = getTileDomainStatus(combat, hx, hy);
  const enemy = combat.enemies.find((e) => e.hp > 0 && e.x === hx && e.y === hy);
  const selectedAction = actionsList.find((a) => a.id === uiState.selectedActionId);

  let enemyHtml = '<div class="dim" style="font-size:0.86rem;">Hover any enemy token on the grid to inspect Aura Sense intent &amp; Realm Polarity.</div>';
  if (enemy) {
    const realm = REALMS[enemy.realm];
    const sigs = Object.keys(enemy.signatureMechanics || {});
    let polarityPreview = '';
    if (selectedAction && selectedAction.realm && selectedAction.realm !== 'neutral') {
      const pol = computeAffinityInteraction({
        attackerRealm: selectedAction.realm,
        attackerSecondaryRealm: selectedAction.secondaryRealm,
        attackerTier: stats.effectiveTierIndex,
        defenderRealm: enemy.realm,
        defenderTier: enemy.tierIndex,
        isHybrid: selectedAction.isHybrid
      });
      polarityPreview = `<div class="stamp ${pol.multiplier >= 1.2 ? 'stamp-oceanus' : pol.multiplier < 1 ? 'stamp-blood' : 'stamp-amber'}" style="margin-top:6px;">
        Polarity vs ${escapeHtml(selectedAction.name)}: ${pol.multiplier.toFixed(2)}× ${escapeHtml(pol.label || 'NEUTRAL')}
      </div>`;
    }

    const intentText = stats.auraSenseLevel >= 1 && enemy.intent
      ? `<strong>${escapeHtml(enemy.intent.name)}</strong> (${enemy.intent.estimatedDamage} est. dmg) — ${escapeHtml(enemy.intent.telegraphLabel)}`
      : 'Aura Sense unawakened (Tier 1 required to read telegraphs)';

    enemyHtml = `
      <div class="plate-sub">
        <div class="choice-card-top">
          <strong>${escapeHtml(enemy.name)}</strong>
          <span class="stamp" style="${getRealmBadgeStyle(enemy.realm)}">${escapeHtml(realm?.name || enemy.aspectLabel)} (T${enemy.tierIndex})</span>
        </div>
        <div class="mono dim" style="font-size:0.75rem; margin:4px 0;">
          HP ${enemy.hp}/${enemy.maxHp}${enemy.shield > 0 ? ` · Ward ${enemy.shield}` : ''} · ATK ${enemy.attack} · DEF ${enemy.defense}
        </div>
        <div class="badge-row" style="margin-bottom:6px;">
          ${(enemy.behaviors || []).map((b) => `<span class="stamp stamp-amber">${escapeHtml(b)}</span>`).join('')}
          ${enemy.phaseState === 'phased' ? `<span class="stamp stamp-oceanus">PHASED</span>` : ''}
          ${enemy.cauterizedTurns > 0 ? `<span class="stamp stamp-blood">CAUTERIZED</span>` : ''}
          ${enemy.adaptedStacks > 0 ? `<span class="stamp stamp-silver">CARAPACE ×${enemy.adaptedStacks} (${escapeHtml(enemy.lastDamageKey)})</span>` : ''}
        </div>
        <div style="font-size:0.86rem; color:var(--ink-secondary); margin-bottom:4px;">Intent: ${intentText}</div>
        ${sigs.length ? `<div class="mono dim" style="font-size:0.72rem;">Traits: ${escapeHtml(sigs.join(', '))}</div>` : ''}
        ${polarityPreview}
      </div>
    `;
  }

  const hasZenith = combat.sourcePlayer?.affinities?.some((a) => a.id === 'battle_zenith');
  const ascLvl = cp.ascendantLevel || 0;
  const masteredLvl = combat.sourcePlayer?.masteredAscendantLevel ?? 0;
  const ascLabel = cp.berserkerActive
    ? 'BERSERKER (2.50×)'
    : ascLvl > 0
    ? `State ${ascLvl} (${ascLvl === 1 ? '1.35×' : ascLvl === 2 ? '1.70×' : '2.20×'}${ascLvl <= masteredLvl ? ' · Mastered' : ' · Unmastered'})`
    : 'Inactive';

  return `
    <div class="combat-inspector-grid" style="margin-bottom:8px;">
      <div><strong>Turn:</strong> ${combat.turn}</div>
      <div><strong>AP:</strong> ${cp.ap} / ${cp.maxAp}</div>
      <div><strong>Ward Shield:</strong> ${cp.shield}</div>
      <div><strong>Mode:</strong> ${cp.airborne ? 'Flight' : 'Grounded'}${cp.sovereignActive ? ' · Sovereign' : ''}</div>
    </div>
    ${hasZenith ? `
      <div class="badge-row" style="margin-bottom:6px;">
        <span class="stamp stamp-amber">Escalation ${cp.escalation || 0}/25 (+${Math.min(100, (cp.escalation || 0) * 4)}%)</span>
        <span class="stamp ${ascLvl >= 3 || cp.berserkerActive ? 'stamp-blood' : ascLvl > 0 ? 'stamp-oceanus' : ''}">Ascendant: ${escapeHtml(ascLabel)}</span>
        ${(cp.pressureShellTurns || 0) > 0 ? `<span class="stamp stamp-amber">Pressure Shell (${cp.pressureShellTurns}t)</span>` : ''}
        ${cp.risingTideCharged ? `<span class="stamp stamp-verdant">Rising Tide +35% Ready</span>` : ''}
        ${cp.confluenceAscendantFree ? `<span class="stamp stamp-oceanus">Confluence Resonance</span>` : ''}
      </div>
    ` : ''}
    ${cp.tookProjectionDamageLastTurn ? `<div class="stamp stamp-blood" style="margin-bottom:8px;">Under Fire Last Turn — Domain Locked This Turn</div>` : ''}
    ${combat.playerDomain ? `<div class="stamp stamp-oceanus" style="margin-bottom:6px;">Your Domain: ${escapeHtml(combat.playerDomain.name)} @ (${combat.playerDomain.anchorX},${combat.playerDomain.anchorY}) r=${combat.playerDomain.radius}</div>` : ''}
    ${combat.enemyDomain ? `<div class="stamp stamp-blood" style="margin-bottom:6px;">Hostile Domain: ${escapeHtml(combat.enemyDomain.name)} @ (${combat.enemyDomain.anchorX},${combat.enemyDomain.anchorY}) r=${combat.enemyDomain.radius}</div>` : ''}

    <div class="plate-sub" style="margin-bottom:8px;">
      <div class="choice-card-top">
        <strong style="font-size:0.88rem;">Tile (${hx}, ${hy}): ${escapeHtml(tile.name)}</strong>
        ${domStatus !== 'none' ? `<span class="stamp ${domStatus === 'contested' ? 'stamp-amber' : domStatus === 'enemy' ? 'stamp-blood' : 'stamp-oceanus'}">${escapeHtml(domStatus.toUpperCase())}</span>` : ''}
      </div>
      <div class="dim" style="font-size:0.82rem;">${escapeHtml(tile.desc)}</div>
    </div>
    ${enemyHtml}
  `;
}

export function renderCombat(container, state, uiState, actions = {}) {
  stopCombatLoop();
  const combat = state.activeCombat;
  if (!combat) return;

  const cp = combat.player;
  const stats = getEffectiveStats(combat.sourcePlayer);
  const actionsList = getPlayerActionList(combat);
  const deckSkills = actionsList.filter((a) => !a.isItem);
  const beltItems = actionsList.filter((a) => a.isItem);

  const reachable = uiState.mode === 'move' ? getReachableTiles(combat) : [];
  const validTargets = uiState.mode === 'skill' && uiState.selectedActionId
    ? getValidTargets(combat, uiState.selectedActionId)
    : [];
  const selectedSkill = deckSkills.find((s) => s.id === uiState.selectedActionId) || beltItems.find((s) => s.id === uiState.selectedActionId);

  const canTrueDom = canOpenDomain(combat, { isFalseDomain: false });
  const canFalseDom = canOpenDomain(combat, { isFalseDomain: true });
  const isFalseMode = stats.effectiveTierIndex === 4;
  const domBtnCheck = combat.playerDomain
    ? { ok: true }
    : (isFalseMode ? canFalseDom : canTrueDom);

  const primaryAff = getAffinity(combat.sourcePlayer.affinities?.[0]?.id);
  const hasZenith = combat.sourcePlayer?.affinities?.some((a) => a.id === 'battle_zenith');
  const domLabel = combat.playerDomain
    ? 'Collapse Domain'
    : (isFalseMode ? 'Force False Domain (D)' : 'Open Domain (D)');

  container.innerHTML = `
    <section class="combat-layout">
      <div class="combat-left">
        <div class="canvas-stage">
          <canvas id="combat-canvas" width="860" height="516" aria-label="Tactical Combat Grid"></canvas>
          <div class="map-legend">
            <span>Blue Vent: +25% Affinity / +6 MP</span>
            <span>Crimson Crack: Slag (12 Dmg unless Flight)</span>
            <span>Crosshatch: Contested Domain Clash</span>
            <span>Dashed Arrow: Enemy Intent</span>
          </div>
        </div>

        <div class="plate action-bar">
          <div class="skill-deck">
            <button id="btn-mode-move" class="skill-btn ${uiState.mode === 'move' ? 'active' : ''}" type="button" ${(cp.ap || 0) < 1 || (cp.statuses?.root || 0) > 0 ? 'disabled' : ''}>
              <span class="skill-btn-name">[M] Move (${cp.airborne ? 'Flight' : 'Stride'})</span>
              <span class="skill-btn-meta">1 AP · Reach ${stats.moveRange + (cp.bonusMove || 0)} tiles</span>
            </button>

            ${deckSkills.map((sk, idx) => {
              const shortcut = idx < 8 ? `[${idx + 1}] ` : '';
              const debtRisk = sk.finalManaCost > cp.mana;
              const isSelected = uiState.mode === 'skill' && uiState.selectedActionId === sk.id;
              return `
                <button data-select-action="${escapeHtml(sk.id)}" class="skill-btn ${isSelected ? 'active' : ''}" type="button" title="${escapeHtml(sk.desc)}" ${(cp.ap || 0) < (sk.ap || 1) ? 'disabled' : ''}>
                  <span class="skill-btn-name" style="color:${REALMS[sk.realm]?.color || '#e6dfd1'};">${escapeHtml(shortcut + sk.name)}</span>
                  <span class="skill-btn-meta">
                    ${sk.ap} AP · ${sk.finalManaCost} MP${debtRisk ? ' (DEBT!)' : ''} · R${sk.range}${sk.aoe ? ` · AoE ${sk.aoe * 2 + 1}×${sk.aoe * 2 + 1}` : ''}
                  </span>
                </button>
              `;
            }).join('')}
          </div>

          ${beltItems.length > 0 ? `
            <div class="belt-bar">
              <span class="mono dim" style="font-size:0.72rem;">BELT (0 AP):</span>
              ${beltItems.map((it) => {
                const isSelected = uiState.mode === 'skill' && uiState.selectedActionId === it.id;
                return `
                  <button data-select-action="${escapeHtml(it.id)}" class="btn btn-sm ${isSelected ? 'btn-primary' : ''}" type="button" title="${escapeHtml(it.desc)}" ${it.disabled ? 'disabled' : ''}>
                    ${escapeHtml(it.name)} (×${it.qty})
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}

          <div class="stance-bar">
            <div class="stance-controls">
              <button id="btn-toggle-sovereign" class="btn btn-sm ${cp.sovereignActive ? 'btn-primary' : ''}" type="button" ${stats.effectiveTierIndex < 3 ? 'disabled' : ''} title="${escapeHtml(primaryAff?.sovereign?.releaseCommand || 'Unlocks at Tier 3')}">
                [S] Sovereign Form${cp.sovereignActive ? ' (ON)' : ''}
              </button>
              <button id="btn-toggle-flight" class="btn btn-sm ${cp.airborne ? 'btn-oceanus' : ''}" type="button" ${stats.effectiveTierIndex < 3 ? 'disabled' : ''}>
                [F] Flight${cp.airborne ? ' (AIR)' : ''}
              </button>
              ${hasZenith && stats.effectiveTierIndex >= 1 ? `
                <button id="btn-cycle-ascendant" class="btn btn-sm ${(cp.ascendantLevel || 0) >= 3 ? 'btn-danger' : (cp.ascendantLevel || 0) > 0 ? 'btn-primary' : ''}" type="button" title="Cycle Battle Zenith Ascendant State (1st/2nd Mastered · 3rd Unmastered)">
                  [A] Ascendant: ${(cp.ascendantLevel || 0) > 0 ? `State ${cp.ascendantLevel}` : 'Off'}
                </button>
              ` : ''}
              <button id="btn-domain-action" class="btn btn-sm ${combat.playerDomain ? 'btn-danger' : 'btn-oceanus'}" type="button" ${domBtnCheck.ok ? '' : 'disabled'} title="${escapeHtml(domBtnCheck.reason || '')}">
                ${escapeHtml(domLabel)}
              </button>
              ${!combat.isBossFight && !combat.isCoreExtraction ? `<button id="btn-retreat" class="btn btn-sm btn-ghost" type="button">Retreat</button>` : ''}
            </div>
            <button id="btn-end-turn" class="btn btn-primary" type="button">[Space] End Turn</button>
          </div>
          ${!domBtnCheck.ok && domBtnCheck.reason ? `<div class="dim" style="font-size:0.82rem;">Domain: ${escapeHtml(domBtnCheck.reason)}</div>` : ''}
        </div>
      </div>

      <aside class="combat-right">
        <div class="plate">
          <div class="plate-header" style="margin-bottom:10px;">
            <h2 style="font-size:1.08rem;">Tactical Telemetry</h2>
            <span class="stamp stamp-amber">${escapeHtml(combat.dungeonName)}</span>
          </div>
          <div id="combat-inspector">
            ${buildInspectorHtml(combat, uiState, actionsList)}
          </div>
        </div>

        <div class="plate">
          <div class="plate-header" style="margin-bottom:8px;">
            <h3 style="font-size:0.95rem;">Combat Ledger</h3>
            <span class="mono dim" style="font-size:0.72rem;">Turn ${combat.turn}</span>
          </div>
          <div id="combat-log-list" class="combat-log">
            ${(combat.log || []).map((entry) => `
              <div class="log-entry log-${escapeHtml(entry.type || 'system')}">
                <span class="mono dim" style="font-size:0.7rem;">[T${entry.turn}]</span> ${escapeHtml(entry.text)}
              </div>
            `).join('')}
          </div>
        </div>
      </aside>
    </section>
  `;

  // Auto-scroll log to bottom
  const logBox = container.querySelector('#combat-log-list');
  if (logBox) logBox.scrollTop = logBox.scrollHeight;

  const canvas = container.querySelector('#combat-canvas');
  const inspectorEl = container.querySelector('#combat-inspector');
  const TILE = 86;
  const LOGICAL_W = GRID_COLS * TILE;
  const LOGICAL_H = GRID_ROWS * TILE;

  if (canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    const reachableSet = new Set(reachable.map((t) => `${t.x},${t.y}`));
    const targetSet = new Set(validTargets.map((t) => `${t.x},${t.y}`));

    const drawGrid = (now) => {
      if (!document.body.contains(canvas)) {
        stopCombatLoop();
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const animT = now * 0.002;

      // 1. Stone floor + terrain tiles
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const px = x * TILE;
          const py = y * TILE;
          const tileId = combat.grid[y][x];
          const isAlt = (x + y) % 2 === 0;

          ctx.fillStyle = isAlt ? '#15181e' : '#13161b';
          ctx.fillRect(px, py, TILE, TILE);

          if (tileId === 'pillar') {
            ctx.fillStyle = '#272c35';
            ctx.fillRect(px + 10, py + 10, TILE - 20, TILE - 20);
            ctx.strokeStyle = '#4e5561';
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 12, py + 12, TILE - 24, TILE - 24);
          } else if (tileId === 'ley_vent') {
            ctx.fillStyle = 'rgba(62, 133, 153, 0.22)';
            ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = '#56a9bf';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(px + TILE / 2, py + TILE / 2, 16 + Math.sin(animT * 2) * 3, 0, Math.PI * 2);
            ctx.stroke();
          } else if (tileId === 'void_dead') {
            ctx.fillStyle = 'rgba(10, 12, 14, 0.8)';
            ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);
            ctx.strokeStyle = 'rgba(120, 130, 140, 0.45)';
            ctx.beginPath();
            ctx.moveTo(px + 14, py + 20); ctx.lineTo(px + 68, py + 62);
            ctx.moveTo(px + 68, py + 20); ctx.lineTo(px + 14, py + 62);
            ctx.stroke();
          } else if (tileId === 'water') {
            ctx.fillStyle = 'rgba(62, 133, 153, 0.34)';
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeStyle = 'rgba(100, 179, 199, 0.4)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(px + 16, py + 34); ctx.lineTo(px + 64, py + 34);
            ctx.moveTo(px + 24, py + 52); ctx.lineTo(px + 70, py + 52);
            ctx.stroke();
          } else if (tileId === 'slag') {
            ctx.fillStyle = 'rgba(191, 67, 55, 0.35)';
            ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = '#e28658';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(px + 14, py + 64); ctx.lineTo(px + 42, py + 40); ctx.lineTo(px + 70, py + 22);
            ctx.moveTo(px + 36, py + 22); ctx.lineTo(px + 52, py + 64);
            ctx.stroke();
          } else if (tileId === 'shadow') {
            ctx.fillStyle = 'rgba(7, 8, 10, 0.78)';
            ctx.beginPath();
            ctx.arc(px + TILE / 2, py + TILE / 2, 28, 0, Math.PI * 2);
            ctx.fill();
          } else if (tileId === 'silk_web') {
            ctx.strokeStyle = 'rgba(207, 216, 224, 0.48)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px + 8, py + 8); ctx.lineTo(px + TILE - 8, py + TILE - 8);
            ctx.moveTo(px + TILE - 8, py + 8); ctx.lineTo(px + 8, py + TILE - 8);
            ctx.moveTo(px + TILE / 2, py + 6); ctx.lineTo(px + TILE / 2, py + TILE - 6);
            ctx.stroke();
          }

          // Domain Tile Tints & Contested Crosshatch
          const domState = getTileDomainStatus(combat, x, y);
          if (domState === 'player') {
            ctx.fillStyle = 'rgba(200, 150, 67, 0.14)';
            ctx.fillRect(px, py, TILE, TILE);
          } else if (domState === 'enemy') {
            ctx.fillStyle = 'rgba(191, 67, 55, 0.15)';
            ctx.fillRect(px, py, TILE, TILE);
          } else if (domState === 'contested') {
            ctx.fillStyle = 'rgba(226, 134, 88, 0.22)';
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeStyle = 'rgba(226, 182, 102, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px + 8, py + TILE - 8); ctx.lineTo(px + TILE - 8, py + 8);
            ctx.moveTo(px + 8, py + 28); ctx.lineTo(px + 28, py + 8);
            ctx.moveTo(px + TILE - 28, py + TILE - 8); ctx.lineTo(px + TILE - 8, py + TILE - 28);
            ctx.stroke();
          }

          // Tile hairline border
          ctx.strokeStyle = 'rgba(230, 223, 209, 0.08)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, TILE, TILE);

          // Move / Target overlays
          const key = `${x},${y}`;
          if (reachableSet.has(key)) {
            ctx.fillStyle = 'rgba(100, 179, 199, 0.16)';
            ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
            ctx.strokeStyle = 'rgba(100, 179, 199, 0.55)';
            ctx.strokeRect(px + 4, py + 4, TILE - 8, TILE - 8);
          }
          if (targetSet.has(key)) {
            ctx.fillStyle = 'rgba(226, 182, 102, 0.18)';
            ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
            ctx.strokeStyle = '#e2b666';
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 4, py + 4, TILE - 8, TILE - 8);
          }

          // AoE preview under cursor
          if (uiState.hoverTile && selectedSkill && (selectedSkill.aoe || 0) > 0) {
            const hx = uiState.hoverTile.x;
            const hy = uiState.hoverTile.y;
            if (targetSet.has(`${hx},${hy}`)) {
              const dist = Math.max(Math.abs(x - hx), Math.abs(y - hy));
              if (dist <= selectedSkill.aoe) {
                ctx.fillStyle = 'rgba(217, 91, 69, 0.22)';
                ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
              }
            }
          }

          if (uiState.hoverTile && uiState.hoverTile.x === x && uiState.hoverTile.y === y) {
            ctx.strokeStyle = '#f8f2e4';
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
          }
        }
      }

      // 2. Center-Anchored Domain Perimeter Rings
      const drawDomainRing = (dom, isEnemy) => {
        if (!dom || (dom.radius || 0) <= 0) return;
        const cx = (dom.anchorX + 0.5) * TILE;
        const cy = (dom.anchorY + 0.5) * TILE;
        const radPx = (dom.radius + 0.3) * TILE;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(isEnemy ? -animT * 0.25 : animT * 0.25);
        ctx.strokeStyle = dom.color || (isEnemy ? '#bf4337' : '#e2b666');
        ctx.lineWidth = 2.4;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, radPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Anchor pin
        ctx.fillStyle = dom.color || '#e2b666';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      };

      drawDomainRing(combat.playerDomain, false);
      drawDomainRing(combat.enemyDomain, true);

      // 3. Aura Sense Telegraph Arrows (Tier 1+)
      if (stats.auraSenseLevel >= 1) {
        const pxCenter = (cp.x + 0.5) * TILE;
        const pyCenter = (cp.y + 0.5) * TILE;
        for (const e of combat.enemies) {
          if (e.hp <= 0 || !e.intent || (e.intent.estimatedDamage || 0) <= 0) continue;
          const ex = (e.x + 0.5) * TILE;
          const ey = (e.y + 0.5) * TILE;
          const angle = Math.atan2(pyCenter - ey, pxCenter - ex);
          const endX = ex + Math.cos(angle) * 44;
          const endY = ey + Math.sin(angle) * 44;

          ctx.save();
          ctx.strokeStyle = 'rgba(217, 91, 69, 0.78)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Living Enemy Tokens
      for (const e of combat.enemies) {
        if (e.hp <= 0) continue;
        const cx = (e.x + 0.5) * TILE;
        const cy = (e.y + 0.5) * TILE;
        const rColor = REALMS[e.realm]?.color || '#aba292';

        ctx.save();
        if (e.phaseState === 'phased') ctx.globalAlpha = 0.48;

        // Drop shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 20, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Token body
        ctx.fillStyle = '#1b1f26';
        ctx.strokeStyle = rColor;
        ctx.lineWidth = e.isBoss ? 3.2 : 2;
        ctx.beginPath();
        ctx.arc(cx, cy - 2, e.isBoss ? 25 : 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Monogram
        ctx.fillStyle = '#e6dfd1';
        ctx.font = '700 13px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(e.name.slice(0, 3).toUpperCase(), cx, cy + 3);

        // Enemy HP bar
        const barW = 54;
        const hpRatio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.fillStyle = '#090b0e';
        ctx.fillRect(cx - barW / 2, cy + 24, barW, 6);
        ctx.fillStyle = e.isBoss ? '#d95b45' : '#b34031';
        ctx.fillRect(cx - barW / 2, cy + 24, barW * hpRatio, 6);

        if ((e.shield || 0) > 0) {
          ctx.fillStyle = '#dcb05a';
          ctx.fillRect(cx - barW / 2, cy + 21, barW * Math.min(1, e.shield / e.maxHp), 3);
        }

        // Rank & status tag
        ctx.fillStyle = '#aba292';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`${e.rank} ${e.hp}`, cx, cy - 30);
        ctx.restore();
      }

      // 5. Player Token
      {
        const cx = (cp.x + 0.5) * TILE;
        const baseCy = (cp.y + 0.5) * TILE;
        const floatY = cp.airborne ? baseCy - 10 + Math.sin(animT * 3) * 2.5 : baseCy - 2;
        const pAff = getAffinity(combat.sourcePlayer.affinities?.[0]?.id);
        const pColor = REALMS[pAff?.realm]?.color || '#e2b666';

        // Shadow on floor
        ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        ctx.beginPath();
        ctx.ellipse(cx, baseCy + 20, cp.airborne ? 16 : 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        if (cp.sovereignActive) {
          ctx.save();
          ctx.translate(cx, floatY);
          ctx.rotate(animT * 0.9);
          ctx.strokeStyle = '#e2b666';
          ctx.lineWidth = 2;
          ctx.strokeRect(-24, -24, 48, 48);
          ctx.restore();
        }

        if ((cp.ascendantLevel || 0) > 0 || cp.berserkerActive) {
          ctx.save();
          ctx.translate(cx, floatY);
          const lvl = cp.berserkerActive ? 3 : cp.ascendantLevel;
          ctx.strokeStyle = lvl >= 3 ? '#d95b45' : '#c76f43';
          ctx.lineWidth = lvl >= 2 ? 2.4 : 1.6;
          const spikes = 6 + lvl * 2;
          ctx.beginPath();
          for (let i = 0; i <= spikes; i++) {
            const ang = (i / spikes) * Math.PI * 2 + animT * 2.2;
            const r = 27 + (i % 2 === 0 ? 5 + lvl * 1.5 : -2);
            const rx = Math.cos(ang) * r;
            const ry = Math.sin(ang) * r;
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = '#202630';
        ctx.strokeStyle = pColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, floatY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8f2e4';
        ctx.font = '700 13px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(combat.sourcePlayer.name.slice(0, 2).toUpperCase(), cx, floatY + 4);

        const barW = 54;
        const hpRatio = Math.max(0, Math.min(1, cp.hp / Math.max(1, cp.maxHp)));
        ctx.fillStyle = '#090b0e';
        ctx.fillRect(cx - barW / 2, baseCy + 24, barW, 6);
        ctx.fillStyle = '#70a880';
        ctx.fillRect(cx - barW / 2, baseCy + 24, barW * hpRatio, 6);
        if ((cp.shield || 0) > 0) {
          ctx.fillStyle = '#dcb05a';
          ctx.fillRect(cx - barW / 2, baseCy + 20, barW * Math.min(1, cp.shield / cp.maxHp), 3);
        }
        ctx.textAlign = 'left';
      }

      // 6. Floating VFX & Combat Numbers (stagger stacked labels cleanly)
      const cutoff = Date.now() - 1200;
      combat.vfxQueue = (combat.vfxQueue || []).filter((v) => (v.createdAt || 0) >= cutoff);
      const laneCounts = new Map();
      for (const v of combat.vfxQueue) {
        const key = `${v.x},${v.y}`;
        const lane = laneCounts.get(key) || 0;
        laneCounts.set(key, lane + 1);
        const age = Math.max(0, Math.min(1, (Date.now() - (v.createdAt || Date.now())) / 1200));
        const vx = Math.max(75, Math.min(LOGICAL_W - 75, (v.x + 0.5) * TILE));
        const vy = Math.max(24, (v.y + 0.5) * TILE - 38 - lane * 16 - age * 20);
        ctx.save();
        ctx.globalAlpha = 1 - age * 0.9;
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(9, 11, 14, 0.92)';
        ctx.strokeText(v.text || v.kind.toUpperCase(), vx, vy);
        ctx.fillStyle = v.color || '#e2b666';
        ctx.fillText(v.text || v.kind.toUpperCase(), vx, vy);
        ctx.restore();
      }

      combatRafId = requestAnimationFrame(drawGrid);
    };

    combatRafId = requestAnimationFrame(drawGrid);

    const getTileFromPointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const tx = Math.floor((((clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W) / TILE);
      const ty = Math.floor((((clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H) / TILE);
      if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_ROWS) return null;
      return { x: tx, y: ty };
    };

    canvas.addEventListener('mousemove', (e) => {
      const tile = getTileFromPointer(e.clientX, e.clientY);
      if (!tile) return;
      if (!uiState.hoverTile || uiState.hoverTile.x !== tile.x || uiState.hoverTile.y !== tile.y) {
        uiState.hoverTile = tile;
        if (inspectorEl) inspectorEl.innerHTML = buildInspectorHtml(combat, uiState, actionsList);
      }
      const key = `${tile.x},${tile.y}`;
      canvas.style.cursor = reachableSet.has(key) || targetSet.has(key) ? 'pointer' : 'default';
    });

    canvas.addEventListener('click', (e) => {
      const tile = getTileFromPointer(e.clientX, e.clientY);
      if (tile) actions.onTileClick?.(tile.x, tile.y);
    });
  }

  container.querySelector('#btn-mode-move')?.addEventListener('click', () => actions.onSelectMode?.('move', null));

  container.querySelectorAll('[data-select-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.onSelectMode?.('skill', btn.getAttribute('data-select-action'));
    });
  });

  container.querySelector('#btn-toggle-sovereign')?.addEventListener('click', () => actions.onToggleSovereign?.());
  container.querySelector('#btn-toggle-flight')?.addEventListener('click', () => actions.onToggleFlight?.());
  container.querySelector('#btn-cycle-ascendant')?.addEventListener('click', () => actions.onCycleAscendant?.());
  container.querySelector('#btn-domain-action')?.addEventListener('click', () => actions.onDomainAction?.());
  container.querySelector('#btn-retreat')?.addEventListener('click', () => actions.onRetreat?.());
  container.querySelector('#btn-end-turn')?.addEventListener('click', () => actions.onEndTurn?.());
}
