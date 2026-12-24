import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, randomInt, wheelAngle, bottleAngle } from '../js/random.js';
import { DARES, TRUTHS, WHEEL } from '../js/content/prompts.js';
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
