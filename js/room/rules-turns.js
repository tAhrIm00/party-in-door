// Room games where one player is busy and the others wait, or answer what that player started.
// engine.js explains what every game has. `turn` is the place of the busy player in `ids`.
import { createDeck, randomInt } from '../random.js';
import { packDealer } from '../packs.js';
import { WORDS } from '../content/words.js';
import { FORBIDDEN } from '../content/forbidden.js';
import { DARES, WHEEL, ofLevel } from '../content/prompts.js';
import { SCALES } from '../content/scales.js';
import { missing } from './help.js';

const pass = (data, ids) => { data.turn = (data.turn + 1) % ids.length; };
const clean = (text, most) => String(text ?? '').trim().slice(0, most);

// Everybody sees "three, two, one" before the clock starts.
export const COUNT_IN = 3500;
// Phones agree on the time to within a moment, so a clock may end a round slightly early.
const NEARLY = 800;

// One player has a minute or so to get through as many words as possible.
//   sees(id, busy): who has the word on their phone. slips: saying a banned word takes a point away. The others then check
//   the round before the points are given: a word that more than half of them call out counts as a slip.
export function timed({ least = 2, deal, sees = (id, busy) => id === busy, slips }) {
  const kinds = slips ? ['got', 'pass', 'slip'] : ['got', 'pass'];
  const finish = (data, ids, points) => {
    const calls = Object.values(data.calls ?? {});
    data.done.forEach((d, i) => { if (d.what === 'got' && calls.filter((list) => list.includes(i)).length * 2 > calls.length) d.what = 'called'; });
    const count = (...what) => data.done.filter((d) => what.includes(d.what)).length;
    const busy = ids[data.turn];
    const score = Math.max(0, count('got') - count('slip', 'called'));
    points(busy, score);
    const last = { who: busy, score, done: data.done };
    Object.assign(data, { phase: 'ready', last, done: undefined, calls: undefined, item: undefined, ends: undefined });
    pass(data, ids);
  };
  const checkers = (data, ids) => missing(ids.filter((id) => id !== ids[data.turn]), data.calls);
  return {
    least,
    begin: (ids, { seconds = 60 }) => ({ phase: 'ready', turn: 0, seconds, last: null }),
    waiting: (data, ids) => (data.phase === 'ready' ? [ids[data.turn]] : data.phase === 'check' ? checkers(data, ids) : []),
    move(data, from, move, { ids, isHost, points, now }) {
      const busy = ids[data.turn];
      if (data.phase === 'check') {
        if (move.kind === 'check' && from !== busy && data.calls[from] === undefined && Array.isArray(move.calls)) data.calls[from] = move.calls.filter((i) => data.done[i]?.what === 'got');
        else if (move.kind !== 'goOn' || !isHost) return false;
        if (move.kind === 'goOn' || !checkers(data, ids).length) finish(data, ids, points);
        return undefined;
      }
      if (data.phase === 'ready') {
        if (move.kind === 'start' && from === busy) Object.assign(data, { phase: 'go', ends: now + COUNT_IN + data.seconds * 1000, done: [], item: deal() });
        else if (move.kind === 'goOn' && isHost) pass(data, ids);
        else return false;
        return undefined;
      }
      if (move.kind === 'answer' && sees(from, busy) && kinds.includes(move.what) && move.n === data.done.length) {
        data.done.push({ item: data.item, what: move.what });
        data.item = deal();
      } else if ((move.kind === 'time' && now >= data.ends - NEARLY) || (move.kind === 'stop' && sees(from, busy))) {
        if (slips && data.done.some((d) => d.what === 'got')) Object.assign(data, { phase: 'check', calls: {}, item: undefined, ends: undefined });
        else finish(data, ids, points);
      } else return false;
      return undefined;
    },
    show: ({ phase, turn, seconds, ends, done, last }) => (phase === 'go' ? { phase, turn, seconds, ends, n: done.length, got: done.filter((d) => d.what === 'got').length } : phase === 'check' ? { phase, turn, done } : { phase, turn, seconds, last }),
    secret: ({ phase, turn, item, calls }, id, ids) => (phase === 'go' && sees(id, ids[turn]) ? { item } : phase === 'check' ? { calls: calls[id] } : {}),
  };
}
const dealWord = packDealer(WORDS, 'packs');
export const charades = timed({ deal: dealWord });
export const reverse = timed({ deal: dealWord, least: 3, sees: (id, busy) => id !== busy });
export const forbidden = timed({ deal: createDeck(FORBIDDEN, 'forbidden'), slips: true });

const dealDare = createDeck(() => ofLevel(DARES, 'easy'), 'dares');
export const spin = {
  least: 2,
  begin: (ids, { way = 'bottle', wheel }) => ({ phase: 'spin', way, turn: 0, wheel: wheel ?? null }),
  waiting: ({ phase, way, turn, at }, ids) => [ids[phase === 'land' && way === 'bottle' ? at : turn]],
  move(data, from, move, { ids, isHost, points }) {
    const bottle = data.way === 'bottle';
    const next = () => { if (data.phase === 'land' && bottle) data.turn = data.at; else pass(data, ids); data.phase = 'spin'; };
    if (move.kind === 'goOn' && isHost) next();
    else if (from !== spin.waiting(data, ids)[0]) return false;
    else if (data.phase === 'spin' && move.kind === 'spin') {
      // The bottle never picks the player who spins it.
      const at = bottle ? (data.turn + 1 + randomInt(ids.length - 1)) % ids.length : randomInt((data.wheel ?? WHEEL.en).length);
      Object.assign(data, { phase: 'land', at, card: bottle ? dealDare() : undefined, spins: (data.spins ?? 0) + 1 });
    } else if (data.phase !== 'land') return false;
    else if (move.kind === 'did') { points(from); next(); }
    else if (move.kind === 'skip') next();
    else if (move.kind === 'another' && bottle) data.card = dealDare();
    else return false;
    return undefined;
  },
  show: ({ phase, way, turn, wheel, at, card, spins }) => ({ phase, way, turn, wheel, spins, ...(phase === 'land' && { at, card }) }),
  secret: () => ({}),
};

export const word = {
  least: 2,
  noPoints: true,
  begin: (ids, { way = 'allSee' }) => ({ way, phase: 'show', turn: 0, n: 0, item: dealWord() }),
  waiting: ({ way, turn }, ids) => (way === 'oneSees' ? [ids[turn]] : []),
  move(data, from, move, { ids, isHost }) {
    const allowed = move.kind === 'next' ? data.way === 'allSee' || from === ids[data.turn] : move.kind === 'goOn' && isHost;
    if (!allowed || (move.kind === 'next' && move.n !== data.n)) return false;
    Object.assign(data, { n: data.n + 1, item: dealWord() });
    if (data.way === 'oneSees') pass(data, ids);
    return undefined;
  },
  show: ({ way, phase, turn, n, item }) => ({ way, phase, turn, n, ...(way === 'allSee' && { item }) }),
  secret: ({ way, turn, item }, id, ids) => (way === 'oneSees' && ids[turn] === id ? { item } : {}),
};

// How close a guess is on a scale from 0 to 100.
export function scalePoints(target, guess) {
  const off = Math.abs(target - guess);
  return off <= 4 ? 3 : off <= 10 ? 2 : off <= 18 ? 1 : 0;
}
const dealScale = createDeck(SCALES, 'scales');
// Keeps the hidden point away from the very ends.
export const newScale = () => ({ scale: dealScale(), target: 5 + randomInt(91) });
export const spectrum = {
  least: 2,
  begin: () => ({ phase: 'clue', turn: 0, last: null, ...newScale() }),
  waiting: (data, ids) => (data.phase === 'clue' ? [ids[data.turn]] : missing(ids, data.guesses).filter((id) => id !== ids[data.turn])),
  move(data, from, move, { ids, isHost, points }) {
    const giver = ids[data.turn];
    if (data.phase === 'clue') {
      if (move.kind === 'goOn' && isHost) { pass(data, ids); Object.assign(data, newScale()); }
      else if (from !== giver) return false;
      else if (move.kind === 'swap') Object.assign(data, newScale());
      else if (move.kind === 'clue' && clean(move.text, 40)) Object.assign(data, { phase: 'guess', clue: clean(move.text, 40), guesses: {} });
      else return false;
      return undefined;
    }
    if (move.kind === 'guess' && from !== giver && data.guesses[from] === undefined && move.n >= 0 && move.n <= 100) data.guesses[from] = Math.round(move.n);
    else if (move.kind !== 'goOn' || !isHost) return false;
    if (move.kind !== 'goOn' && spectrum.waiting(data, ids).length) return undefined;
    const { scale, target, clue, guesses } = data;
    const earned = Object.fromEntries(Object.entries(guesses).map(([id, n]) => [id, scalePoints(target, n)]));
    earned[giver] = Math.max(0, ...Object.values(earned));
    Object.entries(earned).forEach(([id, n]) => points(id, n));
    pass(data, ids);
    Object.assign(data, { phase: 'clue', last: { who: giver, scale, target, clue, guesses, earned }, clue: undefined, guesses: undefined, ...newScale() });
    return undefined;
  },
  show: ({ phase, turn, scale, clue, last }) => (phase === 'guess' ? { phase, turn, scale, clue } : { phase, turn, last }),
  secret: ({ phase, turn, scale, target, guesses }, id, ids) => (ids[turn] === id ? { scale, target } : phase === 'guess' ? { guess: guesses[id] } : {}),
};

// Three sentences, and one of them is different: a lie among truths, or with the way `oneTruth` a truth among lies. `lie` is its place.
export const lie = {
  least: 3,
  begin: (ids, { way = 'oneLie' }) => ({ way, phase: 'write', turn: 0, last: null }),
  waiting: (data, ids) => (data.phase === 'write' ? [ids[data.turn]] : missing(ids, data.votes).filter((id) => id !== ids[data.turn])),
  move(data, from, move, { ids, isHost, points }) {
    const teller = ids[data.turn];
    if (data.phase === 'write') {
      const lines = Array.isArray(move.lines) ? move.lines.map((line) => clean(line, 80)) : [];
      if (move.kind === 'goOn' && isHost) pass(data, ids);
      else if (move.kind === 'tell' && from === teller && lines.length === 3 && lines.every(Boolean) && [0, 1, 2].includes(move.lie)) Object.assign(data, { phase: 'vote', lines, lie: move.lie, votes: {} });
      else return false;
      return undefined;
    }
    if (move.kind === 'vote' && from !== teller && data.votes[from] === undefined && [0, 1, 2].includes(move.n)) data.votes[from] = move.n;
    else if (move.kind !== 'goOn' || !isHost) return false;
    if (move.kind !== 'goOn' && lie.waiting(data, ids).length) return undefined;
    // Finding the different one is worth a point. So is every player who picks another.
    const fooled = Object.values(data.votes).filter((n) => n !== data.lie).length;
    Object.entries(data.votes).forEach(([id, n]) => n === data.lie && points(id));
    points(teller, fooled);
    pass(data, ids);
    Object.assign(data, { phase: 'write', last: { who: teller, lines: data.lines, lie: data.lie, votes: data.votes, fooled }, lines: undefined, lie: undefined, votes: undefined });
    return undefined;
  },
  show: ({ way, phase, turn, lines, last }) => ({ way, phase, turn, ...(phase === 'vote' ? { lines } : { last }) }),
  secret: ({ phase, votes }, id) => (phase === 'vote' ? { vote: votes[id] } : {}),
};
