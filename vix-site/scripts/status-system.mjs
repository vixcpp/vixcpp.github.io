import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const categories = new Set(['behavior', 'qualification', 'capability']);
const tones = new Set(['positive', 'caution', 'info', 'neutral', 'unavailable']);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const frenchLabels = {
  'known-issue': 'Problème connu',
  addressed: 'Corrigé',
  limitation: 'Limite',
  'under-investigation': 'En cours d’examen',
  tested: 'Testé',
  'partially-tested': 'Partiellement testé',
  'not-verified': 'Non vérifié',
  supported: 'Pris en charge',
  experimental: 'Expérimental',
  unsupported: 'Non pris en charge',
};

export async function loadStatuses(root) {
  const data = JSON.parse(await readFile(join(root, 'content/statuses.json'), 'utf8'));
  if (data.version !== 1 || !Array.isArray(data.statuses)) throw new Error('Invalid status vocabulary');
  const entries = new Map();
  for (const item of data.statuses) {
    if (!item || !/^[a-z]+(?:-[a-z]+)*$/.test(item.id) ||
        !categories.has(item.category) || !tones.has(item.tone) ||
        typeof item.label !== 'string' || !/^[A-Za-z ]+$/.test(item.label) || entries.has(item.id))
      throw new Error(`Invalid or duplicate status: ${item?.id}`);
    entries.set(item.id, item);
  }
  return entries;
}

export function statusLabel(statuses, id, category, locale = 'en') {
  const item = statuses.get(id);
  if (!item || item.category !== category) throw new Error(`Wrong ${category} status: ${id}`);
  return `<span class="technical-status technical-status--${item.id} technical-status-tone-${item.tone}">${escape(locale === 'fr' ? frenchLabels[id] : item.label)}</span>`;
}
