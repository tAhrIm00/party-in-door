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

// Deals every item once before any repeats, and never the same item twice in a row. `items` is a list, or a function
// that gives one. Items that arrived from the internet are marked `fresh` and come up early, about one card in four.
export function createDeck(items) {
  const list = typeof items === 'function' ? items : () => items;
  let pile = [];
  let known;
  let last;
  const slipIn = (fresh) => { for (const item of shuffle(fresh)) pile.splice(pile.length - randomInt(Math.min(pile.length, fresh.length * 4) + 1), 0, item); };
  return () => {
    const now = list();
    if (!pile.length) {
      pile = shuffle(now.filter((item) => !item.fresh));
      slipIn(now.filter((item) => item.fresh));
      if (pile.length > 1 && pile.at(-1) === last) pile.unshift(pile.pop());
    } else if (now.length > known.size) slipIn(now.filter((item) => item.fresh && !known.has(item)));
    if (now.length !== known?.size) known = new Set(now);
    last = pile.pop();
    return last;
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
