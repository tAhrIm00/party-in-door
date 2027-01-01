import { addSeen, markOf, seenIn } from './seen.js';

// Fair random whole number from 0 to max - 1.
export function randomInt(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
  return buffer[0] % max;
}

export function shuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deals items in a random order. None comes back until all the others have been dealt, apart from the oldest tenth, so that
// the order is different every time. `items` is a list, or a function that gives one. `name` is the name of the list in
// seen.js: decks with the same name share what they dealt, and it is remembered after the app is closed.
// Items that arrived from the internet are marked `fresh` and come up early, about one card in three.
export function createDeck(items, name) {
  const list = typeof items === 'function' ? items : () => items;
  const own = new Set();
  return () => {
    const seen = name ? seenIn(name) : own;
    const now = list().map((item) => ({ item, mark: markOf(item) }));
    let left = now.filter(({ mark }) => !seen.has(mark));
    if (!left.length) {
      const order = new Map([...seen].map((mark, i) => [mark, i]));
      left = now.sort((a, b) => order.get(a.mark) - order.get(b.mark)).slice(0, Math.max(1, Math.floor(now.length / 10)));
    }
    const fresh = left.filter(({ item }) => item.fresh);
    const from = fresh.length && !randomInt(3) ? fresh : left;
    const { item, mark } = from[randomInt(from.length)];
    if (name) addSeen(name, mark); else { own.delete(mark); own.add(mark); }
    return item;
  };
}

// The turn, in degrees, that brings slot `index` of `count` to the top pointer (wheel),
// starting from `from` and going forward by at least `turns` full turns.
export function wheelAngle(from, index, count, turns = 5) {
  const target = (360 - (360 / count) * (index + 0.5)) % 360;
  const base = from + turns * 360;
  return base + ((target - (base % 360)) + 360) % 360;
}

// The turn that points a bottle, which starts pointing up, at seat `index` of `count`.
export function bottleAngle(from, index, count, turns = 5) {
  const target = (360 / count) * index;
  const base = from + turns * 360;
  return base + ((target - (base % 360)) + 360) % 360;
}
