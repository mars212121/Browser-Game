import { getNegotiationStances } from '../engine/negotiation.js';
import { escapeHtml, formatKompromatLabel, meterHtml } from './utils.js';

export function renderNegotiation(container, state, neg, actions = {}) {
  const stances = getNegotiationStances(state, neg);

  container.innerHTML = `
    <section class="negotiation-layout">
      <div class="plate">
        <div class="plate-header">
          <div>
            <h2>Sit-Down: ${escapeHtml(neg.name)}</h2>
            <span class="dim mono" style="font-size:0.74rem;">${escapeHtml(neg.title)} · Round ${neg.round}</span>
          </div>
          <span class="stamp ${neg.hasKompromat ? 'stamp-clean' : 'stamp-sodium'}">${neg.hasKompromat ? 'Kompromat Loaded' : 'Cold Approach'}</span>
        </div>
        <div class="quote-block" style="font-size:1.08rem;">“${escapeHtml(neg.quote)}”</div>
        <div class="plate-inset">
          <div class="stat-row">
            <span class="mono muted">TARGET COMPOSURE (Break at 0)</span>
            <span class="mono" style="color:var(--sodium-bright);">${neg.composure}/${neg.maxComposure}</span>
          </div>
          ${meterHtml(neg.composure, neg.maxComposure, '')}
          <div class="stat-row" style="margin-top:10px;">
            <span class="mono muted">TARGET PATIENCE (Walkout at 0)</span>
            <span class="mono" style="color:var(--crimson-bright);">${neg.patience}/${neg.maxPatience}</span>
          </div>
          ${meterHtml(neg.patience, neg.maxPatience, 'is-crimson')}
        </div>
        <div class="stat-row">
          <span class="dim">Stakes on the Table</span>
          <strong class="display" style="font-size:0.96rem;">${escapeHtml(neg.stakesLabel)}</strong>
        </div>
        <div class="stat-row">
          <span class="dim">Matching File</span>
          <span class="mono">${escapeHtml(formatKompromatLabel(neg.kompromatId))} (${neg.hasKompromat ? 'HELD' : 'MISSING'})</span>
        </div>
        <div class="form-grid" style="gap:8px;">
          ${stances.map((s) => `
            <button data-neg-stance="${escapeHtml(s.id)}" class="choice-card" type="button" ${s.disabled || neg.outcome ? 'disabled' : ''}>
              <div class="choice-card-top">
                <strong class="choice-title">${escapeHtml(s.label)}</strong>
              </div>
              <span class="dim" style="font-size:0.83rem;">${escapeHtml(s.desc)}</span>
            </button>
          `).join('')}
        </div>
        <div class="modal-actions">
          <button id="btn-neg-walk" class="btn btn-ghost" type="button">Step Away from Table</button>
        </div>
      </div>

      <aside class="plate">
        <div class="plate-header"><h3>Booth Transcript</h3><span class="stamp">Live Read</span></div>
        <div class="log-feed" style="max-height:460px;">
          ${neg.log.map((l) => `<div class="log-entry is-${escapeHtml(l.kind || 'intel')}">${escapeHtml(l.text)}</div>`).join('')}
        </div>
      </aside>
    </section>
  `;

  container.querySelectorAll('[data-neg-stance]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSelectStance?.(btn.getAttribute('data-neg-stance')));
  });
  container.querySelector('#btn-neg-walk')?.addEventListener('click', () => actions.onAbort?.());
}
