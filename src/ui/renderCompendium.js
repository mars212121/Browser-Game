import { REALMS, REALM_ORDER } from '../data/realms.js';
import { MONSTERS } from '../data/monsters.js';
import { UNIVERSAL_PRINCIPLES } from '../data/techniques.js';
import { HYBRID_AFFINITIES } from '../data/affinities.js';
import { GIDEON_BANE_PROFILE } from '../data/protagonist.js';
import { POWER_TIERS } from '../engine/progression.js';
import { getRealmRelation } from '../engine/polarity.js';
import { escapeHtml, getRealmBadgeStyle } from './utils.js';

function renderBestiaryTab(state) {
  const showAll = Boolean(state.skirmishMode || state.compendiumShowAll);
  const unlockedSet = new Set(state.bestiaryUnlocked || []);

  const allMonsters = Object.values(MONSTERS).sort((a, b) => (a.tierIndex || 0) - (b.tierIndex || 0));
  const groups = new Map();
  for (const m of allMonsters) {
    const key = `Tier ${m.tierIndex ?? 0} · ${m.tier || 'Common'}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  }

  let sections = '';
  for (const [groupLabel, list] of groups.entries()) {
    sections += `
      <div class="plate" style="margin-bottom:14px;">
        <div class="plate-header">
          <h3>${escapeHtml(groupLabel)}</h3>
          <span class="stamp">${list.length} Recorded Specimens</span>
        </div>
        <div class="card-grid">
          ${list.map((m) => {
            const known = showAll || unlockedSet.has(m.id);
            if (!known) {
              return `
                <div class="plate-sub">
                  <div class="choice-card-top">
                    <span class="choice-title dim">[UNSURVEYED THREAT]</span>
                    <span class="stamp">Rank ${escapeHtml(m.rank)}</span>
                  </div>
                  <div class="dim" style="font-size:0.86rem; margin-top:6px;">
                    Encounter or defeat this specimen in the field to unseal Cartographic Division survey notes.
                  </div>
                </div>
              `;
            }

            const sigKeys = Object.keys(m.signatureMechanics || {});
            return `
              <div class="plate-sub">
                <div class="choice-card-top">
                  <span class="choice-title">${escapeHtml(m.name)}</span>
                  <span class="stamp ${m.isBoss ? 'stamp-blood' : ''}">Rank ${escapeHtml(m.rank)}${m.isBoss ? ' · BOSS' : ''}</span>
                </div>
                <div class="badge-row" style="margin:6px 0;">
                  <span class="stamp" style="${getRealmBadgeStyle(m.realm)}">${escapeHtml(m.aspectLabel || m.realm)}</span>
                  ${(m.behaviors || []).map((b) => `<span class="stamp stamp-amber">${escapeHtml(b)}</span>`).join('')}
                </div>
                <div class="mono dim" style="font-size:0.74rem; margin-bottom:6px;">
                  HP ${m.maxHp} · ATK ${m.attack} · DEF ${m.defense} · MV ${m.moveRange}
                </div>
                ${sigKeys.length > 0 ? `<div class="mono stamp stamp-oceanus" style="margin-bottom:6px;">Mechanics: ${escapeHtml(sigKeys.join(', '))}</div>` : ''}
                ${m.domainSpec ? `<div class="stamp stamp-blood" style="margin-bottom:6px;">Domain: ${escapeHtml(m.domainSpec.name)} (r=${m.domainSpec.radius})</div>` : ''}
                <div class="muted" style="font-size:0.87rem;">${escapeHtml(m.fieldNotes)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div class="plate" style="margin-bottom:14px;">
      <div class="badge-row" style="justify-content:space-between;">
        <div>
          <h2 style="font-size:1.1rem;">Cartographic Bestiary (${unlockedSet.size} / ${allMonsters.length} Surveyed)</h2>
          <div class="dim" style="font-size:0.88rem;">Field dossiers compiled from cleared chambers and Division survivors.</div>
        </div>
        <button id="btn-toggle-spoilers" class="btn btn-sm ${state.compendiumShowAll ? 'btn-primary' : ''}" type="button">
          ${state.compendiumShowAll ? 'Hide Unsurveyed Threats' : 'Show Full Vaulted Archive (Spoilers)'}
        </button>
      </div>
    </div>
    ${sections}
  `;
}

function renderPolarityTab() {
  return `
    <div class="two-col">
      <div class="plate">
        <div class="plate-header">
          <h2>The Seven Realms &amp; 28 Planes</h2>
          <span class="stamp stamp-oceanus">Cosmological Polarity</span>
        </div>
        <div class="form-grid">
          ${REALM_ORDER.map((id) => {
            const r = REALMS[id];
            const ops = REALM_ORDER.filter((o) => o !== id && getRealmRelation(id, o) === 'opposition').map((o) => REALMS[o].name);
            const syns = REALM_ORDER.filter((o) => o !== id && getRealmRelation(id, o) === 'synergy').map((o) => REALMS[o].name);
            const frics = REALM_ORDER.filter((o) => o !== id && getRealmRelation(id, o) === 'friction').map((o) => REALMS[o].name);
            return `
              <div class="plate-sub">
                <div class="choice-card-top">
                  <strong style="color:${r.color}; font-family:var(--font-display);">${escapeHtml(r.name)} · ${escapeHtml(r.aspect)}</strong>
                </div>
                <div class="badge-row" style="margin:5px 0;">
                  ${r.planes.map((p) => `<span class="stamp">${escapeHtml(p)}</span>`).join('')}
                </div>
                <div class="muted" style="font-size:0.88rem;">${escapeHtml(r.shortDesc)}</div>
                <div class="badge-row" style="margin-top:6px;">
                  ${ops.length ? `<span class="stamp stamp-blood">Opposes: ${escapeHtml(ops.join(', '))}</span>` : ''}
                  ${syns.length ? `<span class="stamp stamp-oceanus">Synergy: ${escapeHtml(syns.join(', '))}</span>` : ''}
                  ${frics.length ? `<span class="stamp stamp-amber">Friction: ${escapeHtml(frics.join(', '))}</span>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Combat Polarity &amp; Hybrid Rules</h2>
          </div>
          <div class="stat-row"><span>Direct Opposition (Higher vs Lower Tier)</span><span class="stamp stamp-amber">1.40× Surge</span></div>
          <div class="stat-row"><span>Direct Opposition (Equal Tier Clash)</span><span class="stamp stamp-blood">0.85× Grind</span></div>
          <div class="stat-row"><span>Direct Opposition (Lower vs Higher Tier)</span><span class="stamp stamp-blood">0.75× Resist</span></div>
          <div class="stat-row"><span>Realm Synergy (Silver+Source, OverVoid+Abyss, White Hot+Chaos)</span><span class="stamp stamp-oceanus">1.25× Compound</span></div>
          <div class="stat-row"><span>Realm Friction</span><span class="stamp">1.10× / 0.95×</span></div>
          <div class="stat-row"><span>Cross-Realm Hybrid Affinities</span><span class="stamp stamp-verdant">Best of both Realms · 0.90× Floor</span></div>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>8 Canonical Hybrid Affinities</h2>
          </div>
          <div class="form-grid">
            ${Object.values(HYBRID_AFFINITIES).map((h) => `
              <div class="plate-sub">
                <div class="choice-card-top">
                  <strong style="color:${REALMS[h.realm]?.color || '#e2b666'};">${escapeHtml(h.name)}</strong>
                  <span class="stamp stamp-amber">${escapeHtml(REALMS[h.realm]?.name)} + ${escapeHtml(REALMS[h.secondaryRealm]?.name)}</span>
                </div>
                <div class="muted" style="font-size:0.86rem; margin-top:4px;">${escapeHtml(h.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLadderTab() {
  return `
    <div class="plate" style="margin-bottom:16px;">
      <div class="plate-header">
        <h2>Power &amp; Domain Ladder (Passive → Peak Domain)</h2>
        <span class="stamp stamp-amber">Canon Thresholds</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="compendium-table">
          <thead>
            <tr>
              <th>Tier</th>
              <th>Classification</th>
              <th>Mach</th>
              <th>Tonnage</th>
              <th>Aura Sense / Flight</th>
              <th>Domain</th>
              <th>XP / Perception Gate</th>
            </tr>
          </thead>
          <tbody>
            ${POWER_TIERS.map((t) => `
              <tr>
                <td><strong>${escapeHtml(t.name)}</strong></td>
                <td><span class="stamp">${escapeHtml(t.classification)}</span></td>
                <td class="mono">${escapeHtml(t.mach)}</td>
                <td class="mono">${escapeHtml(t.tonnage)}</td>
                <td class="mono">Aura ${t.auraSenseLevel} · ${t.hasFlight ? 'Flight' : 'Grounded'}</td>
                <td class="mono">${t.domainRadiusTiles > 0 ? `${t.domainMeters}m (r=${t.domainRadiusTiles})` : '—'}</td>
                <td class="mono">${t.requiredXp} XP${t.requiredPerception > 0 ? ` · ${t.requiredPerception}m` : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="two-col">
      <div class="plate">
        <div class="plate-header"><h3>Mana Debt &amp; Conduit Integrity</h3></div>
        <p class="muted"><strong>Mana Debt:</strong> Casting past empty Mana still succeeds, burning vitality HP (1.2× shortfall) and Conduit Integrity (0.4× shortfall). Mana Debt can kill cleanly inside combat.</p>
        <p class="muted"><strong>Conduit Damage:</strong> Below 60% Integrity inflates all Mana costs by +35%. Below 30% locks your highest unlocked Power Tier until mended.</p>
        <p class="muted" style="margin-bottom:0;"><strong>Multi-Affinity Ceiling Law:</strong> Hard limit of 3 channels. Channel 2 caps at Peak Sovereign (Tier 4) unless a rare near-death inversion flips ceilings. Channel 3 risks permanent scarring.</p>
      </div>
      <div class="plate">
        <div class="plate-header"><h3>Sovereign &amp; Domain Law</h3></div>
        <p class="muted"><strong>Center-Anchored:</strong> Domains lock onto the tile where opened. Moving across the floor does not drag the boundary with you.</p>
        <p class="muted"><strong>No-Open-Under-Fire:</strong> Taking unblocked Projection-tier+ HP damage last turn blocks opening a Domain this turn. Block with Ward shields first.</p>
        <p class="muted" style="margin-bottom:0;"><strong>False Domain:</strong> At Peak Sovereign (Tier 4), force an unstable Domain at -25% Conduit, +25 Debt, and shrinking radius. Overlapping Domains grind both casters in Contested Space.</p>
      </div>
    </div>
  `;
}

function renderPrinciplesTab() {
  return `
    <div class="plate">
      <div class="plate-header">
        <h2>Universal Principles (U003–U107)</h2>
        <span class="stamp stamp-oceanus">Technique Forge Catalog</span>
      </div>
      <div class="card-grid">
        ${UNIVERSAL_PRINCIPLES.map((p) => `
          <div class="plate-sub">
            <div class="choice-card-top">
              <span class="choice-title">${escapeHtml(p.code)} · ${escapeHtml(p.name)}</span>
              <span class="stamp stamp-amber">Tier ${p.minTier}+</span>
            </div>
            <div class="badge-row" style="margin:5px 0;">
              <span class="stamp">${escapeHtml(p.category)}</span>
              <span class="stamp stamp-oceanus">${Math.round(p.powerMult * 100)}% Power</span>
              <span class="stamp">${p.manaDelta >= 0 ? `+${p.manaDelta}` : p.manaDelta} Mana</span>
            </div>
            <div class="muted" style="font-size:0.88rem;">${escapeHtml(p.desc)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderProtagonistTab() {
  const g = GIDEON_BANE_PROFILE;
  return `
    <div class="two-col">
      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>${escapeHtml(g.name)} — "${escapeHtml(g.releaseCommand)}"</h2>
            <span class="guild-card rank-S">RANK ${escapeHtml(g.rank)}</span>
          </div>
          <div class="badge-row" style="margin-bottom:8px;">
            ${g.aliases.map((al) => `<span class="stamp stamp-amber">${escapeHtml(al)}</span>`).join('')}
          </div>
          <div class="stat-row"><span>Race &amp; Age</span><strong>${escapeHtml(g.race)} · Age ${g.age}</strong></div>
          <div class="stat-row"><span>Elite Job</span><strong>${escapeHtml(g.job)}</strong></div>
          <div class="stat-row"><span>Willpower Rating</span><span class="stamp stamp-oceanus">${escapeHtml(g.willpower)}</span></div>
          <div class="stat-row"><span>Primary Affinity</span><strong style="color:#c76f43;">${escapeHtml(g.affinity)}</strong></div>
          <div class="stat-row"><span>Sovereign Form</span><strong>${escapeHtml(g.sovereignTitle)} · Release: "${escapeHtml(g.releaseCommand)}"</strong></div>
          <div class="stat-row"><span>Aura Sense</span><span class="mono">${escapeHtml(g.auraSenseRadius)}</span></div>
          <p class="muted" style="margin-top:10px;">${escapeHtml(g.appearance)}</p>
          <p class="muted" style="margin-bottom:0;">${escapeHtml(g.personality)}</p>
        </div>

        <div class="plate">
          <div class="plate-header"><h3>Mana Reserve &amp; Confluence Connection</h3></div>
          <p class="muted">${escapeHtml(g.manaPool)}</p>
          <p class="muted" style="margin-bottom:0;">${escapeHtml(g.confluenceConnection)}</p>
        </div>
      </div>

      <div class="form-grid">
        <div class="plate">
          <div class="plate-header"><h3>Signature Equipment &amp; 2,500 m³ Ring</h3></div>
          <div class="form-grid">
            ${g.gear.map((line) => `<div class="plate-sub" style="font-size:0.9rem;">${escapeHtml(line)}</div>`).join('')}
          </div>
        </div>

        <div class="plate">
          <div class="plate-header"><h3>Battle Zenith Technique Arsenal</h3></div>
          <div class="form-grid">
            ${g.signatureTechniques.map((line) => `<div class="plate-sub" style="font-size:0.9rem;">${escapeHtml(line)}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderCompendium(container, state, actions = {}) {
  const activeTab = state.compendiumTab || 'bestiary';
  const showBack = state.view === 'compendium';

  let contentHtml = '';
  if (activeTab === 'bestiary') contentHtml = renderBestiaryTab(state);
  else if (activeTab === 'polarity') contentHtml = renderPolarityTab();
  else if (activeTab === 'ladder') contentHtml = renderLadderTab();
  else if (activeTab === 'protagonist') contentHtml = renderProtagonistTab();
  else contentHtml = renderPrinciplesTab();

  container.innerHTML = `
    <section class="hub-shell">
      <div class="plate">
        <div class="badge-row" style="justify-content:space-between;">
          <div>
            <div class="mono dim" style="font-size:0.74rem; letter-spacing:0.12em;">CARTOGRAPHIC DIVISION REFERENCE</div>
            <h1 style="font-size:1.5rem;">Ærith Archive &amp; Field Manual</h1>
          </div>
          <div class="badge-row">
            <button class="btn-tab ${activeTab === 'bestiary' ? 'active' : ''}" data-comp-tab="bestiary" type="button">Bestiary (33)</button>
            <button class="btn-tab ${activeTab === 'polarity' ? 'active' : ''}" data-comp-tab="polarity" type="button">Realm Polarity</button>
            <button class="btn-tab ${activeTab === 'ladder' ? 'active' : ''}" data-comp-tab="ladder" type="button">Power &amp; Domain Ladder</button>
            <button class="btn-tab ${activeTab === 'principles' ? 'active' : ''}" data-comp-tab="principles" type="button">Universal Principles</button>
            <button class="btn-tab ${activeTab === 'protagonist' ? 'active' : ''}" data-comp-tab="protagonist" type="button">Protagonist: Gideon Bane</button>
            ${showBack ? `<button id="btn-compendium-back" class="btn btn-ghost btn-sm" type="button">← Title Menu</button>` : ''}
          </div>
        </div>
      </div>
      ${contentHtml}
    </section>
  `;

  container.querySelectorAll('[data-comp-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.onSelectCompendiumTab?.(btn.getAttribute('data-comp-tab'));
    });
  });

  container.querySelector('#btn-toggle-spoilers')?.addEventListener('click', () => {
    actions.onToggleCompendiumSpoilers?.();
  });

  container.querySelector('#btn-compendium-back')?.addEventListener('click', () => {
    actions.onReturnTitle?.();
  });
}
