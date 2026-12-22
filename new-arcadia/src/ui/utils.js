export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatMoney(n) {
  const num = Math.round(Number(n) || 0);
  const sign = num < 0 ? '-' : '';
  return `${sign}$${Math.abs(num).toLocaleString('en-US')}`;
}

export function formatKompromatLabel(kpId) {
  return String(kpId || '')
    .replace(/^kp_/, '')
    .replaceAll('_', ' ')
    .toUpperCase();
}

export function meterHtml(val, max = 100, variant = '') {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((val / max) * 100))) : 0;
  return `<div class="meter" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="meter-fill ${escapeHtml(variant)}" style="width:${pct}%"></div></div>`;
}
