import { REALMS, REALM_ORDER } from '../data/realms.js';
import { RACES, ORIGINS, JOBS } from '../data/racesAndJobs.js';
import { getAffinitiesByRealm, getAffinity } from '../data/affinities.js';
import { getRealmRelation } from '../engine/polarity.js';
import { createNewPlayer } from '../engine/state.js';
import { getEffectiveStats } from '../engine/progression.js';
import { formatCurrency } from '../data/items.js';
import { escapeHtml, getRealmBadgeStyle } from './utils.js';

const CANON_NAMES = [
  'Vaelen Cross',
  'Kaelen Thorne',
  'Seraphina Vance',
  'Orin Ashmark',
  'Talia Reed',
  'Dorian Kestrel',
  'Maren Voss',
  'Caelum Rook'
];

function buildRealmWheelSvg(selectedRealmId) {
  const cx = 180;
  const cy = 180;
  const radius = 114;
  const coords = {};

  REALM_ORDER.forEach((realmId, idx) => {
    const angle = -Math.PI / 2 + (idx / REALM_ORDER.length) * Math.PI * 2;
    coords[realmId] = {
      x: Number((cx + Math.cos(angle) * radius).toFixed(1)),
      y: Number((cy + Math.sin(angle) * radius).toFixed(1))
    };
  });

  const chords = [];
  for (const otherId of REALM_ORDER) {
    if (otherId === selectedRealmId) continue;
    const rel = getRealmRelation(selectedRealmId, otherId);
    if (rel === 'neutral') continue;
    const p1 = coords[selectedRealmId];
    const p2 = coords[otherId];
    let stroke = '#dcb05a';
    let dash = '2 4';
    let width = 2;
    if (rel === 'opposition') {
      stroke = '#d95b45';
      dash = '6 4';
      width = 2.4;
    } else if (rel === 'synergy') {
      stroke = '#64b3c7';
      dash = '';
      width = 2.6;
    }
    chords.push(
      `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="0.88" />`
    );
  }

  const nodes = REALM_ORDER.map((realmId) => {
    const realm = REALMS[realmId];
    const { x, y } = coords[realmId];
    const isSelected = realmId === selectedRealmId;
    const rel = getRealmRelation(selectedRealmId, realmId);
    const ringColor = isSelected ? '#f8f2e4' : realm.color;
    return `
      <g class="realm-node-btn" data-wheel-realm="${escapeHtml(realmId)}" role="button" tabindex="0" aria-label="${escapeHtml(realm.name)}">
        <circle cx="${x}" cy="${y}" r="${isSelected ? 26 : 21}" fill="#14171c" stroke="${ringColor}" stroke-width="${isSelected ? 3 : 1.6}" />
        <circle cx="${x}" cy="${y}" r="${isSelected ? 11 : 7}" fill="${realm.color}" opacity="${isSelected ? 1 : 0.85}" />
        <text x="${x}" y="${y + (y < cy ? -31 : 38)}" text-anchor="middle" fill="${isSelected ? '#e6dfd1' : '#aba292'}" font-family="Cinzel, Georgia, serif" font-size="11" font-weight="${isSelected ? '700' : '500'}">
          ${escapeHtml(realm.name)}
        </text>
        ${!isSelected && rel !== 'neutral' ? `
          <text x="${x}" y="${y + (y < cy ? -43 : 50)}" text-anchor="middle" fill="${rel === 'opposition' ? '#d95b45' : rel === 'synergy' ? '#64b3c7' : '#dcb05a'}" font-family="JetBrains Mono, monospace" font-size="8.5">
            ${escapeHtml(rel.toUpperCase())}
          </text>` : ''}
      </g>
    `;
  }).join('');

  const sel = REALMS[selectedRealmId];
  return `
    <svg viewBox="0 0 360 360" class="realm-wheel-svg" role="img" aria-label="Cosmological Realm Polarity Wheel">
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="rgba(200,150,67,0.22)" stroke-width="1.2" />
      <circle cx="${cx}" cy="${cy}" r="42" fill="rgba(16,19,24,0.88)" stroke="rgba(230,223,209,0.18)" stroke-width="1" />
      ${chords.join('')}
      ${nodes}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="${sel.color}" font-family="Cinzel, Georgia, serif" font-size="11" font-weight="700">
        ${escapeHtml(sel.aspect.toUpperCase())}
      </text>
      <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#aba292" font-family="JetBrains Mono, monospace" font-size="9">
        REALM AXIS
      </text>
    </svg>
    <div class="badge-row" style="justify-content:center;">
      <span class="stamp stamp-blood">Dashed Red: Opposition</span>
      <span class="stamp stamp-amber">Dotted Amber: Friction</span>
      <span class="stamp stamp-oceanus">Solid Teal: Synergy</span>
    </div>
  `;
}

export function renderAwakening(container, draft, actions = {}) {
  const step = draft.step || 1;
  const raceId = draft.raceId || 'human';
  const originId = draft.originId || 'guild_contractor';
  const jobId = draft.jobId || 'soldier';
  const realmId = draft.realmId || 'source';
  const realmAffinities = getAffinitiesByRealm(realmId, false);
  const affinityId = realmAffinities.some((a) => a.id === draft.affinityId)
    ? draft.affinityId
    : (realmAffinities[0]?.id || 'mana_weaving');

  const stepHeader = `
    <div class="plate">
      <div class="plate-header" style="margin-bottom:8px;">
        <div>
          <div class="mono dim" style="font-size:0.74rem; letter-spacing:0.14em;">THRESHOLD INTAKE · AETHELBURG REGISTRY</div>
          <h1 style="font-size:1.55rem;">Awakening Ledger — Step ${step} of 3</h1>
        </div>
        <div class="badge-row">
          <button id="btn-wizard-step-1" class="btn-tab ${step === 1 ? 'active' : ''}" type="button">1. Bloodline &amp; Job</button>
          <button id="btn-wizard-step-2" class="btn-tab ${step === 2 ? 'active' : ''}" type="button">2. Realm &amp; Affinity</button>
          <button id="btn-wizard-step-3" class="btn-tab ${step === 3 ? 'active' : ''}" type="button">3. The 72-Hour Burn</button>
          <button id="btn-wizard-cancel" class="btn btn-ghost btn-sm" type="button">Title Menu</button>
        </div>
      </div>
      <div class="dim" style="font-size:0.94rem;">
        ${step === 1
          ? 'Declare your House standing, ancestral bloodline, and registered Aethelburg trade before stepping across the mana threshold.'
          : step === 2
          ? 'Inspect the Cosmological Wheel. Oppositions clash hard at equal tier and surge across tiers; Synergies compound; Frictions destabilize.'
          : 'Survive seventy-two hours of scorching conduit fire. When the fever breaks, your White F-Rank Card seals around what remains.'}
      </div>
    </div>
  `;

  let bodyHtml = '';

  if (step === 1) {
    bodyHtml = `
      <div class="plate">
        <div class="plate-header">
          <h2>Identity &amp; Registry Name</h2>
          <button id="btn-random-name" class="btn btn-sm" type="button">Roll Registry Name</button>
        </div>
        <div style="max-width:460px;">
          <label class="field-label" for="input-char-name">Practitioner Name</label>
          <input id="input-char-name" class="text-input" type="text" maxlength="32" value="${escapeHtml(draft.name || '')}" placeholder="Enter practitioner name...">
        </div>
      </div>

      <div class="plate">
        <div class="plate-header">
          <h2>Ancestral Bloodline (8 Races)</h2>
          <span class="stamp">Passive Conduit Traits</span>
        </div>
        <div class="card-grid-compact">
          ${Object.values(RACES).map((r) => `
            <button type="button" class="choice-card ${raceId === r.id ? 'selected' : ''}" data-race-id="${escapeHtml(r.id)}">
              <div class="choice-card-top">
                <span class="choice-title">${escapeHtml(r.name)}</span>
              </div>
              <div class="stamp stamp-amber">${escapeHtml(r.perkLabel)}</div>
              <div class="muted" style="font-size:0.86rem;">${escapeHtml(r.overview)}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="two-col">
        <div class="plate">
          <div class="plate-header">
            <h2>Ardentia Origin (4 Thresholds)</h2>
          </div>
          <div class="form-grid">
            ${Object.values(ORIGINS).map((o) => `
              <button type="button" class="choice-card ${originId === o.id ? 'selected' : ''}" data-origin-id="${escapeHtml(o.id)}">
                <div class="choice-card-top">
                  <span class="choice-title">${escapeHtml(o.name)}</span>
                  <span class="stamp stamp-oceanus">${escapeHtml(o.bonusTag)}</span>
                </div>
                <div class="muted" style="font-size:0.88rem;">${escapeHtml(o.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Guild Profession (7 Jobs)</h2>
          </div>
          <div class="card-grid-compact">
            ${Object.values(JOBS).map((j) => `
              <button type="button" class="choice-card ${jobId === j.id ? 'selected' : ''}" data-job-id="${escapeHtml(j.id)}">
                <div class="choice-card-top">
                  <span class="choice-title">${escapeHtml(j.name)}</span>
                </div>
                <div class="stamp stamp-verdant">${escapeHtml(j.passiveSummary)}</div>
                <div class="muted" style="font-size:0.85rem;">${escapeHtml(j.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="badge-row" style="justify-content:flex-end;">
        <button id="btn-step1-next" class="btn btn-primary" type="button">Next: Select Natal Realm &amp; Affinity →</button>
      </div>
    `;
  } else if (step === 2) {
    const selRealm = REALMS[realmId];
    const relList = REALM_ORDER
      .filter((id) => id !== realmId)
      .map((id) => ({ id, rel: getRealmRelation(realmId, id), realm: REALMS[id] }))
      .filter((x) => x.rel !== 'neutral');

    bodyHtml = `
      <div class="plate">
        <div class="realm-picker-layout">
          <div class="plate-sub realm-wheel-wrap">
            <h3 style="margin-bottom:4px;">Natal Realm Compass</h3>
            ${buildRealmWheelSvg(realmId)}
          </div>

          <div class="form-grid">
            <div class="plate-sub">
              <div class="badge-row" style="justify-content:space-between; margin-bottom:6px;">
                <h2 style="color:${selRealm.color};">${escapeHtml(selRealm.name)} (${escapeHtml(selRealm.aspect)})</h2>
                <span class="stamp" style="${getRealmBadgeStyle(realmId)}">4 Canonical Planes</span>
              </div>
              <div class="badge-row" style="margin-bottom:8px;">
                ${selRealm.planes.map((pl) => `<span class="stamp">${escapeHtml(pl)}</span>`).join('')}
              </div>
              <p class="muted" style="margin-bottom:8px;">${escapeHtml(selRealm.shortDesc)}</p>
              <div class="badge-row">
                ${relList.map((r) => `
                  <span class="stamp ${r.rel === 'opposition' ? 'stamp-blood' : r.rel === 'synergy' ? 'stamp-oceanus' : 'stamp-amber'}">
                    ${escapeHtml(r.rel.toUpperCase())}: ${escapeHtml(r.realm.name)}
                  </span>
                `).join('')}
              </div>
            </div>

            <div>
              <h3 style="margin-bottom:8px;">Awakened Affinities in ${escapeHtml(selRealm.name)}</h3>
              <div class="form-grid">
                ${realmAffinities.map((a) => `
                  <button type="button" class="choice-card ${affinityId === a.id ? 'selected' : ''}" data-affinity-id="${escapeHtml(a.id)}">
                    <div class="choice-card-top">
                      <span class="choice-title">${escapeHtml(a.name)}</span>
                      <span class="stamp" style="${getRealmBadgeStyle(a.realm)}">${escapeHtml(a.originPlane)}</span>
                    </div>
                    <div class="muted" style="font-size:0.88rem;">${escapeHtml(a.desc)}</div>
                    <div class="badge-row" style="margin-top:4px;">
                      <span class="stamp stamp-amber">Passive: ${escapeHtml(a.passive.name)}</span>
                      <span class="stamp stamp-silver">Domain: ${escapeHtml(a.domain.name)}</span>
                    </div>
                    <div class="dim mono" style="font-size:0.74rem;">
                      Skills: ${escapeHtml(a.projectionSkills.map((s) => s.name).join(' · '))} | Release: "${escapeHtml(a.sovereign.releaseCommand)}"
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="badge-row" style="justify-content:space-between;">
        <button id="btn-step2-prev" class="btn" type="button">← Back to Bloodline &amp; Job</button>
        <button id="btn-step2-next" class="btn btn-primary" type="button">Next: Endure the 72-Hour Burn →</button>
      </div>
    `;
  } else {
    const previewPlayer = createNewPlayer({
      name: draft.name || 'Vaelen Cross',
      raceId,
      originId,
      jobId,
      affinityId
    });
    const stats = getEffectiveStats(previewPlayer);
    const race = RACES[raceId];
    const origin = ORIGINS[originId];
    const job = JOBS[jobId];
    const aff = getAffinity(affinityId);
    const realm = REALMS[aff.realm];

    bodyHtml = `
      <div class="two-col">
        <div class="plate">
          <div class="plate-header">
            <h2>72-Hour Burn Chronicle</h2>
            <span class="guild-card rank-F">RANK F · PROBATIONER</span>
          </div>
          <p style="font-size:1.02rem; line-height:1.6;">
            Cold sweat pools inside the Guild cellar cot while copper wires hiss against your pulse.
            For three days your veins carry raw current drawn straight from <strong>${escapeHtml(aff.originPlane)}</strong>
            until your conduit burns permanent channels under the skin. When the fever finally breaks at dawn,
            smoke curls off your knuckles and the clerk stamps a fresh White Card: <strong>${escapeHtml(previewPlayer.name)}</strong>.
          </p>
          <div class="plate-sub" style="margin-top:12px;">
            <div class="stat-row"><span>Bloodline &amp; Standing</span><strong>${escapeHtml(race.name)} · ${escapeHtml(origin.name)}</strong></div>
            <div class="stat-row"><span>Registered Trade</span><strong>${escapeHtml(job.name)} (Rank 1)</strong></div>
            <div class="stat-row"><span>Natal Affinity</span><strong style="color:${realm.color};">${escapeHtml(aff.name)} (${escapeHtml(realm.name)})</strong></div>
            <div class="stat-row"><span>Sovereign Horizon</span><strong>"${escapeHtml(aff.sovereign.releaseCommand)}"</strong></div>
            <div class="stat-row"><span>Domain Horizon (Tier 5)</span><strong>${escapeHtml(aff.domain.name)}</strong></div>
          </div>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Starting Condition</h2>
            <span class="stamp stamp-amber">Passive (Lit) · Tier 0</span>
          </div>
          <div class="stat-row"><span>Vitality (Max HP)</span><span class="mono">${stats.maxHp}</span></div>
          <div class="stat-row"><span>Oceanus Pool (Max Mana)</span><span class="mono">${stats.maxMana}</span></div>
          <div class="stat-row"><span>Attack / Defense</span><span class="mono">${stats.attack} / ${stats.defense}</span></div>
          <div class="stat-row"><span>Conduit Integrity</span><span class="mono">${previewPlayer.conduitIntegrity}%</span></div>
          <div class="stat-row"><span>Sensory Perception</span><span class="mono">${stats.perceptionMeters}m</span></div>
          <div class="stat-row"><span>Issued Coin</span><span class="mono">${escapeHtml(formatCurrency(previewPlayer.copper))}</span></div>
          <div class="stat-row"><span>Equipped Ring</span><span class="mono">Low-Grade Ring (10 m³ / 12 slots)</span></div>
          <div class="dim" style="font-size:0.88rem; margin-top:12px;">
            Starting gear: Guild Iron Shortblade, Linen Gambeson, Crude Copper Conduit Lens, Mana Elixirs &amp; Mend Draughts.
          </div>
        </div>
      </div>

      <div class="badge-row" style="justify-content:space-between;">
        <button id="btn-step3-prev" class="btn" type="button">← Back to Realm &amp; Affinity</button>
        <button id="btn-confirm-awakening" class="btn btn-primary" type="button">
          Endure the Burn &amp; Enter Aethelburg
        </button>
      </div>
    `;
  }

  container.innerHTML = `<section class="wizard-shell">${stepHeader}${bodyHtml}</section>`;

  const update = (patch) => actions.onUpdateDraft?.(patch);

  container.querySelector('#btn-wizard-step-1')?.addEventListener('click', () => update({ step: 1 }));
  container.querySelector('#btn-wizard-step-2')?.addEventListener('click', () => update({ step: 2 }));
  container.querySelector('#btn-wizard-step-3')?.addEventListener('click', () => update({ step: 3 }));
  container.querySelector('#btn-wizard-cancel')?.addEventListener('click', () => actions.onCancel?.());

  container.querySelector('#input-char-name')?.addEventListener('input', (e) => {
    draft.name = e.target.value;
  });

  container.querySelector('#btn-random-name')?.addEventListener('click', () => {
    const idx = Math.floor(Math.random() * CANON_NAMES.length);
    const chosen = CANON_NAMES[idx];
    update({ name: chosen });
  });

  container.querySelectorAll('[data-race-id]').forEach((el) => {
    el.addEventListener('click', () => update({ raceId: el.getAttribute('data-race-id') }));
  });
  container.querySelectorAll('[data-origin-id]').forEach((el) => {
    el.addEventListener('click', () => update({ originId: el.getAttribute('data-origin-id') }));
  });
  container.querySelectorAll('[data-job-id]').forEach((el) => {
    el.addEventListener('click', () => update({ jobId: el.getAttribute('data-job-id') }));
  });

  container.querySelectorAll('[data-wheel-realm]').forEach((el) => {
    const selectRealm = () => {
      const rId = el.getAttribute('data-wheel-realm');
      const list = getAffinitiesByRealm(rId, false);
      update({ realmId: rId, affinityId: list[0]?.id || affinityId });
    };
    el.addEventListener('click', selectRealm);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectRealm();
      }
    });
  });

  container.querySelectorAll('[data-affinity-id]').forEach((el) => {
    el.addEventListener('click', () => update({ affinityId: el.getAttribute('data-affinity-id') }));
  });

  container.querySelector('#btn-step1-next')?.addEventListener('click', () => update({ step: 2 }));
  container.querySelector('#btn-step2-prev')?.addEventListener('click', () => update({ step: 1 }));
  container.querySelector('#btn-step2-next')?.addEventListener('click', () => update({ step: 3 }));
  container.querySelector('#btn-step3-prev')?.addEventListener('click', () => update({ step: 2 }));

  container.querySelector('#btn-confirm-awakening')?.addEventListener('click', () => {
    actions.onComplete?.({
      name: (draft.name || '').trim() || 'Vaelen Cross',
      raceId,
      originId,
      jobId,
      affinityId
    });
  });
}
