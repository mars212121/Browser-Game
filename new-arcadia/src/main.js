import { FEATURED_PROTAGONISTS } from './data/academies.js';
import { FLASHPOINT_PRESETS } from './data/operations.js';
import {
  createProtagonist,
  createInitialCampaignState,
  createFlashpointState,
  saveCampaign,
  loadCampaign,
  hasSavedCampaign,
  getSavedCampaignSummary,
  exportCampaignJson,
  importCampaignJson
} from './engine/state.js';
import { establishDistrictAsset, buyoutBrokerOath, queueLaunderAmount, advanceNight } from './engine/economy.js';
import { executeContactService, equipGearItem } from './engine/network.js';
import {
  createTacticalState,
  getTacticalActions,
  movePlayerUnit,
  executeTacticalAction,
  endTacticalTurn,
  extractFromTactical,
  resolveTacticalRewards
} from './engine/tactical.js';
import {
  createNegotiation,
  executeNegotiationStance,
  resolveNegotiationReward
} from './engine/negotiation.js';
import { audio } from './engine/audio.js';
import { renderTitle, stopTitleBackdrop } from './ui/renderTitle.js';
import { renderOriginWizard } from './ui/renderOrigin.js';
import { renderHeader, renderCityHub } from './ui/renderCityHub.js';
import { stopCityMapLoop } from './ui/renderCityMap.js';
import { renderTactical, stopTacticalLoop } from './ui/renderTactical.js';
import { renderNegotiation } from './ui/renderNegotiation.js';
import { renderDossier } from './ui/renderDossier.js';
import { escapeHtml, formatMoney, formatKompromatLabel } from './ui/utils.js';

const headerEl = document.getElementById('app-header');
const mainEl = document.getElementById('app-main');
const modalEl = document.getElementById('app-modal');
const toastsEl = document.getElementById('app-toasts');

let appState = null;
let currentView = 'title'; // 'title' | 'origin' | 'hub' | 'tactical' | 'negotiation' | 'archives'
let modalLocked = false;

let originDraft = {
  step: 1,
  name: 'Kaelen Vance',
  callsign: 'VEIL-09',
  originId: 'crimson_veil',
  cliqueId: 'shadows',
  majorId: 'combat_assassination',
  minorId: 'underworld_economics'
};

let uiMeta = {
  netCategory: 'all',
  netSearch: '',
  netDistrictFilter: null,
  archiveTab: 'cities'
};

let tacticalUi = {
  mode: 'move',
  selectedActionId: null,
  hoverTile: null
};

function showToast(message, isDanger = false) {
  if (!toastsEl) return;
  const el = document.createElement('div');
  el.className = `toast ${isDanger ? 'is-danger' : ''}`;
  el.textContent = message;
  toastsEl.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function stopAllLoops() {
  stopTitleBackdrop();
  stopCityMapLoop();
  stopTacticalLoop();
}

function persist() {
  if (appState && !appState.flashpointMode) saveCampaign(appState);
}

function openModal(title, bodyHtml, { bind = null, locked = false } = {}) {
  if (!modalEl) return;
  modalLocked = Boolean(locked);
  modalEl.innerHTML = `
    <div class="modal-window">
      <div class="plate-header">
        <h2 id="modal-title">${escapeHtml(title)}</h2>
        ${locked ? '' : '<button id="btn-modal-close" class="btn btn-sm btn-ghost" type="button">Close</button>'}
      </div>
      <div>${bodyHtml}</div>
    </div>
  `;
  modalEl.classList.remove('hidden');
  modalEl.querySelector('#btn-modal-close')?.addEventListener('click', closeModal);
  bind?.(modalEl);
}

function closeModal() {
  if (!modalEl) return;
  modalLocked = false;
  modalEl.classList.add('hidden');
  modalEl.innerHTML = '';
}

modalEl?.addEventListener('click', (e) => {
  if (e.target === modalEl && !modalLocked) closeModal();
});

function openExportModal() {
  const json = appState ? exportCampaignJson(appState) : '';
  openModal('Export Dossier Backup', `
    <p class="muted" style="font-size:0.9rem;">Auto-saved locally under <span class="mono">new_arcadia_dossier_v1</span>. Copy the JSON below to archive or transfer your file.</p>
    <textarea id="txt-export" class="text-input mono" rows="5" readonly style="font-size:0.74rem;">${escapeHtml(json)}</textarea>
    <div class="modal-actions">
      <button id="btn-copy-json" class="btn btn-primary" type="button">Copy JSON</button>
      <button id="btn-done-json" class="btn btn-ghost" type="button">Done</button>
    </div>
  `, {
    bind: (root) => {
      root.querySelector('#btn-copy-json')?.addEventListener('click', () => {
        const box = root.querySelector('#txt-export');
        box?.select();
        navigator.clipboard?.writeText(box?.value || '').catch(() => {});
        showToast('Dossier JSON copied.');
      });
      root.querySelector('#btn-done-json')?.addEventListener('click', closeModal);
    }
  });
}

function openImportModal() {
  openModal('Import Dossier JSON', `
    <p class="muted" style="font-size:0.9rem;">Paste a previously exported New Arcadia JSON save to restore your campaign.</p>
    <textarea id="txt-import" class="text-input mono" rows="5" placeholder='{"version":1,"player":{...}}'></textarea>
    <div class="modal-actions">
      <button id="btn-cancel-imp" class="btn btn-ghost" type="button">Cancel</button>
      <button id="btn-do-imp" class="btn btn-primary" type="button">Restore Dossier</button>
    </div>
  `, {
    bind: (root) => {
      root.querySelector('#btn-cancel-imp')?.addEventListener('click', closeModal);
      root.querySelector('#btn-do-imp')?.addEventListener('click', () => {
        const loaded = importCampaignJson(root.querySelector('#txt-import')?.value || '');
        if (!loaded) {
          showToast('Invalid Dossier JSON.', true);
          return;
        }
        appState = loaded;
        currentView = loaded.activeTactical ? 'tactical' : (loaded.activeNegotiation ? 'negotiation' : 'hub');
        saveCampaign(appState);
        closeModal();
        audio.playStamp();
        showToast(`Restored ${loaded.player.name}.`);
        renderApp();
      });
    }
  });
}

function openNightReportModal(summary) {
  openModal(`Dawn of Night ${summary.night} — Ledger Summary`, `
    <div class="stat-row"><span class="muted">Dirty Cash Earned</span><span class="mono" style="color:var(--sodium-bright);">+${escapeHtml(formatMoney(summary.dirtyIncome))}</span></div>
    <div class="stat-row"><span class="muted">Clean Cash Earned</span><span class="mono" style="color:var(--laundered-bright);">+${escapeHtml(formatMoney(summary.cleanIncome))}</span></div>
    ${summary.washedNet > 0 ? `<div class="stat-row"><span class="muted">Laundered Overnight</span><span class="mono">${escapeHtml(formatMoney(summary.washedGross))} → ${escapeHtml(formatMoney(summary.washedNet))}${summary.brokerCut ? ` (Broker -${formatMoney(summary.brokerCut)})` : ''}</span></div>` : ''}
    <div class="stat-row"><span class="muted">Current Standing</span><strong class="display">${escapeHtml(summary.newRank)}</strong></div>
    ${summary.monthReset ? '<p class="dim mono" style="font-size:0.78rem; margin-top:8px;">NEW MONTH LEDGER: Contact monthly query/manifest limits reset.</p>' : ''}
    ${summary.escalation ? `<p style="color:var(--crimson-bright); font-family:var(--font-mono); font-size:0.8rem; margin-top:8px;">${escapeHtml(summary.escalation)}</p>` : ''}
    <div class="modal-actions"><button id="btn-night-ok" class="btn btn-primary" type="button">Acknowledge</button></div>
  `, {
    bind: (root) => root.querySelector('#btn-night-ok')?.addEventListener('click', closeModal)
  });
}

function finishTacticalIfEnded() {
  const combat = appState?.activeTactical;
  if (!combat || !combat.outcome) return;
  const res = resolveTacticalRewards(appState, combat);
  appState.activeTactical = null;
  currentView = 'hub';
  persist();

  openModal(res.outcome === 'victory' ? 'Operation Debrief — Sector Secured' : 'Operation Debrief — Disengaged', `
    <div class="stat-row"><span class="muted">Alert Discipline</span><span class="stamp ${combat.alertState === 'COVERT' ? 'stamp-clean' : 'stamp-crimson'}">${escapeHtml(combat.alertState)}</span></div>
    <div class="stat-row"><span class="muted">Dirty Cash Secured</span><span class="mono" style="color:var(--sodium-bright);">+${escapeHtml(formatMoney(res.dirtyGain || 0))}</span></div>
    <div class="stat-row"><span class="muted">Clean / Seized Cash</span><span class="mono" style="color:var(--laundered-bright);">+${escapeHtml(formatMoney(res.cleanGain || 0))}</span></div>
    <div class="stat-row"><span class="muted">Case Evidence</span><span class="mono">+${res.evidenceGain || 0}%</span></div>
    ${res.kompromatDropped ? `<div class="stat-row"><span class="muted">Kompromat Found</span><span class="stamp stamp-clean">${escapeHtml(formatKompromatLabel(res.kompromatDropped))}</span></div>` : ''}
    ${res.unlockedContact ? `<p style="color:var(--bastion-bright); margin-top:8px; font-weight:600;">Unlocked Contact: Nadine Cole (Federal Courthouse Admin — Free Grand Jury & Subpoena Intel!)</p>` : ''}
    <div class="modal-actions"><button id="btn-debrief-ok" class="btn btn-primary" type="button">Return to City Hub</button></div>
  `, {
    locked: true,
    bind: (root) => root.querySelector('#btn-debrief-ok')?.addEventListener('click', () => {
      closeModal();
      renderApp();
    })
  });
}

function finishNegotiationIfEnded() {
  const neg = appState?.activeNegotiation;
  if (!neg || !neg.outcome) return;
  const res = resolveNegotiationReward(appState, neg);
  appState.activeNegotiation = null;
  currentView = 'hub';
  persist();

  openModal(res.outcome === 'sealed' ? 'Sit-Down Closed — Deal Sealed' : 'Sit-Down Collapsed — Walkout', `
    <p class="muted">${escapeHtml(res.outcome === 'sealed' ? `${neg.name} yielded on ${neg.stakesLabel}.` : `${neg.name} walked away before terms closed (+10 Local Heat).`)}</p>
    ${res.outcome === 'sealed' && res.reward?.unlockContactId ? '<p style="color:var(--bastion-bright); margin-top:8px;">Nadine Cole’s blackmail photos are burned. She now feeds Grand Jury & Subpoena alerts directly to you.</p>' : ''}
    <div class="modal-actions"><button id="btn-neg-done" class="btn btn-primary" type="button">Back to New Haven</button></div>
  `, {
    locked: true,
    bind: (root) => root.querySelector('#btn-neg-done')?.addEventListener('click', () => {
      closeModal();
      renderApp();
    })
  });
}

function handleAdvanceNight() {
  const summary = advanceNight(appState);
  audio.playCash();
  persist();
  renderApp();
  openNightReportModal(summary);
}

function launchTacticalOp(districtId) {
  appState.activeTactical = createTacticalState(appState, districtId);
  tacticalUi = { mode: 'move', selectedActionId: null, hoverTile: null };
  currentView = 'tactical';
  audio.playRadio();
  persist();
  renderApp();
}

function launchNegotiation(targetId) {
  appState.activeNegotiation = createNegotiation(appState, targetId);
  currentView = 'negotiation';
  audio.playStamp();
  persist();
  renderApp();
}

function renderApp() {
  stopAllLoops();
  mainEl.classList.toggle('is-title', currentView === 'title');

  renderHeader(headerEl, currentView === 'title' || currentView === 'origin' || currentView === 'archives' ? null : appState, { audioMuted: audio.muted }, {
    onToggleAudio: () => { audio.toggleMute(); renderApp(); },
    onSaveGame: () => {
      if (appState && !appState.flashpointMode) saveCampaign(appState);
      audio.playStamp();
      openExportModal();
    },
    onReturnTitle: () => { persist(); audio.playClick(); currentView = 'title'; renderApp(); }
  });

  if (currentView === 'title') {
    renderTitle(mainEl, {
      hasSave: hasSavedCampaign(),
      savedSummary: getSavedCampaignSummary(),
      flashpoints: FLASHPOINT_PRESETS
    }, {
      onContinue: () => {
        const loaded = loadCampaign();
        if (!loaded) return showToast('Could not read saved dossier.', true);
        appState = loaded;
        currentView = loaded.activeTactical ? 'tactical' : (loaded.activeNegotiation ? 'negotiation' : 'hub');
        audio.playStamp();
        renderApp();
      },
      onNewCampaign: () => { audio.playClick(); currentView = 'origin'; renderApp(); },
      onOpenArchives: () => { audio.playClick(); currentView = 'archives'; renderApp(); },
      onImport: () => { audio.playClick(); openImportModal(); },
      onLaunchFlashpoint: (presetId) => {
        const { state, preset } = createFlashpointState(presetId);
        appState = state;
        audio.playStamp();
        if (preset.mode === 'negotiation') launchNegotiation(preset.targetId);
        else launchTacticalOp(preset.districtId);
      }
    });
    return;
  }

  if (currentView === 'archives') {
    renderDossier(mainEl, uiMeta.archiveTab, { standalone: true }, {
      onBackTitle: () => { audio.playClick(); currentView = 'title'; renderApp(); },
      onSelectTab: (tabId) => { audio.playClick(); uiMeta.archiveTab = tabId; renderApp(); }
    });
    return;
  }

  if (currentView === 'origin') {
    renderOriginWizard(mainEl, originDraft, {
      onApplyPreset: (presetId) => {
        const preset = FEATURED_PROTAGONISTS.find((f) => f.id === presetId);
        if (!preset) return;
        originDraft = { step: 3, ...preset };
        audio.playStamp();
        renderApp();
      },
      onSelectOrigin: (oid) => {
        originDraft.originId = oid;
        originDraft.cliqueId = null;
        originDraft.majorId = null;
        originDraft.minorId = null;
        audio.playClick();
        renderApp();
      },
      onSelectClique: (cid) => { originDraft.cliqueId = cid; audio.playClick(); renderApp(); },
      onSelectMajor: (mid) => { originDraft.majorId = mid; audio.playClick(); renderApp(); },
      onSelectMinor: (mid) => { originDraft.minorId = mid; audio.playClick(); renderApp(); },
      onUpdateName: (val) => { originDraft.name = val; },
      onUpdateCallsign: (val) => { originDraft.callsign = val; },
      onStep: (s) => { originDraft.step = Math.max(1, Math.min(3, s)); audio.playClick(); renderApp(); },
      onBackTitle: () => { audio.playClick(); currentView = 'title'; renderApp(); },
      onFinish: () => {
        const protagonist = createProtagonist(originDraft);
        appState = createInitialCampaignState(protagonist);
        currentView = 'hub';
        saveCampaign(appState);
        audio.playStamp();
        showToast(`Dossier stamped: ${protagonist.name} (${protagonist.callsign}).`);
        renderApp();
      }
    });
    return;
  }

  if (currentView === 'tactical' && appState?.activeTactical) {
    renderTactical(mainEl, appState.activeTactical, tacticalUi, {
      onSetMode: (mode, actionId) => {
        tacticalUi.mode = mode;
        tacticalUi.selectedActionId = actionId;
        audio.playClick();
        renderApp();
      },
      onExecuteSelf: (actionId) => {
        const res = executeTacticalAction(appState.activeTactical, actionId, 0, 0);
        if (!res.ok) showToast(res.reason, true);
        else audio.playClick();
        persist();
        renderApp();
      },
      onClickTile: (x, y) => {
        const combat = appState.activeTactical;
        if (tacticalUi.mode === 'move') {
          const res = movePlayerUnit(combat, x, y);
          if (!res.ok) showToast(res.reason, true);
          else audio.playClick();
        } else if (tacticalUi.selectedActionId) {
          const act = getTacticalActions(combat).find((a) => a.id === tacticalUi.selectedActionId);
          const res = executeTacticalAction(combat, tacticalUi.selectedActionId, x, y);
          if (!res.ok) showToast(res.reason, true);
          else if (act?.noise === 'loud') audio.playGunshot();
          else audio.playSuppressedShot();
        }
        persist();
        if (combat.outcome) finishTacticalIfEnded();
        else renderApp();
      },
      onEndTurn: () => {
        endTacticalTurn(appState.activeTactical);
        audio.playRadio();
        persist();
        if (appState.activeTactical.outcome) finishTacticalIfEnded();
        else renderApp();
      },
      onExtract: () => {
        extractFromTactical(appState.activeTactical);
        finishTacticalIfEnded();
      }
    });
    return;
  }

  if (currentView === 'negotiation' && appState?.activeNegotiation) {
    renderNegotiation(mainEl, appState, appState.activeNegotiation, {
      onSelectStance: (stanceId) => {
        const res = executeNegotiationStance(appState, appState.activeNegotiation, stanceId);
        if (!res.ok) return showToast(res.reason, true);
        if (appState.activeNegotiation.outcome === 'sealed') audio.playDeal();
        else if (appState.activeNegotiation.outcome === 'walkout') audio.playWarning();
        else audio.playStamp();
        persist();
        if (appState.activeNegotiation.outcome) finishNegotiationIfEnded();
        else renderApp();
      },
      onAbort: () => {
        appState.activeNegotiation = null;
        currentView = 'hub';
        audio.playClick();
        persist();
        renderApp();
      }
    });
    return;
  }

  // City Hub default
  renderCityHub(mainEl, appState, uiMeta, {
    onSelectTab: (tabId) => { audio.playClick(); appState.hubTab = tabId; persist(); renderApp(); },
    onSelectDistrict: (did) => { audio.playClick(); appState.selectedDistrictId = did; persist(); renderApp(); },
    onSelectCity: (cid) => { audio.playClick(); appState.selectedCityId = cid; persist(); renderApp(); },
    onLaunchOp: (did) => launchTacticalOp(did),
    onStartNegotiation: (tid) => launchNegotiation(tid),
    onBuildAsset: (did, aid) => {
      const res = establishDistrictAsset(appState, did, aid);
      showToast(res.message || res.reason, !res.ok);
      if (res.ok) audio.playStamp();
      else audio.playWarning();
      persist();
      renderApp();
    },
    onFilterDistrictContacts: (did) => {
      uiMeta.netDistrictFilter = did;
      uiMeta.netCategory = 'all';
      appState.hubTab = 'network';
      audio.playClick();
      renderApp();
    },
    onSelectNetCategory: (cat) => { uiMeta.netCategory = cat; audio.playClick(); renderApp(); },
    onNetSearch: (q) => {
      uiMeta.netSearch = q;
      renderApp();
      const inp = mainEl.querySelector('#inp-net-search');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(q.length, q.length);
      }
    },
    onUseService: (cid, sid) => {
      const res = executeContactService(appState, cid, sid, appState.selectedDistrictId);
      showToast(res.message || res.reason, !res.ok);
      if (res.ok) audio.playCash();
      else audio.playWarning();
      persist();
      renderApp();
    },
    onQueueLaunder: (amt) => {
      const q = queueLaunderAmount(appState, amt);
      audio.playClick();
      showToast(`Queued ${formatMoney(q)} for overnight laundering.`);
      persist();
      renderApp();
    },
    onBuyoutBroker: () => {
      const res = buyoutBrokerOath(appState);
      showToast(res.message || res.reason, !res.ok);
      if (res.ok) audio.playDeal();
      persist();
      renderApp();
    },
    onEquipGear: (gid) => {
      const res = equipGearItem(appState, gid);
      showToast(res.message || res.reason, !res.ok);
      if (res.ok) audio.playClick();
      persist();
      renderApp();
    },
    onAdvanceNight: () => handleAdvanceNight(),
    onSelectArchiveTab: (t) => { uiMeta.archiveTab = t; audio.playClick(); renderApp(); }
  });
}

// Tactical keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (currentView !== 'tactical' || !appState?.activeTactical) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const combat = appState.activeTactical;
  if (e.key === 'm' || e.key === 'M' || e.key === 'Escape') {
    tacticalUi.mode = 'move';
    tacticalUi.selectedActionId = null;
    renderApp();
  } else if (e.key === ' ') {
    e.preventDefault();
    endTacticalTurn(combat);
    if (combat.outcome) finishTacticalIfEnded();
    else renderApp();
  } else if (/^[1-7]$/.test(e.key)) {
    const idx = Number(e.key) - 1;
    const act = getTacticalActions(combat)[idx];
    if (act && !act.disabled) {
      if (act.self) {
        const res = executeTacticalAction(combat, act.id, 0, 0);
        if (!res.ok) showToast(res.reason, true);
      } else {
        tacticalUi.mode = 'action';
        tacticalUi.selectedActionId = act.id;
      }
      renderApp();
    }
  }
});

renderApp();
