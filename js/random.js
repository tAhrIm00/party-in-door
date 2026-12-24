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

// Deals every item once before any repeats, and never the same item twice in a row.
export function createDeck(items) {
  let pile = [];
  let last;
  return () => {
    if (!pile.length) {
      pile = shuffle(items);
      if (pile.length > 1 && pile.at(-1) === last) pile.unshift(pile.pop());
    }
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
