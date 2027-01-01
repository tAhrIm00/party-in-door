import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, randomInt, wheelAngle, bottleAngle } from '../js/random.js';
import { DARES, TRUTHS, WHEEL } from '../js/content/prompts.js';
import { WORDS } from '../js/content/words.js';
import { FORBIDDEN } from '../js/content/forbidden.js';
import { NEW_PACKS } from '../js/content/new-packs.js';
import { MOVIES } from '../js/content/movies.js';
import { latestSeen, learnSeen, markOf, seenIn } from '../js/seen.js';
import { SOUNDS_TO_MAKE } from '../js/content/sounds.js';
import { BIG_IDEAS, QUESTIONS, IDEAS } from '../js/content/questions.js';
import { MISSIONS } from '../js/content/missions.js';
import { dealRoles, winningSide } from '../js/games/killer.js';
import { numberPoints, questionBonus } from '../js/games/number.js';
import { addPoints, standings, winners } from '../js/scores.js';
import { tiltReader } from '../js/tilt.js';
import { allText } from '../js/i18n.js';
import { store, addPlayer, MAX_PLAYERS } from '../js/store.js';
import { labelLines, slotColor } from '../js/games/spin.js';

test('a deck deals everything once before repeating, and never twice in a row', () => {
  const items = ['a', 'b', 'c', 'd'];
  const deal = createDeck(items);
  let last;
  for (let round = 0; round < 200; round++) {
    const seen = items.map(() => { const x = deal(); assert.notEqual(x, last); last = x; return x; });
    assert.deepEqual(seen.sort(), items);
  }
});

test('decks with the same name do not repeat each other, and the oldest come back first', () => {
  const items = Array.from({ length: 50 }, (_, i) => ({ en: `word ${i}` }));
  const one = createDeck(items, 'test');
  const two = createDeck(items, 'test');
  const dealt = Array.from({ length: 50 }, (_, i) => (i % 2 ? one : two)());
  assert.equal(new Set(dealt).size, 50);
  for (let i = 0; i < 100; i++) { const next = one(); assert.ok(dealt.indexOf(next) < 5, 'a word came back too soon'); dealt.splice(dealt.indexOf(next), 1); dealt.push(next); }
});

test('the next phone that runs a room learns what was dealt', () => {
  learnSeen({ other: ['x', 'y', 7], odd: 'no' });
  learnSeen(undefined);
  assert.deepEqual([...seenIn('other')], ['x', 'y']);
  assert.deepEqual(latestSeen(1).other, ['y']);
});

// Ten rounds of a minute each can use about a hundred words, and a pack has to last that long.
test('there is enough of everything for ten rounds, without doubles', () => {
  for (const [name, list, least] of [['forbidden', FORBIDDEN, 150], ['dares', DARES, 120], ['truths', TRUTHS, 120], ['make', SOUNDS_TO_MAKE, 120], ['big ideas', BIG_IDEAS, 20],
    ...Object.entries(WORDS).filter(([id]) => id !== 'trending').map(([id, words]) => [id, words, NEW_PACKS[id] ? 50 : 90])]) {
    assert.ok(list.length >= least, `${name}: only ${list.length}`);
    assert.equal(new Set(list.map(markOf)).size, list.length, `${name} has doubles`);
  }
});

test('there are no Bangla films in the packs', () => {
  assert.ok(!WORDS.bangla && !MOVIES.bangla);
  const films = ['Aynabaji', 'Hawa', 'Toofan', 'Borbaad', 'Priyotoma', 'Pather Panchali', 'Monpura', 'Surongo', 'Hothat Brishti'];
  for (const { en } of [...Object.values(WORDS), ...Object.values(MOVIES)].flat()) assert.ok(!films.includes(en), en);
});

test('the picker is fair', () => {
  const counts = [0, 0, 0, 0, 0];
  for (let i = 0; i < 50000; i++) counts[randomInt(5)]++;
  for (const c of counts) assert.ok(Math.abs(c - 10000) < 600, `uneven: ${counts}`);
});

test('the wheel and bottle always stop on the chosen slot, going forward', () => {
  for (let count = 2; count <= 12; count++) {
    let w = 0; let b = 0;
    for (let index = 0; index < count; index++) {
      const w2 = wheelAngle(w, index, count);
      assert.ok(w2 >= w + 1800);
      assert.equal(Math.floor(((360 - (w2 % 360)) % 360) / (360 / count)), index);
      const b2 = bottleAngle(b, index, count);
      assert.ok(b2 >= b + 1800);
      assert.equal(Math.round((b2 % 360) / (360 / count)) % count, index);
      w = w2; b = b2;
    }
  }
});

test('neighbouring slots never share a colour', () => {
  for (let n = 2; n <= 12; n++) for (let i = 0; i < n; i++) assert.notEqual(slotColor(i, n), slotColor((i + 1) % n, n));
});

test('every text and prompt exists in both languages', () => {
  assert.deepEqual(Object.keys(allText.en).sort(), Object.keys(allText.bn).sort());
  for (const p of [...DARES, ...TRUTHS]) { assert.ok(p.en); assert.match(p.bn, /[\u0980-\u09ff]/); }
  assert.equal(WHEEL.en.length, WHEEL.bn.length);
});

test('player names are cleaned, unique and limited', () => {
  store.players.length = 0;
  assert.equal(addPlayer('   '), 'empty');
  assert.equal(addPlayer('  Rafi  '), 'added');
  assert.equal(addPlayer('rafi'), 'same');
  while (store.players.length < MAX_PLAYERS) addPlayer(`P${store.players.length}`);
  assert.equal(addPlayer('Extra'), 'full');
});

test('long wheel labels split into two lines at a space', () => {
  assert.deepEqual(labelLines('Dance'), ['Dance']);
  assert.deepEqual(labelLines('Pick the next player'), ['Pick the', 'next player']);
  assert.deepEqual(labelLines('Abcdefghijklmnopqrst'), ['Abcdefghijklmnopqrst']);
});

test('every word, banned word and film exists in both languages, once per pack', () => {
  const bangla = /[\u0980-\u09ff]/;
  for (const [packs, size] of [[WORDS, 20], [MOVIES, 8]]) {
    for (const [id, list] of Object.entries(packs)) {
      assert.ok(allText.en[`pack_${id}`], `${id} has no name`);
      assert.ok(list.length >= size, `${id} is short`);
      for (const lang of ['en', 'bn']) assert.equal(new Set(list.map((w) => w[lang])).size, list.length, `${id} repeats a word in ${lang}`);
      for (const w of list) assert.match(w.bn, bangla);
    }
  }
  for (const card of FORBIDDEN) {
    assert.equal(card.enBanned.length, 4, card.en);
    assert.equal(card.bnBanned.length, 4, card.en);
    assert.ok(!card.enBanned.some((w) => w.toLowerCase() === card.en.toLowerCase()));
    for (const w of [card.bn, ...card.bnBanned]) assert.match(w, bangla);
  }
});

test('points add up per game, never go below zero, and ties share the win', () => {
  store.players.splice(0, Infinity, 'Rafi', 'Nila', 'Sami');
  store.scores = {};
  assert.deepEqual(winners('truth'), []);
  addPoints('truth', 'Nila', 2); addPoints('truth', 'Rafi', -3); addPoints('spin', 'Sami');
  assert.deepEqual(standings('truth').map((p) => [p.name, p.points]), [['Nila', 2], ['Rafi', 0], ['Sami', 0]]);
  addPoints('truth', 'Sami', 2);
  assert.deepEqual(winners('truth').map((p) => p.name), ['Nila', 'Sami']);
  assert.deepEqual(winners('spin').map((p) => p.name), ['Sami']);
});

test('nodding down means got it, up means pass, once per nod, in any rotation', () => {
  for (const [upright, down, up] of [[[90, 0], [160, 0], [15, 0]], [[0, 88], [180, 20], [0, 15]], [[0, -88], [180, -20], [0, -15]]]) {
    const read = tiltReader();
    assert.equal(read(...down), null, 'nothing counts before the phone is upright');
    assert.equal(read(...upright), null);
    assert.equal(read(...down), 'got');
    assert.equal(read(...down), null);
    assert.equal(read(...upright), null);
    assert.equal(read(...up), 'pass');
  }
});

test('questions, ideas and missions exist in both languages without repeats', () => {
  const bangla = /[\u0980-\u09ff]/;
  for (const list of [QUESTIONS.flat(), IDEAS, MISSIONS]) {
    for (const lang of ['en', 'bn']) assert.equal(new Set(list.map((x) => x[lang])).size, list.length);
    for (const x of list) assert.match(x.bn, bangla, x.en);
  }
  for (const pair of QUESTIONS) assert.equal(pair.length, 2);
});

test('mafia deals one doctor, one detective and a mafia that starts outnumbered', () => {
  for (let n = 5; n <= 12; n++) {
    const roles = dealRoles(n);
    const count = (role) => roles.filter((r) => r === role).length;
    assert.equal(roles.length, n);
    assert.deepEqual([count('mafia'), count('doctor'), count('detective')], [n < 7 ? 1 : n < 10 ? 2 : 3, 1, 1]);
    assert.equal(winningSide(roles, []), null);
  }
  const roles = ['mafia', 'doctor', 'detective', 'villager', 'villager'];
  assert.equal(winningSide(roles, [0]), 'village');
  assert.equal(winningSide(roles, [1, 2]), null);
  assert.equal(winningSide(roles, [1, 2, 3]), 'mafia');
});

test('few questions give extra points, but only for a close guess', () => {
  assert.deepEqual([0, 1, 5, 6, 10, 11].map((asked) => questionBonus(asked, 1, 1000)), [0, 2, 2, 1, 1, 0]);
  assert.deepEqual([3, 4, 6, 7].map((asked) => questionBonus(asked, 3, 100)), [2, 1, 1, 0]);
  assert.equal(questionBonus(2, 0, 1000), 0);
});

test('closer number guesses are worth more', () => {
  assert.deepEqual([500, 550, 449, 650, 651].map((guess) => numberPoints(500, guess, 1000)), [3, 2, 1, 1, 0]);
  assert.deepEqual([50, 55, 45, 56, 65, 66, 1].map((guess) => numberPoints(50, guess)), [3, 2, 2, 1, 1, 0, 0]);
});
