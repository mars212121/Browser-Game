import { ORIGINS, FEATURED_PROTAGONISTS, getOrigin } from '../data/academies.js';
import { escapeHtml, formatMoney } from './utils.js';

export function renderOriginWizard(container, draft, actions = {}) {
  const origin = getOrigin(draft.originId || 'crimson_veil');
  const clique = origin.cliques.find((c) => c.id === draft.cliqueId) || origin.cliques[0];
  const major = origin.courses.find((c) => c.id === draft.majorId) || origin.courses[0];
  const minor = origin.courses.find((c) => c.id === draft.minorId && c.id !== major.id) || origin.courses[1];

  const featuredHtml = FEATURED_PROTAGONISTS.map((fp) => `
    <button data-preset-id="${escapeHtml(fp.id)}" class="choice-card" type="button">
      <div class="choice-card-top">
        <strong class="choice-title">${escapeHtml(fp.name)}</strong>
        <span class="stamp ${fp.originId === 'iron_bastion' ? 'stamp-bastion' : (fp.originId === 'crimson_veil' ? 'stamp-crimson' : 'stamp-sodium')}">${escapeHtml(fp.callsign)}</span>
      </div>
      <span class="dim" style="font-size:0.84rem;">${escapeHtml(fp.summary)}</span>
    </button>
  `).join('');

  const originCards = ORIGINS.map((o) => `
    <button data-origin-id="${escapeHtml(o.id)}" class="choice-card ${o.id === origin.id ? 'is-selected' : ''}" type="button">
      <div class="choice-card-top">
        <strong class="choice-title">${escapeHtml(o.name)}</strong>
        <span class="stamp ${o.alignment === 'law' ? 'stamp-bastion' : (o.alignment === 'underworld' ? 'stamp-crimson' : 'stamp-sodium')}">${escapeHtml(o.alignment)}</span>
      </div>
      <span class="muted" style="font-size:0.86rem;">${escapeHtml(o.tagline)}</span>
      <span class="dim mono" style="font-size:0.72rem;">${escapeHtml(o.location)} · ${escapeHtml(o.leader)}</span>
    </button>
  `).join('');

  const cliqueCards = origin.cliques.map((c) => `
    <button data-clique-id="${escapeHtml(c.id)}" class="choice-card ${c.id === clique.id ? 'is-selected' : ''}" type="button">
      <div class="choice-card-top">
        <strong class="choice-title">${escapeHtml(c.name)}</strong>
      </div>
      <span class="dim" style="font-size:0.84rem;">${escapeHtml(c.desc)}</span>
      <span class="mono muted" style="font-size:0.72rem;">
        ${c.bonuses.cleanCash ? `+${formatMoney(c.bonuses.cleanCash)} Clean ` : ''}
        ${c.bonuses.dirtyCash ? `+${formatMoney(c.bonuses.dirtyCash)} Dirty` : ''}
      </span>
    </button>
  `).join('');

  const courseOptions = (selectedId, disabledId, slotAttr) => origin.courses.map((co) => `
    <button data-${slotAttr}="${escapeHtml(co.id)}" class="choice-card ${co.id === selectedId ? 'is-selected' : ''}" type="button" ${co.id === disabledId ? 'disabled' : ''}>
      <div class="choice-card-top">
        <strong class="choice-title">${escapeHtml(co.name)}</strong>
      </div>
      <span class="dim" style="font-size:0.82rem;">${escapeHtml(co.desc)}</span>
    </button>
  `).join('');

  const previewStats = { ...origin.baseStats };
  for (const [k, v] of Object.entries(clique.bonuses || {})) if (k in previewStats) previewStats[k] += v;
  for (const c of [major, minor]) for (const [k, v] of Object.entries(c.statBonus || {})) if (k in previewStats) previewStats[k] += v;

  let bodyHtml = '';
  if (draft.step === 1) {
    bodyHtml = `
      <div class="plate">
        <div class="plate-header">
          <h2>Quick-Fill Featured Archetypes</h2>
          <span class="stamp">Instant Dossier</span>
        </div>
        <div class="three-col">${featuredHtml}</div>
      </div>
      <div class="plate">
        <div class="plate-header">
          <h2>Step 1 of 3 — Choose Your Institution or Street Roots</h2>
          <span class="stamp stamp-sodium">Origin Path</span>
        </div>
        <div class="three-col">${originCards}</div>
        <div class="plate-inset">
          <div class="quote-block">“${escapeHtml(origin.motto)}”</div>
          <p class="muted" style="margin-top:8px; font-size:0.9rem;">${escapeHtml(origin.mechanicNote)}</p>
        </div>
        <div class="modal-actions">
          <button id="btn-wizard-back-title" class="btn btn-ghost" type="button">Back to Title</button>
          <button id="btn-wizard-next" class="btn btn-primary" type="button">Next: Clique &amp; Training →</button>
        </div>
      </div>
    `;
  } else if (draft.step === 2) {
    bodyHtml = `
      <div class="plate">
        <div class="plate-header">
          <h2>Step 2 of 3 — ${escapeHtml(origin.name)} Standing &amp; Curriculum</h2>
          <span class="stamp">${escapeHtml(origin.leader)}</span>
        </div>
        <h3 style="font-size:0.95rem;">Select Clique / Background</h3>
        <div class="card-grid">${cliqueCards}</div>
        <div class="two-col" style="margin-top:6px;">
          <div class="form-grid">
            <h3 style="font-size:0.95rem;">Primary Course / Discipline (Major)</h3>
            ${courseOptions(major.id, minor.id, 'major-id')}
          </div>
          <div class="form-grid">
            <h3 style="font-size:0.95rem;">Secondary Course / Discipline (Minor)</h3>
            ${courseOptions(minor.id, major.id, 'minor-id')}
          </div>
        </div>
        <div class="modal-actions">
          <button id="btn-wizard-prev" class="btn btn-ghost" type="button">← Back</button>
          <button id="btn-wizard-next" class="btn btn-primary" type="button">Next: Stamp Dossier →</button>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="two-col">
        <div class="plate">
          <div class="plate-header">
            <h2>Step 3 of 3 — Identity &amp; Entry</h2>
            <span class="stamp stamp-sodium">Final Clearance</span>
          </div>
          <div class="form-grid">
            <div>
              <label class="field-label" for="inp-char-name">Operative Name</label>
              <input id="inp-char-name" class="text-input" type="text" maxlength="40" value="${escapeHtml(draft.name || '')}" placeholder="e.g. Kaelen Vance">
            </div>
            <div>
              <label class="field-label" for="inp-char-callsign">Wiretap Callsign / Alias</label>
              <input id="inp-char-callsign" class="text-input mono" type="text" maxlength="16" value="${escapeHtml(draft.callsign || '')}" placeholder="e.g. NIGHTJAR">
            </div>
          </div>
          <div class="plate-inset" style="margin-top:6px;">
            <div class="stat-row"><span class="muted">Institution / Origin</span><strong class="display">${escapeHtml(origin.name)}</strong></div>
            <div class="stat-row"><span class="muted">Clique / Roots</span><span>${escapeHtml(clique.name)}</span></div>
            <div class="stat-row"><span class="muted">Disciplines</span><span>${escapeHtml(major.name)} · ${escapeHtml(minor.name)}</span></div>
            <div class="stat-row"><span class="muted">Starting Turf</span><span class="mono">${escapeHtml(origin.startingDistrictId.replaceAll('_', ' ').toUpperCase())}</span></div>
          </div>
          <div class="modal-actions">
            <button id="btn-wizard-prev" class="btn btn-ghost" type="button">← Back</button>
            <button id="btn-wizard-finish" class="btn btn-primary" type="button">Stamp Dossier &amp; Enter New Haven</button>
          </div>
        </div>
        <div class="plate">
          <div class="plate-header">
            <h3>Projected Profile</h3>
            <span class="stamp">${escapeHtml(origin.alignment)}</span>
          </div>
          ${Object.entries(previewStats).map(([k, v]) => `
            <div class="stat-row">
              <span class="mono muted" style="text-transform:uppercase;">${escapeHtml(k)}</span>
              <span class="mono" style="color:var(--sodium-bright); font-weight:600;">${v}</span>
            </div>
          `).join('')}
          <div class="plate-inset">
            <p class="dim" style="font-size:0.84rem;">${escapeHtml(origin.mechanicNote)}</p>
          </div>
        </div>
      </div>
    `;
  }

  container.innerHTML = `<section class="wizard-shell">${bodyHtml}</section>`;

  container.querySelectorAll('[data-preset-id]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onApplyPreset?.(btn.getAttribute('data-preset-id')));
  });
  container.querySelectorAll('[data-origin-id]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectOrigin?.(btn.getAttribute('data-origin-id')));
  });
  container.querySelectorAll('[data-clique-id]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectClique?.(btn.getAttribute('data-clique-id')));
  });
  container.querySelectorAll('[data-major-id]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectMajor?.(btn.getAttribute('data-major-id')));
  });
  container.querySelectorAll('[data-minor-id]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectMinor?.(btn.getAttribute('data-minor-id')));
  });
  container.querySelector('#inp-char-name')?.addEventListener('input', (e) => actions.onUpdateName?.(e.target.value));
  container.querySelector('#inp-char-callsign')?.addEventListener('input', (e) => actions.onUpdateCallsign?.(e.target.value));
  container.querySelector('#btn-wizard-back-title')?.addEventListener('click', () => actions.onBackTitle?.());
  container.querySelector('#btn-wizard-prev')?.addEventListener('click', () => actions.onStep?.(draft.step - 1));
  container.querySelector('#btn-wizard-next')?.addEventListener('click', () => actions.onStep?.(draft.step + 1));
  container.querySelector('#btn-wizard-finish')?.addEventListener('click', () => actions.onFinish?.());
}
