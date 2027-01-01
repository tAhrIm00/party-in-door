// Room games where everybody plays at the same time. engine.js explains what every game has.
import { createDeck, shuffle } from '../random.js';
import { packDealer } from '../packs.js';
import { DARES, ofLevel } from '../content/prompts.js';
import { MOVIES } from '../content/movies.js';
import { NEVER } from '../content/never.js';
import { SOUNDS, SOUNDS_TO_MAKE, SOUND_LIST } from '../content/sounds.js';
import { missing, pickOne } from './help.js';
import { timed } from './rules-turns.js';

const dealDare = createDeck(() => ofLevel(DARES, 'easy'), 'dares');
export const finger = {
  least: 2,
  begin: () => ({ phase: 'in', inside: {} }),
  waiting: (data, ids) => (data.phase === 'in' ? missing(ids, data.inside) : [data.picked]),
  move(data, from, move, { ids, isHost, points }) {
    const skip = move.kind === 'goOn' && isHost;
    const again = () => Object.assign(data, { phase: 'in', inside: {}, picked: undefined, card: undefined });
    if (data.phase === 'in') {
      if (move.kind === 'in' && !data.inside[from]) data.inside[from] = true;
      else if (!skip) return false;
      const inside = Object.keys(data.inside);
      if (skip || inside.length === ids.length) Object.assign(data, { phase: 'dare', picked: pickOne(inside.length ? inside : ids), card: dealDare(), n: (data.n ?? 0) + 1 });
    } else if (skip) again();
    else if (from !== data.picked) return false;
    else if (move.kind === 'did') { points(from); again(); }
    else if (move.kind === 'skip') again();
    else if (move.kind === 'another') data.card = dealDare();
    else return false;
    return undefined;
  },
  show: (data) => data,
  secret: () => ({}),
};

// Four answers to choose from. Everybody taps one, and the first right tap is worth 2 points instead of 1.
//   packs: { pack: [item] }, where the wrong answers come from the same pack.  clue(item): what everybody sees or hears
function quiz({ deal, packs, clue }) {
  const ask = (n) => {
    const item = deal();
    const options = shuffle([item, ...shuffle(packs[item.pack].filter((other) => other !== item)).slice(0, 3)]);
    return { phase: 'guess', n, clue: clue(item), pack: item.pack, options: options.map(({ en, bn }) => ({ en, bn })), right: options.indexOf(item), picks: {}, order: [] };
  };
  return {
    least: 2,
    begin: () => ask(1),
    waiting: (data, ids) => (data.phase === 'guess' ? missing(ids, data.picks) : []),
    move(data, from, move, { ids, isHost, points }) {
      if (data.phase === 'answer') {
        if (move.kind !== 'next' || !isHost) return false;
        delete data.earned;
        Object.assign(data, ask(data.n + 1));
        return undefined;
      }
      // -1 means "no idea".
      if (move.kind === 'choose' && data.picks[from] === undefined && [-1, 0, 1, 2, 3].includes(move.i)) { data.picks[from] = move.i; data.order.push(from); }
      else if (move.kind !== 'goOn' || !isHost) return false;
      if (move.kind !== 'goOn' && missing(ids, data.picks).length) return undefined;
      const right = data.order.filter((id) => data.picks[id] === data.right);
      data.earned = Object.fromEntries(right.map((id, i) => [id, i ? 1 : 2]));
      right.forEach((id) => points(id, data.earned[id]));
      data.phase = 'answer';
      return undefined;
    },
    show: ({ phase, n, clue: seen, pack, options, right, picks, earned }) => ({ phase, n, clue: seen, pack, options, ...(phase === 'answer' && { right, picks, earned }) }),
    secret: ({ picks }, id) => ({ choice: picks[id] }),
  };
}
export const movie = quiz({ deal: packDealer(MOVIES, 'movies'), packs: MOVIES, clue: (item) => item.clue });

// Hear a sound and choose, or make the sound yourself while the others guess.
const hear = quiz({ deal: createDeck(SOUND_LIST, 'sounds'), packs: SOUNDS, clue: (item) => item.id });
const make = timed({ deal: createDeck(SOUNDS_TO_MAKE, 'make') });
const which = (data) => (data.way === 'make' ? make : hear);
export const sound = {
  least: 2,
  begin: (ids, options) => ({ way: options.way ?? 'hear', ...which(options).begin(ids, options) }),
  waiting: (data, ids) => which(data).waiting(data, ids),
  move: (data, ...rest) => which(data).move(data, ...rest),
  show: (data) => ({ way: data.way, ...which(data).show(data) }),
  secret: (data, ...rest) => which(data).secret(data, ...rest),
};

const dealNever = createDeck(NEVER, 'never');
// Everybody starts with `goal` fingers and loses one for each thing they have done. The last one with a finger up wins.
export const never = {
  least: 2,
  // The score is the fingers that are left, so the usual points goal does not apply.
  tally: (data) => data.left,
  begin: (ids, { goal }) => ({ phase: 'ask', n: 1, card: dealNever(), left: Object.fromEntries(ids.map((id) => [id, goal || 5])), said: {} }),
  waiting: (data, ids) => (data.phase === 'ask' ? missing(ids, data.said).filter((id) => data.left[id] > 0) : []),
  move(data, from, move, { ids, isHost, win }) {
    if (data.phase === 'told') {
      if (move.kind !== 'next' || !isHost) return false;
      Object.assign(data, { phase: 'ask', n: data.n + 1, card: dealNever(), said: {} });
      return undefined;
    }
    if (move.kind === 'say' && data.left[from] > 0 && data.said[from] === undefined) data.said[from] = move.done === true;
    else if (move.kind !== 'goOn' || !isHost) return false;
    if (move.kind !== 'goOn' && never.waiting(data, ids).length) return undefined;
    const hit = ids.filter((id) => data.said[id]);
    hit.forEach((id) => { data.left[id] -= 1; });
    data.phase = 'told';
    const up = ids.filter((id) => data.left[id] > 0);
    // When the last ones drop out together, they share the win.
    if (up.length < 2) win(up.length ? up : hit);
    return undefined;
  },
  show: ({ phase, n, card, left, said }) => ({ phase, n, card, left, ...(phase === 'told' && { said }) }),
  secret: ({ said }, id) => ({ said: said[id] }),
};
