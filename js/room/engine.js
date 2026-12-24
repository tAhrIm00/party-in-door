// The rules of every room game, with no screens and no network, so they can be tested on their own.
// They run on the host's device. The others only see what `show` and `secret` give them.
import { createDeck, randomInt, shuffle } from '../random.js';
import { packDealer } from '../packs.js';
import { dealRoles, winningSide } from '../games/killer.js';
import { numberPoints } from '../games/number.js';
import { WORDS } from '../content/words.js';
import { QUESTIONS } from '../content/questions.js';
import { MISSIONS } from '../content/missions.js';
import { DARES, TRUTHS } from '../content/prompts.js';

// The player most people voted for, or null when it is a tie or nobody voted.
export function topVote(votes) {
  const count = {};
  for (const id of Object.values(votes)) count[id] = (count[id] ?? 0) + 1;
  const [first, second] = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return first && first[1] !== second?.[1] ? first[0] : null;
}
const pickOne = (list) => list[randomInt(list.length)];
const missing = (ids, given) => ids.filter((id) => given[id] === undefined);

// Every game below has:
//   begin(ids, options): the full, private state of a new round
//   move(data, from, move, tools): changes `data`. Returns false when the move is not allowed now.
//     tools: { ids, isHost, points(id, n) }. A move of kind `goOn` comes from the host when somebody is away.
//   waiting(data, ids): the players everybody is waiting for
//   show(data): what every phone sees.  secret(data, id): what only this player sees.
function odd({ least, answers, deal }) {
  const finish = (data, { ids, points }) => {
    data.voted = topVote(data.votes);
    data.phase = 'result';
    if (data.voted === data.odd) ids.forEach((id) => id !== data.odd && points(id));
    else points(data.odd, 2);
  };
  return {
    least,
    begin: (ids, options) => ({ phase: answers ? 'answer' : 'talk', odd: pickOne(ids), first: pickOne(ids), answers: {}, votes: {}, ...deal(options) }),
    waiting: (data, ids) => (data.phase === 'answer' ? missing(ids, data.answers) : data.phase === 'vote' ? missing(ids, data.votes) : []),
    move(data, from, move, tools) {
      const { ids, isHost } = tools;
      if (data.phase === 'answer') {
        if (move.kind === 'answer' && data.answers[from] === undefined && String(move.text).trim()) data.answers[from] = String(move.text).trim().slice(0, 40);
        else if (move.kind === 'goOn' && isHost) missing(ids, data.answers).forEach((id) => { data.answers[id] = null; });
        else return false;
        if (!missing(ids, data.answers).length) data.phase = 'talk';
      } else if (data.phase === 'talk') {
        if (move.kind !== 'voteNow' || !isHost) return false;
        data.phase = 'vote';
      } else if (data.phase === 'vote') {
        if (move.kind === 'vote' && data.votes[from] === undefined && move.id !== from && ids.includes(move.id)) data.votes[from] = move.id;
        else if (move.kind !== 'goOn' || !isHost) return false;
        if (move.kind === 'goOn' || !missing(ids, data.votes).length) finish(data, tools);
      } else return false;
    },
    show({ phase, way, first, common, other, odd: who, voted, votes, answers: said }) {
      const open = phase === 'result';
      return { phase, way, first, ...(answers && phase !== 'answer' && { common, answers: said }), ...(open && { common, other, odd: who, voted, votes }) };
    },
    secret: (data, id) => ({ text: id === data.odd ? data.other : data.common, fake: id === data.odd && !data.other }),
  };
}

const dealQuestion = createDeck(QUESTIONS);
const dealWord = packDealer(WORDS, 'packs');
const imposter = odd({ least: 3, deal: ({ way }) => {
  const common = dealWord();
  return { way, common, other: way === 'noWord' ? null : pickOne(WORDS[common.pack].filter((word) => word !== common)) };
} });
const question = odd({ least: 3, answers: true, deal: () => { const [common, other] = shuffle(dealQuestion()); return { common, other }; } });

const number = {
  least: 2,
  begin: (ids) => ({ phase: 'ask', numbers: Object.fromEntries(ids.map((id) => [id, 1 + randomInt(100)])), guesses: {} }),
  waiting: (data, ids) => (data.phase === 'ask' ? missing(ids, data.guesses) : []),
  move(data, from, move, { ids, isHost, points }) {
    if (data.phase !== 'ask') return false;
    if (move.kind === 'guess' && data.guesses[from] === undefined && move.n >= 1 && move.n <= 100) data.guesses[from] = Math.round(move.n);
    else if (move.kind === 'goOn' && isHost) missing(ids, data.guesses).forEach((id) => { data.guesses[id] = null; });
    else return false;
    if (missing(ids, data.guesses).length) return undefined;
    data.phase = 'result';
    data.earned = Object.fromEntries(ids.map((id) => [id, data.guesses[id] === null ? 0 : numberPoints(data.numbers[id], data.guesses[id])]));
    ids.forEach((id) => points(id, data.earned[id]));
  },
  show: ({ phase, numbers, guesses, earned }) => (phase === 'result' ? { phase, numbers, guesses, earned } : { phase }),
  secret: ({ numbers }, id) => ({ numbers: Object.fromEntries(Object.entries(numbers).filter(([other]) => other !== id)) }),
};

const prompts = { T: createDeck(TRUTHS), D: createDeck(DARES) };
const truth = {
  least: 2,
  begin: () => ({ phase: 'pick', turn: 0 }),
  waiting: (data, ids) => [ids[data.turn]],
  move(data, from, move, { ids, isHost, points }) {
    const mine = from === ids[data.turn];
    const next = () => { data.turn = (data.turn + 1) % ids.length; data.phase = 'pick'; delete data.card; };
    if (move.kind === 'goOn' && isHost) next();
    else if (!mine) return false;
    else if (data.phase === 'pick' && prompts[move.what]) Object.assign(data, { phase: 'card', what: move.what, card: prompts[move.what]() });
    else if (data.phase !== 'card') return false;
    else if (move.kind === 'another') data.card = prompts[data.what]();
    else if (move.kind === 'did') { points(from); next(); }
    else if (move.kind === 'skip') next();
    else return false;
  },
  show: (data) => data,
  secret: () => ({}),
};

const dealMission = createDeck(MISSIONS);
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
    if (move.kind === 'end' && isHost) {
      Object.values(data.tasks).forEach((one) => { if (one.state === 'open') one.state = 'late'; });
      data.phase = 'result';
    } else if (move.kind === 'did' && open) { task.state = 'done'; points(from); }
    else if (move.kind === 'caught' && open && move.id !== from && ids.includes(move.id)) { task.state = 'caught'; points(move.id); }
    else if ((move.kind === 'swap' && open) || (move.kind === 'again' && task && !open)) data.tasks[from] = { ...dealMission(), state: 'open' };
    else return false;
  },
  show: ({ phase, tasks }) => ({ phase, tasks: Object.fromEntries(Object.entries(tasks).map(([id, task]) => [id, task.state === 'open' ? { state: 'open' } : task])) }),
  secret: ({ tasks }, id) => ({ task: tasks[id] }),
};

const killer = {
  least: 4,
  begin(ids, { way }) {
    const roles = way === 'mafia' ? dealRoles(ids.length) : shuffle(ids.map((_, i) => (i ? 'safe' : 'killer')));
    return { way, phase: way === 'mafia' ? 'night' : 'wink', night: 1, roles: Object.fromEntries(ids.map((id, i) => [id, roles[i]])), out: [], picks: {}, votes: {}, notes: {}, news: null };
  },
  waiting({ phase, out, picks, votes }, ids) {
    const inside = ids.filter((id) => !out.includes(id));
    return phase === 'night' ? missing(inside, picks) : phase === 'day' ? missing(inside, votes) : [];
  },
  move(data, from, move, tools) {
    const { ids, isHost, points } = tools;
    const { roles, out } = data;
    const isIn = (id) => ids.includes(id) && !out.includes(id);
    const end = (side, scorers, n) => { scorers.forEach((id) => points(id, n)); Object.assign(data, { phase: 'over', side, scorers }); };
    const skip = move.kind === 'goOn' && isHost;
    if (data.phase === 'wink') {
      if (!isIn(from)) return false;
      const theKiller = ids.find((id) => roles[id] === 'killer');
      if (move.kind === 'accuse' && isIn(move.id) && move.id !== from) {
        if (move.id === theKiller) return void end('village', [from], 2);
        data.news = { kind: 'wrong', id: from };
      } else if (move.kind === 'out') data.news = null;
      else return false;
      out.push(from);
      if (from === theKiller) end('village', []);
      else if (ids.length - out.length <= 2) end('mafia', [theKiller], 2);
      return undefined;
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
      Object.assign(data, { phase: 'day', picks: {}, votes: {} });
      checkEnd();
      return undefined;
    }
    if (data.phase !== 'day') return false;
    if (!skip) {
      if (move.kind !== 'vote' || !isIn(from) || data.votes[from] !== undefined || (move.id !== 'nobody' && !isIn(move.id))) return false;
      data.votes[from] = move.id;
      if (killer.waiting(data, ids).length) return undefined;
    }
    const gone = topVote(data.votes);
    if (gone === null || gone === 'nobody') data.news = { kind: 'nobodyOut' };
    else { out.push(gone); data.news = { kind: 'votedOut', id: gone }; }
    Object.assign(data, { phase: 'night', night: data.night + 1, votes: {} });
    checkEnd();
    return undefined;
  },
  show({ way, phase, night, out, news, roles, side, scorers }) {
    const known = phase === 'over' ? roles : way === 'mafia' ? Object.fromEntries(out.map((id) => [id, roles[id]])) : {};
    return { way, phase, night, out, news, known, side, scorers };
  },
  secret({ roles, picks, notes }, id) {
    const friends = roles[id] === 'mafia' ? Object.keys(roles).filter((other) => other !== id && roles[other] === 'mafia') : [];
    return { role: roles[id], picked: picks[id], friends, friendPicks: Object.fromEntries(friends.filter((f) => picks[f]).map((f) => [f, picks[f]])), note: notes[id] };
  },
};

export const RULES = { truth, imposter, question, number, mission, killer };

// The whole room, as kept by the host. A slot holds one running game. `pick` is the { game, way } chosen for the next one.
export const newRoom = () => ({ round: 0, slots: {}, scores: {} });

export function begin(room, game, people, options = {}) {
  const rules = RULES[game];
  room.round += 1;
  room.slots[rules.slot ?? 'main'] = { game, round: room.round, people, data: rules.begin(people.map((p) => p.id), options) };
}

// Applies one player's move. Returns false when it changes nothing, such as a late or repeated tap.
export function act(room, from, move, host) {
  const slot = Object.hasOwn(room.slots, move.slot) && room.slots[move.slot];
  if (!slot || slot.round !== move.round) return false;
  // A host who joined after the round began does not play in it, but still keeps it moving.
  if (!slot.people.some((p) => p.id === from) && !(from === host && ['goOn', 'voteNow', 'end'].includes(move.kind))) return false;
  const scores = room.scores[slot.game] ??= {};
  const points = (id, n = 1) => { scores[id] = Math.max(0, (scores[id] ?? 0) + n); };
  return RULES[slot.game].move(slot.data, from, move, { ids: slot.people.map((p) => p.id), isHost: from === host, points }) !== false;
}

export function publicState(room) {
  const slots = Object.entries(room.slots).map(([name, { game, round, people, data }]) => {
    const rules = RULES[game];
    return [name, { game, round, people, waiting: rules.waiting(data, people.map((p) => p.id)), ...rules.show(data) }];
  });
  return { round: room.round, pick: room.pick, scores: room.scores, slots: Object.fromEntries(slots) };
}
export function secretState(room, id) {
  const mine = Object.entries(room.slots).filter(([, slot]) => slot.people.some((p) => p.id === id));
  return Object.fromEntries(mine.map(([name, { game, round, data }]) => [name, { round, ...RULES[game].secret(data, id) }]));
}
