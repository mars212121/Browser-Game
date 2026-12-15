import { getDungeon, PUZZLE_ENCOUNTERS } from './data/dungeons.js';
import { getAffinity } from './data/affinities.js';
import { REALMS } from './data/realms.js';
import { findCatalogItem, STORAGE_RINGS, ALCHEMY_RECIPES, formatCurrency } from './data/items.js';
import {
  getEffectiveStats,
  advanceTier,
  trainPerception,
  forgeTechnique,
  attemptMultiAffinityBurn,
  attemptRingStore,
  recalculateGuildRank,
  performVitalisBurn
} from './engine/progression.js';
import {
  createNewPlayer,
  createInitialGameState,
  createGideonCampaign,
  isConfluenceActive,
  advanceDay,
  SKIRMISH_PRESETS,
  createSkirmishPreset,
  saveGame,
  loadGame,
  hasSavedGame,
  getSavedSummary,
  exportSaveString,
  importSaveString
} from './engine/state.js';
import {
  generateDungeonRun,
  generateDungeonFloor,
  unlockConnectedNodes,
  canEnterNode
} from './engine/dungeonGen.js';
import {
  createCombatState,
  getPlayerActionList,
  movePlayer,
  executePlayerAction,
  toggleSovereignForm,
  toggleFlight,
  cycleAscendantState,
  openDomain,
  collapseDomain,
  endPlayerTurn,
  attemptRetreat,
  collectCombatRewards
} from './engine/combat.js';
import { audio } from './engine/audio.js';
import { renderTitle, stopTitleBackdrop } from './ui/renderTitle.js';
import { renderAwakening } from './ui/renderAwakening.js';
import { renderCompendium } from './ui/renderCompendium.js';
import { renderHeader, renderHub } from './ui/renderHub.js';
import { renderDungeonMap, stopDungeonMapLoop } from './ui/renderDungeonMap.js';
import { renderCombat, stopCombatLoop } from './ui/renderCombat.js';
import { escapeHtml } from './ui/utils.js';

const headerEl = document.getElementById('app-header');
const mainEl = document.getElementById('app-main');
const modalEl = document.getElementById('app-modal');
const toastsEl = document.getElementById('app-toasts');

let appState = null;
let currentView = 'title';
let currentSkirmishPresetId = null;
let modalLocked = false;

let awakeningDraft = {
  step: 1,
  name: 'Vaelen Cross',
  raceId: 'human',
  originId: 'guild_contractor',
  jobId: 'soldier',
  realmId: 'source',
  affinityId: 'mana_weaving'
};

let combatUiState = {
  mode: 'move',
  selectedActionId: null,
  hoverTile: null
};

let compendiumState = {
  compendiumTab: 'bestiary',
  compendiumShowAll: false
};

function showToast(message, isDanger = false) {
  if (!toastsEl) return;
  const el = document.createElement('div');
  el.className = `toast ${isDanger ? 'toast-danger' : ''}`;
  el.textContent = message;
  toastsEl.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 4200);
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
      <div id="modal-body">${bodyHtml}</div>
    </div>
  `;
  modalEl.classList.remove('hidden');
  modalEl.querySelector('#btn-modal-close')?.addEventListener('click', closeModal);
  if (typeof bind === 'function') {
    bind(modalEl);
  }
}

function closeModal() {
  if (!modalEl) return;
  modalLocked = false;
  modalEl.classList.add('hidden');
  modalEl.innerHTML = '';
}

if (modalEl) {
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl && !modalLocked) {
      closeModal();
    }
  });
}

function persistIfCampaign() {
  if (appState && !appState.skirmishMode) {
    saveGame(appState);
  }
}

function recordBestiary(monsterIds = []) {
  if (!appState) return;
  const set = new Set(appState.bestiaryUnlocked || []);
  for (const id of monsterIds) set.add(id);
  appState.bestiaryUnlocked = Array.from(set);
}

function stopAllLoops() {
  stopTitleBackdrop();
  stopDungeonMapLoop();
  stopCombatLoop();
}

function headerActions() {
  return {
    onToggleAudio: () => {
      audio.toggleMute();
      audio.playClick();
      renderApp();
    },
    onSaveGame: () => {
      if (saveGame(appState)) {
        audio.playStamp();
        showToast('Chronicle saved to local browser storage.');
        openSaveExportModal();
      }
    },
    onReturnTitle: () => {
      audio.playClick();
      persistIfCampaign();
      currentView = 'title';
      renderApp();
    }
  };
}

function openSaveExportModal() {
  const exported = appState ? exportSaveString(appState) : '';
  openModal('Chronicle Ledger — Save & Export', `
    <p class="muted">Your progress auto-saves locally after every action. Copy the chronicle string below to back up or transfer your save.</p>
    <label class="field-label" for="txt-export-save">Chronicle Backup JSON</label>
    <textarea id="txt-export-save" class="text-input mono" rows="4" readonly style="font-size:0.74rem;">${escapeHtml(exported)}</textarea>
    <div class="modal-actions">
      <button id="btn-copy-save" class="btn btn-primary" type="button">Copy Backup</button>
      <button id="btn-done-export" class="btn btn-ghost" type="button">Done</button>
    </div>
  `, {
    bind: (root) => {
      root.querySelector('#btn-copy-save')?.addEventListener('click', () => {
        const box = root.querySelector('#txt-export-save');
        if (box) {
          box.select();
          navigator.clipboard?.writeText(box.value).catch(() => {});
          showToast('Chronicle copied to clipboard.');
        }
      });
      root.querySelector('#btn-done-export')?.addEventListener('click', closeModal);
    }
  });
}

function openImportSaveModal() {
  openModal('Import Chronicle', `
    <p class="muted">Paste a previously exported ÆRITH Chronicle JSON string below to restore your Adventurer Card.</p>
    <label class="field-label" for="txt-import-save">Chronicle JSON</label>
    <textarea id="txt-import-save" class="text-input mono" rows="5" placeholder='{"version":1,"player":{...}}'></textarea>
    <div class="modal-actions">
      <button id="btn-cancel-import" class="btn btn-ghost" type="button">Cancel</button>
      <button id="btn-confirm-import" class="btn btn-primary" type="button">Restore Chronicle</button>
    </div>
  `, {
    bind: (root) => {
      root.querySelector('#btn-cancel-import')?.addEventListener('click', closeModal);
      root.querySelector('#btn-confirm-import')?.addEventListener('click', () => {
        const raw = root.querySelector('#txt-import-save')?.value || '';
        const loaded = importSaveString(raw);
        if (!loaded) {
          showToast('Invalid Chronicle JSON — import aborted.', true);
          return;
        }
        appState = loaded;
        currentView = loaded.activeCombat ? 'combat' : (loaded.activeDungeon ? 'dungeon' : 'hub');
        appState.view = currentView;
        saveGame(appState);
        closeModal();
        audio.playStamp();
        showToast(`Chronicle restored: ${loaded.player.name}.`);
        renderApp();
      });
    }
  });
}

function launchSkirmish(presetId) {
  currentSkirmishPresetId = presetId;
  const { state, monsterIds, dungeonId, preset } = createSkirmishPreset(presetId);
  appState = state;
  recordBestiary(monsterIds);
  const dungeon = getDungeon(dungeonId);
  const combat = createCombatState({
    player: appState.player,
    monsterIds,
    dungeon,
    isConfluence: isConfluenceActive(appState.day),
    isCoreExtraction: false,
    mutated: false
  });
  appState.activeCombat = combat;
  combatUiState = { mode: 'move', selectedActionId: null, hoverTile: { x: combat.enemies[0]?.x ?? 7, y: combat.enemies[0]?.y ?? 2 } };
  currentView = 'combat';
  appState.view = 'combat';
  audio.playStamp();
  showToast(`Loaded ${preset.title}`);
  renderApp();
}

function hubActions() {
  return {
    onSelectHubTab: (tabId) => {
      audio.playClick();
      appState.hubTab = tabId;
      persistIfCampaign();
      renderApp();
    },
    onSelectCompendiumTab: (tabId) => {
      audio.playClick();
      compendiumState.compendiumTab = tabId;
      appState.compendiumTab = tabId;
      renderApp();
    },
    onToggleCompendiumSpoilers: () => {
      audio.playClick();
      compendiumState.compendiumShowAll = !compendiumState.compendiumShowAll;
      appState.compendiumShowAll = compendiumState.compendiumShowAll;
      renderApp();
    },
    onRestDay: () => {
      const res = advanceDay(appState, 1);
      appState.eventLog.push(
        res.confluenceActive
          ? `Day ${appState.day}: Twin-Moon Confluence rises — oceanus currents surge across Ærith.`
          : `Day ${appState.day}: Rested at Aethelburg Guild bunkhouse (+HP/Mana/Conduit).`
      );
      audio.playClick();
      showToast(res.confluenceActive ? 'Twin-Moon Confluence Active (3× Mana Density)!' : `Dawn of Day ${appState.day} — vitals recovered.`);
      persistIfCampaign();
      renderApp();
    },
    onTrainPerception: () => {
      const res = trainPerception(appState.player, 4000);
      showToast(res.message, !res.ok);
      if (res.ok) {
        audio.playStamp();
        appState.eventLog.push(res.message);
        persistIfCampaign();
        renderApp();
      }
    },
    onAdvanceTier: () => {
      const res = advanceTier(appState.player);
      showToast(res.message, !res.ok);
      if (res.ok) {
        audio.playSovereign();
        appState.eventLog.push(res.message);
        persistIfCampaign();
        renderApp();
      }
    },
    onForgeTechnique: (spec) => {
      const res = forgeTechnique(appState.player, spec);
      if (res.ok) {
        audio.playStamp();
        appState.eventLog.push(`Forged signature technique: ${res.technique.name}.`);
        showToast(`Forged ${res.technique.name}!`);
        persistIfCampaign();
        renderApp();
      } else {
        showToast(res.reason, true);
      }
    },
    onAttemptBurn: (opts) => {
      const res = attemptMultiAffinityBurn(appState.player, opts);
      if (res.ok) {
        audio.playSovereign();
        appState.eventLog.push(res.message);
        showToast(res.message);
      } else {
        audio.playDebtWarning();
        appState.eventLog.push(res.reason);
        showToast(res.reason, true);
      }
      persistIfCampaign();
      renderApp();
    },
    onVitalisBurn: () => {
      const res = performVitalisBurn(appState.player);
      showToast(res.message, !res.ok);
      if (res.ok) {
        audio.playSovereign();
        appState.eventLog.push(res.message);
        persistIfCampaign();
        renderApp();
      }
    },
    onTestNestRing: () => {
      const res = attemptRingStore(appState.player, 'low_ring');
      audio.playDebtWarning();
      showToast(res.reason || 'Storage Rings cannot nest inside another ring.', true);
    },
    onEquipItem: (itemId) => {
      const p = appState.player;
      const def = findCatalogItem(itemId);
      if (!def) return;

      if (STORAGE_RINGS[itemId]) {
        p.equipped.ring = itemId;
        audio.playStamp();
        showToast(`Equipped ${def.name}.`);
        persistIfCampaign();
        renderApp();
        return;
      }

      if (!def.slot) return;
      const idx = (p.inventory || []).findIndex((e) => e.id === itemId);
      if (idx === -1) return;

      const entry = p.inventory[idx];
      if ((entry.qty ?? 1) > 1) entry.qty -= 1;
      else p.inventory.splice(idx, 1);

      const prevId = p.equipped?.[def.slot];
      p.equipped[def.slot] = itemId;
      if (prevId) {
        attemptRingStore(p, { id: prevId, qty: 1 });
      }
      const stats = getEffectiveStats(p);
      p.maxHp = stats.maxHp;
      p.maxMana = stats.maxMana;
      p.hp = Math.min(p.hp, stats.maxHp);
      p.mana = Math.min(p.mana, stats.maxMana);
      audio.playStamp();
      showToast(`Equipped ${def.name}.`);
      persistIfCampaign();
      renderApp();
    },
    onSellItem: (itemId, count = 1) => {
      const p = appState.player;
      const idx = (p.inventory || []).findIndex((e) => e.id === itemId);
      if (idx === -1) return;
      const entry = p.inventory[idx];
      const def = findCatalogItem(itemId) || entry;
      const qtyToSell = Math.min(entry.qty ?? 1, count);
      const unitSell = Math.max(10, Math.round((def.valueCopper || def.priceCopper || 40) * 0.55));
      const gain = unitSell * qtyToSell;

      if ((entry.qty ?? 1) > qtyToSell) entry.qty -= qtyToSell;
      else p.inventory.splice(idx, 1);

      p.copper = (p.copper || 0) + gain;
      audio.playClick();
      showToast(`Sold ${def.name} for ${formatCurrency(gain)}.`);
      persistIfCampaign();
      renderApp();
    },
    onBuyItem: (itemId) => {
      const p = appState.player;
      const def = findCatalogItem(itemId);
      if (!def) return;
      const price = def.priceCopper || 1000;
      if ((p.copper || 0) < price) {
        showToast('Insufficient Coin.', true);
        return;
      }

      if (STORAGE_RINGS[itemId]) {
        p.copper -= price;
        p.equipped.ring = itemId;
        audio.playStamp();
        showToast(`Upgraded to ${def.name}.`);
        persistIfCampaign();
        renderApp();
        return;
      }

      const stored = attemptRingStore(p, { id: itemId, qty: 1 });
      if (!stored.ok) {
        showToast(stored.reason, true);
        return;
      }
      p.copper -= price;
      audio.playStamp();
      showToast(`Purchased ${def.name}.`);
      persistIfCampaign();
      renderApp();
    },
    onCraftRecipe: (recipeId) => {
      const p = appState.player;
      const rec = ALCHEMY_RECIPES.find((r) => r.id === recipeId);
      if (!rec) return;
      if ((p.copper || 0) < rec.costCopper) {
        showToast('Insufficient Coin for reagents.', true);
        return;
      }

      const matIdx = (p.inventory || []).findIndex((e) => rec.requiredMaterials.includes(e.id));
      if (matIdx === -1) {
        showToast('Missing required harvested monster gland.', true);
        return;
      }

      const mat = p.inventory[matIdx];
      const consumedId = mat.id;
      if ((mat.qty ?? 1) > 1) mat.qty -= 1;
      else p.inventory.splice(matIdx, 1);

      const stored = attemptRingStore(p, { id: rec.outputId, qty: rec.outputQty });
      if (!stored.ok) {
        attemptRingStore(p, { id: consumedId, qty: 1 });
        showToast(stored.reason, true);
        return;
      }

      p.copper -= rec.costCopper;
      audio.playStamp();
      showToast(`Crafted ${rec.name} (×${rec.outputQty}).`);
      persistIfCampaign();
      renderApp();
    },
    onMenderHealHp: () => {
      const p = appState.player;
      const stats = getEffectiveStats(p);
      const missing = Math.max(0, stats.maxHp - Math.round(p.hp ?? stats.maxHp));
      const cost = Math.max(150, missing * 12);
      if ((p.copper || 0) < cost) return showToast('Insufficient Coin for Mender treatment.', true);
      p.copper -= cost;
      p.hp = stats.maxHp;
      audio.playClick();
      showToast('Vitality restored to full capacity.');
      persistIfCampaign();
      renderApp();
    },
    onMenderRepairConduit: () => {
      const p = appState.player;
      const missingConduit = Math.max(0, 100 - Math.round(p.conduitIntegrity ?? 100));
      const cost = Math.max(800, missingConduit * 180);
      if ((p.copper || 0) < cost) return showToast('Insufficient Coin for Conduit Surgery.', true);
      p.copper -= cost;
      p.conduitIntegrity = 100;
      p.manaDebt = 0;
      audio.playStamp();
      showToast('Conduit repaired to 100% Integrity; Mana Debt cleared.');
      persistIfCampaign();
      renderApp();
    },
    onBuySoulBind: () => {
      const p = appState.player;
      const cost = Math.round(8000 * Math.pow(2.2, p.tierIndex || 0));
      if (p.soulBound || (p.copper || 0) < cost) return;
      p.copper -= cost;
      p.soulBound = true;
      audio.playStamp();
      appState.eventLog.push('Soul-Binding Revival Contract sealed at Aethelburg Office.');
      showToast('Soul-Bind Contract Active.');
      persistIfCampaign();
      renderApp();
    },
    onSellCore: (coreIndex, factionId) => {
      const p = appState.player;
      const core = p.harvestedCores?.[coreIndex];
      if (!core) return;
      let price = core.valueCopper || 0;
      if (factionId === 'nethric') price = (core.valueCopper || 0) + (core.nethricBonusCopper || 0);
      else if (factionId === 'valdenmoor') price = (core.valueCopper || 0) + (core.valdenmoorBonusCopper || 0);
      else if (factionId === 'greed_market') price = core.greedMarketCopper || core.valueCopper;

      p.harvestedCores.splice(coreIndex, 1);
      p.copper = (p.copper || 0) + price;
      appState.factionRep[factionId] = (appState.factionRep[factionId] || 0) + 12;
      appState.eventLog.push(`Sold ${core.name} to ${factionId} for ${formatCurrency(price)}.`);
      audio.playStamp();
      showToast(`Sold ${core.name} for ${formatCurrency(price)}.`);
      persistIfCampaign();
      renderApp();
    },
    onEnterDungeon: (dungeonId) => {
      const conf = isConfluenceActive(appState.day);
      appState.activeDungeon = generateDungeonRun(dungeonId, appState.player, conf);
      currentView = 'dungeon';
      appState.view = 'dungeon';
      audio.playStamp();
      persistIfCampaign();
      renderApp();
    }
  };
}

function handleNodeEnter(nodeId) {
  const run = appState?.activeDungeon;
  if (!run?.floorMap) return;
  const floor = run.floorMap;
  if (!canEnterNode(floor, nodeId)) {
    showToast('That chamber route is still locked.', true);
    return;
  }

  const node = floor.nodes.find((n) => n.id === nodeId);
  if (!node) return;
  const dungeon = getDungeon(run.dungeonId);
  const p = appState.player;

  if (node.type === 'descent') {
    run.currentStep += 1;
    run.floorMap = generateDungeonFloor(run.dungeonId, run.currentStep, p, isConfluenceActive(appState.day));
    audio.playStamp();
    showToast(`Descended to Survey Step ${run.currentStep + 1} (Canon Floor ${run.floorMap.canonFloorNumber}).`);
    persistIfCampaign();
    renderApp();
    return;
  }

  if (node.type === 'core_chamber' && node.cleared) {
    openCoreExtractionModal(dungeon);
    return;
  }

  if (node.type === 'safe_room') {
    const stats = getEffectiveStats(p);
    openModal('Safe Room Sanctuary', `
      <p class="muted">Heavy sealing wards hold ambient monsters outside this stone pocket. Choose how to prepare before facing the Floor Boss:</p>
      <div class="form-grid">
        <button id="btn-safe-rest" class="choice-card" type="button">
          <strong class="choice-title">Rest &amp; Bandage Wounds</strong>
          <span class="dim">Recover +35% HP, +45% Mana, clear -8 Mana Debt${p.jobId === 'mender' ? ' (Mender Bonus +15%)' : ''}.</span>
        </button>
        <button id="btn-safe-conduit" class="choice-card" type="button">
          <strong class="choice-title">Flush &amp; Re-seat Conduit</strong>
          <span class="dim">Mend +18% Conduit Integrity and clear -12 Mana Debt.</span>
        </button>
        <button id="btn-safe-rune" class="choice-card" type="button">
          <strong class="choice-title">Etch Prepared Ward Rune (U034)</strong>
          <span class="dim">${p.jobId === 'artificer' ? 'Artificer Mastery: etch free into your belt.' : 'Spend 12 Mana to bind a +42 Shield Ward Rune.'}</span>
        </button>
      </div>
    `, {
      locked: true,
      bind: (root) => {
        const completeSafe = (msg) => {
          node.cleared = true;
          unlockConnectedNodes(floor, node.id, p);
          closeModal();
          audio.playStamp();
          showToast(msg);
          persistIfCampaign();
          renderApp();
        };

        root.querySelector('#btn-safe-rest')?.addEventListener('click', () => {
          const bonus = p.jobId === 'mender' ? 0.15 : 0;
          p.hp = Math.min(stats.maxHp, p.hp + Math.ceil(stats.maxHp * (0.35 + bonus)));
          p.mana = Math.min(stats.maxMana, p.mana + Math.ceil(stats.maxMana * 0.45));
          p.manaDebt = Math.max(0, (p.manaDebt || 0) - 8);
          completeSafe('Rested in Safe Room — vitality & mana replenished.');
        });

        root.querySelector('#btn-safe-conduit')?.addEventListener('click', () => {
          p.conduitIntegrity = Math.min(100, (p.conduitIntegrity ?? 100) + 18);
          p.manaDebt = Math.max(0, (p.manaDebt || 0) - 12);
          completeSafe('Conduit flushed (+18% Integrity, -12 Debt).');
        });

        root.querySelector('#btn-safe-rune')?.addEventListener('click', () => {
          if (p.jobId !== 'artificer') {
            if ((p.mana || 0) < 12) {
              showToast('Not enough Mana (12 MP) — pick another option.', true);
              return;
            }
            p.mana -= 12;
          }
          attemptRingStore(p, { id: 'rune_ward', qty: 1 });
          completeSafe('Etched Prepared Ward Rune into Storage Ring.');
        });
      }
    });
    return;
  }

  if (node.type === 'void_space') {
    const stepMult = (run.currentStep || 0) + 1;
    const foundCopper = 1200 * stepMult;
    p.copper = (p.copper || 0) + foundCopper;
    const itemGain = stepMult >= 3 ? 'conduit_salve' : 'mana_elixir';
    attemptRingStore(p, { id: itemGain, qty: 1 });
    node.cleared = true;
    unlockConnectedNodes(floor, node.id, p);
    audio.playStamp();
    openModal('Hidden Void Space Discovered', `
      <p class="muted">You slip through a razor-thin fracture outside standard dungeon geometry, finding an undisturbed pre-Collapse satchel.</p>
      <div class="stat-row"><span>Recovered Coin</span><span class="mono" style="color:var(--amber-bright);">${escapeHtml(formatCurrency(foundCopper))}</span></div>
      <div class="stat-row"><span>Recovered Supply</span><span class="mono">${escapeHtml(findCatalogItem(itemGain)?.name || itemGain)}</span></div>
      <div class="modal-actions"><button id="btn-void-done" class="btn btn-primary" type="button">Return to Chart</button></div>
    `, {
      locked: true,
      bind: (root) => {
        root.querySelector('#btn-void-done')?.addEventListener('click', () => {
          closeModal();
          persistIfCampaign();
          renderApp();
        });
      }
    });
    return;
  }

  if (node.type === 'puzzle') {
    const puzzle = PUZZLE_ENCOUNTERS.find((x) => x.id === node.puzzleId) || PUZZLE_ENCOUNTERS[0];
    const stats = getEffectiveStats(p);
    const ownedAffs = new Set((p.affinities || []).map((a) => a.id));
    const ownedRealms = new Set((p.affinities || []).flatMap((a) => {
      const def = getAffinity(a.id);
      return [def?.realm, def?.secondaryRealm].filter(Boolean);
    }));

    openModal(puzzle.title, `
      <p class="muted">${escapeHtml(puzzle.desc)}</p>
      <div class="form-grid">
        ${puzzle.options.map((opt) => {
          let met = true;
          let lockWhy = '';
          if (opt.reqRealm && !ownedRealms.has(opt.reqRealm)) {
            met = false;
            lockWhy = `Requires ${REALMS[opt.reqRealm]?.name || opt.reqRealm} Realm`;
          } else if (opt.reqJob && p.jobId !== opt.reqJob) {
            met = false;
            lockWhy = `Requires ${opt.reqJob} Job`;
          } else if (opt.reqAffinity && !ownedAffs.has(opt.reqAffinity)) {
            met = false;
            lockWhy = `Requires ${getAffinity(opt.reqAffinity)?.name || opt.reqAffinity}`;
          } else if (opt.minPerception && stats.perceptionMeters < opt.minPerception) {
            met = false;
            lockWhy = `Requires ${opt.minPerception}m Perception`;
          } else if ((opt.manaCost || 0) > (p.mana || 0)) {
            met = false;
            lockWhy = `Needs ${opt.manaCost} Mana`;
          } else if ((opt.hpCost || 0) >= (p.hp || 1)) {
            met = false;
            lockWhy = `Needs ${opt.hpCost} HP`;
          }

          return `
            <button data-puzzle-opt="${escapeHtml(opt.id)}" class="choice-card" type="button" ${met ? '' : 'disabled'}>
              <div class="choice-card-top">
                <strong class="choice-title">${escapeHtml(opt.label)}</strong>
                <span class="stamp ${opt.outcomeType === 'clean' ? 'stamp-oceanus' : 'stamp-blood'}">
                  ${escapeHtml(met ? opt.outcomeType.toUpperCase() : lockWhy)}
                </span>
              </div>
              <div class="dim" style="font-size:0.84rem;">
                ${opt.manaCost ? `-${opt.manaCost} Mana · ` : ''}${opt.hpCost ? `-${opt.hpCost} HP · ` : ''}Reward: ${escapeHtml(formatCurrency(opt.rewardCopper || 0))} + ${opt.rewardXp || 0} XP
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `, {
      locked: true,
      bind: (root) => {
        root.querySelectorAll('[data-puzzle-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const optId = btn.getAttribute('data-puzzle-opt');
            const opt = puzzle.options.find((o) => o.id === optId);
            if (!opt) return;
            if (opt.manaCost) p.mana = Math.max(0, p.mana - opt.manaCost);
            if (opt.hpCost) p.hp = Math.max(1, p.hp - opt.hpCost);
            p.copper = (p.copper || 0) + (opt.rewardCopper || 0);
            p.xp = (p.xp || 0) + (opt.rewardXp || 0);
            if (opt.rewardItemId) attemptRingStore(p, { id: opt.rewardItemId, qty: 1 });
            node.cleared = true;
            unlockConnectedNodes(floor, node.id, p);
            audio.playStamp();

            openModal(puzzle.title, `
              <p>${escapeHtml(opt.resultText)}</p>
              <div class="modal-actions"><button id="btn-puzzle-done" class="btn btn-primary" type="button">Continue</button></div>
            `, {
              locked: true,
              bind: (r2) => {
                r2.querySelector('#btn-puzzle-done')?.addEventListener('click', () => {
                  closeModal();
                  persistIfCampaign();
                  renderApp();
                });
              }
            });
          });
        });
      }
    });
    return;
  }

  // Combat / Subchamber / Boss / Core Chamber Guard
  if (!node.cleared) {
    run.activeNodeId = node.id;
    recordBestiary(node.monsterIds);
    const combat = createCombatState({
      player: p,
      monsterIds: node.monsterIds,
      dungeon,
      isConfluence: isConfluenceActive(appState.day),
      isCoreExtraction: node.type === 'core_chamber',
      mutated: Boolean(node.mutated)
    });
    appState.activeCombat = combat;
    combatUiState = {
      mode: 'move',
      selectedActionId: null,
      hoverTile: { x: combat.enemies[0]?.x ?? 7, y: combat.enemies[0]?.y ?? 2 }
    };
    currentView = 'combat';
    appState.view = 'combat';
    audio.playStamp();
    persistIfCampaign();
    renderApp();
  }
}

function finalizeDungeonClear(dungeon, harvestedCore = false) {
  const p = appState.player;
  p.dungeonsCleared = (p.dungeonsCleared || 0) + 1;
  p.dungeonClears = p.dungeonClears || {};
  p.dungeonClears[dungeon.id] = (p.dungeonClears[dungeon.id] || 0) + 1;
  p.copper = (p.copper || 0) + (dungeon.clearBountyCopper || 0);
  p.xp = (p.xp || 0) + (harvestedCore ? 160 : 100);

  if (harvestedCore && dungeon.coreItem) {
    p.harvestedCores = p.harvestedCores || [];
    p.harvestedCores.push({ ...dungeon.coreItem });
    appState.factionRep.nethric = (appState.factionRep.nethric || 0) + 10;
  }
  appState.factionRep.guild = (appState.factionRep.guild || 0) + 8;

  const newRank = recalculateGuildRank(p);
  appState.eventLog.push(
    harvestedCore
      ? `Cleared ${dungeon.name} & harvested intact ${dungeon.coreItem.name}! Guild Rank: ${newRank.code}.`
      : `Cleared ${dungeon.name} & shattered its Core (+${formatCurrency(dungeon.clearBountyCopper)}).`
  );

  appState.activeDungeon = null;
  appState.activeCombat = null;
  currentView = 'hub';
  appState.view = 'hub';
  persistIfCampaign();
  closeModal();
  audio.playVictory();
  showToast(`${dungeon.name} Cleared! Guild Rank ${newRank.code}`);
  renderApp();
}

function openCoreExtractionModal(dungeon) {
  const p = appState.player;
  const hasRig = (p.inventory || []).some((e) => e.id === 'core_extraction_seal' && (e.qty ?? 1) > 0);
  const core = dungeon.coreItem;

  openModal('Core Chamber — Dungeon Heart Exposed', `
    <p class="muted">
      With its guardian downed, the <strong>${escapeHtml(core?.name || 'Dungeon Core')}</strong> pulses naked inside its housing.
      Shattering it collapses the dungeon cleanly for Guild bounty; extracting it intact requires a Nethric Extraction Rig.
    </p>
    <div class="stat-row"><span>Guild Clear Bounty</span><span class="mono" style="color:var(--amber-bright);">${escapeHtml(formatCurrency(dungeon.clearBountyCopper))}</span></div>
    <div class="stat-row"><span>Intact Core Value (Nethric Rate)</span><span class="mono">${escapeHtml(formatCurrency((core?.valueCopper || 0) + (core?.nethricBonusCopper || 0)))}</span></div>
    <div class="modal-actions">
      <button id="btn-core-destroy" class="btn btn-primary" type="button">Destroy Core &amp; Claim Bounty (+100 XP)</button>
      <button id="btn-core-harvest" class="btn btn-oceanus" type="button" ${hasRig ? '' : 'disabled'}>
        ${hasRig ? 'Use Extraction Rig & Harvest Intact (+160 XP)' : 'Need Nethric Extraction Rig'}
      </button>
    </div>
  `, {
    locked: true,
    bind: (root) => {
      root.querySelector('#btn-core-destroy')?.addEventListener('click', () => {
        finalizeDungeonClear(dungeon, false);
      });
      root.querySelector('#btn-core-harvest')?.addEventListener('click', () => {
        const idx = (p.inventory || []).findIndex((e) => e.id === 'core_extraction_seal');
        if (idx !== -1) {
          if ((p.inventory[idx].qty ?? 1) > 1) p.inventory[idx].qty -= 1;
          else p.inventory.splice(idx, 1);
        }
        finalizeDungeonClear(dungeon, true);
      });
    }
  });
}

function checkCombatResolution() {
  const combat = appState?.activeCombat;
  if (!combat || combat.status === 'active') return false;

  if (combat.status === 'retreated') {
    const p = appState.player;
    const eff = getEffectiveStats(p);
    p.hp = Math.max(1, Math.min(eff.maxHp, combat.player.hp));
    p.mana = Math.max(0, Math.min(eff.maxMana, combat.player.mana));
    p.manaDebt = combat.player.manaDebt || 0;
    p.conduitIntegrity = combat.player.conduitIntegrity ?? 100;
    appState.activeCombat = null;
    currentView = 'dungeon';
    appState.view = 'dungeon';
    persistIfCampaign();
    showToast('Retreated to previous corridor.');
    renderApp();
    return true;
  }

  if (combat.status === 'victory') {
    audio.playVictory();
    const reward = collectCombatRewards(combat, appState.player);
    recordBestiary(reward.defeatedIds);

    if (appState.skirmishMode) {
      openModal('Sovereign Trial Victory', `
        <p>All hostile combatants fell on the field.</p>
        <div class="stat-row"><span>Conduit Integrity Remaining</span><span class="mono">${appState.player.conduitIntegrity}%</span></div>
        <div class="stat-row"><span>Mana Debt Accrued</span><span class="mono">${appState.player.manaDebt}</span></div>
        <div class="stat-row"><span>Domains Opened</span><span class="mono">${appState.player.stats?.domainsOpened || 0}</span></div>
        <div class="modal-actions">
          <button id="btn-trial-replay" class="btn btn-oceanus" type="button">Replay Scenario</button>
          <button id="btn-trial-title" class="btn btn-primary" type="button">Return to Title Menu</button>
        </div>
      `, {
        locked: true,
        bind: (root) => {
          root.querySelector('#btn-trial-replay')?.addEventListener('click', () => {
            closeModal();
            launchSkirmish(currentSkirmishPresetId || SKIRMISH_PRESETS[0].id);
          });
          root.querySelector('#btn-trial-title')?.addEventListener('click', () => {
            closeModal();
            appState = null;
            currentView = 'title';
            renderApp();
          });
        }
      });
      return true;
    }

    // Campaign dungeon combat victory
    const run = appState.activeDungeon;
    const floor = run?.floorMap;
    const node = floor?.nodes?.find((n) => n.id === run.activeNodeId);
    if (node) {
      node.cleared = true;
      unlockConnectedNodes(floor, node.id, appState.player);
      run.roomsCleared = (run.roomsCleared || 0) + 1;
    }
    appState.activeCombat = null;
    currentView = 'dungeon';
    appState.view = 'dungeon';
    persistIfCampaign();

    if (node?.type === 'core_chamber') {
      renderApp();
      openCoreExtractionModal(getDungeon(run.dungeonId));
      return true;
    }

    openModal('Chamber Cleared', `
      <div class="stat-row"><span>Resonance XP</span><span class="mono" style="color:var(--verdant-bright);">+${reward.xpGained} XP</span></div>
      <div class="stat-row"><span>Kill Bounty</span><span class="mono" style="color:var(--amber-bright);">+${escapeHtml(formatCurrency(reward.copperGained))}</span></div>
      ${reward.lootAdded.length ? `<div class="stat-row"><span>Ring Loot</span><span class="mono">${escapeHtml(reward.lootAdded.join(', '))}</span></div>` : ''}
      ${reward.lootDropped.length ? `<div class="stamp stamp-blood" style="margin-top:6px;">Left behind (Ring full): ${escapeHtml(reward.lootDropped.join(', '))}</div>` : ''}
      ${reward.jobRankedUp ? `<div class="stamp stamp-oceanus" style="margin-top:6px;">Profession Rank Up! Rank ${appState.player.jobRank}</div>` : ''}
      <div class="modal-actions"><button id="btn-combat-continue" class="btn btn-primary" type="button">Return to Dungeon Map</button></div>
    `, {
      locked: true,
      bind: (root) => {
        root.querySelector('#btn-combat-continue')?.addEventListener('click', () => {
          closeModal();
          renderApp();
        });
      }
    });
    return true;
  }

  if (combat.status === 'defeat') {
    audio.playDefeat();
    if (appState.skirmishMode) {
      openModal('Sovereign Trial Defeat', `
        <p class="muted">Your vitality or conduit gave out under pressure.</p>
        <div class="modal-actions">
          <button id="btn-trial-retry" class="btn btn-danger" type="button">Retry Scenario</button>
          <button id="btn-trial-exit" class="btn btn-ghost" type="button">Title Menu</button>
        </div>
      `, {
        locked: true,
        bind: (root) => {
          root.querySelector('#btn-trial-retry')?.addEventListener('click', () => {
            closeModal();
            launchSkirmish(currentSkirmishPresetId || SKIRMISH_PRESETS[0].id);
          });
          root.querySelector('#btn-trial-exit')?.addEventListener('click', () => {
            closeModal();
            appState = null;
            currentView = 'title';
            renderApp();
          });
        }
      });
      return true;
    }

    const p = appState.player;
    const stats = getEffectiveStats(p);
    const usedSoulBind = Boolean(p.soulBound);
    if (usedSoulBind) {
      p.soulBound = false;
      p.hp = Math.max(10, Math.round(stats.maxHp * 0.35));
      p.mana = Math.round(stats.maxMana * 0.3);
      p.conduitIntegrity = Math.max(15, (p.conduitIntegrity ?? 100) - 15);
    } else {
      p.hp = Math.max(10, Math.round(stats.maxHp * 0.25));
      p.mana = Math.round(stats.maxMana * 0.2);
      p.conduitIntegrity = Math.max(10, (p.conduitIntegrity ?? 100) - 30);
      p.copper = Math.round((p.copper || 0) * 0.6);
    }
    p.manaDebt = 0;
    p.survivedNearDeath = true;
    appState.activeCombat = null;
    appState.activeDungeon = null;
    currentView = 'hub';
    appState.view = 'hub';
    appState.eventLog.push(usedSoulBind
      ? 'Extracted alive via Soul-Binding Contract — Storage Ring preserved.'
      : 'Dragged half-dead from the dungeon (-30% Conduit Integrity, 40% coin lost).');
    persistIfCampaign();

    openModal(usedSoulBind ? 'Soul-Bind Extraction Triggered' : 'Recovered at Guild Clinic', `
      <p class="muted">${usedSoulBind
        ? 'Your Soul-Binder tether pulled you back to Aethelburg Vaults intact. Contract expended.'
        : 'A sweep crew hauled you back into city walls bleeding mana (-30% Conduit Integrity, 40% coin lost).'}</p>
      <div class="modal-actions"><button id="btn-defeat-hub" class="btn btn-primary" type="button">Wake in Aethelburg</button></div>
    `, {
      locked: true,
      bind: (root) => {
        root.querySelector('#btn-defeat-hub')?.addEventListener('click', () => {
          closeModal();
          renderApp();
        });
      }
    });
    return true;
  }

  return false;
}

function combatActions() {
  return {
    onSelectMode: (mode, actionId) => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      if (mode === 'skill' && actionId) {
        const list = getPlayerActionList(combat);
        const act = list.find((a) => a.id === actionId);
        // If clicking an already-selected self action, execute immediately!
        if (act && act.targetType === 'self' && combatUiState.selectedActionId === actionId && combatUiState.mode === 'skill') {
          combatActions().onTileClick(combat.player.x, combat.player.y);
          return;
        }
        combatUiState.mode = 'skill';
        combatUiState.selectedActionId = actionId;
      } else {
        combatUiState.mode = 'move';
        combatUiState.selectedActionId = null;
      }
      audio.playClick();
      renderApp();
    },
    onTileClick: (tx, ty) => {
      const combat = appState?.activeCombat;
      if (!combat || combat.status !== 'active') return;
      combatUiState.hoverTile = { x: tx, y: ty };

      if (combatUiState.mode === 'move') {
        const res = movePlayer(combat, tx, ty);
        if (!res.ok) {
          showToast(res.message, true);
          return;
        }
        audio.playClick();
        if (!checkCombatResolution()) {
          persistIfCampaign();
          renderApp();
        }
        return;
      }

      if (combatUiState.mode === 'skill' && combatUiState.selectedActionId) {
        const prevDebt = combat.player.manaDebt || 0;
        const list = getPlayerActionList(combat);
        const act = list.find((a) => a.id === combatUiState.selectedActionId);
        const res = executePlayerAction(combat, combatUiState.selectedActionId, tx, ty);
        if (!res.ok) {
          showToast(res.message, true);
          return;
        }
        if ((combat.player.manaDebt || 0) > prevDebt) audio.playDebtWarning();
        else if (act?.damageType === 'physical') audio.playStrike();
        else audio.playCast(act?.realm || 'source');

        if (!checkCombatResolution()) {
          combatUiState.mode = 'move';
          combatUiState.selectedActionId = null;
          persistIfCampaign();
          renderApp();
        }
      }
    },
    onToggleSovereign: () => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      const res = toggleSovereignForm(combat);
      if (!res.ok) return showToast(res.message, true);
      if (res.active) audio.playSovereign();
      else audio.playClick();
      persistIfCampaign();
      renderApp();
    },
    onToggleFlight: () => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      const res = toggleFlight(combat);
      if (!res.ok) return showToast(res.message, true);
      audio.playClick();
      persistIfCampaign();
      renderApp();
    },
    onCycleAscendant: () => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      const res = cycleAscendantState(combat);
      if (!res.ok) return showToast(res.message, true);
      if (res.ascendantLevel > 0) audio.playSovereign();
      else audio.playClick();
      persistIfCampaign();
      renderApp();
    },
    onDomainAction: () => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      if (combat.playerDomain) {
        collapseDomain(combat);
        audio.playClick();
        persistIfCampaign();
        renderApp();
        return;
      }
      const stats = getEffectiveStats(combat.sourcePlayer);
      const isFalseDomain = stats.effectiveTierIndex === 4;
      const res = openDomain(combat, { isFalseDomain });
      if (!res.ok) return showToast(res.reason || 'Cannot open Domain.', true);
      audio.playDomainOpen();
      if (!checkCombatResolution()) {
        persistIfCampaign();
        renderApp();
      }
    },
    onRetreat: () => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      const res = attemptRetreat(combat);
      if (!res.ok) return showToast(res.reason, true);
      audio.playClick();
      checkCombatResolution();
    },
    onEndTurn: () => {
      const combat = appState?.activeCombat;
      if (!combat) return;
      const hadEnemyDom = Boolean(combat.enemyDomain);
      endPlayerTurn(combat);
      if (!hadEnemyDom && combat.enemyDomain) audio.playDomainOpen();
      else if (combat.playerDomain && combat.enemyDomain) audio.playClash();
      else audio.playClick();

      if (!checkCombatResolution()) {
        combatUiState.mode = 'move';
        combatUiState.selectedActionId = null;
        persistIfCampaign();
        renderApp();
      }
    }
  };
}

function renderApp() {
  stopAllLoops();
  mainEl.classList.toggle('is-title', currentView === 'title');
  renderHeader(headerEl, appState, headerActions());

  if (currentView === 'title') {
    renderTitle(mainEl, {
      hasSave: hasSavedGame(),
      savedSummary: getSavedSummary(),
      skirmishPresets: SKIRMISH_PRESETS
    }, {
      onNewAwakening: () => {
        audio.playClick();
        currentView = 'awakening';
        renderApp();
      },
      onContinueGame: () => {
        const loaded = loadGame();
        if (!loaded) {
          showToast('Saved chronicle corrupted or unavailable.', true);
          return;
        }
        appState = loaded;
        currentView = loaded.activeCombat ? 'combat' : (loaded.activeDungeon ? 'dungeon' : 'hub');
        appState.view = currentView;
        audio.playStamp();
        renderApp();
      },
      onOpenImport: openImportSaveModal,
      onOpenCompendium: () => {
        audio.playClick();
        currentView = 'compendium';
        renderApp();
      },
      onPlayGideonCanon: () => {
        appState = createGideonCampaign('canon');
        currentView = 'hub';
        appState.view = 'hub';
        saveGame(appState);
        audio.playSovereign();
        showToast('Entered Aethelburg as Gideon Bane (Rank S · Peak Sovereign).');
        renderApp();
      },
      onPlayGideonYoung: () => {
        appState = createGideonCampaign('young');
        currentView = 'hub';
        appState.view = 'hub';
        saveGame(appState);
        audio.playStamp();
        showToast('Awakened as Young Gideon Bane (Rank F · Battle Zenith).');
        renderApp();
      },
      onLaunchSkirmish: launchSkirmish
    });
    return;
  }

  if (currentView === 'compendium') {
    const tempState = {
      view: 'compendium',
      skirmishMode: false,
      bestiaryUnlocked: appState?.bestiaryUnlocked || loadGame()?.bestiaryUnlocked || [],
      compendiumTab: compendiumState.compendiumTab,
      compendiumShowAll: compendiumState.compendiumShowAll
    };
    renderCompendium(mainEl, tempState, {
      onSelectCompendiumTab: (tab) => {
        compendiumState.compendiumTab = tab;
        audio.playClick();
        renderApp();
      },
      onToggleCompendiumSpoilers: () => {
        compendiumState.compendiumShowAll = !compendiumState.compendiumShowAll;
        audio.playClick();
        renderApp();
      },
      onReturnTitle: () => {
        audio.playClick();
        currentView = 'title';
        renderApp();
      }
    });
    return;
  }

  if (currentView === 'awakening') {
    renderAwakening(mainEl, awakeningDraft, {
      onUpdateDraft: (patch) => {
        Object.assign(awakeningDraft, patch);
        audio.playClick();
        renderApp();
      },
      onCancel: () => {
        audio.playClick();
        currentView = 'title';
        renderApp();
      },
      onComplete: (opts) => {
        const player = createNewPlayer(opts);
        appState = createInitialGameState(player);
        appState.compendiumTab = compendiumState.compendiumTab;
        appState.compendiumShowAll = compendiumState.compendiumShowAll;
        currentView = 'hub';
        saveGame(appState);
        audio.playStamp();
        showToast(`${player.name} awakened — White F-Rank Card issued.`);
        renderApp();
      }
    });
    return;
  }

  if (currentView === 'hub' && appState) {
    renderHub(mainEl, appState, hubActions());
    return;
  }

  if (currentView === 'dungeon' && appState?.activeDungeon) {
    renderDungeonMap(mainEl, appState, {
      onEnterNode: handleNodeEnter,
      onLeaveDungeon: () => {
        audio.playClick();
        appState.activeDungeon = null;
        appState.activeCombat = null;
        currentView = 'hub';
        appState.view = 'hub';
        persistIfCampaign();
        renderApp();
      }
    });
    return;
  }

  if (currentView === 'combat' && appState?.activeCombat) {
    renderCombat(mainEl, appState, combatUiState, combatActions());
    return;
  }

  currentView = 'title';
  renderApp();
}

window.addEventListener('keydown', (e) => {
  if (!modalEl?.classList.contains('hidden')) {
    if (e.key === 'Escape' && !modalLocked) closeModal();
    return;
  }
  if (currentView !== 'combat' || !appState?.activeCombat) return;
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  const act = combatActions();
  if (e.key >= '1' && e.key <= '8') {
    const deck = getPlayerActionList(appState.activeCombat).filter((a) => !a.isItem);
    const chosen = deck[Number(e.key) - 1];
    if (chosen) act.onSelectMode('skill', chosen.id);
  } else if (e.key === 'm' || e.key === 'M') {
    act.onSelectMode('move', null);
  } else if (e.key === 's' || e.key === 'S') {
    act.onToggleSovereign();
  } else if (e.key === 'f' || e.key === 'F') {
    act.onToggleFlight();
  } else if (e.key === 'a' || e.key === 'A') {
    act.onCycleAscendant();
  } else if (e.key === 'd' || e.key === 'D') {
    act.onDomainAction();
  } else if (e.key === ' ') {
    e.preventDefault();
    act.onEndTurn();
  } else if (e.key === 'Escape') {
    act.onSelectMode('move', null);
  }
});

renderApp();
