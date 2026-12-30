import { getDungeon } from '../data/dungeons.js';
import { MONSTERS } from '../data/monsters.js';
import { canEnterNode } from '../engine/dungeonGen.js';
import { escapeHtml } from './utils.js';

let mapRafId = null;

export function stopDungeonMapLoop() {
  if (mapRafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(mapRafId);
  }
  mapRafId = null;
}

function drawRoomGlyph(ctx, type, x, y, stroke) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = 1.8;

  if (type === 'entry') {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9);
    ctx.stroke();
  } else if (type === 'combat') {
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 7); ctx.lineTo(x + 7, y - 7);
    ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7);
    ctx.stroke();
  } else if (type === 'subchamber') {
    ctx.strokeRect(x - 7, y - 5, 14, 10);
    ctx.beginPath();
    ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y);
    ctx.stroke();
  } else if (type === 'puzzle') {
    ctx.beginPath();
    ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y);
    ctx.closePath();
    ctx.stroke();
  } else if (type === 'safe_room') {
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x + 6, y + 6);
    ctx.lineTo(x - 6, y + 6);
    ctx.closePath();
    ctx.stroke();
  } else if (type === 'void_space') {
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'boss') {
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 5); ctx.lineTo(x - 6, y - 6); ctx.lineTo(x, y - 1);
    ctx.lineTo(x + 6, y - 6); ctx.lineTo(x + 8, y + 5); ctx.closePath();
    ctx.stroke();
  } else if (type === 'descent') {
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 6); ctx.lineTo(x - 1, y - 6); ctx.lineTo(x - 1, y);
    ctx.lineTo(x + 5, y); ctx.lineTo(x + 5, y + 6); ctx.lineTo(x + 9, y + 6);
    ctx.stroke();
  } else if (type === 'core_chamber') {
    ctx.beginPath();
    ctx.moveTo(x, y - 9); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 7, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function formatNodeDetails(node) {
  if (!node) return '<div class="dim">Hover or click any surveyed chamber on the chart.</div>';
  const monsterNames = (node.monsterIds || []).map((id) => MONSTERS[id]?.name || id);
  const tags = [];
  if (node.cleared) tags.push('<span class="stamp stamp-verdant">CLEARED</span>');
  else if (node.locked) tags.push('<span class="stamp">LOCKED</span>');
  else tags.push('<span class="stamp stamp-amber">REACHABLE</span>');

  if (node.mutated) tags.push('<span class="stamp stamp-blood">CONFLUENCE MUTATED</span>');
  if (node.echoVariant) tags.push('<span class="stamp stamp-oceanus">ECHO ZONE</span>');
  if (node.type === 'void_space') tags.push('<span class="stamp stamp-amber">VOID CACHE</span>');

  return `
    <div class="plate-sub">
      <div class="choice-card-top">
        <strong>${escapeHtml(node.label)}</strong>
        <span class="mono dim">${escapeHtml(node.type.toUpperCase())}</span>
      </div>
      <div class="badge-row" style="margin:6px 0;">${tags.join('')}</div>
      ${monsterNames.length > 0 ? `<div class="muted" style="font-size:0.9rem;">Hostiles: ${escapeHtml(monsterNames.join(', '))}</div>` : ''}
      ${node.type === 'safe_room' ? `<div class="muted" style="font-size:0.88rem;">Sealed shelter stone. Rest, channel mana, or prepare a Ward Rune.</div>` : ''}
      ${node.type === 'puzzle' ? `<div class="muted" style="font-size:0.88rem;">Pre-Collapse mechanism guarding resource caches.</div>` : ''}
      ${node.type === 'void_space' ? `<div class="muted" style="font-size:0.88rem;">Fractured seam outside normal dungeon geometry holding lost valuables.</div>` : ''}
      ${node.type === 'descent' ? `<div class="muted" style="font-size:0.88rem;">Heavy stairwell descending toward the next survey depth.</div>` : ''}
      ${node.type === 'core_chamber' ? `<div class="muted" style="font-size:0.88rem;">The living heart of the dungeon — guarded and volatile.</div>` : ''}
    </div>
  `;
}

export function renderDungeonMap(container, state, actions = {}) {
  stopDungeonMapLoop();
  const run = state.activeDungeon;
  if (!run || !run.floorMap) return;

  const dungeon = getDungeon(run.dungeonId);
  const floor = run.floorMap;
  const visibleNodes = floor.nodes.filter((n) => !n.hidden);
  const enterableNodes = visibleNodes.filter((n) => canEnterNode(floor, n.id) && (!n.cleared || n.type === 'descent' || n.type === 'core_chamber'));
  let hoveredNodeId = floor.currentNodeId;

  container.innerHTML = `
    <section class="dungeon-layout">
      <div class="canvas-stage">
        <canvas id="dungeon-map-canvas" width="820" height="480" aria-label="Dungeon Survey Map"></canvas>
        <div class="map-legend">
          <span>Amber Ring: Reachable Chamber</span>
          <span>Green Check: Cleared</span>
          <span>Hollow Circle: Current Position</span>
          <span>Click any lit chamber or use Quick Travel →</span>
        </div>
      </div>

      <aside class="plate" style="display:flex; flex-direction:column; gap:12px;">
        <div class="plate-header" style="margin-bottom:0;">
          <div>
            <div class="mono dim" style="font-size:0.72rem;">${escapeHtml(dungeon.grade.toUpperCase())} GRADE · ${escapeHtml(dungeon.location)}</div>
            <h2 style="font-size:1.2rem;">${escapeHtml(dungeon.name)}</h2>
          </div>
          <span class="stamp stamp-amber">Step ${run.currentStep + 1} / ${run.totalSteps}</span>
        </div>

        <div class="badge-row">
          <span class="stamp stamp-oceanus">Canon Floor ${floor.canonFloorNumber} / ${dungeon.totalCanonFloors}</span>
          ${floor.isConfluence ? `<span class="stamp stamp-amber">CONFLUENCE</span>` : ''}
          ${floor.isEchoFloor ? `<span class="stamp stamp-blood">ECHO FLOOR</span>` : ''}
          ${floor.isHighVariance ? `<span class="stamp">HIGH VARIANCE</span>` : ''}
        </div>

        <div id="dungeon-room-dossier">
          ${formatNodeDetails(floor.nodes.find((n) => n.id === hoveredNodeId))}
        </div>

        <div>
          <div class="mono dim" style="font-size:0.72rem; margin-bottom:6px;">SURVEYED ROUTES</div>
          <div class="form-grid">
            ${enterableNodes.map((n) => `
              <button id="btn-node-${escapeHtml(n.id)}" data-enter-node="${escapeHtml(n.id)}" class="btn ${n.type === 'boss' || n.type === 'core_chamber' ? 'btn-danger' : 'btn-primary'}" type="button">
                Enter ${escapeHtml(n.label)}${n.mutated ? ' [MUTATED]' : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <div style="margin-top:auto; padding-top:8px; border-top:1px solid var(--line-subtle);">
          <button id="btn-leave-dungeon" class="btn btn-ghost" style="width:100%;" type="button">
            Abandon Expedition &amp; Return to Aethelburg
          </button>
        </div>
      </aside>
    </section>
  `;

  const canvas = container.querySelector('#dungeon-map-canvas');
  const dossierEl = container.querySelector('#dungeon-room-dossier');
  const LOGICAL_W = 820;
  const LOGICAL_H = 480;

  if (canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    const getPos = (n) => ({
      px: Math.round(n.x * LOGICAL_W),
      py: Math.round(62 + n.y * (LOGICAL_H - 96))
    });

    const nodeById = new Map(floor.nodes.map((n) => [n.id, n]));

    const draw = (now) => {
      if (!document.body.contains(canvas)) {
        stopDungeonMapLoop();
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = now * 0.003;

      // Chart paper / dark obsidian plate
      ctx.fillStyle = '#111419';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle architectural survey frame
      ctx.strokeStyle = 'rgba(200, 150, 67, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(12, 12, LOGICAL_W - 24, LOGICAL_H - 24);

      // Banner title
      ctx.fillStyle = '#c89643';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(`CARTOGRAPHIC SURVEY · ${dungeon.name.toUpperCase()} · FLOOR ${floor.canonFloorNumber}/${dungeon.totalCanonFloors}`, 24, 34);

      // Brass compass rose at bottom-left
      ctx.save();
      ctx.translate(48, LOGICAL_H - 44);
      ctx.strokeStyle = 'rgba(200, 150, 67, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.moveTo(-22, 0); ctx.lineTo(22, 0);
      ctx.moveTo(0, -22); ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();

      // Edges
      for (const edge of floor.edges) {
        const from = nodeById.get(edge.from);
        const to = nodeById.get(edge.to);
        if (!from || !to || from.hidden || to.hidden) continue;
        const p1 = getPos(from);
        const p2 = getPos(to);
        const activeEdge = !to.locked;

        ctx.save();
        ctx.strokeStyle = activeEdge ? 'rgba(226, 182, 102, 0.55)' : 'rgba(171, 162, 146, 0.18)';
        ctx.lineWidth = activeEdge ? 2.2 : 1.3;
        if (!activeEdge) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        const midX = (p1.px + p2.px) * 0.5;
        ctx.bezierCurveTo(midX, p1.py, midX, p2.py, p2.px, p2.py);
        ctx.stroke();
        ctx.restore();
      }

      // Nodes
      for (const node of visibleNodes) {
        const { px, py } = getPos(node);
        const enterable = canEnterNode(floor, node.id) && (!node.cleared || node.type === 'descent' || node.type === 'core_chamber');
        const isCurrent = floor.currentNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const r = node.type === 'boss' || node.type === 'core_chamber' ? 24 : 20;

        if (enterable) {
          const pulse = 5 + Math.sin(t * 1.4) * 2.5;
          ctx.strokeStyle = 'rgba(226, 182, 102, 0.52)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, r + pulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = node.cleared
          ? '#1a2620'
          : enterable
          ? '#241e14'
          : '#16191f';
        ctx.strokeStyle = isHovered
          ? '#f8f2e4'
          : node.cleared
          ? '#70a880'
          : enterable
          ? '#e2b666'
          : 'rgba(171, 162, 146, 0.28)';
        ctx.lineWidth = isCurrent || isHovered ? 2.6 : 1.6;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const glyphColor = node.cleared
          ? '#70a880'
          : enterable
          ? '#e2b666'
          : node.type === 'void_space'
          ? '#64b3c7'
          : '#8a8275';
        drawRoomGlyph(ctx, node.type, px, py, glyphColor);

        // Node label
        ctx.fillStyle = node.locked ? '#70695e' : '#e6dfd1';
        ctx.font = '500 11px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(node.label, px, py + r + 15);

        if (node.mutated) {
          ctx.fillStyle = '#d95b45';
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillText('MUTATED', px, py - r - 7);
        }
        ctx.textAlign = 'left';
      }

      mapRafId = requestAnimationFrame(draw);
    };

    mapRafId = requestAnimationFrame(draw);

    const hitTest = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const sx = ((clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W;
      const sy = ((clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H;
      for (const node of visibleNodes) {
        const { px, py } = getPos(node);
        if (Math.hypot(sx - px, sy - py) <= 28) return node;
      }
      return null;
    };

    canvas.addEventListener('mousemove', (e) => {
      const hit = hitTest(e.clientX, e.clientY);
      const nextId = hit ? hit.id : floor.currentNodeId;
      if (nextId !== hoveredNodeId) {
        hoveredNodeId = nextId;
        if (dossierEl) dossierEl.innerHTML = formatNodeDetails(floor.nodes.find((n) => n.id === hoveredNodeId));
      }
      canvas.style.cursor = hit && canEnterNode(floor, hit.id) ? 'pointer' : 'default';
    });

    canvas.addEventListener('click', (e) => {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit && canEnterNode(floor, hit.id)) {
        actions.onEnterNode?.(hit.id);
      }
    });
  }

  container.querySelectorAll('[data-enter-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.onEnterNode?.(btn.getAttribute('data-enter-node'));
    });
  });

  container.querySelector('#btn-leave-dungeon')?.addEventListener('click', () => {
    actions.onLeaveDungeon?.();
  });
}
