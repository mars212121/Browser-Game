import { MACRO_CITIES, BOROUGHS, DISTRICTS } from '../data/geography.js';
import { ORIGINS } from '../data/academies.js';
import { MAJOR_SYNDICATES, STREET_CREWS } from '../data/factions.js';
import { CHIEFS_COUNCIL, LAW_ENFORCEMENT_FIGURES, CITY_HALL_FIGURES } from '../data/authorities.js';
import { CONTACTS } from '../data/contacts.js';
import { escapeHtml } from './utils.js';

const ARCHIVE_TABS = [
  { id: 'cities', label: 'Cities & Academies' },
  { id: 'boroughs', label: '5 Boroughs & 16 Districts' },
  { id: 'syndicates', label: 'Syndicates & Street Crews' },
  { id: 'authorities', label: 'NHPD, Feds & City Hall' },
  { id: 'contacts', label: 'Fixers & Network (34+)' }
];

export function renderDossier(container, activeTab = 'cities', { standalone = false } = {}, actions = {}) {
  const tabsHtml = ARCHIVE_TABS.map((t) => `
    <button data-archive-tab="${escapeHtml(t.id)}" class="tab-btn ${t.id === activeTab ? 'active' : ''}" type="button">${escapeHtml(t.label)}</button>
  `).join('');

  let contentHtml = '';

  if (activeTab === 'cities') {
    contentHtml = `
      <div class="plate">
        <div class="plate-header"><h2>Continental Cities &amp; Power Centers</h2><span class="stamp">8 Major Hubs</span></div>
        <div class="card-grid">
          ${MACRO_CITIES.map((c) => `
            <article class="plate plate-compact">
              <div class="plate-header"><h3>${escapeHtml(c.name)}</h3><span class="stamp stamp-sodium">${escapeHtml(c.tag)}</span></div>
              <p class="dim mono" style="font-size:0.73rem;">${escapeHtml(c.subtitle)}</p>
              <p class="muted" style="font-size:0.88rem;">${escapeHtml(c.description)}</p>
              <p class="dim" style="font-size:0.82rem;">${escapeHtml(c.corridorBonus)}</p>
            </article>
          `).join('')}
        </div>
      </div>
      <div class="plate">
        <div class="plate-header"><h2>The Mirror Institutions</h2><span class="stamp stamp-bastion">Chaos vs Order</span></div>
        <div class="three-col">
          ${ORIGINS.map((o) => `
            <article class="plate plate-compact">
              <div class="plate-header"><h3>${escapeHtml(o.name)}</h3><span class="stamp">${escapeHtml(o.alignment)}</span></div>
              <div class="quote-block">“${escapeHtml(o.motto)}”</div>
              <p class="muted" style="font-size:0.85rem;">${escapeHtml(o.tagline)}</p>
              <p class="dim mono" style="font-size:0.72rem;">Courses: ${escapeHtml(o.courses.map((c) => c.name).join(' · '))}</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeTab === 'boroughs') {
    contentHtml = `
      <div class="card-grid">
        ${BOROUGHS.map((b) => `
          <article class="plate plate-compact">
            <div class="plate-header"><h3>${escapeHtml(b.name)}</h3><span class="stamp">${escapeHtml(b.population)}</span></div>
            <p class="muted" style="font-size:0.88rem;">${escapeHtml(b.vibe)}</p>
            <p class="dim" style="font-size:0.82rem;">${escapeHtml(b.tone)}</p>
          </article>
        `).join('')}
      </div>
      <div class="plate">
        <div class="plate-header"><h2>All 16 New Haven Districts</h2><span class="stamp">Active Grid</span></div>
        <div class="card-grid">
          ${DISTRICTS.map((d) => `
            <article class="plate plate-compact">
              <div class="plate-header"><h3>${escapeHtml(d.name)}</h3><span class="stamp ${d.portAccess ? 'stamp-sodium' : ''}">${escapeHtml(d.portAccess ? 'Port Pier' : d.boroughId)}</span></div>
              <p class="muted" style="font-size:0.86rem;">${escapeHtml(d.sensoryDesc)}</p>
              <p class="dim mono" style="font-size:0.72rem;">Precinct: ${escapeHtml(d.precinctName)} (${escapeHtml(d.precinctLead)})</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeTab === 'syndicates') {
    contentHtml = `
      <div class="plate">
        <div class="plate-header"><h2>12 Major Syndicates</h2><span class="stamp stamp-crimson">Organized Power</span></div>
        <div class="card-grid">
          ${MAJOR_SYNDICATES.map((s) => `
            <article class="plate plate-compact">
              <div class="plate-header"><h3>${escapeHtml(s.name)}</h3><span class="stamp">${escapeHtml(s.boss)}</span></div>
              <div class="quote-block">“${escapeHtml(s.quote)}”</div>
              <p class="muted" style="font-size:0.85rem;">${escapeHtml(s.rackets)}</p>
              <p class="dim mono" style="font-size:0.72rem;">${escapeHtml(s.revenueLore)}</p>
            </article>
          `).join('')}
        </div>
      </div>
      <div class="plate">
        <div class="plate-header"><h2>17 Street Crews</h2><span class="stamp">Neighborhood Turf</span></div>
        <div class="card-grid-compact">
          ${STREET_CREWS.map((c) => `
            <article class="plate plate-compact">
              <div class="choice-card-top"><strong class="choice-title">${escapeHtml(c.name)}</strong><span class="mono dim" style="font-size:0.72rem;">${c.members} mbrs</span></div>
              <p class="muted" style="font-size:0.82rem;">Lead: ${escapeHtml(c.leader)}</p>
              <p class="dim" style="font-size:0.8rem;">${escapeHtml(c.racket)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeTab === 'authorities') {
    contentHtml = `
      <div class="plate">
        <div class="plate-header"><h2>NHPD Chiefs’ Council Triangle</h2><span class="stamp stamp-bastion">Power Struggle</span></div>
        <div class="three-col">
          ${CHIEFS_COUNCIL.map((c) => `
            <article class="plate plate-compact">
              <div class="plate-header"><h3>${escapeHtml(c.name)}</h3><span class="stamp">${escapeHtml(c.alignment)}</span></div>
              <p class="dim mono" style="font-size:0.72rem;">${escapeHtml(c.role)} · Age ${c.age}</p>
              <div class="quote-block">“${escapeHtml(c.quote)}”</div>
              <p class="muted" style="font-size:0.84rem;">Pressure Point: ${escapeHtml(c.pressurePoint)}</p>
            </article>
          `).join('')}
        </div>
      </div>
      <div class="two-col">
        <div class="plate">
          <div class="plate-header"><h3>NHPD &amp; Federal Task Force Roster</h3><span class="stamp">${LAW_ENFORCEMENT_FIGURES.length}</span></div>
          ${LAW_ENFORCEMENT_FIGURES.map((l) => `
            <div class="stat-row" style="align-items:flex-start; flex-direction:column; gap:2px;">
              <div style="width:100%; display:flex; justify-content:space-between; gap:8px;">
                <strong>${escapeHtml(l.name)}</strong>
                <span class="stamp">${escapeHtml(l.agency)}</span>
              </div>
              <span class="dim" style="font-size:0.8rem;">${escapeHtml(l.alignment)} — ${escapeHtml(l.pressurePoint)}</span>
            </div>
          `).join('')}
        </div>
        <div class="plate">
          <div class="plate-header"><h3>City Hall &amp; Port Authority</h3><span class="stamp">${CITY_HALL_FIGURES.length}</span></div>
          ${CITY_HALL_FIGURES.map((ch) => `
            <div class="stat-row" style="align-items:flex-start; flex-direction:column; gap:2px;">
              <div style="width:100%; display:flex; justify-content:space-between; gap:8px;">
                <strong>${escapeHtml(ch.name)}</strong>
                <span class="stamp">${escapeHtml(ch.role)}</span>
              </div>
              <span class="muted" style="font-size:0.8rem; font-style:italic;">“${escapeHtml(ch.quote)}”</span>
              <span class="dim" style="font-size:0.78rem;">${escapeHtml(ch.pressurePoint)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    contentHtml = `
      <div class="plate">
        <div class="plate-header"><h2>Service Providers, Fixers &amp; Undercity Figures</h2><span class="stamp">${CONTACTS.length} Profiles</span></div>
        <div class="card-grid">
          ${CONTACTS.map((c) => `
            <article class="plate plate-compact">
              <div class="plate-header"><h3>${escapeHtml(c.name)}</h3><span class="stamp">${escapeHtml(c.alignment)}</span></div>
              <p class="dim mono" style="font-size:0.72rem;">${escapeHtml(c.role)} · ${escapeHtml(c.cityId.replaceAll('_', ' ').toUpperCase())}</p>
              <div class="quote-block">“${escapeHtml(c.quote)}”</div>
              <p class="muted" style="font-size:0.8rem;">Services: ${escapeHtml(c.services.map((s) => s.label).join(' · '))}</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="hub-shell">
      ${standalone ? `
        <div class="plate-header">
          <div>
            <h2>Classified World Archives</h2>
            <p class="dim" style="font-size:0.88rem;">Canonical reference dossier for New Arcadia, New Haven City, syndicates, law enforcement, and underground service providers.</p>
          </div>
          <button id="btn-archive-back" class="btn btn-ghost" type="button">← Back to Title</button>
        </div>
      ` : ''}
      <nav class="hub-tabs" aria-label="Archive Sections">${tabsHtml}</nav>
      ${contentHtml}
    </div>
  `;

  container.querySelector('#btn-archive-back')?.addEventListener('click', () => actions.onBackTitle?.());
  container.querySelectorAll('[data-archive-tab]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectTab?.(btn.getAttribute('data-archive-tab')));
  });
}
