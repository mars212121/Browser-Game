import { DUNGEON_ORDER, DUNGEONS, FACTIONS } from '../data/dungeons.js';
import { REALMS } from '../data/realms.js';
import { ALL_AFFINITIES, getAffinity } from '../data/affinities.js';
import { JOBS, RACES } from '../data/racesAndJobs.js';
import { UNIVERSAL_PRINCIPLES } from '../data/techniques.js';
import {
  STORAGE_RINGS,
  GEAR_CATALOG,
  CONSUMABLES,
  ALCHEMY_RECIPES,
  formatCurrency,
  findCatalogItem
} from '../data/items.js';
import {
  POWER_TIERS,
  GUILD_RANKS,
  getEffectiveStats,
  canAdvanceTier,
  getRingUsage
} from '../engine/progression.js';
import { isConfluenceActive, daysUntilConfluence } from '../engine/state.js';
import { audio } from '../engine/audio.js';
import { renderCompendium } from './renderCompendium.js';
import { escapeHtml, getAffinityCeilingLabel, getRealmBadgeStyle } from './utils.js';

export function renderHeader(container, state, actions = {}) {
  const hideHeader = !state || state.view === 'title' || state.view === 'awakening' || state.view === 'compendium';
  container.classList.toggle('is-empty', hideHeader);
  if (hideHeader || !state.player) {
    container.innerHTML = '';
    return;
  }

  const p = state.player;
  const stats = getEffectiveStats(p);
  const rank = GUILD_RANKS[p.guildRankIndex || 0] || GUILD_RANKS[0];
  const tier = stats.tier;
  const live = (state.view === 'combat' && state.activeCombat?.player) ? state.activeCombat.player : p;
  const hpNow = Math.max(0, Math.round(live.hp ?? stats.maxHp));
  const manaNow = Math.max(0, Math.round(live.mana ?? stats.maxMana));
  const debtNow = live.manaDebt || 0;
  const conduitNow = live.conduitIntegrity ?? 100;
  const hpPct = Math.max(0, Math.min(100, Math.round((hpNow / Math.max(1, stats.maxHp)) * 100)));
  const manaPct = Math.max(0, Math.min(100, Math.round((manaNow / Math.max(1, stats.maxMana)) * 100)));
  const conduit = Math.max(0, Math.min(100, Math.round(conduitNow)));
  const hasDebt = debtNow > 0;
  const confActive = isConfluenceActive(state.day);
  const daysLeft = daysUntilConfluence(state.day);

  container.innerHTML = `
    <div class="header-inner">
      <div class="header-brand">
        <span class="brand-mark">ÆRITH</span>
        <div>
          <div class="badge-row">
            <strong>${escapeHtml(p.name)}</strong>
            <span class="guild-card ${rank.cssClass}">RANK ${escapeHtml(rank.code)}</span>
            ${p.isProtagonist && (p.tierIndex || 0) >= 3 ? `<span class="stamp stamp-blood">THE APEX</span>` : ''}
            ${state.skirmishMode ? `<span class="stamp stamp-amber">SOVEREIGN TRIAL</span>` : ''}
          </div>
          <div class="mono dim" style="font-size:0.72rem;">
            ${escapeHtml(tier.name)} · ${escapeHtml(tier.mach)}${stats.conduitLocked ? ' · TIER LOCKED (<30% CONDUIT)' : ''}
          </div>
        </div>
      </div>

      <div class="header-vitals">
        <div class="meter-group">
          <div class="meter-label"><span>HP</span><span>${hpNow} / ${stats.maxHp}</span></div>
          <div class="meter-track"><div class="meter-fill meter-hp" style="width:${hpPct}%"></div></div>
        </div>

        <div class="meter-group">
          <div class="meter-label">
            <span>${hasDebt ? 'MANA DEBT' : 'MANA'}</span>
            <span>${hasDebt ? `-${debtNow}` : `${manaNow} / ${stats.maxMana}`}</span>
          </div>
          <div class="meter-track"><div class="meter-fill ${hasDebt ? 'meter-debt' : 'meter-mana'}" style="width:${manaPct}%"></div></div>
        </div>

        <div class="meter-group">
          <div class="meter-label"><span>CONDUIT</span><span>${conduit}%</span></div>
          <div class="meter-track">
            <div class="meter-fill meter-conduit" style="width:${conduit}%"></div>
            <span class="conduit-marker" style="left:30%" title="30% Tier Lock Threshold"></span>
            <span class="conduit-marker" style="left:60%" title="60% Overcast Surcharge Threshold"></span>
          </div>
        </div>

        <div class="mono" style="font-size:0.8rem; color:var(--amber-bright);">
          ${escapeHtml(formatCurrency(p.copper || 0))}
        </div>

        <div class="confluence-pill ${confActive ? 'active' : ''}">
          ${confActive ? `Day ${state.day} · CONFLUENCE 3× MANA` : `Day ${state.day} · Confluence in ${daysLeft}d`}
        </div>
      </div>

      <div class="header-tools">
        <button id="btn-audio-toggle" class="btn btn-sm btn-ghost" type="button">${audio.muted ? 'Sound: Off' : 'Sound: On'}</button>
        ${!state.skirmishMode ? `<button id="btn-save-game" class="btn btn-sm" type="button">Save</button>` : ''}
        <button id="btn-return-title" class="btn btn-sm btn-ghost" type="button">Title Menu</button>
      </div>
    </div>
  `;

  container.querySelector('#btn-audio-toggle')?.addEventListener('click', () => actions.onToggleAudio?.());
  container.querySelector('#btn-save-game')?.addEventListener('click', () => actions.onSaveGame?.());
  container.querySelector('#btn-return-title')?.addEventListener('click', () => actions.onReturnTitle?.());
}

function renderContractsTab(state) {
  const p = state.player;
  const confActive = isConfluenceActive(state.day);
  const recentEvents = (state.eventLog || []).slice(-4).reverse();

  return `
    <div class="plate">
      <div class="badge-row" style="justify-content:space-between; align-items:flex-start;">
        <div>
          <h2 style="font-size:1.15rem;">Aethelburg Guild Registry &amp; Daily Cycle</h2>
          <div class="muted" style="font-size:0.9rem;">
            Rest at the Guild bunkhouse to mend +15% HP, +25% Mana, -6 Debt, and +5% Conduit per day, or ride into a registered dungeon floor.
          </div>
        </div>
        <button id="btn-rest-day" class="btn btn-oceanus" type="button">Rest 1 Day (Next Dawn)</button>
      </div>
      ${recentEvents.length > 0 ? `
        <div class="plate-sub" style="margin-top:12px;">
          <div class="mono dim" style="font-size:0.72rem; margin-bottom:4px;">RECENT CHRONICLE LEDGER</div>
          ${recentEvents.map((e) => `<div style="font-size:0.88rem; color:var(--ink-secondary);">• ${escapeHtml(e)}</div>`).join('')}
        </div>
      ` : ''}
    </div>

    ${confActive ? `
      <div class="plate" style="border-color:var(--amber);">
        <div class="badge-row">
          <span class="stamp stamp-amber">TWIN-MOON CONFLUENCE ACTIVE</span>
          <span>Ambient Oceanus mana runs 3× dense (-20% Mana cost, +30% Affinity damage). [EVOLV] anomalies spawn Mutated variants for +60% bounty.</span>
        </div>
      </div>
    ` : ''}

    <div class="card-grid">
      ${DUNGEON_ORDER.map((id) => {
        const d = DUNGEONS[id];
        const clears = p.dungeonClears?.[id] || 0;
        const underRanked = (p.guildRankIndex || 0) < (d.minRankIndex || 0);
        return `
          <div class="plate">
            <div class="choice-card-top">
              <h3 style="font-size:1.05rem;">${escapeHtml(d.name)}</h3>
              <span class="stamp ${d.grade === 'Obsidian' || d.grade === 'Black' ? 'stamp-blood' : 'stamp-amber'}">${escapeHtml(d.grade)} Grade</span>
            </div>
            <div class="badge-row" style="margin:6px 0;">
              <span class="stamp" style="${getRealmBadgeStyle(d.realm)}">${escapeHtml(d.aspect)}</span>
              <span class="stamp">Rec. ${escapeHtml(d.recommendedRank)}</span>
              <span class="stamp">${d.totalCanonFloors} Canon Floors (${d.surveySteps} Survey Steps)</span>
              ${(d.flags || []).map((f) => `<span class="stamp stamp-blood">${escapeHtml(f)}</span>`).join('')}
            </div>
            <p class="muted" style="font-size:0.89rem; margin-bottom:8px;">${escapeHtml(d.divisionNotes)}</p>
            <div class="stat-row"><span>Clear Bounty</span><span class="mono" style="color:var(--amber-bright);">${escapeHtml(formatCurrency(d.clearBountyCopper))}</span></div>
            <div class="stat-row"><span>Core Asset</span><span class="mono">${escapeHtml(d.coreItem?.name || '—')}</span></div>
            <div class="stat-row"><span>Verified Clears</span><span class="mono">${clears}</span></div>
            ${underRanked ? `<div class="stamp stamp-blood" style="margin-top:8px;">Advisory: Exceeds your current Card Rank</div>` : ''}
            <div style="margin-top:12px;">
              <button id="btn-enter-${escapeHtml(d.id)}" data-enter-dungeon="${escapeHtml(d.id)}" class="btn ${underRanked ? 'btn-danger' : 'btn-primary'}" style="width:100%;" type="button">
                Descend into ${escapeHtml(d.name)}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderConduitTab(state) {
  const p = state.player;
  const stats = getEffectiveStats(p);
  const tier = POWER_TIERS[p.tierIndex || 0];
  const adv = canAdvanceTier(p);
  const nextTier = adv.nextTier;
  const job = JOBS[p.jobId] || JOBS.soldier;
  const race = RACES[p.raceId] || RACES.human;
  const xpTarget = nextTier ? nextTier.requiredXp : tier.requiredXp;
  const xpPct = nextTier ? Math.min(100, Math.round(((p.xp || 0) / Math.max(1, xpTarget)) * 100)) : 100;

  const ownedIds = new Set((p.affinities || []).map((a) => a.id));
  const maxOwnedCeiling = Math.max(
    ...(p.affinities || []).map((a) => Math.min(a.ceilingTier ?? 8, stats.effectiveTierIndex))
  );
  const eligiblePrinciples = UNIVERSAL_PRINCIPLES.filter((pr) => (pr.minTier || 1) <= maxOwnedCeiling);
  const unownedAffinities = Object.values(ALL_AFFINITIES).filter((a) => !ownedIds.has(a.id));

  const burnCount = (p.affinities || []).length;
  const canTrySecond = burnCount === 1 && ((p.tierIndex || 0) >= 2 || p.survivedNearDeath);
  const canTryThird = burnCount === 2 && (p.tierIndex || 0) >= 3 && !p.sealedThirdScar;

  return `
    <div class="two-col">
      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Conduit &amp; Domain Ladder</h2>
            <span class="stamp stamp-amber">Tier ${p.tierIndex || 0} · ${escapeHtml(tier.classification)}</span>
          </div>
          <div class="stat-row"><span>Power Stage</span><strong>${escapeHtml(tier.name)} (${escapeHtml(tier.mach)}, ${escapeHtml(tier.tonnage)})</strong></div>
          <div class="stat-row"><span>Bloodline &amp; Job</span><span>${escapeHtml(race.name)} · ${escapeHtml(job.name)} Rank ${p.jobRank || 1}</span></div>
          <div class="stat-row"><span>Effective Combat Stats</span><span class="mono">HP ${stats.maxHp} · MP ${stats.maxMana} · ATK ${stats.attack} · DEF ${stats.defense}</span></div>
          <div class="stat-row"><span>Aura Sense Reach</span><span class="mono">${stats.perceptionMeters}m (Level ${stats.auraSenseLevel})</span></div>

          <div style="margin:12px 0;">
            <div class="meter-label"><span>RESONANCE XP</span><span>${p.xp || 0}${nextTier ? ` / ${nextTier.requiredXp}` : ' (APEX)'}</span></div>
            <div class="meter-track"><div class="meter-fill meter-xp" style="width:${xpPct}%"></div></div>
          </div>

          <div class="badge-row" style="margin-top:10px;">
            <button id="btn-advance-tier" class="btn btn-primary" type="button" ${adv.ok ? '' : 'disabled'}>
              ${nextTier ? `Breakthrough → ${escapeHtml(nextTier.shortName)}` : 'Apex Tier Reached'}
            </button>
            <button id="btn-train-perception" class="btn btn-oceanus" type="button" ${(p.perceptionMeters || 0) >= 550 ? 'disabled' : ''}>
              Drill Perception (+40m · 40 Silver)
            </button>
          </div>
          ${!adv.ok && nextTier ? `<div class="muted" style="font-size:0.86rem; margin-top:8px;">Lock: ${escapeHtml(adv.reason)}</div>` : ''}
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Awakened Channels (${burnCount} / 3 Max)</h2>
          </div>
          <div class="form-grid">
            ${(p.affinities || []).map((entry, idx) => {
              const aff = getAffinity(entry.id);
              const realm = REALMS[aff?.realm];
              return `
                <div class="plate-sub">
                  <div class="choice-card-top">
                    <strong style="color:${realm?.color || '#e2b666'};">${escapeHtml(aff?.name || entry.id)}</strong>
                    <div class="badge-row">
                      <span class="stamp">Channel ${idx + 1}</span>
                      ${entry.isHybrid ? `<span class="stamp stamp-amber">HYBRID</span>` : ''}
                      <span class="stamp stamp-oceanus">Cap: ${escapeHtml(getAffinityCeilingLabel(entry.ceilingTier))}</span>
                    </div>
                  </div>
                  <div class="muted" style="font-size:0.86rem; margin-top:4px;">Passive: ${escapeHtml(aff?.passive?.name || '')} — ${escapeHtml(aff?.passive?.desc || '')}</div>
                </div>
              `;
            }).join('')}
          </div>
          ${p.falseDomainScar ? `<div class="stamp stamp-blood" style="margin-top:8px;">False Domain Scar (+10% Mana Cost)</div>` : ''}
          ${p.sealedThirdScar ? `<div class="stamp stamp-blood" style="margin-top:8px;">Third Channel Permanently Sealed</div>` : ''}
        </div>

        ${ownedIds.has('battle_zenith') ? `
          <div class="plate">
            <div class="plate-header">
              <h2>Ascendant Mastery &amp; Vitalis Burn</h2>
              <span class="stamp stamp-amber">Battle Zenith</span>
            </div>
            <div class="stat-row"><span>Mastered States</span><span class="mono">${(p.masteredAscendantLevel ?? 0) >= 2 ? '1st & 2nd Mastered · 3rd Unmastered' : (p.masteredAscendantLevel ?? 0) === 1 ? '1st Mastered · 2nd+ Unmastered' : 'Passive Only (Involuntary)'}</span></div>
            <div class="stat-row"><span>Vitalis Adaptations</span><span class="mono">${p.vitalisAdaptations || 0} (+${(p.vitalisAdaptations || 0) * 6} HP, +${(p.vitalisAdaptations || 0) * 2} ATK, +${p.vitalisAdaptations || 0} DEF)</span></div>
            <div class="stat-row"><span>Confluence Connection</span><span class="stamp stamp-oceanus">Sustained 2nd Ascendant Free</span></div>
            <p class="dim" style="font-size:0.86rem; margin:8px 0;">
              Hold your conduit open deliberately during tissue knitting to lock permanent physical density (+65 XP, +Stats, -10 HP, -6% Conduit).
            </p>
            <button id="btn-vitalis-burn" class="btn btn-sm btn-primary" type="button" ${(p.conduitIntegrity ?? 100) < 45 || (p.hp ?? 1) <= 10 ? 'disabled' : ''}>
              Perform Vitalis Burn (+65 XP · -6% Conduit)
            </button>
          </div>
        ` : ''}
      </div>

      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Personal Technique Forge (${(p.techniques || []).length} / 6)</h2>
            <span class="stamp stamp-oceanus">Familiarity Discount up to -40%</span>
          </div>
          ${eligiblePrinciples.length === 0 ? `
            <p class="muted">Ascend to <strong>Low Projection (Tier 1, 90 XP)</strong> to unlock Personal Technique forging against Universal Principles.</p>
          ` : `
            <div class="form-grid" style="margin-bottom:12px;">
              <div>
                <label class="field-label" for="input-tech-name">Technique Name</label>
                <input id="input-tech-name" class="text-input" type="text" maxlength="40" placeholder="Optional custom name...">
              </div>
              <div class="two-col" style="grid-template-columns:1fr 1fr; gap:10px;">
                <div>
                  <label class="field-label" for="select-tech-affinity">Channel Affinity</label>
                  <select id="select-tech-affinity" class="select-input">
                    ${(p.affinities || []).map((entry) => {
                      const aff = getAffinity(entry.id);
                      return `<option value="${escapeHtml(entry.id)}">${escapeHtml(aff?.name || entry.id)}</option>`;
                    }).join('')}
                  </select>
                </div>
                <div>
                  <label class="field-label" for="select-tech-principle">Universal Principle</label>
                  <select id="select-tech-principle" class="select-input">
                    ${eligiblePrinciples.map((pr) => `<option value="${escapeHtml(pr.id)}">${escapeHtml(pr.code)} · ${escapeHtml(pr.name)}</option>`).join('')}
                  </select>
                </div>
              </div>
              <button id="btn-forge-tech" class="btn btn-primary" type="button" ${(p.techniques || []).length >= 6 ? 'disabled' : ''}>
                Forge Signature Technique
              </button>
            </div>
          `}

          <div class="form-grid">
            ${(p.techniques || []).map((t) => {
              const fam = t.familiarity || 0;
              const disc = Math.round((fam / 100) * 40);
              return `
                <div class="plate-sub">
                  <div class="choice-card-top">
                    <strong>${escapeHtml(t.name)}</strong>
                    <span class="stamp stamp-verdant">Fam ${fam}% (-${disc}% Cost)</span>
                  </div>
                  <div class="meter-track" style="margin-top:6px;"><div class="meter-fill meter-xp" style="width:${fam}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${burnCount < 3 ? `
          <div class="plate">
            <div class="plate-header">
              <h2>Multi-Affinity Threshold Burn</h2>
              <span class="stamp stamp-blood">Channel ${burnCount + 1}</span>
            </div>
            ${burnCount === 1 ? `
              <p class="muted" style="font-size:0.9rem;">
                Force a Second Burn at Peak Projection+ (Tier 2+) or after surviving Near-Death.
                Channel 2 normally locks at <strong>Peak Sovereign (Tier 4)</strong> unless inverted.
              </p>
              ${canTrySecond ? `
                <div class="form-grid">
                  <div>
                    <label class="field-label" for="select-burn-affinity">Target Affinity / Hybrid</label>
                    <select id="select-burn-affinity" class="select-input">
                      ${unownedAffinities.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}${a.isHybrid ? ' [HYBRID]' : ''} (${escapeHtml(REALMS[a.realm]?.name || '')})</option>`).join('')}
                    </select>
                  </div>
                  ${p.survivedNearDeath ? `
                    <label class="badge-row" style="font-size:0.88rem; cursor:pointer;">
                      <input id="chk-invert-ceiling" type="checkbox">
                      <span>Invert Depth Ceiling (Channel 2 takes Peak Domain; Channel 1 drops to Peak Sovereign)</span>
                    </label>
                  ` : ''}
                  <button id="btn-attempt-burn" class="btn btn-danger" type="button">Endure Second Burn</button>
                </div>
              ` : `<div class="stamp">Locked until Low/Peak Projection (Tier 2) or Near-Death Survival</div>`}
            ` : `
              <p class="muted" style="font-size:0.9rem;">
                Canon Third Burn Odds (Tier 3+, Conduit &ge;80%): <strong>72%</strong> Peak Projection cap (Tier 2),
                <strong>18%</strong> stalled Passive cap (Tier 0), <strong>10%</strong> violent refusal (permanently seals Channel 3 &amp; -25% Conduit).
              </p>
              ${p.sealedThirdScar ? `
                <div class="stamp stamp-blood">Your third conduit channel is permanently scarred and sealed.</div>
              ` : canTryThird ? `
                <div class="form-grid">
                  <div>
                    <label class="field-label" for="select-burn-affinity">Target Third Affinity</label>
                    <select id="select-burn-affinity" class="select-input">
                      ${unownedAffinities.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}${a.isHybrid ? ' [HYBRID]' : ''}</option>`).join('')}
                    </select>
                  </div>
                  <button id="btn-attempt-burn" class="btn btn-danger" type="button">Risk Third Threshold Burn</button>
                </div>
              ` : `<div class="stamp">Locked until Low Sovereign (Tier 3)</div>`}
            `}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderRingTab(state) {
  const p = state.player;
  const usage = getRingUsage(p);
  const ringDef = STORAGE_RINGS[p.equipped?.ring] || STORAGE_RINGS.low_ring;
  const volPct = Math.min(100, Math.round((usage.usedVolume / Math.max(1, usage.maxVolume)) * 100));

  const slotList = ['weapon', 'armor', 'focus'];
  const invIdsCount = {};
  for (const e of p.inventory || []) {
    invIdsCount[e.id] = (invIdsCount[e.id] || 0) + (e.qty ?? 1);
  }

  return `
    <div class="two-col">
      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Equipped Kit &amp; Storage Ring</h2>
            <span class="stamp ${ringDef.stasis ? 'stamp-oceanus' : ''}">${ringDef.stasis ? 'Time Stasis Active' : 'No Stasis'}</span>
          </div>
          ${slotList.map((slot) => {
            const g = findCatalogItem(p.equipped?.[slot]);
            return `
              <div class="stat-row">
                <span class="mono dim">${slot.toUpperCase()}</span>
                <span class="grade-${g?.grade || 'normal'}"><strong>${escapeHtml(g?.name || 'None')}</strong></span>
              </div>
            `;
          }).join('')}
          <div class="stat-row">
            <span class="mono dim">RING</span>
            <span class="grade-${ringDef.grade}"><strong>${escapeHtml(ringDef.name)}</strong></span>
          </div>

          <div style="margin:12px 0;">
            <div class="meter-label">
              <span>RING CAPACITY</span>
              <span>${usage.usedSlots}/${usage.maxSlots} slots · ${usage.usedVolume}/${usage.maxVolume} m³</span>
            </div>
            <div class="meter-track"><div class="meter-fill meter-conduit" style="width:${volPct}%"></div></div>
          </div>

          <div class="badge-row">
            <button id="btn-test-nest-ring" class="btn btn-sm btn-ghost" type="button">Attempt Nest Ring</button>
          </div>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Ring Inventory (${(p.inventory || []).length} entries)</h2>
          </div>
          ${(p.inventory || []).length === 0 ? `<div class="dim">Your Storage Ring holds no loose gear or trophies.</div>` : `
            <div class="ring-grid">
              ${(p.inventory || []).map((entry) => {
                const def = findCatalogItem(entry.id) || entry;
                const isGear = Boolean(def.slot);
                const sellVal = Math.max(10, Math.round((def.valueCopper || def.priceCopper || 40) * 0.55));
                return `
                  <div class="item-tile">
                    <div class="choice-card-top">
                      <strong class="grade-${def.grade || 'normal'}" style="font-size:0.86rem;">${escapeHtml(entry.name || def.name)}</strong>
                      <span class="mono dim" style="font-size:0.72rem;">×${entry.qty ?? 1}</span>
                    </div>
                    <div class="mono dim" style="font-size:0.7rem;">${entry.volumeM3 ?? def.volumeM3 ?? 0.5} m³ · Sell ${escapeHtml(formatCurrency(sellVal))}</div>
                    <div class="badge-row" style="margin-top:auto;">
                      ${isGear ? `<button class="btn btn-sm btn-primary" data-equip-item="${escapeHtml(entry.id)}" type="button">Equip</button>` : ''}
                      <button class="btn btn-sm btn-ghost" data-sell-item="${escapeHtml(entry.id)}" type="button">Sell 1</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>

      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Field Alchemy Bench (5 Recipes)</h2>
          </div>
          <div class="form-grid">
            ${ALCHEMY_RECIPES.map((rec) => {
              const matching = rec.requiredMaterials.filter((m) => (invIdsCount[m] || 0) > 0);
              const canCraft = matching.length > 0 && (p.copper || 0) >= rec.costCopper;
              return `
                <div class="plate-sub">
                  <div class="choice-card-top">
                    <strong>${escapeHtml(rec.name)}</strong>
                    <span class="mono" style="font-size:0.75rem;">${escapeHtml(formatCurrency(rec.costCopper))}</span>
                  </div>
                  <div class="muted" style="font-size:0.85rem;">${escapeHtml(rec.desc)}</div>
                  <div class="badge-row" style="justify-content:space-between; margin-top:6px;">
                    <span class="mono dim" style="font-size:0.72rem;">Available gland: ${matching.length > 0 ? escapeHtml(matching[0]) : 'None harvested'}</span>
                    <button id="btn-craft-${escapeHtml(rec.id)}" data-craft-recipe="${escapeHtml(rec.id)}" class="btn btn-sm ${canCraft ? 'btn-primary' : ''}" type="button" ${canCraft ? '' : 'disabled'}>Craft</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Guild Quartermaster &amp; Artificer Stock</h2>
          </div>
          <div class="ring-grid">
            ${[...CONSUMABLES, ...Object.values(STORAGE_RINGS), ...GEAR_CATALOG].filter((i) => !i.signatureOnly).slice(0, 24).map((item) => {
              const price = item.priceCopper || 1000;
              const isRing = Boolean(STORAGE_RINGS[item.id]);
              return `
                <div class="item-tile">
                  <div class="choice-card-top">
                    <strong class="grade-${item.grade || 'normal'}" style="font-size:0.84rem;">${escapeHtml(item.name)}</strong>
                  </div>
                  <div class="dim" style="font-size:0.8rem;">${escapeHtml(item.desc)}</div>
                  <div class="badge-row" style="justify-content:space-between; margin-top:auto;">
                    <span class="mono" style="font-size:0.74rem; color:var(--amber-bright);">${escapeHtml(formatCurrency(price))}</span>
                    <button id="btn-buy-${escapeHtml(item.id)}" data-buy-item="${escapeHtml(item.id)}" class="btn btn-sm" type="button" ${(p.copper || 0) < price ? 'disabled' : ''}>
                      ${isRing ? 'Equip Upgrade' : 'Buy'}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderServicesTab(state) {
  const p = state.player;
  const stats = getEffectiveStats(p);
  const missingHp = Math.max(0, stats.maxHp - Math.round(p.hp ?? stats.maxHp));
  const missingConduit = Math.max(0, 100 - Math.round(p.conduitIntegrity ?? 100));
  const healCost = Math.max(150, missingHp * 12);
  const repairCost = Math.max(800, missingConduit * 180);
  const soulCost = Math.round(8000 * Math.pow(2.2, p.tierIndex || 0));
  const hasHealingTouch = (p.affinities || []).some((a) => a.id === 'healing_touch');

  return `
    <div class="two-col">
      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Aethelburg Conduit &amp; Vitality Mender Clinic</h2>
          </div>
          ${hasHealingTouch ? `
            <div class="stamp stamp-amber" style="margin-bottom:10px; white-space:normal;">
              Healing Touch cannot mend its own conduit; external Vitality Menders charge market rates.
            </div>
          ` : ''}
          <div class="stat-row">
            <span>Vitality Restoration (+${missingHp} HP)</span>
            <button id="btn-mender-heal" class="btn btn-sm btn-oceanus" type="button" ${missingHp === 0 || (p.copper || 0) < healCost ? 'disabled' : ''}>
              Mend HP (${escapeHtml(formatCurrency(healCost))})
            </button>
          </div>
          <div class="stat-row">
            <span>Conduit Surgery (+${missingConduit}% Integrity · Clears Mana Debt)</span>
            <button id="btn-mender-conduit" class="btn btn-sm btn-primary" type="button" ${(missingConduit === 0 && (p.manaDebt || 0) === 0) || (p.copper || 0) < repairCost ? 'disabled' : ''}>
              Repair Conduit (${escapeHtml(formatCurrency(repairCost))})
            </button>
          </div>
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Soul-Binder Office</h2>
            <span class="stamp ${p.soulBound ? 'stamp-verdant' : ''}">${p.soulBound ? 'Contract Active' : 'Unbound'}</span>
          </div>
          <p class="muted" style="font-size:0.9rem;">
            Binds a tether anchor to Aethelburg Vaults. If felled in a dungeon, the Soul-Binder extracts your body without losing Storage Ring gear and softens fatal Conduit rupture.
          </p>
          <button id="btn-buy-soulbind" class="btn btn-primary" type="button" ${p.soulBound || (p.copper || 0) < soulCost ? 'disabled' : ''}>
            ${p.soulBound ? 'Soul-Bind Active' : `Seal Revival Contract (${escapeHtml(formatCurrency(soulCost))})`}
          </button>
        </div>
      </div>

      <div class="form-grid">
        <div class="plate">
          <div class="plate-header">
            <h2>Intact Dungeon Core Brokerage (${(p.harvestedCores || []).length})</h2>
          </div>
          ${(p.harvestedCores || []).length === 0 ? `
            <div class="dim">No intact Dungeon Cores held. Bring a Nethric Core Extraction Rig into the final Core Chamber of a dungeon to harvest one alive.</div>
          ` : `
            <div class="form-grid">
              ${(p.harvestedCores || []).map((core, idx) => {
                const guildPrice = core.valueCopper || 0;
                const nethricPrice = (core.valueCopper || 0) + (core.nethricBonusCopper || 0);
                const valdenmoorPrice = (core.valdenmoorBonusCopper || 0) > 0 ? (core.valueCopper || 0) + core.valdenmoorBonusCopper : 0;
                const greedPrice = core.greedMarketCopper || guildPrice;
                return `
                  <div class="plate-sub">
                    <div class="choice-card-top">
                      <strong class="grade-${core.grade || 'normal'}">${escapeHtml(core.name)}</strong>
                      <span class="mono dim">${core.volumeM3 || 2} m³</span>
                    </div>
                    <div class="badge-row" style="margin-top:8px;">
                      <button class="btn btn-sm" data-sell-core="${idx}" data-faction="guild" type="button">Guild (${escapeHtml(formatCurrency(guildPrice))})</button>
                      <button class="btn btn-sm btn-oceanus" data-sell-core="${idx}" data-faction="nethric" type="button">Nethric (${escapeHtml(formatCurrency(nethricPrice))})</button>
                      ${valdenmoorPrice > 0 ? `<button class="btn btn-sm btn-primary" data-sell-core="${idx}" data-faction="valdenmoor" type="button">Valdenmoor (${escapeHtml(formatCurrency(valdenmoorPrice))})</button>` : ''}
                      <button class="btn btn-sm btn-danger" data-sell-core="${idx}" data-faction="greed_market" type="button">Greed Market (${escapeHtml(formatCurrency(greedPrice))})</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="plate">
          <div class="plate-header">
            <h2>Political Powers &amp; Guild Standing</h2>
          </div>
          <div class="form-grid">
            ${FACTIONS.map((f) => `
              <div class="plate-sub">
                <div class="choice-card-top">
                  <strong>${escapeHtml(f.name)}</strong>
                  <span class="stamp stamp-amber">Rep ${state.factionRep?.[f.id] ?? 0}</span>
                </div>
                <div class="mono dim" style="font-size:0.72rem; margin:2px 0;">${escapeHtml(f.posture)} · ${escapeHtml(f.coreBonusLabel)}</div>
                <div class="muted" style="font-size:0.86rem;">${escapeHtml(f.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderHub(container, state, actions = {}) {
  const activeTab = state.hubTab || 'contracts';

  let tabBody = '';
  if (activeTab === 'contracts') tabBody = renderContractsTab(state);
  else if (activeTab === 'conduit') tabBody = renderConduitTab(state);
  else if (activeTab === 'ring') tabBody = renderRingTab(state);
  else if (activeTab === 'services') tabBody = renderServicesTab(state);

  container.innerHTML = `
    <section class="hub-shell">
      <div class="hub-tabs">
        <button class="btn-tab ${activeTab === 'contracts' ? 'active' : ''}" data-hub-tab="contracts" type="button">Contracts &amp; Registry</button>
        <button class="btn-tab ${activeTab === 'conduit' ? 'active' : ''}" data-hub-tab="conduit" type="button">Conduit &amp; Technique Forge</button>
        <button class="btn-tab ${activeTab === 'ring' ? 'active' : ''}" data-hub-tab="ring" type="button">Storage Ring &amp; Alchemy</button>
        <button class="btn-tab ${activeTab === 'services' ? 'active' : ''}" data-hub-tab="services" type="button">Mender, Soul-Bind &amp; Cores</button>
        <button class="btn-tab ${activeTab === 'archive' ? 'active' : ''}" data-hub-tab="archive" type="button">Cartographic Archive</button>
      </div>
      <div id="hub-tab-mount">${tabBody}</div>
    </section>
  `;

  if (activeTab === 'archive') {
    const mount = container.querySelector('#hub-tab-mount');
    renderCompendium(mount, state, actions);
  }

  container.querySelectorAll('[data-hub-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.onSelectHubTab?.(btn.getAttribute('data-hub-tab'));
    });
  });

  container.querySelector('#btn-rest-day')?.addEventListener('click', () => actions.onRestDay?.());

  container.querySelectorAll('[data-enter-dungeon]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onEnterDungeon?.(btn.getAttribute('data-enter-dungeon')));
  });

  container.querySelector('#btn-advance-tier')?.addEventListener('click', () => actions.onAdvanceTier?.());
  container.querySelector('#btn-train-perception')?.addEventListener('click', () => actions.onTrainPerception?.());

  container.querySelector('#btn-forge-tech')?.addEventListener('click', () => {
    const name = container.querySelector('#input-tech-name')?.value || '';
    const affinityId = container.querySelector('#select-tech-affinity')?.value || '';
    const principleId = container.querySelector('#select-tech-principle')?.value || '';
    actions.onForgeTechnique?.({ name, affinityId, principleId });
  });

  container.querySelector('#btn-attempt-burn')?.addEventListener('click', () => {
    const newAffinityId = container.querySelector('#select-burn-affinity')?.value || '';
    const invertCeiling = Boolean(container.querySelector('#chk-invert-ceiling')?.checked);
    const aff = getAffinity(newAffinityId);
    actions.onAttemptBurn?.({
      newAffinityId,
      isHybridFusion: Boolean(aff?.isHybrid),
      invertCeiling
    });
  });

  container.querySelector('#btn-vitalis-burn')?.addEventListener('click', () => actions.onVitalisBurn?.());

  container.querySelector('#btn-test-nest-ring')?.addEventListener('click', () => actions.onTestNestRing?.());
  container.querySelectorAll('[data-equip-item]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onEquipItem?.(btn.getAttribute('data-equip-item')));
  });
  container.querySelectorAll('[data-sell-item]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onSellItem?.(btn.getAttribute('data-sell-item'), 1));
  });
  container.querySelectorAll('[data-buy-item]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onBuyItem?.(btn.getAttribute('data-buy-item')));
  });
  container.querySelectorAll('[data-craft-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => actions.onCraftRecipe?.(btn.getAttribute('data-craft-recipe')));
  });

  container.querySelector('#btn-mender-heal')?.addEventListener('click', () => actions.onMenderHealHp?.());
  container.querySelector('#btn-mender-conduit')?.addEventListener('click', () => actions.onMenderRepairConduit?.());
  container.querySelector('#btn-buy-soulbind')?.addEventListener('click', () => actions.onBuySoulBind?.());

  container.querySelectorAll('[data-sell-core]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-sell-core'));
      const faction = btn.getAttribute('data-faction');
      actions.onSellCore?.(idx, faction);
    });
  });
}
