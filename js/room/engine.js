// The rules of every room game, with no screens and no network, so they can be tested on their own.
// They run on the host's device. The others only see what `show` and `secret` give them.
import { createDeck, randomInt, shuffle } from '../random.js';
import { packDealer } from '../packs.js';
import { dealRoles, winningSide } from '../games/killer.js';
import { choicesFor } from '../games/odd.js';
import { mostOf, numberPoints, questionBonus } from '../games/number.js';
import { WORDS } from '../content/words.js';
import { QUESTIONS } from '../content/questions.js';
import { MISSIONS } from '../content/missions.js';
import { DARES, TRUTHS, ofLevel } from '../content/prompts.js';
import { allReady, missing, notReady, startTalk, talkIsOver, pickOne, setReady, topVote } from './help.js';
import { charades, forbidden, lie, reverse, spectrum, spin, word } from './rules-turns.js';
import { finger, movie, never, sound } from './rules-all.js';

// Every game, here and in rules-turns.js and rules-all.js, has:
//   least: the fewest players
//   begin(ids, options): the full, private state of a new round. options: { way, goal, seconds, talk, wheel, now }
//   move(data, from, move, tools): changes `data`. Returns false when the move is not allowed now.
//     tools: { ids, isHost, points(id, n), win(ids), now }. A move of kind `goOn` comes from the host when somebody is away.
//   waiting(data, ids): the players everybody is waiting for
//   show(data): what every phone sees.  secret(data, id, ids): what only this player sees.
//   finish(data), if there is one: tidies up when somebody wins in the middle of a round
function odd({ least, answers, deal }) {
  const finish = (data, { ids, points }) => {
    data.voted = topVote(data.votes);
    // An imposter who was caught may still win by picking the word of the others.
    if (data.voted === data.odd && data.choices) data.phase = 'steal';
    else score(data, { ids, points });
  };
  const score = (data, { ids, points }) => {
    data.phase = 'result';
    if (data.voted === data.odd && !data.stolen) ids.forEach((id) => id !== data.odd && points(id));
    else points(data.odd, 2);
  };
  return {
    least,
    begin: (ids, options) => startTalk({ phase: answers ? 'answer' : 'talk', talk: options.talk, odd: pickOne(ids), first: pickOne(ids), answers: {}, ready: [], votes: {}, ...deal(options) }, options.now),
    waiting: (data, ids) => (data.phase === 'answer' ? missing(ids, data.answers) : data.phase === 'talk' ? notReady(data, ids) : data.phase === 'vote' ? missing(ids, data.votes) : data.phase === 'steal' ? [data.odd] : []),
    move(data, from, move, tools) {
      const { ids, isHost } = tools;
      if (data.phase === 'answer') {
        if (move.kind === 'answer' && data.answers[from] === undefined && String(move.text).trim()) data.answers[from] = String(move.text).trim().slice(0, 40);
        else if (move.kind === 'goOn' && isHost) missing(ids, data.answers).forEach((id) => { data.answers[id] = null; });
        else return false;
        if (!missing(ids, data.answers).length) data.phase = 'talk';
      } else if (data.phase === 'talk') {
        const skip = (move.kind === 'goOn' && isHost && notReady(data, ids).length) || (move.kind === 'time' && talkIsOver(data, tools.now));
        if (!skip && (move.kind !== 'ready' || !ids.includes(from) || !setReady(data, from, move.on))) return false;
        if (skip || allReady(data, ids)) data.phase = 'vote';
      } else if (data.phase === 'vote') {
        if (move.kind === 'vote' && data.votes[from] === undefined && move.id !== from && ids.includes(move.id)) data.votes[from] = move.id;
        else if (move.kind !== 'goOn' || !isHost) return false;
        if (move.kind === 'goOn' || !missing(ids, data.votes).length) finish(data, tools);
      } else if (data.phase === 'steal') {
        const picked = move.kind === 'steal' && from === data.odd && Number.isInteger(move.n) && data.choices[move.n];
        if (!picked && !(move.kind === 'goOn' && isHost)) return false;
        data.picked = picked || null;
        data.stolen = Boolean(picked) && picked.en === data.common.en;
        score(data, tools);
      } else return false;
    },
    show({ phase, way, first, ready, ends, common, other, odd: who, voted, votes, answers: said, stolen, picked }) {
      const open = phase === 'result';
      return { phase, way, first, ...(phase === 'talk' && { ready, ends }), ...(phase === 'steal' && { odd: who }), ...(answers && phase !== 'answer' && { common, answers: said }), ...(open && { common, other, odd: who, voted, votes, stolen, picked }) };
    },
    secret: (data, id) => ({ text: id === data.odd ? data.other : data.common, fake: id === data.odd && !data.other, choices: data.phase === 'steal' && id === data.odd ? data.choices : undefined }),
  };
}

const dealQuestion = createDeck(QUESTIONS, 'questions');
const dealWord = packDealer(WORDS, 'packs');
const imposter = odd({ least: 3, deal: ({ way }) => {
  const common = dealWord();
  const other = way === 'noWord' ? null : createDeck(WORDS[common.pack].filter((word) => word !== common), 'packs')();
  return { way, common, other, choices: choicesFor(common, other) };
} });
const question = odd({ least: 3, answers: true, deal: () => { const [common, other] = shuffle(dealQuestion()); return { common, other }; } });

const number = {
  least: 2,
  // `asked` counts the questions of each player. They tap for themselves, and everybody sees the count.
  begin: (ids, { way }) => ({ phase: 'ask', most: mostOf(way), numbers: Object.fromEntries(ids.map((id) => [id, 1 + randomInt(mostOf(way))])), asked: Object.fromEntries(ids.map((id) => [id, 0])), guesses: {} }),
  waiting: (data, ids) => (data.phase === 'ask' ? missing(ids, data.guesses) : []),
  move(data, from, move, { ids, isHost, points }) {
    if (data.phase !== 'ask') return false;
    if (move.kind === 'asked') {
      if (data.guesses[from] !== undefined || move.n < 0 || Math.abs(move.n - data.asked[from]) !== 1) return false;
      data.asked[from] = move.n;
      return undefined;
    }
    if (move.kind === 'guess' && data.guesses[from] === undefined && move.n >= 1 && move.n <= data.most) data.guesses[from] = Math.round(move.n);
    else if (move.kind === 'goOn' && isHost) missing(ids, data.guesses).forEach((id) => { data.guesses[id] = null; });
    else return false;
    if (missing(ids, data.guesses).length) return undefined;
    data.phase = 'result';
    const close = (id) => (data.guesses[id] === null ? 0 : numberPoints(data.numbers[id], data.guesses[id], data.most));
    data.bonus = Object.fromEntries(ids.map((id) => [id, questionBonus(data.asked[id], close(id), data.most)]));
    data.earned = Object.fromEntries(ids.map((id) => [id, close(id) + data.bonus[id]]));
    ids.forEach((id) => points(id, data.earned[id]));
  },
  show: ({ phase, most, asked, numbers, guesses, earned, bonus }) => ({ phase, most, asked, ...(phase === 'result' && { numbers, guesses, earned, bonus }) }),
  secret: ({ numbers }, id) => ({ numbers: Object.fromEntries(Object.entries(numbers).filter(([other]) => other !== id)) }),
};

// One deck for each level. They share what was dealt.
const prompts = Object.fromEntries(['mixed', 'easy', 'bold'].map((level) => [level, { T: createDeck(() => ofLevel(TRUTHS, level), 'truths'), D: createDeck(() => ofLevel(DARES, level), 'dares') }]));
const truth = {
  least: 2,
  begin: (ids, { way = 'mixed' }) => ({ way, phase: 'pick', turn: 0 }),
  waiting: (data, ids) => [ids[data.turn]],
  move(data, from, move, { ids, isHost, points }) {
    const mine = from === ids[data.turn];
    const next = () => { data.turn = (data.turn + 1) % ids.length; data.phase = 'pick'; delete data.card; };
    if (move.kind === 'goOn' && isHost) next();
    else if (!mine) return false;
    else if (data.phase === 'pick' && ['T', 'D'].includes(move.what)) Object.assign(data, { phase: 'card', what: move.what, card: prompts[data.way][move.what]() });
    else if (data.phase !== 'card') return false;
    else if (move.kind === 'another') data.card = prompts[data.way][data.what]();
    else if (move.kind === 'did') { points(from); next(); }
    else if (move.kind === 'skip') next();
    else return false;
  },
  show: (data) => data,
  secret: () => ({}),
};

const dealMission = createDeck(MISSIONS, 'missions');
const mission = {
  least: 2,
  // Missions go on while the room plays other games.
  slot: 'mission',
  begin: (ids) => ({ phase: 'play', tasks: Object.fromEntries(ids.map((id) => [id, { ...dealMission(), state: 'open' }])) }),
  waiting: () => [],
  move(data, from, move, { ids, isHost, points }) {
    const task = data.tasks[from];
    const open = task?.state === 'open';
    if (data.phase !== 'play') return false;
    if (move.kind === 'end' && isHost) mission.finish(data);
    else if (move.kind === 'did' && open) { task.state = 'done'; points(from); }
    else if (move.kind === 'caught' && open && move.id !== from && ids.includes(move.id)) { task.state = 'caught'; points(move.id); }
    else if ((move.kind === 'swap' && open) || (move.kind === 'again' && task && !open)) data.tasks[from] = { ...dealMission(), state: 'open' };
    else return false;
  },
  finish(data) {
    Object.values(data.tasks).forEach((one) => { if (one.state === 'open') one.state = 'late'; });
    data.phase = 'result';
  },
  show: ({ phase, tasks }) => ({ phase, tasks: Object.fromEntries(Object.entries(tasks).map(([id, task]) => [id, task.state === 'open' ? { state: 'open' } : task])) }),
  secret: ({ tasks }, id) => ({ task: tasks[id] }),
};

// A wink puts somebody out only after a moment, so nobody can tell who just used their phone. Then the killer has to wait for the next one.
const DIE_MS = 5000;
const NEXT_WINK_MS = 20000;
const killer = {
  least: 4,
  begin(ids, { way, talk, now }) {
    const roles = way === 'mafia' ? dealRoles(ids.length) : shuffle(ids.map((_, i) => (i ? 'safe' : 'killer')));
    return startTalk({ way, talk, phase: way === 'mafia' ? 'night' : 'wink', night: 1, roles: Object.fromEntries(ids.map((id, i) => [id, roles[i]])), out: [], picks: {}, ready: [], votes: {}, notes: {}, news: null }, now);
  },
  waiting(data, ids) {
    const { phase, out, picks, votes } = data;
    const inside = ids.filter((id) => !out.includes(id));
    return phase === 'night' ? missing(inside, picks) : phase === 'vote' ? missing(inside, votes) : ['wink', 'day'].includes(phase) ? notReady(data, inside) : [];
  },
  move(data, from, move, tools) {
    const { ids, isHost, points, now } = tools;
    const { roles, out } = data;
    const isIn = (id) => ids.includes(id) && !out.includes(id);
    const end = (side, scorers, n) => { scorers.forEach((id) => points(id, n)); Object.assign(data, { phase: 'over', side, scorers }); };
    const skip = move.kind === 'goOn' && isHost;
    const theKiller = ids.find((id) => roles[id] === 'killer');
    // The vote starts when everybody who is still in is ready or the time is up, and nobody is about to drop out.
    const late = talkIsOver(data, now);
    const startVote = (force) => { if (!data.winked && (force || late || allReady(data, ids.filter(isIn)))) Object.assign(data, { phase: 'vote', ready: [], votes: {} }); };
    if (data.phase === 'wink') {
      const leave = (id, kind) => {
        data.news = { kind, id };
        out.push(id);
        data.ready = data.ready.filter((one) => one !== id);
        if (id === data.winked?.id) data.winked = null;
        if (id === theKiller) end('village', []);
        else if (ids.length - out.length <= 2) end('mafia', [theKiller], 2);
        else startVote();
      };
      // Any move that comes in after the moment is over brings the news along.
      const died = data.winked && now >= data.winked.at;
      if (died) leave(data.winked.id, 'winked');
      const played = () => {
        if (data.phase !== 'wink') return false;
        if (skip) { if (data.winked || !notReady(data, ids.filter(isIn)).length) return false; startVote(true); return true; }
        if (move.kind === 'time' && late && !data.winked) { startVote(); return true; }
        if (!isIn(from) || from === data.winked?.id) return false;
        if (move.kind === 'ready') { if (!setReady(data, from, move.on)) return false; startVote(); return true; }
        if (move.kind === 'wink') {
          if (from !== theKiller || !isIn(move.id) || move.id === from || data.winked || now < (data.nextWink ?? 0)) return false;
          data.winked = { id: move.id, at: now + DIE_MS };
          data.nextWink = now + NEXT_WINK_MS;
        } else if (move.kind === 'accuse' && isIn(move.id) && move.id !== from) {
          if (move.id === theKiller) end('village', [from], 2);
          else leave(from, 'wrong');
        } else return false;
        return true;
      };
      return played() || died ? undefined : false;
    }
    const checkEnd = () => {
      const inside = ids.filter(isIn);
      const side = winningSide(inside.map((id) => roles[id]), []);
      if (side) end(side, ids.filter((id) => (roles[id] === 'mafia') === (side === 'mafia')), side === 'mafia' ? 2 : 1);
    };
    if (data.phase === 'night') {
      if (!skip) {
        if (move.kind !== 'pick' || !isIn(from) || !isIn(move.id) || (move.id === from && roles[from] !== 'doctor') || (roles[from] === 'mafia' && roles[move.id] === 'mafia')) return false;
        data.picks[from] = move.id;
      }
      if (!skip && killer.waiting(data, ids).length) return undefined;
      const by = (role) => Object.fromEntries(Object.entries(data.picks).filter(([id]) => roles[id] === role));
      const wanted = Object.values(by('mafia'));
      const target = topVote(by('mafia')) ?? (wanted.length ? pickOne(wanted) : null);
      const saved = Object.values(by('doctor'));
      Object.entries(by('detective')).forEach(([id, about]) => { data.notes[id] = { about, mafia: roles[about] === 'mafia' }; });
      if (target === null || saved.includes(target)) data.news = { kind: 'quiet' };
      else { out.push(target); data.news = { kind: 'killed', id: target }; }
      startTalk(Object.assign(data, { phase: 'day', picks: {}, ready: [] }), now);
      checkEnd();
      return undefined;
    }
    if (data.phase === 'day') {
      if (move.kind === 'time' && late) { startVote(); return undefined; }
      if (skip ? !notReady(data, ids.filter(isIn)).length : move.kind !== 'ready' || !isIn(from) || !setReady(data, from, move.on)) return false;
      startVote(skip);
      return undefined;
    }
    if (data.phase !== 'vote') return false;
    if (!skip) {
      if (move.kind !== 'vote' || !isIn(from) || data.votes[from] !== undefined || (move.id !== 'nobody' && !isIn(move.id))) return false;
      data.votes[from] = move.id;
      if (killer.waiting(data, ids).length) return undefined;
    }
    const gone = topVote(data.votes);
    const wink = data.way !== 'mafia';
    if (gone === null || gone === 'nobody') data.news = { kind: 'nobodyOut' };
    else { out.push(gone); data.news = { kind: wink ? 'votedWrong' : 'votedOut', id: gone }; }
    if (wink) {
      startTalk(Object.assign(data, { phase: 'wink' }), now);
      // Everybody who voted for the killer gets a point.
      if (gone === theKiller) { data.byVote = true; end('village', ids.filter((id) => data.votes[id] === theKiller), 1); }
      else if (ids.length - out.length <= 2) end('mafia', [theKiller], 2);
      data.votes = {};
      return undefined;
    }
    Object.assign(data, { phase: 'night', night: data.night + 1, votes: {} });
    checkEnd();
    return undefined;
  },
  show({ way, phase, night, out, news, ready, ends, roles, side, scorers, byVote }) {
    const known = phase === 'over' ? roles : way === 'mafia' ? Object.fromEntries(out.map((id) => [id, roles[id]])) : {};
    return { way, phase, night, out, news, ready, ends: ['wink', 'day'].includes(phase) ? ends : undefined, known, side, scorers, byVote };
  },
  secret({ phase, roles, picks, notes, winked, nextWink }, id) {
    const friends = roles[id] === 'mafia' ? Object.keys(roles).filter((other) => other !== id && roles[other] === 'mafia') : [];
    return { role: roles[id], picked: picks[id], friends, friendPicks: Object.fromEntries(friends.filter((f) => picks[f]).map((f) => [f, picks[f]])), note: notes[id],
      // Only the killer and the player who got the wink know about it.
      ...(phase === 'wink' && (roles[id] === 'killer' || winked?.id === id) && { winked, nextWink: roles[id] === 'killer' ? nextWink : undefined }) };
  },
};

// The order in which the lobby lists them.
export const RULES = { truth, imposter, question, number, charades, reverse, forbidden, movie, sound, never, lie, spectrum, spin, finger, mission, killer, word };

// The whole room, as kept by the host. A slot holds one running game. `pick` is the { game, ...options } chosen for the next one.
// `stamp` goes up with every change, so a phone can tell when its public and private parts belong together.
export const newRoom = () => ({ stamp: 0, round: 0, slots: {}, scores: {} });

export function begin(room, game, people, options = {}, now = Date.now()) {
  const rules = RULES[game];
  room.round += 1;
  const data = rules.begin(people.map((p) => p.id), { ...options, now });
  room.slots[rules.slot ?? 'main'] = { game, round: room.round, people, options, data };
  if (rules.tally) room.scores[game] = { ...rules.tally(data) };
}
// Forgets the points of one game, so the next round starts from zero.
export function clearScores(room, game) {
  delete room.scores[game];
}

// Moves the host may send for a round they are not part of, because they joined later.
const HOST_MOVES = ['goOn', 'end', 'next', 'time'];

// Applies one player's move. Returns false when it changes nothing, such as a late or repeated tap.
export function act(room, from, move, host, now = Date.now()) {
  const slot = Object.hasOwn(room.slots, move.slot) && room.slots[move.slot];
  if (!slot || slot.round !== move.round || slot.won) return false;
  if (!slot.people.some((p) => p.id === from) && !(from === host && HOST_MOVES.includes(move.kind))) return false;
  const { game, data, options } = slot;
  const rules = RULES[game];
  const ids = slot.people.map((p) => p.id);
  const scores = room.scores[game] ??= {};
  const points = (id, n = 1) => { scores[id] = Math.max(0, (scores[id] ?? 0) + n); };
  const win = (winners) => { slot.won = winners; };
  if (rules.move(data, from, move, { ids, isHost: from === host, points, win, now }) === false) return false;
  if (rules.tally) Object.assign(scores, rules.tally(data));
  else if (options.goal && !rules.noPoints) {
    const best = Math.max(...ids.map((id) => scores[id] ?? 0));
    if (best >= options.goal) win(ids.filter((id) => scores[id] === best));
  }
  if (slot.won) rules.finish?.(data);
  return true;
}

export function publicState(room) {
  const slots = Object.entries(room.slots).map(([name, { game, round, people, options, data, won }]) => {
    const rules = RULES[game];
    return [name, { game, round, people, options, won, waiting: won ? [] : rules.waiting(data, people.map((p) => p.id)), ...rules.show(data) }];
  });
  return { stamp: room.stamp, round: room.round, pick: room.pick, scores: room.scores, slots: Object.fromEntries(slots) };
}
export function secretState(room, id) {
  const mine = Object.entries(room.slots).filter(([, slot]) => slot.people.some((p) => p.id === id));
  return { stamp: room.stamp, ...Object.fromEntries(mine.map(([name, { game, round, people, data }]) => [name, { round, ...RULES[game].secret(data, id, people.map((p) => p.id)) }])) };
}
