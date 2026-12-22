import { DISTRICTS, TRANSIT_LINKS } from '../data/geography.js';
import { getSyndicate } from '../data/factions.js';

let mapRafId = null;

export function stopCityMapLoop() {
  if (mapRafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(mapRafId);
  }
  mapRafId = null;
}

export function mountCityMap(canvas, state, { onSelectDistrict } = {}) {
  stopCityMapLoop();
  if (!canvas || typeof window === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const LOGICAL_W = 860;
  const LOGICAL_H = 540;
  let hoveredId = null;

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const hitTest = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_W / Math.max(1, rect.width);
    const scaleY = LOGICAL_H / Math.max(1, rect.height);
    const mx = (clientX - rect.left) * scaleX;
    const my = (clientY - rect.top) * scaleY;
    let best = null;
    let bestDist = 28;
    for (const d of DISTRICTS) {
      const dx = d.x * LOGICAL_W - mx;
      const dy = d.y * LOGICAL_H - my;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = d.id;
      }
    }
    return best;
  };

  canvas.onmousemove = (e) => {
    const hit = hitTest(e.clientX, e.clientY);
    hoveredId = hit;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  };
  canvas.onmouseleave = () => { hoveredId = null; };
  canvas.onclick = (e) => {
    const hit = hitTest(e.clientX, e.clientY);
    if (hit && onSelectDistrict) onSelectDistrict(hit);
  };

  const draw = (now) => {
    if (!document.body.contains(canvas)) {
      stopCityMapLoop();
      return;
    }
    const t = now * 0.001;

    // Dark topographic estuary background
    ctx.fillStyle = '#090c10';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle landmass silhouette vs estuary channel
    const waterGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    waterGrad.addColorStop(0, '#0c131a');
    waterGrad.addColorStop(1, '#070a0e');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_H * 0.65);
    ctx.quadraticCurveTo(LOGICAL_W * 0.19, LOGICAL_H * 0.72, LOGICAL_W * 0.28, LOGICAL_H * 0.90);
    ctx.lineTo(LOGICAL_W * 0.56, LOGICAL_H);
    ctx.lineTo(0, LOGICAL_H);
    ctx.closePath();
    ctx.fill();

    // West estuary river channel
    ctx.strokeStyle = 'rgba(60, 132, 153, 0.22)';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(LOGICAL_W * 0.02, LOGICAL_H * 0.22);
    ctx.bezierCurveTo(LOGICAL_W * 0.08, LOGICAL_H * 0.55, LOGICAL_W * 0.04, LOGICAL_H * 0.78, LOGICAL_W * 0.34, LOGICAL_H * 0.96);
    ctx.stroke();

    // Borough labels (subtle cartographic watermark)
    ctx.font = '700 13px "Barlow Condensed", sans-serif';
    ctx.fillStyle = 'rgba(230, 225, 213, 0.15)';
    ctx.textAlign = 'center';
    ctx.fillText('WEST BOROUGHS', LOGICAL_W * 0.18, LOGICAL_H * 0.14);
    ctx.fillText('NORTH BOROUGHS', LOGICAL_W * 0.46, LOGICAL_H * 0.09);
    ctx.fillText('EAST BOROUGHS', LOGICAL_W * 0.79, LOGICAL_H * 0.16);
    ctx.fillText('CENTRAL', LOGICAL_W * 0.51, LOGICAL_H * 0.44);
    ctx.fillText('SOUTH BOROUGHS', LOGICAL_W * 0.52, LOGICAL_H * 0.95);

    // Transit & Undercity links
    for (const link of TRANSIT_LINKS) {
      const a = DISTRICTS.find((d) => d.id === link.from);
      const b = DISTRICTS.find((d) => d.id === link.to);
      if (!a || !b) continue;
      ctx.save();
      if (link.kind === 'tunnel') {
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(216, 154, 56, 0.24)';
        ctx.lineWidth = 1.4;
      } else if (link.kind === 'sea') {
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = 'rgba(100, 174, 196, 0.36)';
        ctx.lineWidth = 1.8;
      } else {
        ctx.strokeStyle = 'rgba(230, 225, 213, 0.12)';
        ctx.lineWidth = 1.2;
      }
      ctx.beginPath();
      ctx.moveTo(a.x * LOGICAL_W, a.y * LOGICAL_H);
      ctx.lineTo(b.x * LOGICAL_W, b.y * LOGICAL_H);
      ctx.stroke();
      ctx.restore();
    }

    // District nodes
    const portOpen = (state.portWindowNights || 0) > 0;
    for (const d of DISTRICTS) {
      const ds = state.districts?.[d.id] || { control: 0, assets: [] };
      const syn = getSyndicate(d.dominantFactionId);
      const px = d.x * LOGICAL_W;
      const py = d.y * LOGICAL_H;
      const isSelected = state.selectedDistrictId === d.id;
      const isHover = hoveredId === d.id;
      const radius = isSelected ? 13 : (isHover ? 11.5 : 9.5);

      // Port inspection window pulse
      if (portOpen && d.portAccess) {
        const pulse = 15 + Math.sin(t * 3.5) * 4;
        ctx.strokeStyle = 'rgba(239, 185, 92, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Selection ring
      if (isSelected || isHover) {
        ctx.strokeStyle = isSelected ? '#efb95c' : 'rgba(230, 225, 213, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, radius + 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Base node fill: reflects player control vs syndicate
      ctx.fillStyle = ds.control >= 50
        ? (state.player.originId === 'iron_bastion' ? '#3c8499' : '#d89a38')
        : (syn?.color || '#5e666e');
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#07090b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Owned asset dots
      const assetCount = ds.assets?.length || 0;
      for (let i = 0; i < assetCount; i++) {
        ctx.fillStyle = '#e6e1d5';
        ctx.beginPath();
        ctx.arc(px - 6 + i * 6, py + radius + 5, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // District label plate
      ctx.font = `${isSelected ? '700' : '600'} 12px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = isSelected ? '#efb95c' : '#e6e1d5';
      ctx.fillText(d.name.toUpperCase(), px, py - radius - 8);

      if (ds.control > 0) {
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(230, 225, 213, 0.72)';
        ctx.fillText(`${ds.control}%`, px, py + 3.5);
      }
    }

    // Legend bar inside bottom-left
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(230, 225, 213, 0.6)';
    ctx.fillText('SOLID: MAGLEV/BRIDGE   DASH AMBER: UNDERCITY TUNNEL   DASH STEEL: SHIPPING LANE', 16, LOGICAL_H - 12);

    mapRafId = requestAnimationFrame(draw);
  };

  mapRafId = requestAnimationFrame(draw);
}
