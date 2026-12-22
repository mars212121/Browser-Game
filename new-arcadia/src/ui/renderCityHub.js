import { MACRO_CITIES, DISTRICTS, getDistrict, getBorough } from '../data/geography.js';
import { MAJOR_SYNDICATES, STREET_CREWS, getSyndicate, getCrewsInDistrict } from '../data/factions.js';
import { CHIEFS_COUNCIL, SITDOWN_TARGETS } from '../data/authorities.js';
import { CONTACTS, CONTACT_CATEGORIES } from '../data/contacts.js';
import { DISTRICT_ASSETS, getGear, getDistrictAsset } from '../data/itemsAndRackets.js';
import { DISTRICT_OPS } from '../data/operations.js';
import { computeRankTitle, getPlayerMaxHp, getAverageControl } from '../engine/state.js';
import { computeNightlyProjection } from '../engine/economy.js';
import { canUseContactService, getContactUsageCount, isContactUnlocked } from '../engine/network.js';
import { mountCityMap } from './renderCityMap.js';
import { renderDossier } from './renderDossier.js';
import { escapeHtml, formatMoney, formatKompromatLabel, meterHtml } from './utils.js';

export function renderHeader(headerEl, state, { audioMuted = false } = {}, actions = {}) {
  if (!state) {
    headerEl.classList.add('is-empty');
    headerEl.innerHTML = '';
    return;
  }
  headerEl.classList.remove('is-empty');
  const p = state.player;
  const rank = computeRankTitle(state);
  const isLaw = p.originId === 'iron_bastion';

  headerEl.innerHTML = `
    <div class="header-inner">
      <div class="brand-block">
        <span class="brand-title">New Arcadia</span>
        <span class="stamp ${isLaw ? 'stamp-bastion' : 'stamp-sodium'}">${escapeHtml(p.callsign)} · ${escapeHtml(rank)}</span>
      </div>
      <div class="header-metrics">
        <span class="metric-chip">Night <strong>${state.night}</strong> (M-Day ${state.monthDay}/7)</span>
        <span class="metric-chip is-dirty">Dirty <strong>${escapeHtml(formatMoney(p.dirtyCash))}</strong></span>
        <span class="metric-chip is-clean">Clean <strong>${escapeHtml(formatMoney(p.cleanCash))}</strong></span>
        <span class="metric-chip is-heat">Local Heat <strong>${p.localHeat}%</strong></span>
        <span class="metric-chip is-heat">Fed RICO <strong>${p.federalHeat}%</strong></span>
        ${isLaw
          ? `<span class="metric-chip is-bastion">Case <strong>${state.caseProgress}%</strong> · Demerits <strong>${p.demerits}/${p.maxDemerits}</strong></span>`
          : `<span class="metric-chip">Control <strong>${getAverageControl(state)}%</strong></span>`}
        <span class="metric-chip">HP <strong>${p.hp}/${getPlayerMaxHp(p)}</strong></span>
      </div>
      <div class="header-actions">
        <button id="btn-hdr-audio" class="btn btn-sm btn-ghost" type="button">${audioMuted ? 'Muted' : 'Audio'}</button>
        <button id="btn-hdr-save" class="btn btn-sm btn-ghost" type="button">Save</button>
        <button id="btn-hdr-title" class="btn btn-sm btn-ghost" type="button">Title</button>
      </div>
    </div>
  `;

  headerEl.querySelector('#btn-hdr-audio')?.addEventListener('click', () => actions.onToggleAudio?.());
  headerEl.querySelector('#btn-hdr-save')?.addEventListener('click', () => actions.onSaveGame?.());
  headerEl.querySelector('#btn-hdr-title')?.addEventListener('click', () => actions.onReturnTitle?.());
}

export function renderCityHub(container, state, uiMeta = {}, actions = {}) {
  const activeTab = state.hubTab || 'map';
  const tabs = [
    { id: 'map', label: 'Estuary Map' },
    { id: 'network', label: `Underground Network (${CONTACTS.length})` },
    { id: 'ledger', label: 'Ops & Laundering' },
    { id: 'factions', label: 'Power Web' },
    { id: 'dossier', label: 'Classified Archives' }
  ];

  const tabsHtml = tabs.map((t) => `
    <button data-hub-tab="${escapeHtml(t.id)}" class="tab-btn ${activeTab === t.id ? 'active' : ''}" type="button">${escapeHtml(t.label)}</button>
  `).join('');

  let tabBody = '';
  if (activeTab === 'map') {
    tabBody = buildMapTabHtml(state);
  } else if (activeTab === 'network') {
    tabBody = buildNetworkTabHtml(state, uiMeta);
  } else if (activeTab === 'ledger') {
    tabBody = buildLedgerTabHtml(state);
  } else if (activeTab === 'factions') {
    tabBody = buildFactionsTabHtml(state);
  } else {
    tabBody = '<div id="hub-archive-mount"></div>';
  }

  container.innerHTML = `
    <section class="hub-shell">
      <nav class="hub-tabs" aria-label="City Command Views">${tabsHtml}</nav>
      ${tabBody}
    </section>
  `;

  container.querySelectorAll('[data-hub-tab]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectTab?.(btn.getAttribute('data-hub-tab')));
  });

  if (activeTab === 'map') {
    const canvas = container.querySelector('#city-map-canvas');
    mountCityMap(canvas, state, {
      onSelectDistrict: (districtId) => actions.onSelectDistrict?.(districtId)
    });
    container.querySelectorAll('[data-city-id]').forEach((btn) => {
      btn.addEventListener('click', () => actions.onSelectCity?.(btn.getAttribute('data-city-id')));
    });
    container.querySelector('#btn-launch-op')?.addEventListener('click', () => actions.onLaunchOp?.(state.selectedDistrictId));
    container.querySelector('#btn-open-sitdown')?.addEventListener('click', (e) => {
      const targetId = e.currentTarget.getAttribute('data-target-id');
      actions.onStartNegotiation?.(targetId);
    });
    container.querySelector('#btn-advance-night-map')?.addEventListener('click', () => actions.onAdvanceNight?.());
    container.querySelectorAll('[data-build-asset]').forEach((btn) => {
      btn.addEventListener('click', () => actions.onBuildAsset?.(state.selectedDistrictId, btn.getAttribute('data-build-asset')));
    });
    container.querySelector('#btn-goto-district-contacts')?.addEventListener('click', () => actions.onFilterDistrictContacts?.(state.selectedDistrictId));
  } else if (activeTab === 'network') {
    container.querySelectorAll('[data-net-cat]').forEach((btn) => {
      btn.addEventListener('click', () => actions.onSelectNetCategory?.(btn.getAttribute('data-net-cat')));
    });
    container.querySelector('#inp-net-search')?.addEventListener('input', (e) => actions.onNetSearch?.(e.target.value));
    container.querySelector('#btn-clear-net-district')?.addEventListener('click', () => actions.onFilterDistrictContacts?.(null));
    container.querySelectorAll('[data-service-contact]').forEach((btn) => {
      btn.addEventListener('click', () => {
        actions.onUseService?.(
          btn.getAttribute('data-service-contact'),
          btn.getAttribute('data-service-id')
        );
      });
    });
    container.querySelector('#btn-liberate-nadine')?.addEventListener('click', () => actions.onStartNegotiation?.('nadine_blackmailer'));
  } else if (activeTab === 'ledger') {
    container.querySelector('#btn-queue-launder')?.addEventListener('click', () => {
      const val = Number(container.querySelector('#inp-launder-amt')?.value || 0);
      actions.onQueueLaunder?.(val);
    });
    container.querySelector('#btn-queue-max-launder')?.addEventListener('click', () => {
      const proj = computeNightlyProjection(state);
      actions.onQueueLaunder?.(Math.min(proj.launderCapacity, state.player.dirtyCash));
    });
    container.querySelector('#btn-advance-night')?.addEventListener('click', () => actions.onAdvanceNight?.());
    container.querySelector('#btn-buyout-broker')?.addEventListener('click', () => actions.onBuyoutBroker?.());
    container.querySelectorAll('[data-equip-gear]').forEach((btn) => {
      btn.addEventListener('click', () => actions.onEquipGear?.(btn.getAttribute('data-equip-gear')));
    });
  } else if (activeTab === 'factions') {
    container.querySelectorAll('[data-sitdown-target]').forEach((btn) => {
      btn.addEventListener('click', () => actions.onStartNegotiation?.(btn.getAttribute('data-sitdown-target')));
    });
  } else if (activeTab === 'dossier') {
    const mount = container.querySelector('#hub-archive-mount');
    renderDossier(mount, uiMeta.archiveTab || 'cities', { standalone: false }, {
      onSelectTab: (t) => actions.onSelectArchiveTab?.(t)
    });
  }
}

function buildMapTabHtml(state) {
  const d = getDistrict(state.selectedDistrictId);
  const b = getBorough(d.boroughId);
  const ds = state.districts[d.id] || { control: 0, assets: [] };
  const syn = getSyndicate(d.dominantFactionId);
  const crews = getCrewsInDistrict(d.id);
  const op = DISTRICT_OPS[d.id] || DISTRICT_OPS.ironworks;
  const localSitdown = SITDOWN_TARGETS.find((t) => t.districtId === d.id) || SITDOWN_TARGETS[0];
  const isLaw = state.player.originId === 'iron_bastion';
  const portOpen = (state.portWindowNights || 0) > 0;

  const buildableAssets = DISTRICT_ASSETS.filter((a) => {
    if (a.requiresPort && !d.portAccess) return false;
    if (isLaw) return a.path === 'law';
    return a.path === 'underworld';
  }).slice(0, 4);

  const regionalStrip = MACRO_CITIES.map((c) => `
    <button data-city-id="${escapeHtml(c.id)}" class="regional-btn ${state.selectedCityId === c.id ? 'is-active' : ''}" type="button">
      <div class="display" style="font-size:0.86rem; color:var(--ink-primary);">${escapeHtml(c.name)}</div>
      <div class="dim mono" style="font-size:0.68rem;">${escapeHtml(c.tag)}</div>
    </button>
  `).join('');

  const selCity = MACRO_CITIES.find((c) => c.id === state.selectedCityId) || MACRO_CITIES[0];

  return `
    <div class="regional-strip" aria-label="New Arcadia Regional Corridors">${regionalStrip}</div>
    ${selCity.id !== 'new_haven' ? `
      <div class="plate plate-compact">
        <div class="plate-header">
          <h3>${escapeHtml(selCity.name)} — Regional Corridor</h3>
          <span class="stamp stamp-sodium">${escapeHtml(selCity.subtitle)}</span>
        </div>
        <p class="muted" style="font-size:0.88rem;">${escapeHtml(selCity.description)}</p>
        <p class="dim mono" style="font-size:0.74rem;">Active Link: ${escapeHtml(selCity.corridorBonus)}</p>
      </div>
    ` : ''}
    <div class="map-layout">
      <div class="canvas-stage">
        <canvas id="city-map-canvas" width="860" height="540" aria-label="Interactive New Haven Five Boroughs Map"></canvas>
      </div>
      <aside class="plate">
        <div class="plate-header">
          <div>
            <h2>${escapeHtml(d.name)}</h2>
            <span class="dim mono" style="font-size:0.72rem;">${escapeHtml(b.name)} · ${escapeHtml(d.precinctName)}</span>
          </div>
          <span class="stamp ${portOpen && d.portAccess ? 'stamp-sodium' : ''}">${portOpen && d.portAccess ? 'Port Open' : `Risk ${d.riskRating}/5`}</span>
        </div>
        <p class="muted" style="font-size:0.88rem;">${escapeHtml(d.sensoryDesc)}</p>
        <div>
          <div class="stat-row"><span class="dim">Control</span><span class="mono">${ds.control}%</span></div>
          ${meterHtml(ds.control, 100, isLaw ? 'is-bastion' : '')}
        </div>
        <div class="stat-row"><span class="dim">Dominant Syndicate</span><span>${escapeHtml(syn?.name || 'Contested')}</span></div>
        <div class="stat-row"><span class="dim">Precinct Lead</span><span class="mono" style="font-size:0.78rem;">${escapeHtml(d.precinctLead)}</span></div>
        ${crews.length ? `<div class="stat-row"><span class="dim">Street Crews</span><span style="font-size:0.82rem; text-align:right;">${escapeHtml(crews.map((c) => c.name).join(', '))}</span></div>` : ''}
        <div class="plate-inset">
          <div class="dim mono" style="font-size:0.7rem; text-transform:uppercase; margin-bottom:4px;">Tactical Operation Available</div>
          <strong class="display" style="font-size:0.95rem;">${escapeHtml(op.title)}</strong>
          <p class="dim" style="font-size:0.8rem; margin-top:3px;">${escapeHtml(op.desc)}</p>
          <div style="display:flex; gap:6px; margin-top:10px; flex-wrap:wrap;">
            <button id="btn-launch-op" class="btn btn-primary btn-sm" type="button">Launch Tactical Op</button>
            <button id="btn-open-sitdown" data-target-id="${escapeHtml(localSitdown.id)}" class="btn btn-bastion btn-sm" type="button">Sit-Down: ${escapeHtml(localSitdown.name.split(' ')[0])}</button>
          </div>
        </div>
        <div class="form-grid" style="gap:7px;">
          <div class="dim mono" style="font-size:0.7rem; text-transform:uppercase;">
            Establishments (${ds.assets.length}/3): ${ds.assets.length ? escapeHtml(ds.assets.map((id) => getDistrictAsset(id)?.name || id).join(' · ')) : 'None'}
          </div>
          ${buildableAssets.map((a) => {
            const owned = ds.assets.includes(a.id);
            return `
              <button data-build-asset="${escapeHtml(a.id)}" class="choice-card" type="button" ${owned || ds.assets.length >= 3 ? 'disabled' : ''}>
                <div class="choice-card-top">
                  <strong class="choice-title" style="font-size:0.84rem;">${escapeHtml(a.name)}</strong>
                  <span class="stamp ${a.currency === 'clean' ? 'stamp-clean' : 'stamp-sodium'}">${owned ? 'Active' : `${formatMoney(a.cost)} ${a.currency}`}</span>
                </div>
                <span class="dim" style="font-size:0.76rem;">${escapeHtml(a.desc)}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button id="btn-goto-district-contacts" class="btn btn-ghost btn-sm" type="button">Local Contacts (${d.localContactIds.length})</button>
          <button id="btn-advance-night-map" class="btn btn-sm" type="button">Advance Night →</button>
        </div>
      </aside>
    </div>
  `;
}

function buildNetworkTabHtml(state, uiMeta) {
  const cat = uiMeta.netCategory || 'all';
  const query = (uiMeta.netSearch || '').trim().toLowerCase();
  const filterDistrict = uiMeta.netDistrictFilter || null;

  const filtered = CONTACTS.filter((c) => {
    if (cat !== 'all' && c.category !== cat) return false;
    if (filterDistrict && c.districtId !== filterDistrict) return false;
    if (query) {
      const hay = `${c.name} ${c.role} ${c.cityId} ${c.services.map((s) => s.label).join(' ')}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const catButtons = CONTACT_CATEGORIES.map((ct) => `
    <button data-net-cat="${escapeHtml(ct.id)}" class="btn btn-sm ${cat === ct.id ? 'btn-primary' : 'btn-ghost'}" type="button">${escapeHtml(ct.label)}</button>
  `).join('');

  return `
    <div class="plate">
      <div class="plate-header">
        <div>
          <h2>Underground Network &amp; Service Directory</h2>
          <span class="dim mono" style="font-size:0.73rem;">Showing ${filtered.length} of ${CONTACTS.length} canonical operators across New Arcadia</span>
        </div>
        ${filterDistrict ? `<button id="btn-clear-net-district" class="btn btn-sm btn-ghost" type="button">Clear Filter: ${escapeHtml(filterDistrict.replaceAll('_', ' ').toUpperCase())}</button>` : ''}
      </div>
      <div class="filter-bar">
        ${catButtons}
        <input id="inp-net-search" class="text-input" style="max-width:260px;" type="search" value="${escapeHtml(uiMeta.netSearch || '')}" placeholder="Search contacts, services, cities...">
      </div>
      <div class="card-grid">
        ${filtered.map((c) => {
          const unlocked = isContactUnlocked(state, c);
          const used = getContactUsageCount(state, c.id);
          return `
            <article class="plate plate-compact">
              <div class="plate-header">
                <div>
                  <h3>${escapeHtml(c.name)}</h3>
                  <span class="dim mono" style="font-size:0.7rem;">${escapeHtml(c.role)}</span>
                </div>
                <span class="stamp ${unlocked ? '' : 'stamp-crimson'}">${escapeHtml(unlocked ? c.cityId.replaceAll('_', ' ') : 'Locked')}</span>
              </div>
              <div class="quote-block">“${escapeHtml(c.quote)}”</div>
              ${c.monthlyLimit ? `<span class="dim mono" style="font-size:0.7rem;">Monthly Cap: ${used}/${c.monthlyLimit} (${escapeHtml(c.limitLabel || 'resets every 7 nights')})</span>` : ''}
              ${!unlocked ? `
                <p class="dim" style="font-size:0.8rem;">${escapeHtml(c.lockedReason)}</p>
                ${c.id === 'nadine_cole' ? '<button id="btn-liberate-nadine" class="btn btn-bastion btn-sm" type="button">Confront Derek Lawson</button>' : ''}
              ` : `
                <div class="form-grid" style="gap:6px;">
                  ${c.services.map((s) => {
                    const chk = canUseContactService(state, c.id, s.id);
                    return `
                      <button data-service-contact="${escapeHtml(c.id)}" data-service-id="${escapeHtml(s.id)}" class="choice-card" type="button" ${chk.ok ? '' : 'disabled'} title="${escapeHtml(chk.reason || '')}">
                        <div class="choice-card-top">
                          <span style="font-size:0.83rem; font-weight:600;">${escapeHtml(s.label)}</span>
                          <span class="stamp ${s.currency === 'clean' ? 'stamp-clean' : (s.currency === 'dirty' ? 'stamp-sodium' : '')}">${s.cost > 0 ? `${formatMoney(s.cost)} ${s.currency}` : 'No Fee'}</span>
                        </div>
                        ${!chk.ok ? `<span class="dim mono" style="font-size:0.68rem;">${escapeHtml(chk.reason)}</span>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              `}
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function buildLedgerTabHtml(state) {
  const proj = computeNightlyProjection(state);
  const p = state.player;
  const maxWash = Math.min(proj.launderCapacity, p.dirtyCash);

  const ownedAssets = [];
  for (const ds of Object.values(state.districts)) {
    for (const aid of ds.assets) {
      ownedAssets.push({ districtName: getDistrict(ds.id).name, asset: getDistrictAsset(aid), control: ds.control });
    }
  }

  return `
    <div class="two-col">
      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Nightly Laundering Pipeline &amp; Advance</h2>
            <span class="stamp ${state.portWindowNights > 0 ? 'stamp-sodium' : ''}">${state.portWindowNights > 0 ? `Port Window (${state.portWindowNights}n)` : 'Port Closed'}</span>
          </div>
          <div class="stat-row"><span class="muted">Projected Dirty Inflow</span><span class="mono" style="color:var(--sodium-bright);">+${escapeHtml(formatMoney(proj.dirtyIncome))}</span></div>
          <div class="stat-row"><span class="muted">Projected Clean Inflow</span><span class="mono" style="color:var(--laundered-bright);">+${escapeHtml(formatMoney(proj.cleanIncome))}</span></div>
          <div class="stat-row"><span class="muted">Nightly Laundering Capacity</span><span class="mono">${escapeHtml(formatMoney(proj.launderCapacity))}</span></div>
          <div class="stat-row"><span class="muted">Heat Drift / Night</span><span class="mono">Local ${proj.localHeatDelta >= 0 ? '+' : ''}${proj.localHeatDelta}% · Fed ${proj.federalHeatDelta >= 0 ? '+' : ''}${proj.federalHeatDelta}%</span></div>
          <div class="plate-inset">
            <label class="field-label" for="inp-launder-amt">Queue Dirty Cash to Wash Tonight (Queued: ${formatMoney(state.pendingLaunderAmount || 0)})</label>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <input id="inp-launder-amt" class="text-input mono" style="max-width:190px;" type="number" min="0" max="${maxWash}" step="500" value="${Math.min(state.pendingLaunderAmount || maxWash, maxWash)}">
              <button id="btn-queue-launder" class="btn btn-sm" type="button">Queue Amount</button>
              <button id="btn-queue-max-launder" class="btn btn-sm btn-ghost" type="button">Queue Max</button>
            </div>
            ${p.bloodOathActive ? `<p class="dim mono" style="font-size:0.72rem; margin-top:8px;">Crimson Veil Oath Active: The Broker deducts 10% of washed net profits. <button id="btn-buyout-broker" class="btn btn-sm btn-danger" style="margin-left:8px;" type="button" ${p.cleanCash < p.brokerBuyoutCost ? 'disabled' : ''}>Buy Out Oath ($75K Clean)</button></p>` : ''}
          </div>
          <button id="btn-advance-night" class="btn btn-primary btn-block" type="button">Advance to Night ${state.night + 1} →</button>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h3>Active Rackets, Fronts &amp; Wiretaps</h3>
            <span class="stamp">${ownedAssets.length} Active</span>
          </div>
          ${ownedAssets.length === 0 ? '<p class="dim">No establishments built yet. Click districts on the Estuary Map to expand.</p>' : ownedAssets.map((row) => `
            <div class="stat-row">
              <span><strong>${escapeHtml(row.asset?.name || '')}</strong> <span class="dim">(${escapeHtml(row.districtName)} · ${row.control}%)</span></span>
              <span class="mono dim" style="font-size:0.78rem;">${row.asset?.launderCap ? `Wash ${formatMoney(row.asset.launderCap)} ` : ''}${row.asset?.casePerNight ? `+${row.asset.casePerNight} Case` : ''}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h3>Equipment &amp; Vehicle Loadout</h3>
            <span class="stamp">${escapeHtml(p.originName)}</span>
          </div>
          ${['weapon', 'melee', 'armor', 'utility', 'vehicle'].map((slot) => {
            const g = p.equipped?.[slot] ? getGear(p.equipped[slot]) : null;
            return `<div class="stat-row"><span class="mono dim" style="text-transform:uppercase;">${slot}</span><span>${escapeHtml(g?.name || 'Empty')}</span></div>`;
          }).join('')}
          <hr class="title-divider" style="margin:6px 0;">
          <div class="dim mono" style="font-size:0.72rem; text-transform:uppercase;">Inventory Locker</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${p.inventory.map((id) => {
              const g = getGear(id);
              const eq = p.equipped?.[g?.slot] === id;
              return `<button data-equip-gear="${escapeHtml(id)}" class="btn btn-sm ${eq ? 'btn-primary' : 'btn-ghost'}" type="button">${escapeHtml(g?.name || id)}</button>`;
            }).join('')}
          </div>
          <div class="dim mono" style="font-size:0.72rem; margin-top:6px;">Held Kompromat Files: ${p.kompromat.length ? escapeHtml(p.kompromat.map(formatKompromatLabel).join(', ')) : 'None yet'}</div>
        </div>

        <div class="plate">
          <div class="plate-header"><h3>Wiretap &amp; Night Ledger Log</h3><span class="stamp">${state.eventLog.length}</span></div>
          <div class="log-feed">
            ${state.eventLog.slice(0, 18).map((ev) => `
              <div class="log-entry is-${escapeHtml(ev.kind || 'intel')}">[N${ev.night}] ${escapeHtml(ev.text)}</div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildFactionsTabHtml(state) {
  const held = new Set(state.player.kompromat || []);
  return `
    <div class="plate">
      <div class="plate-header">
        <h2>Sit-Down Targets &amp; Leverage Board</h2>
        <span class="stamp stamp-sodium">${held.size} Kompromat Held</span>
      </div>
      <div class="card-grid">
        ${SITDOWN_TARGETS.map((t) => {
          const hasKp = held.has(t.kompromatId);
          return `
            <article class="plate plate-compact">
              <div class="plate-header">
                <h3>${escapeHtml(t.name)}</h3>
                <span class="stamp ${hasKp ? 'stamp-clean' : ''}">${hasKp ? 'Kompromat Ready' : 'No File'}</span>
              </div>
              <p class="dim mono" style="font-size:0.72rem;">${escapeHtml(t.title)} · ${escapeHtml(t.stakesLabel)}</p>
              <div class="quote-block">“${escapeHtml(t.quote)}”</div>
              <button data-sitdown-target="${escapeHtml(t.id)}" class="btn btn-bastion btn-sm" type="button">Request Sit-Down</button>
            </article>
          `;
        }).join('')}
      </div>
    </div>

    <div class="two-col">
      <div class="plate">
        <div class="plate-header"><h3>12 Major Syndicates</h3><span class="stamp">Territory Web</span></div>
        ${MAJOR_SYNDICATES.map((s) => `
          <div class="stat-row" style="flex-direction:column; align-items:flex-start; gap:2px;">
            <div style="width:100%; display:flex; justify-content:space-between; gap:8px;">
              <strong>${escapeHtml(s.name)}</strong>
              <span class="stamp ${held.has(s.kompromatId) ? 'stamp-clean' : ''}">${escapeHtml(s.boss)}</span>
            </div>
            <span class="dim" style="font-size:0.8rem;">${escapeHtml(s.revenueLore)} — ${escapeHtml(s.rackets)}</span>
          </div>
        `).join('')}
      </div>
      <div class="plate">
        <div class="plate-header"><h3>Chiefs’ Council &amp; 17 Street Crews</h3><span class="stamp">${STREET_CREWS.length} Crews</span></div>
        ${CHIEFS_COUNCIL.map((c) => `
          <div class="stat-row" style="flex-direction:column; align-items:flex-start; gap:2px;">
            <div style="width:100%; display:flex; justify-content:space-between;"><strong>${escapeHtml(c.name)}</strong><span class="stamp">${escapeHtml(c.alignment)}</span></div>
            <span class="dim" style="font-size:0.8rem;">${escapeHtml(c.pressurePoint)}</span>
          </div>
        `).join('')}
        <hr class="title-divider" style="margin:6px 0;">
        <div class="dim mono" style="font-size:0.72rem; text-transform:uppercase;">Street Crews Operating Across Boroughs</div>
        <p class="muted" style="font-size:0.82rem;">${escapeHtml(STREET_CREWS.map((c) => `${c.name} (${c.leader})`).join(' · '))}</p>
      </div>
    </div>
  `;
}
