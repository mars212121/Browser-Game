import { REALMS } from '../data/realms.js';

const TIER_CEILING_LABELS = [
  'Passive (Lit)',
  'Low Projection',
  'Peak Projection',
  'Low Sovereign',
  'Peak Sovereign',
  'Low Domain (150m)',
  'Middle Domain (250m)',
  'High Domain (400m)',
  'Peak Domain (500m)'
];

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatSign(n) {
  const num = Number(n) || 0;
  return num >= 0 ? `+${num}` : `${num}`;
}

export function getAffinityCeilingLabel(tierIdx) {
  const idx = Math.max(0, Math.min(TIER_CEILING_LABELS.length - 1, Math.floor(tierIdx ?? 8)));
  return TIER_CEILING_LABELS[idx];
}

export function getRealmBadgeStyle(realmId) {
  const realm = REALMS[realmId];
  const color = realm?.color || '#aba292';
  const tint = realm?.tint || 'rgba(171, 162, 146, 0.12)';
  return `border-color:${color};color:${color};background:${tint};`;
}
