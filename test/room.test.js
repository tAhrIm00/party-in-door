import test from 'node:test';
import assert from 'node:assert/strict';
import { act, begin, newRoom, publicState, secretState } from '../js/room/engine.js';
import { topVote } from '../js/room/help.js';

const people = ['a', 'b', 'c', 'd', 'e'].map((id, seat) => ({ id, name: id.toUpperCase(), seat }));
const ids = people.map((p) => p.id);
// Starts a game whose host is `a`, and returns shortcuts for looking and moving.
function play(game, way, who = people) {
  const room = newRoom();
  begin(room, game, who, { way });
  const name = game === 'mission' ? 'mission' : 'main';
  return {
    room, name,
    data: () => room.slots[name].data,
    seen: () => publicState(room).slots[name],
    mine: (id) => secretState(room, id)[name],
    move: (from, kind, more) => act(room, from, { slot: name, round: room.slots[name].round, kind, ...more }, 'a'),
    points: () => ids.map((id) => room.scores[game]?.[id] ?? 0),
  };
}

test('the top vote needs a clear winner', () => {
  assert.equal(topVote({ a: 'b', c: 'b', d: 'a' }), 'b');
  assert.equal(topVote({ a: 'b', b: 'a' }), null);
  assert.equal(topVote({}), null);
});

test('imposter: nobody learns the odd one before every vote is in', () => {
  for (const way of ['otherWord', 'noWord']) {
    const g = play('imposter', way);
    const odd = g.data().odd;
    const words = ids.map((id) => g.mine(id).text?.en);
    assert.equal(new Set(words).size, 2);
    assert.equal(g.mine(odd).fake, way === 'noWord');
    assert.equal(g.move('b', 'voteNow'), false, 'only the host starts the vote');
    g.move('a', 'voteNow');
    for (const id of ids) {
      const open = JSON.stringify(g.seen());
      assert.ok(!words.some((w) => w && open.includes(`"${w}"`)) && !open.includes('"odd"') && !open.includes('"votes"'));
      assert.equal(g.move(id, 'vote', { id }), false, 'no vote for yourself');
      assert.equal(g.move(id, 'vote', { id: id === odd ? ids.find((x) => x !== odd) : odd }), true);
    }
    assert.equal(g.seen().odd, odd);
    assert.deepEqual(g.points(), ids.map((id) => (id === odd ? 0 : 1)));
    assert.equal(g.move('b', 'vote', { id: odd }), false, 'a late vote changes nothing');
  }
});

test('odd question: answers stay hidden until all are in, and the host can go on without somebody', () => {
  const g = play('question');
  g.move('b', 'answer', { text: '  tea ' });
  assert.ok(!JSON.stringify(g.seen()).includes('tea'));
  assert.deepEqual(g.seen().waiting, ['a', 'c', 'd', 'e']);
  assert.equal(g.move('b', 'goOn'), false);
  g.move('a', 'goOn');
  assert.equal(g.seen().phase, 'talk');
  assert.equal(g.seen().answers.b, 'tea');
  g.move('a', 'voteNow'); g.move('a', 'goOn');
  assert.deepEqual(g.points(), ids.map((id) => (id === g.data().odd ? 2 : 0)), 'nobody was caught');
});

test('number: each player sees every number but their own', () => {
  const g = play('number');
  for (const id of ids) assert.deepEqual(Object.keys(g.mine(id).numbers), ids.filter((x) => x !== id));
  assert.equal(g.seen().numbers, undefined);
  for (const id of ids) g.move(id, 'guess', { n: g.data().numbers[id] });
  assert.deepEqual(g.points(), [3, 3, 3, 3, 3]);
});

test('truth or dare: only the player whose turn it is can move', () => {
  const g = play('truth');
  assert.equal(g.move('b', 'pick', { what: 'T' }), false);
  g.move('a', 'pick', { what: 'D' });
  const first = g.seen().card;
  g.move('a', 'another');
  assert.notEqual(g.seen().card, first);
  g.move('a', 'did');
  assert.equal(g.move('a', 'did'), false, 'a second tap does not count');
  assert.deepEqual(g.points(), [1, 0, 0, 0, 0]);
  g.move('a', 'goOn');
  assert.deepEqual(g.seen().waiting, ['c']);
});

test('missions stay secret, go on beside other games, and show at the end', () => {
  const g = play('mission');
  const mine = g.mine('b').task.en;
  assert.ok(!JSON.stringify(g.seen()).includes(mine));
  begin(g.room, 'truth', people);
  g.move('b', 'did'); g.move('c', 'caught', { id: 'd' });
  assert.equal(g.move('c', 'caught', { id: 'd' }), false);
  assert.deepEqual(g.points(), [0, 1, 0, 1, 0]);
  g.move('a', 'end');
  assert.deepEqual(ids.map((id) => g.seen().tasks[id].state), ['late', 'done', 'caught', 'late', 'late']);
});

test('wink murder: a wrong accusation puts you out, the right one ends it', () => {
  const g = play('killer', 'wink');
  const bad = ids.find((id) => g.mine(id).role === 'killer');
  const [one, two] = ids.filter((id) => id !== bad);
  assert.deepEqual(g.seen().known, {});
  g.move(one, 'accuse', { id: two });
  assert.deepEqual(g.seen().out, [one]);
  assert.equal(g.move(one, 'accuse', { id: bad }), false);
  g.move(two, 'accuse', { id: bad });
  assert.deepEqual([g.seen().phase, g.seen().side], ['over', 'village']);
  assert.equal(g.points()[ids.indexOf(two)], 2);
});

test('wink murder: the killer kills through the app, one player at a time', () => {
  const g = play('killer', 'wink');
  const bad = ids.find((id) => g.mine(id).role === 'killer');
  const [one, two, three, four] = ids.filter((id) => id !== bad);
  let time = 1000;
  const move = (from, kind, id) => act(g.room, from, { slot: g.name, round: g.room.slots.main.round, kind, id }, 'a', time);
  assert.equal(move(one, 'wink', two), false, 'only the killer can wink');
  assert.equal(move(bad, 'wink', bad), false);
  const before = JSON.stringify(g.seen());
  assert.equal(move(bad, 'wink', one), true);
  assert.equal(JSON.stringify(g.seen()), before, 'nobody else can tell that somebody got a wink');
  assert.deepEqual([one, bad].map((id) => g.mine(id).winked.id), [one, one]);
  assert.deepEqual([two, three, four].map((id) => g.mine(id).winked), [undefined, undefined, undefined]);
  assert.equal(g.mine(one).nextWink, undefined);
  assert.equal(move(one, 'accuse', bad), false, 'the dead do not talk');
  assert.equal(move(one, 'time'), false, 'too early');
  time += 5000;
  assert.equal(move(one, 'time'), true);
  assert.deepEqual([g.seen().out, g.seen().news], [[one], { kind: 'winked', id: one }]);
  assert.ok(!JSON.stringify(g.seen().known).includes(bad));
  assert.equal(move(bad, 'wink', two), false, 'the killer has to wait');
  time += 15000;
  assert.equal(move(bad, 'wink', one), false, 'already out');
  move(bad, 'wink', two);
  // An accusation after the moment is over brings the news along, even when it comes from somebody who may not accuse.
  time += 5000;
  assert.equal(move(two, 'accuse', bad), true);
  assert.deepEqual(g.seen().out, [one, two]);
  move(three, 'accuse', four);
  assert.deepEqual([g.seen().phase, g.seen().side, g.points()[ids.indexOf(bad)]], ['over', 'mafia', 2]);
});

test('mafia: nights and days run until one side wins', () => {
  const g = play('killer', 'mafia');
  const by = Object.fromEntries(ids.map((id) => [g.mine(id).role, id]));
  const target = by.villager;
  const night = (saved) => ids.filter((id) => !g.seen().out.includes(id)).forEach((id) => g.move(id, 'pick', { id: id === by.mafia ? target : id === by.doctor ? saved : id === by.detective ? by.mafia : by.mafia }));
  night(target);
  assert.deepEqual([g.seen().phase, g.seen().news.kind], ['day', 'quiet']);
  assert.deepEqual(g.mine(by.detective).note, { about: by.mafia, mafia: true });
  assert.equal(g.mine(by.villager).note, undefined);
  ids.forEach((id) => g.move(id, 'vote', { id: 'nobody' }));
  assert.equal(g.seen().news.kind, 'nobodyOut');
  night(by.doctor);
  assert.deepEqual(g.seen().known, { [target]: 'villager' });
  assert.equal(g.move(target, 'vote', { id: by.mafia }), false, 'no vote from outside');
  ids.forEach((id) => g.move(id, 'vote', { id: id === by.mafia ? by.doctor : by.mafia }));
  assert.equal(g.seen().side, 'village');
  assert.deepEqual(ids.map((id) => g.points()[ids.indexOf(id)]), ids.map((id) => (id === by.mafia ? 0 : 1)));
});

test('strange moves are ignored, and a host outside the round can only keep it moving', () => {
  const g = play('number', undefined, people.slice(1));
  for (const move of [{}, { slot: 'constructor' }, { slot: 'main', round: 99, kind: 'guess', n: 5 }]) assert.equal(act(g.room, 'b', move, 'a'), false);
  assert.equal(g.move('a', 'guess', { n: 5 }), false);
  assert.equal(g.move('b', 'guess', { n: 'x' }), false);
  assert.equal(g.move('a', 'goOn'), true);
  assert.equal(g.seen().phase, 'result');
});
