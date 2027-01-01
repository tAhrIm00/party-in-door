export const MAX_PLAYERS = 12;
export const MAX_NAME = 14;
const KEY = 'partyindoor.v1';

// Storage can be missing or blocked, for example in a private window. The app then
// works the same but forgets everything on reload.
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

const ids = (value, start) => (Array.isArray(value) && value.length && value.every((id) => typeof id === 'string') ? value : start);

const START = ['actions', 'animals', 'jobs', 'cartoons', 'things', 'trending'];

const saved = load();
export const store = {
  lang: saved.lang === 'bn' ? 'bn' : 'en',
  players: Array.isArray(saved.players) ? saved.players.filter((p) => typeof p === 'string').slice(0, MAX_PLAYERS) : [],
  me: typeof saved.me === 'string' ? saved.me : '',
  room: typeof saved.room === 'string' ? saved.room : '',
  // Everybody starts with the trending pack, also those who chose their packs before there was one.
  packs: saved.news ? ids(saved.packs, START) : [...new Set([...ids(saved.packs, START), 'trending'])],
  news: true,
  movies: ids(saved.movies, ['hollywood', 'bollywood', 'bangla', 'animated']),
  seconds: [60, 90, 120].includes(saved.seconds) ? saved.seconds : 60,
  talk: [60, 120, 180, 300].includes(saved.talk) ? saved.talk : 0,
  ways: saved.ways && typeof saved.ways === 'object' ? saved.ways : {},
  missions: saved.missions && typeof saved.missions === 'object' ? saved.missions : {},
  goals: Object.fromEntries(Object.entries(saved.goals ?? {}).filter(([, n]) => Number.isInteger(n) && n >= 0 && n < 100)),
  scores: saved.scores && typeof saved.scores === 'object' ? saved.scores : {},
  wheel: Array.isArray(saved.wheel) ? saved.wheel.filter((p) => typeof p === 'string') : null,
};

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* see load() */ }
}

export const cleanName = (raw) => raw.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);

// Returns 'added', or the reason the name was not added.
export function addPlayer(raw) {
  const name = cleanName(raw);
  if (!name) return 'empty';
  if (store.players.length >= MAX_PLAYERS) return 'full';
  if (store.players.some((p) => p.toLowerCase() === name.toLowerCase())) return 'same';
  store.players.push(name);
  save();
  return 'added';
}
