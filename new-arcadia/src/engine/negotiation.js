import { SITDOWN_TARGETS } from '../data/authorities.js';
import { clamp } from './economy.js';

export function createNegotiation(state, targetId) {
  const target = SITDOWN_TARGETS.find((t) => t.id === targetId) || SITDOWN_TARGETS[0];
  const hasKompromat = Boolean(target.kompromatId && state.player.kompromat?.includes(target.kompromatId));
  const psychBonus = state.player.courses?.includes('psychology_of_power') || state.player.courses?.includes('interrogation_profiling') ? 10 : 0;

  return {
    targetId: target.id,
    name: target.name,
    title: target.title,
    districtId: target.districtId,
    stakesLabel: target.stakesLabel,
    quote: target.quote,
    kompromatId: target.kompromatId,
    hasKompromat,
    composure: target.composure,
    maxComposure: target.composure,
    patience: target.patience + psychBonus,
    maxPatience: target.patience + psychBonus,
    round: 1,
    outcome: null, // 'sealed' | 'walkout'
    reward: target.reward,
    rewardClaimed: false,
    log: [
      {
        kind: 'intel',
        text: `Sit-down opened with ${target.name} over ${target.stakesLabel}.${hasKompromat ? ' You hold matching KOMPROMAT leverage!' : ''}`
      }
    ]
  };
}

export function getNegotiationStances(state, neg) {
  const hasCash = (state.player.dirtyCash || 0) >= 4000 || (state.player.cleanCash || 0) >= 4000;
  return [
    {
      id: 'press_kompromat',
      label: neg.hasKompromat ? 'Slide Kompromat Folder' : 'Bluff Dirt & Files',
      desc: neg.hasKompromat
        ? 'Verified pressure point! Massive Composure shatter (-42), low patience loss.'
        : 'Tests Forensics/Cunning without a file (-18 Composure, risky patience cost).'
    },
    {
      id: 'cash_envelope',
      label: 'Thick Envelope ($4,000)',
      desc: 'Restores +18 Patience and drops Composure (-24). Uses Dirty or Clean cash.',
      disabled: !hasCash
    },
    {
      id: 'cold_intimidation',
      label: 'Cold Intimidation',
      desc: 'Grit check: heavy Composure hit (-28 to -34), sharper Patience drain (-24).'
    },
    {
      id: 'code_switch',
      label: 'Appeal & Code-Switch',
      desc: 'Influence play: recovers +10 Patience and chips Composure (-14).'
    },
    {
      id: 'institutional_bluff',
      label: 'Institutional Leverage',
      desc: 'Authority / Federal threat (-24 to -30 Composure, -18 Patience).'
    }
  ];
}

export function executeNegotiationStance(state, neg, stanceId) {
  if (!neg || neg.outcome) return { ok: false, reason: 'Sit-down already finished.' };
  const p = state.player;
  let compDelta = 0;
  let patDelta = 0;
  let note = '';

  const psychMult = (p.courses?.includes('psychology_of_power') || p.courses?.includes('interrogation_profiling')) ? 1.2 : 1;

  switch (stanceId) {
    case 'press_kompromat': {
      if (neg.hasKompromat) {
        compDelta = -Math.round(42 * psychMult);
        patDelta = -8;
        note = `You slide the ${neg.kompromatId.replace('kp_', '').toUpperCase()} folder across the table. ${neg.name} goes pale.`;
      } else {
        compDelta = -(12 + Math.floor((p.stats.forensics + p.stats.cunning) * 0.6));
        patDelta = -22;
        note = `You hint at leaks you don’t actually hold. ${neg.name} narrows their eyes.`;
      }
      break;
    }
    case 'cash_envelope': {
      if (p.dirtyCash >= 4000) p.dirtyCash -= 4000;
      else if (p.cleanCash >= 4000) p.cleanCash -= 4000;
      else return { ok: false, reason: 'Needs $4,000 cash.' };
      compDelta = -24;
      patDelta = 18;
      note = 'An unmarked envelope buys quiet air and real willingness to deal.';
      break;
    }
    case 'cold_intimidation': {
      compDelta = -Math.round((22 + p.stats.grit * 1.4) * psychMult);
      patDelta = -24;
      note = `Voice flat, eyes still. ${neg.name} weighs whether stepping away means war.`;
      break;
    }
    case 'code_switch': {
      compDelta = -Math.round(11 + p.stats.influence * 0.9);
      patDelta = 10;
      note = 'You mirror their own pride and language. Tension drops around the booth.';
      break;
    }
    case 'institutional_bluff': {
      compDelta = -Math.round((16 + (p.stats.authority + p.stats.cunning) * 0.9) * psychMult);
      patDelta = -18;
      note = 'Grand juries, port manifests, and federal task force names hang in the smoke.';
      break;
    }
    default:
      return { ok: false, reason: 'Unknown stance.' };
  }

  neg.composure = clamp(neg.composure + compDelta, 0, neg.maxComposure);
  neg.patience = clamp(neg.patience + patDelta, 0, neg.maxPatience);
  neg.round += 1;

  neg.log.unshift({
    kind: compDelta <= -24 ? 'good' : 'intel',
    text: `R${neg.round - 1}: ${note} (Composure ${compDelta}, Patience ${patDelta >= 0 ? '+' : ''}${patDelta})`
  });

  if (neg.composure <= 0) {
    neg.outcome = 'sealed';
    neg.log.unshift({ kind: 'good', text: `DEAL SEALED — ${neg.name} agrees to your terms.` });
  } else if (neg.patience <= 0) {
    neg.outcome = 'walkout';
    neg.log.unshift({ kind: 'danger', text: `WALKOUT — ${neg.name} cuts the meeting short (+10 Local Heat).` });
  }

  return { ok: true, outcome: neg.outcome };
}

export function resolveNegotiationReward(state, neg) {
  if (!neg || neg.rewardClaimed) return null;
  neg.rewardClaimed = true;
  const p = state.player;
  const r = neg.reward || {};

  if (neg.outcome === 'walkout') {
    p.localHeat = clamp((p.localHeat || 0) + 10, 0, 100);
    state.eventLog.unshift({ night: state.night, kind: 'danger', text: `Sit-down with ${neg.name} collapsed (+10 Local Heat).` });
    return { outcome: 'walkout' };
  }

  if (r.dirtyCash) p.dirtyCash += r.dirtyCash;
  if (r.cleanCash) p.cleanCash += r.cleanCash;
  if (r.localHeatDelta) p.localHeat = clamp(p.localHeat + r.localHeatDelta, 0, 100);
  if (r.federalHeatDelta) p.federalHeat = clamp(p.federalHeat + r.federalHeatDelta, 0, 100);
  if (r.caseProgress) state.caseProgress = clamp((state.caseProgress || 0) + r.caseProgress, 0, 100);
  if (r.launderBoost) p.bonusLaunderCap = (p.bonusLaunderCap || 0) + r.launderBoost;
  if (r.openPortWindow) state.portWindowNights = (state.portWindowNights || 0) + r.openPortWindow;
  if (r.controlBoost && state.districts[neg.districtId]) {
    state.districts[neg.districtId].control = clamp(state.districts[neg.districtId].control + r.controlBoost, 0, 100);
  }
  if (r.unlockContactId && !p.unlockedContacts.includes(r.unlockContactId)) {
    p.unlockedContacts.push(r.unlockContactId);
  }

  state.eventLog.unshift({
    night: state.night,
    kind: 'good',
    text: `Closed sit-down with ${neg.name}: ${neg.stakesLabel} secured.`
  });
  return { outcome: 'sealed', reward: r };
}
