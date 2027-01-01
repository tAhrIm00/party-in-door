import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, act, begin, newRoom, publicState, secretState } from '../js/room/engine.js';
import { COUNT_IN, scalePoints } from '../js/room/rules-turns.js';
import { WHEEL } from '../js/content/prompts.js';
import { SCALES } from '../js/content/scales.js';
import { NEVER } from '../js/content/never.js';
import { TOPICS } from '../js/content/ideas.js';
import { SOUND_LIST } from '../js/content/sounds.js';
import { allText } from '../js/i18n.js';

const people = ['a', 'b', 'c', 'd'].map((id, seat) => ({ id, name: id.toUpperCase(), seat }));
const ids = people.map((p) => p.id);
let clock = 1_000_000;
function play(game, options = {}, who = people) {
  const room = newRoom();
  begin(room, game, who, { goal: 0, ...options });
  return {
    room, slot: () => room.slots.main, data: () => room.slots.main.data,
    seen: () => publicState(room).slots.main, mine: (id) => secretState(room, id).main,
    move: (from, kind, more) => act(room, from, { slot: 'main', round: room.round, kind, ...more }, 'a', clock),
    points: () => ids.map((id) => room.scores[game]?.[id] ?? 0),
  };
}

for (const [game, options, holds] of [['charades', {}, (id, busy) => id === busy], ['reverse', {}, (id, busy) => id !== busy], ['forbidden', {}, (id, busy) => id === busy], ['sound', { way: 'make' }, (id, busy) => id === busy]]) {
  test(`${game}: only the right phones get the word, and the others wait their turn`, () => {
    const g = play(game, { seconds: 60, ...options });
    assert.deepEqual(g.seen().waiting, ['a']);
    assert.equal(g.move('b', 'start'), false, 'it is not their turn');
    g.move('a', 'start');
    const word = g.data().item.en;
    for (const id of ids) assert.equal(g.mine(id).item?.en, holds(id, 'a') ? word : undefined);
    assert.ok(!JSON.stringify(g.seen()).includes(`"${word}"`));
    const helper = holds('a', 'a') ? 'a' : 'c';
    const idle = holds('b', 'a') ? 'a' : 'b';
    assert.equal(g.move(idle, 'answer', { what: 'got', n: 0 }), false);
    g.move(helper, 'answer', { what: 'got', n: 0 });
    assert.equal(g.move(helper, 'answer', { what: 'got', n: 0 }), false, 'a second tap does not count');
    g.move(helper, 'answer', { what: 'got', n: 1 });
    assert.equal(g.move(helper, 'answer', { what: 'slip', n: 2 }), game === 'forbidden');
    assert.equal(g.move('d', 'time'), false, 'the time is not up');
    clock += COUNT_IN + 60_000;
    assert.equal(g.move('d', 'time'), true);
    if (game === 'forbidden') {
      assert.deepEqual(g.seen().waiting, ['b', 'c', 'd'], 'the others check the words first');
      assert.equal(g.move('a', 'check', { calls: [] }), false);
      for (const id of ['b', 'c', 'd']) g.move(id, 'check', { calls: [] });
    }
    assert.deepEqual(g.points(), [game === 'forbidden' ? 1 : 2, 0, 0, 0]);
    assert.deepEqual(g.seen().waiting, ['b'], 'the next player is up');
    g.move('a', 'goOn');
    assert.deepEqual(g.seen().waiting, ['c'], 'the host can skip somebody');
  });
}

test('forbidden words: a word counts as a slip when more than half of the others call it out', () => {
  const g = play('forbidden', { seconds: 60 });
  g.move('a', 'start');
  ['got', 'got', 'got', 'got', 'slip'].forEach((what, n) => g.move('a', 'answer', { what, n }));
  g.move('a', 'stop');
  assert.deepEqual([g.seen().phase, g.seen().done.length, g.points()[0]], ['check', 5, 0]);
  assert.equal(g.seen().done[0].item.enBanned.length, 4, 'everybody sees the banned words');
  g.move('b', 'check', { calls: [0, 1, 4, 99, 'x'] });
  assert.equal(g.move('b', 'check', { calls: [] }), false, 'only once');
  assert.deepEqual(g.mine('b').calls, [0, 1]);
  assert.ok(!('calls' in g.seen()) && g.mine('c').calls === undefined, 'nobody sees what the others call out');
  g.move('c', 'check', { calls: [0] });
  g.move('d', 'check', { calls: [2] });
  assert.deepEqual(g.seen().last.done.map((d) => d.what), ['called', 'got', 'got', 'got', 'slip']);
  assert.equal(g.points()[0], 1);
  // The host goes on without the others: of one answer, one is more than half.
  g.move('b', 'start'); g.move('b', 'answer', { what: 'got', n: 0 }); g.move('b', 'stop');
  g.move('c', 'check', { calls: [0] });
  assert.equal(g.move('c', 'goOn'), false);
  g.move('a', 'goOn');
  assert.deepEqual([g.seen().last.done[0].what, g.points()[1]], ['called', 0]);
  // With nothing right there is nothing to check.
  g.move('c', 'start'); g.move('c', 'stop');
  assert.equal(g.seen().phase, 'ready');
});

test('spin: the bottle never picks the spinner, and the one it picks spins next', () => {
  const g = play('spin', { way: 'bottle' });
  for (let i = 0; i < 60; i++) {
    const [spinner] = g.seen().waiting;
    assert.equal(g.move(ids.find((id) => id !== spinner), 'spin'), false);
    g.move(spinner, 'spin');
    const [picked] = g.seen().waiting;
    assert.notEqual(picked, spinner);
    assert.ok(g.seen().card.bn);
    g.move(picked, i % 2 ? 'did' : 'skip');
    assert.deepEqual(g.seen().waiting, [picked]);
  }
  assert.equal(g.points().reduce((a, b) => a + b), 30);
  const w = play('spin', { way: 'wheel', wheel: ['x', 'y', 'z'] });
  w.move('a', 'spin');
  assert.ok(w.seen().at < 3);
  assert.deepEqual(w.seen().waiting, ['a']);
  w.move('a', 'did');
  assert.deepEqual(w.seen().waiting, ['b']);
  const plain = play('spin', { way: 'wheel' });
  for (let i = 0; i < 30; i++) { const [me] = plain.seen().waiting; plain.move(me, 'spin'); assert.ok(plain.seen().at < WHEEL.en.length); plain.move(me, 'skip'); }
});

test('random word: everybody sees it, or one player at a time', () => {
  const all = play('word', { way: 'allSee' });
  const first = all.seen().item.en;
  all.move('c', 'next', { n: 0 });
  assert.notEqual(all.seen().item.en, first);
  assert.equal(all.move('d', 'next', { n: 0 }), false, 'two taps at once give one new word');
  const one = play('word', { way: 'oneSees' });
  assert.equal(one.seen().item, undefined);
  assert.ok(one.mine('a').item && !one.mine('b').item);
  assert.equal(one.move('b', 'next', { n: 0 }), false);
  one.move('a', 'next', { n: 0 });
  assert.ok(one.mine('b').item);
  assert.equal(RULES.word.noPoints, true);
});

test('spectrum: the point stays hidden until every guess is in', () => {
  assert.deepEqual([50, 54, 60, 68, 69].map((n) => scalePoints(50, n)), [3, 3, 2, 1, 0]);
  const g = play('spectrum');
  const { target } = g.mine('a');
  assert.ok(target >= 5 && target <= 95);
  assert.equal(g.mine('b').target, undefined);
  assert.equal(g.seen().target, undefined);
  assert.equal(g.move('b', 'clue', { text: 'tea' }), false);
  assert.equal(g.move('a', 'clue', { text: '  ' }), false);
  g.move('a', 'clue', { text: 'tea' });
  assert.deepEqual(g.seen().waiting, ['b', 'c', 'd']);
  assert.equal(g.move('a', 'guess', { n: target }), false, 'the clue giver knows it');
  g.move('b', 'guess', { n: target }); g.move('c', 'guess', { n: target > 50 ? 0 : 100 });
  assert.ok(!JSON.stringify(g.seen()).includes('target') && !JSON.stringify(g.seen()).includes('guesses'));
  g.move('d', 'guess', { n: target + 5 });
  assert.deepEqual(g.points(), [3, 3, 0, 2]);
  assert.equal(g.seen().last.target, target);
  assert.deepEqual(g.seen().waiting, ['b']);
});

test('two lies and a truth: finding the truth scores', () => {
  const g = play('lie', { way: 'oneTruth' });
  assert.equal(g.seen().way, 'oneTruth');
  g.move('a', 'tell', { lines: ['x', 'y', 'z'], lie: 2 });
  g.move('b', 'vote', { n: 2 }); g.move('c', 'vote', { n: 0 }); g.move('d', 'vote', { n: 2 });
  assert.deepEqual(g.points(), [1, 1, 0, 1]);
  assert.equal(g.seen().way, 'oneTruth');
});

test('two truths and a lie: finding it scores, and so does fooling somebody', () => {
  const g = play('lie');
  assert.equal(g.move('a', 'tell', { lines: ['x', 'y', ''], lie: 1 }), false);
  assert.equal(g.move('a', 'tell', { lines: ['x', 'y', 'z'] }), false);
  g.move('a', 'tell', { lines: ['x', 'y', 'z'], lie: 1 });
  assert.ok(!('lie' in g.seen()) && !('votes' in g.seen()));
  assert.equal(g.move('a', 'vote', { n: 0 }), false);
  g.move('b', 'vote', { n: 1 }); g.move('c', 'vote', { n: 0 }); g.move('d', 'vote', { n: 2 });
  assert.deepEqual(g.points(), [2, 1, 0, 0]);
  assert.deepEqual(g.seen().last.votes, { b: 1, c: 0, d: 2 });
  assert.deepEqual(g.seen().waiting, ['b']);
});

test('finger picker: everybody has to be in before somebody is picked', () => {
  const g = play('finger');
  ids.slice(0, 3).forEach((id) => g.move(id, 'in'));
  assert.equal(g.move('a', 'in'), false);
  assert.deepEqual(g.seen().waiting, ['d']);
  g.move('a', 'goOn');
  const [picked] = g.seen().waiting;
  assert.ok(ids.slice(0, 3).includes(picked), 'only players who are in can be picked');
  assert.equal(g.move(ids.find((id) => id !== picked), 'did'), false);
  g.move(picked, 'did');
  assert.equal(g.points()[ids.indexOf(picked)], 1);
  assert.deepEqual(g.seen().waiting, ids);
});

test('guess the movie and the sound: four different answers, and the first right one gets 2 points', () => {
  for (const game of ['movie', 'sound']) {
    const g = play(game);
    for (let i = 0; i < 25; i++) {
      const { options, clue } = g.seen();
      assert.equal(new Set(options.map((o) => o.en)).size, 4);
      assert.ok(clue && !('right' in g.seen()) && !('picks' in g.seen()));
      const { right } = g.data();
      const before = g.points();
      g.move('b', 'choose', { i: (right + 1) % 4 }); g.move('c', 'choose', { i: right }); g.move('a', 'choose', { i: right }); g.move('d', 'choose', { i: -1 });
      assert.deepEqual(g.points().map((n, k) => n - before[k]), [1, 0, 2, 0]);
      assert.equal(g.move('b', 'next'), false);
      g.move('a', 'next');
    }
  }
});

test('never have I ever: fingers go down together and the last one up wins', () => {
  const g = play('never', { goal: 2 });
  assert.deepEqual(g.points(), [2, 2, 2, 2]);
  const round = (done) => { ids.forEach((id) => g.move(id, 'say', { done: done.includes(id) })); };
  g.move('b', 'say', { done: true });
  assert.ok(!JSON.stringify(g.seen()).includes('said'));
  round(['a', 'c']);
  assert.deepEqual(g.points(), [1, 1, 1, 2]);
  g.move('a', 'next');
  round(['b']);
  g.move('a', 'next');
  assert.deepEqual(g.seen().waiting, ['a', 'c', 'd'], 'a player without fingers only watches');
  round(['a', 'c']);
  assert.deepEqual(g.seen().won, ['d']);
  const tie = play('never', { goal: 1 });
  ids.forEach((id) => tie.move(id, 'say', { done: true }));
  assert.deepEqual(tie.seen().won, ids, 'everybody dropped out together');
});

test('the first player to reach the goal wins, and then nothing else counts', () => {
  const g = play('truth', { goal: 2 });
  const turn = (id) => { g.move(id, 'pick', { what: 'T' }); g.move(id, 'did'); };
  ids.forEach(turn);
  assert.equal(g.seen().won, undefined);
  turn('a');
  assert.deepEqual(g.seen().won, ['a']);
  assert.deepEqual(g.seen().waiting, []);
  assert.equal(g.move('b', 'pick', { what: 'T' }), false);
  const free = play('truth', { goal: 0 });
  for (let i = 0; i < 40; i++) { const [id] = free.seen().waiting; free.move(id, 'pick', { what: 'T' }); free.move(id, 'did'); }
  assert.equal(free.seen().won, undefined, 'without a goal it never ends by itself');
});

test('a mission that wins the game shows every mission', () => {
  const room = newRoom();
  begin(room, 'mission', people, { goal: 1 });
  act(room, 'b', { slot: 'mission', round: 1, kind: 'did' }, 'a');
  const { won, tasks } = publicState(room).slots.mission;
  assert.deepEqual(won, ['b']);
  assert.ok(Object.values(tasks).every((task) => task.en));
});

test('the new content is complete in both languages, and every room game has a name', () => {
  for (const { en, bn } of [...NEVER, ...TOPICS, ...SOUND_LIST]) { assert.ok(en); assert.match(bn, /[\u0980-\u09ff]/); }
  for (const { en, bn } of SCALES) { assert.equal(en.length, 2); assert.equal(bn.length, 2); assert.match(bn.join(''), /[\u0980-\u09ff]/); }
  for (const list of [NEVER, TOPICS, SOUND_LIST, SCALES]) assert.equal(new Set(list.map((x) => String(x.en))).size, list.length);
  assert.equal(Object.keys(RULES).length, 17);
  for (const game of Object.keys(RULES)) for (const lang of ['en', 'bn']) assert.ok(allText[lang][game] && allText[lang][`${game}How`], `${lang} ${game}`);
});

test('every sound has its file and a credit', async () => {
  const { readFile, stat } = await import('node:fs/promises');
  const credits = await readFile(new URL('../sounds/CREDITS.md', import.meta.url), 'utf8');
  for (const { id } of SOUND_LIST) { assert.ok((await stat(new URL(`../sounds/${id}.mp3`, import.meta.url))).size > 1000, id); assert.ok(credits.includes(`| ${id}.mp3 |`), id); }
});
