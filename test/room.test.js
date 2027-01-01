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

// Everybody in `who` says they are ready to vote.
const ready = (g, who = ids) => who.forEach((id) => g.move(id, 'ready', { on: true }));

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
    ready(g, ['a', 'b']);
    assert.equal(g.move('a', 'goOn'), false, 'the host cannot start the vote alone');
    assert.deepEqual([g.seen().ready, g.seen().waiting], [['a', 'b'], []]);
    assert.equal(g.move('b', 'ready', { on: true }), false);
    g.move('b', 'ready', { on: false });
    ready(g, ['b', 'c', 'd']);
    assert.deepEqual([g.seen().phase, g.seen().waiting], ['talk', ['e']]);
    ready(g, ['e']);
    assert.equal(g.seen().phase, 'vote');
    for (const id of ids) {
      const open = JSON.stringify(g.seen());
      assert.ok(!words.some((w) => w && open.includes(`"${w}"`)) && !open.includes('"odd"') && !open.includes('"votes"'));
      assert.equal(g.move(id, 'vote', { id }), false, 'no vote for yourself');
      assert.equal(g.move(id, 'vote', { id: id === odd ? ids.find((x) => x !== odd) : odd }), true);
    }
    // Everybody now knows who it was, but only the imposter sees the words to pick from.
    assert.deepEqual([g.seen().phase, g.seen().odd, g.seen().waiting, g.seen().common], ['steal', odd, [odd], undefined]);
    assert.ok(ids.every((id) => (id === odd) === Boolean(g.mine(id).choices)));
    const { choices } = g.mine(odd);
    const right = choices.findIndex((word) => word.en === g.data().common.en);
    assert.deepEqual([choices.length, new Set(choices.map((word) => word.en)).size, right >= 0], [12, 12, true]);
    assert.ok(!choices.some((word) => word.en === g.data().other?.en));
    assert.equal(g.move(ids.find((id) => id !== odd), 'steal', { n: right }), false);
    for (const n of [12, -1, 'length', undefined]) assert.equal(g.move(odd, 'steal', { n }), false);
    g.move(odd, 'steal', { n: (right + 1) % 12 });
    assert.deepEqual([g.seen().phase, g.seen().stolen, g.seen().picked.en], ['result', false, choices[(right + 1) % 12].en]);
    assert.deepEqual(g.points(), ids.map((id) => (id === odd ? 0 : 1)));
    assert.equal(g.move('b', 'vote', { id: odd }), false, 'a late vote changes nothing');
  }
});

test('imposter: picking the right word after being caught wins after all', () => {
  for (const pick of [true, false]) {
    const g = play('imposter', 'noWord');
    const { odd, common } = g.data();
    ready(g);
    ids.forEach((id) => g.move(id, 'vote', { id: id === odd ? ids.find((x) => x !== odd) : odd }));
    if (pick) g.move(odd, 'steal', { n: g.mine(odd).choices.findIndex((word) => word.en === common.en) });
    else { assert.equal(g.move('b', 'goOn'), false); g.move('a', 'goOn'); }
    assert.equal(g.seen().stolen, pick);
    assert.deepEqual(g.points(), ids.map((id) => ((id === odd) === pick ? (pick ? 2 : 1) : 0)));
  }
});

test('the talk timer starts the vote, and not before the time is up', () => {
  const at = (room, kind, now, from = 'b', more) => act(room, from, { slot: 'main', round: room.slots.main.round, kind, ...more }, 'a', now);
  for (const [game, way, phase] of [['imposter', 'noWord', 'talk'], ['killer', 'wink', 'wink'], ['killer', 'mafia', 'night']]) {
    const room = newRoom();
    begin(room, game, people, { way, talk: 60 }, 1000);
    const seen = () => publicState(room).slots.main;
    let from = 1000;
    if (phase === 'night') { from = 9000; assert.equal(seen().ends, undefined); at(room, 'goOn', from, 'a'); if (seen().phase !== 'day') continue; }
    assert.equal(seen().ends, from + 60000, `${game} ${way}`);
    assert.equal(at(room, 'time', from + 50000), false);
    assert.equal(seen().phase, phase === 'night' ? 'day' : phase);
    at(room, 'time', from + 60000);
    assert.deepEqual([seen().phase, seen().ends], ['vote', undefined]);
    if (way !== 'wink') continue;
    at(room, 'goOn', 90000, 'a');
    assert.deepEqual([seen().phase, seen().ends], ['wink', 150000], 'the time starts again after the vote');
    // Somebody who just got a wink drops out first.
    const bad = ids.find((id) => room.slots.main.data.roles[id] === 'killer');
    at(room, 'wink', 149000, bad, { id: ids.find((id) => id !== bad) });
    assert.equal(at(room, 'time', 150000), false);
    at(room, 'time', 154000);
    assert.deepEqual([seen().phase, seen().out.length], ['vote', 1]);
  }
  const g = play('imposter', 'noWord');
  assert.equal(g.move('b', 'time'), false, 'without a timer nothing starts by itself');
});

test('truth or dare: the level decides which cards come up', () => {
  for (const way of ['easy', 'bold', 'mixed']) {
    const g = play('truth', way);
    const found = new Set();
    for (let i = 0; i < 60; i++) { const who = ids[g.data().turn]; g.move(who, 'pick', { what: i % 2 ? 'T' : 'D' }); found.add(Boolean(g.seen().card.bold)); g.move(who, 'skip'); }
    assert.deepEqual([...found].sort(), { easy: [false], bold: [true], mixed: [false, true] }[way]);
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
  ready(g, ['a', 'b', 'c']);
  assert.equal(g.move('b', 'goOn'), false);
  g.move('a', 'goOn');
  assert.equal(g.seen().phase, 'vote', 'the host goes on without somebody who is away');
  g.move('a', 'goOn');
  assert.deepEqual(g.points(), ids.map((id) => (id === g.data().odd ? 2 : 0)), 'nobody was caught');
});

test('number: each player sees every number but their own', () => {
  const g = play('number');
  for (const id of ids) assert.deepEqual(Object.keys(g.mine(id).numbers), ids.filter((x) => x !== id));
  assert.equal(g.seen().numbers, undefined);
  assert.equal(g.seen().most, 1000);
  for (const n of [1, 2, 1]) assert.equal(g.move('b', 'asked', { n }), true);
  for (const n of [1, 3, -1, 'x', undefined]) assert.equal(g.move('b', 'asked', { n }), false);
  assert.deepEqual([g.seen().asked.b, g.seen().asked.a], [1, 0]);
  for (const n of [0, 1001]) assert.equal(g.move('a', 'guess', { n }), false);
  for (const id of ids) g.move(id, 'guess', { n: g.data().numbers[id] });
  assert.equal(g.move('b', 'asked', { n: 2 }), false);
  assert.equal(g.seen().asked.b, 1);
  assert.deepEqual([g.seen().earned.b, g.seen().bonus.b, g.seen().earned.a], [5, 2, 3], 'nothing extra when no question was counted');
  const small = play('number', 'toHundred');
  assert.ok(Object.values(small.data().numbers).every((n) => n <= 100));
  assert.equal(small.move('a', 'guess', { n: 101 }), false);
  assert.deepEqual(g.points(), [3, 5, 3, 3, 3]);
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

test('wink murder: everybody has to agree before there is a vote, and the vote can catch the killer', () => {
  const g = play('killer', 'wink');
  const bad = ids.find((id) => g.mine(id).role === 'killer');
  const [one, two, three, four] = ids.filter((id) => id !== bad);
  let time = 1000;
  const move = (from, kind, more) => act(g.room, from, { slot: g.name, round: g.room.slots.main.round, kind, ...more }, 'a', time);
  assert.equal(move('a', 'goOn'), false, 'the host cannot start it alone');
  ready(g, [one, two, three, four]);
  assert.deepEqual([g.seen().phase, g.seen().waiting], ['wink', [bad]]);
  // A wink holds the vote until the moment after it is over. Who is out is no longer needed.
  move(bad, 'wink', { id: one });
  move(bad, 'ready', { on: true });
  assert.equal(g.seen().phase, 'wink');
  time += 5000;
  move(one, 'time');
  assert.deepEqual([g.seen().phase, g.seen().out, g.seen().waiting.length], ['vote', [one], 4]);
  assert.equal(move(bad, 'wink', { id: two }), false, 'no winks during the vote');
  assert.equal(move(one, 'vote', { id: bad }), false);
  for (const id of [bad, two, three, four]) move(id, 'vote', { id: 'nobody' });
  assert.deepEqual([g.seen().phase, g.seen().news.kind, g.seen().ready], ['wink', 'nobodyOut', []]);
  ready(g, [bad, two, three, four]);
  for (const id of [two, three]) move(id, 'vote', { id: bad });
  move(bad, 'vote', { id: two }); move(four, 'vote', { id: three });
  assert.deepEqual([g.seen().side, g.seen().byVote], ['village', true]);
  assert.deepEqual(g.points(), ids.map((id) => ([two, three].includes(id) ? 1 : 0)));
});

test('wink murder: voting out the wrong player helps the killer', () => {
  const g = play('killer', 'wink');
  const bad = ids.find((id) => g.mine(id).role === 'killer');
  const others = ids.filter((id) => id !== bad);
  for (const wrong of others.slice(0, 3)) {
    const inside = ids.filter((id) => !g.seen().out.includes(id));
    ready(g, inside);
    inside.forEach((id) => g.move(id, 'vote', { id: id === wrong ? bad : wrong }));
    assert.deepEqual(g.seen().news, { kind: 'votedWrong', id: wrong });
  }
  assert.deepEqual([g.seen().side, g.points()[ids.indexOf(bad)]], ['mafia', 2]);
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
  assert.equal(g.move(by.mafia, 'vote', { id: by.doctor }), false, 'everybody talks first');
  ready(g);
  ids.forEach((id) => g.move(id, 'vote', { id: 'nobody' }));
  assert.equal(g.seen().news.kind, 'nobodyOut');
  night(by.doctor);
  assert.deepEqual(g.seen().known, { [target]: 'villager' });
  assert.equal(g.move(target, 'ready', { on: true }), false, 'nobody waits for who is out');
  ready(g);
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
