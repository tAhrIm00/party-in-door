// Remembers what this phone already dealt, also after the app is closed, so that the same words and dares do not come back
// soon. Every list of content has a name here, and keeps short marks of its items with the oldest first.
const KEY = 'partyindoor.seen';
const MOST = 2500;

function load() {
  try { return Object.entries(JSON.parse(localStorage.getItem(KEY)) ?? {}).filter(([, marks]) => Array.isArray(marks)); } catch { return []; }
}
const lists = new Map(load().map(([name, marks]) => [name, new Set(marks)]));
const marksOf = (name) => { if (!lists.has(name)) lists.set(name, new Set()); return lists.get(name); };

// A short mark for an item. A pair of questions counts by its first one.
export function markOf(item) {
  const text = item?.en ?? item?.id ?? item?.[0]?.en ?? JSON.stringify(item);
  let hash = 5381;
  for (const letter of text) hash = (hash * 33 + letter.codePointAt(0)) % 2 ** 42;
  return hash.toString(36);
}

// The marks of a list, oldest first. They stay up to date, so look them up again every time.
export const seenIn = (name) => marksOf(name);

let saving;
function save() {
  saving ??= setTimeout(() => {
    saving = undefined;
    try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...lists].map(([name, marks]) => [name, [...marks]])))); } catch { /* It still remembers until the app is closed. */ }
  }, 300);
  saving.unref?.();
}
export function addSeen(name, ...marks) {
  const list = marksOf(name);
  // Taking a mark out first puts it at the end.
  for (const mark of marks) { list.delete(mark); list.add(mark); }
  for (const mark of list) { if (list.size <= MOST) break; list.delete(mark); }
  save();
}

// In a room the phone that deals can change. The newest marks travel with the room, so the next phone knows them too.
export const latestSeen = (count) => Object.fromEntries([...lists].map(([name, marks]) => [name, [...marks].slice(-count)]));
export function learnSeen(found) {
  for (const [name, marks] of Object.entries(found ?? {})) if (Array.isArray(marks)) addSeen(name, ...marks.filter((mark) => typeof mark === 'string'));
}
