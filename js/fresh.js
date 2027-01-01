// New words, dares and questions from this site's own /api/fresh (see functions/api/fresh.js). They join the saved
// ones, so with no internet, or when the free allowance is used up, the games simply use what they have.
import { WORDS } from './content/words.js';
import { DARES, TRUTHS } from './content/prompts.js';
import { NEVER } from './content/never.js';
import { MISSIONS } from './content/missions.js';

// The number went up when Bangla films were taken out, so that saved ones do not stay behind.
const KEY = 'partyindoor.fresh2';
try { localStorage.removeItem('partyindoor.fresh'); } catch { /* storage is blocked */ }
const KEEP = 60;
const WAIT = 3 * 36e5;
const LISTS = { words: WORDS.trending, dares: DARES, truths: TRUTHS, never: NEVER, missions: MISSIONS };

const good = (item) => ['en', 'bn'].every((lang) => typeof item?.[lang] === 'string' && item[lang].trim() && item[lang].length <= 130);

// Adds what the games do not have yet.
export function addFresh(found) {
  for (const [kind, list] of Object.entries(LISTS)) {
    const have = new Set((kind === 'words' ? Object.values(WORDS).flat() : list).flatMap(({ en, bn }) => [en.toLowerCase(), bn]));
    for (const item of Array.isArray(found?.[kind]) ? found[kind].filter(good).slice(0, KEEP) : []) {
      if (have.has(item.en.toLowerCase()) || have.has(item.bn)) continue;
      have.add(item.en.toLowerCase()).add(item.bn);
      list.push({ ...(kind === 'words' && { pack: 'trending' }), en: item.en, bn: item.bn, fresh: true });
    }
  }
}

export async function loadFresh() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* nothing saved yet */ }
  addFresh(saved);
  if (Date.now() - saved.at < WAIT) return;
  try {
    const response = await fetch('/api/fresh');
    const found = response.ok ? await response.json() : {};
    if (found.busy || !Object.keys(LISTS).some((kind) => found[kind]?.length)) return;
    addFresh(found);
    // The newest come first, and the oldest drop out.
    const next = Object.fromEntries(Object.keys(LISTS).map((kind) => [kind, [...(found[kind] ?? []), ...(saved[kind] ?? [])].filter(good).slice(0, KEEP)]));
    localStorage.setItem(KEY, JSON.stringify({ ...next, at: Date.now() }));
  } catch { /* offline, or storage is blocked */ }
}
