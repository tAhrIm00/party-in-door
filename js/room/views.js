// What one phone shows for each room game. Every view gets:
//   game: what everybody may see.  secret: what only this player may see.  me: this player's id
//   people: [{ id, name, seat }] in this round.  who(id): one of them.  isHost
//   send(move): tells the host's phone.  scores(): the points so far.  now(): the time that all phones share
//   won: somebody reached the goal. `waiting` and `isHost` are then false, so the view offers nothing to tap
// The newer games are in views-turns.js (one player at a time) and views-all.js (everybody at once).
import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { guessPicker, questionCounter } from '../games/number.js';
import { faceButtons, pointsText } from '../scores.js';
import { talkClock } from '../talk.js';
import { big, button, except, face, go, lead, myCard, say, whileShown } from './parts.js';
import { charades, forbidden, lie, reverse, spectrum, spin, word } from './views-turns.js';
import { finger, movie, never, sound } from './views-all.js';

function votes({ game, people, who }) {
  const count = {};
  Object.values(game.votes).forEach((id) => { count[id] = (count[id] ?? 0) + 1; });
  return el('ul', { class: 'answers' }, people.filter((p) => count[p.id]).sort((a, b) => count[b.id] - count[a.id])
    .map((p) => el('li', {}, el('span', {}, who(p.id).name), el('span', {}, t(count[p.id] === 1 ? 'vote' : 'votes', { n: num(count[p.id]) })))));
}

function odd(key) {
  return (ctx) => {
    const { game, secret, me, people, who, isHost, send, scores } = ctx;
    const card = () => (key === 'question' ? myCard(game.round, t('yourQuestion'), say(secret.text))
      : myCard(game.round, t(secret.fake ? 'youAre' : 'yourWord'), secret.fake ? t('theImposter') : say(secret.text), t(secret.fake ? 'blendIn' : game.way === 'noWord' ? 'findThem' : 'maybeYou')));
    if (game.phase === 'answer') {
      if (!ctx.waiting) return [lead(t('answerSent'), 'strong')];
      const answer = el('input', { id: 'answer', maxlength: 40, autocomplete: 'off', enterkeyhint: 'done', placeholder: t('yourAnswer'), 'aria-label': t('yourAnswer') });
      return [el('div', { class: 'card' }, el('p', { class: 'kind' }, t('justYou')), big(say(secret.text))),
        el('form', { class: 'answer gap', onsubmit: (event) => { event.preventDefault(); if (answer.value.trim()) send({ kind: 'answer', text: answer.value }); else answer.focus(); } },
          answer, el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'submit' }, t('sendAnswer'))))];
    }
    const said = key === 'question' && [el('div', { class: 'card' }, el('p', { class: 'kind' }, t('theQuestion')), big(say(game.common))),
      el('ul', { class: 'scores gap' }, people.map((p) => el('li', {}, playerEmoji(p.seat), el('span', { class: 'said' }, el('span', {}, p.name), big(game.answers[p.id] ?? '…')))))];
    if (game.phase === 'talk') {
      return [...(said || [card(), el('div', { class: 'gap' }, face(who(game.first), lead(t('goesFirst')))), lead(t('imposterTalk'))]), said && lead(t('questionTalk')),
        el('div', { class: 'gap' }, readyToVote(ctx, people))];
    }
    if (game.phase === 'vote') {
      if (!ctx.waiting) return [lead(t('voteSent'), 'strong')];
      return [big(t(key === 'question' ? 'whoHadOther' : 'whoIsImposter'), 'ask-big'), lead(t('tapVote')), faceButtons(except(people, me), (p) => send({ kind: 'vote', id: p.id })), key !== 'question' && el('div', { class: 'gap' }, card())];
    }
    if (game.phase === 'steal') {
      if (!secret.choices) return [face(who(game.odd), lead(t('wasCaught'), 'strong')), lead(t('theyPick'))];
      return [face(who(me), lead(t('caughtYou'), 'strong')), lead(t('stealHow')), el('div', { class: 'options two' }, secret.choices.map((word, n) => button(say(word), () => send({ kind: 'steal', n }), 'white')))];
    }
    const { name } = who(game.odd);
    return [face(who(game.odd), lead(t(`${key}Was`))), lead(game.stolen ? t('stole', { name }) : game.voted === game.odd ? t('oddCaught') : t('oddEscaped', { name }), 'strong'),
      game.picked && !game.stolen && lead(t('pickedWrong', { name, word: say(game.picked) })), votes(ctx),
      el('dl', { class: 'reveal' }, el('dt', {}, t(`${key}Common`)), el('dd', { class: 'big' }, say(game.common)),
        el('dt', {}, t(`${key}Odd`, { name })), el('dd', { class: 'big' }, game.other ? say(game.other) : t('noWord'))), scores()];
  };
}

// Every phone says when the time is up. The host's comes first, and the others only speak when it does not.
const voteClock = ({ game, isHost, now, send }) => game.ends && talkClock(game.ends, now, () => { if (isHost || now() > game.ends + 3000) send({ kind: 'time' }); });

// Everybody taps this, and the vote starts when all of them are ready.
function readyToVote(ctx, inside) {
  const { game, me, send } = ctx;
  const ready = game.ready.includes(me);
  const names = inside.filter((p) => game.ready.includes(p.id));
  return el('div', { class: 'ready' }, voteClock(ctx), el('div', { class: 'row' }, button(t(ready ? 'notReady' : 'readyVote'), () => send({ kind: 'ready', on: !ready }), ready ? '' : 'solid')),
    el('p', { class: 'note', role: 'status' }, t('readyCount', { n: num(names.length), all: num(inside.length) })), el('div', { class: 'tiny' }, names.map((p) => playerEmoji(p.seat))));
}

// A guess that is half made and the count of questions stay when the page is drawn again.
let picked = {};
function keepPicker({ game, me, send }) {
  const { round, most } = game;
  if (picked.round !== round) picked = { round, picker: guessPicker(most), counter: questionCounter(game.asked[me] ?? 0, (n) => send({ kind: 'asked', n })) };
  return picked;
}
function number(ctx) {
  const { game, secret, me, people, who, waiting, send, scores } = ctx;
  const asked = (id, counts = game.asked) => t(counts[id] === 1 ? 'oneQuestion' : 'someQuestions', { n: num(counts[id]) });
  if (game.phase === 'result') {
    return [lead(t('allNumbers'), 'strong'), el('ul', { class: 'scores' }, people.map((p) => el('li', {}, playerEmoji(p.seat),
      el('span', { class: 'said' }, el('span', { class: 'big' }, `${p.name}: ${num(game.numbers[p.id])}`),
        el('span', {}, [game.guesses[p.id] === null ? t('noGuess') : t('theySaid', { n: num(game.guesses[p.id]) }), pointsText(game.earned[p.id]), asked(p.id), game.bonus[p.id] > 0 && t('fewQuestions', { n: num(game.bonus[p.id]) })].filter(Boolean).join(' · ')))))), el('h2', {}, t('scores')), scores()];
  }
  const others = el('ul', { class: 'numbers' }, except(people, me).map((p) => {
    const count = el('small');
    whileShown(count, () => { const text = asked(p.id, ctx.latest().asked); if (count.textContent !== text) count.textContent = text; });
    return el('li', {}, playerEmoji(p.seat), el('span', { class: 'big' }, num(secret.numbers[p.id])), el('span', {}, p.name), count);
  }));
  const rules = lead(t('othersNumbers', { most: num(game.most) }));
  if (!waiting) return [rules, others, lead(t('guessSent'), 'strong')];
  const { picker, counter } = keepPicker(ctx);
  return [rules, others, counter, el('h2', {}, t('guessNow', { name: who(me).name })),
    el('p', { class: 'note' }, t(game.most === 100 ? 'toHundredPoints' : 'toThousandPoints')), picker.node, go(t('thatsIt'), () => send({ kind: 'guess', n: picker.value() }))];
}

function truth({ game, me, people, waiting, send, scores, won }) {
  if (won) return [scores()];
  const now = people[game.turn];
  const mine = now.id === me && waiting;
  const top = face(now, lead(t(mine ? 'turn' : 'theirTurn')));
  if (game.phase === 'pick') {
    return [top, mine && el('div', { class: 'pair' }, ['T', 'D'].map((what) => el('button', { class: `pick big c-${what === 'T' ? 'blue' : 'orange'}`, type: 'button', onclick: () => send({ kind: 'pick', what }) }, t(what)))),
      !mine && scores()];
  }
  return [top, el('div', { class: 'card', role: 'status' }, el('p', { class: 'kind' }, t(game.what)), big(say(game.card)),
    mine && el('div', { class: 'row' }, button(t('did'), () => send({ kind: 'did' }), 'solid'), button(t('skip'), () => send({ kind: 'skip' })), button(t('another'), () => send({ kind: 'another' }))))];
}

function mission({ game, secret, me, people, isHost, send, scores }) {
  const open = secret.task?.state === 'open' && game.phase === 'play';
  const caught = () => {
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('whoCaughtYou')), faceButtons(except(people, me), (p) => { dialog.close(); send({ kind: 'caught', id: p.id }); }),
      el('div', { class: 'row' }, button(t('close'), () => dialog.close())));
  };
  return [open && myCard(`${game.round}${secret.task.en}`, t('yourMission'), say(secret.task), t('missionHint')),
    open && el('div', { class: 'row gap' }, button(t('didMission'), () => send({ kind: 'did' }), 'solid'), button(t('gotCaught'), caught), button(t('swapIt'), () => send({ kind: 'swap' }))),
    !open && game.phase === 'play' && el('div', { class: 'row gap' }, button(t('newMission'), () => send({ kind: 'again' }), 'solid')),
    game.phase !== 'play' && lead(t('missionsOver'), 'strong'),
    el('ul', { class: 'scores' }, people.map((p) => { const task = game.tasks[p.id]; return el('li', {}, playerEmoji(p.seat), el('span', { class: 'said' }, big(p.name), el('span', {}, t(`${task.state}State`, { mission: task.en ? say(task) : '' })))); })),
    game.phase !== 'play' && el('h2', {}, t('scores')), game.phase !== 'play' && scores(),
    isHost && game.phase === 'play' && el('div', { class: 'row gap' }, button(t('endMissions'), () => send({ kind: 'end' })))];
}

// Tells the host when the moment after a wink is over. The killer's phone and the phone that got the wink both do this.
function tellWhenOver(node, { secret, now, send }) {
  let asked = 0;
  whileShown(node, () => { if (secret.winked && now() >= secret.winked.at && now() > asked + 2000) { asked = now(); send({ kind: 'time' }); } });
}
// Inside the killer's own card, so that a closed card looks the same on every phone.
function winkButton(ctx, inside) {
  const { me, who, secret, send, now } = ctx;
  const pick = () => {
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('winkAtWhom')), faceButtons(except(inside, me), (p) => { dialog.close(); send({ kind: 'wink', id: p.id }); }),
      el('div', { class: 'row' }, button(t('close'), () => dialog.close())));
  };
  const wink = button(t('wink'), pick, 'solid');
  const box = el('div', { class: 'wink' }, secret.winked && el('p', { class: 'strong' }, t('youWinked', { name: who(secret.winked.id).name })), el('div', { class: 'row' }, wink));
  whileShown(wink, () => {
    const seconds = Math.max(0, Math.ceil(((secret.nextWink ?? 0) - now()) / 1000));
    wink.disabled = seconds > 0;
    const text = seconds ? t('winkAgain', { n: num(seconds) }) : t('wink');
    if (wink.textContent !== text) wink.textContent = text;
  });
  return box;
}
// The phone that got the wink shakes once in each round.
let shaken;
function killed({ game, me, who }, note) {
  if (shaken !== game.round) { shaken = game.round; navigator.vibrate?.(300); }
  return face(who(me), lead(t('gotWink'), 'strong'), lead(t(note)));
}

function killer(ctx) {
  const { game, secret, me, people, who, waiting, send, scores } = ctx;
  if (game.phase === 'over') {
    const wink = game.way !== 'mafia';
    const bad = people.filter((p) => ['killer', 'mafia'].includes(game.known[p.id]));
    return [el('div', { class: 'turn', role: 'status' }, el('div', { class: 'crowd' }, bad.map((p) => playerEmoji(p.seat))), big(bad.map((p) => p.name).join(', ')), lead(t(wink ? 'killerWas' : 'mafiaWere'))),
      lead(wink ? t(game.byVote ? 'killerVoted' : game.side === 'mafia' ? 'killerWon' : game.scorers.length ? 'killerCaught' : 'killerSlipped', { name: who(game.scorers[0])?.name }) : t(`${game.side}Won`), 'strong'),
      !wink && el('ul', { class: 'answers' }, people.map((p) => el('li', {}, el('span', {}, p.name), el('span', {}, t(`${game.known[p.id]}Role`))))), scores()];
  }
  const inside = except(people, ...game.out);
  const amOut = game.out.includes(me);
  const about = secret.friends.length ? t('partners', { names: secret.friends.map((id) => who(id).name).join(', ') }) : t(`${secret.role}${game.way === 'mafia' ? 'About' : 'RoomJob'}`);
  const role = myCard(game.round, t('justYou'), t(`${secret.role}Role`), about, secret.role === 'killer' && !amOut ? () => winkButton(ctx, inside) : undefined);
  const outList = game.out.length > 0 && el('p', { class: 'note' }, t('outSoFar', { names: game.out.map((id) => who(id).name).join(', ') }));
  const byWink = game.news?.kind === 'winked' && game.news.id === me;
  const youAreOut = amOut && !byWink && lead(t('youAreOut'), 'strong');
  const news = byWink ? killed(ctx, 'youWereKilled') : game.news && (game.news.id ? face(who(game.news.id), lead(t(`${game.news.kind}News`), 'strong'), game.known[game.news.id] && lead(t(`${game.known[game.news.id]}Was`))) : lead(t(`${game.news.kind}News`), 'strong'));

  if (game.phase === 'wink') {
    if (secret.winked?.id === me) { const node = killed(ctx, 'dieQuietly'); tellWhenOver(node, ctx); return [node]; }
    if (secret.winked) tellWhenOver(role, ctx);
    const accuse = () => {
      const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('whoIsKiller', { name: who(me).name })), faceButtons(except(inside, me), (p) => { dialog.close(); send({ kind: 'accuse', id: p.id }); }),
        el('div', { class: 'row' }, button(t('close'), () => dialog.close())));
    };
    return [news, youAreOut || role, outList, !amOut && el('div', { class: 'row gap' }, button(t('accuse'), accuse)), !amOut && readyToVote(ctx, inside)];
  }
  if (game.phase === 'night') {
    const title = big(t('nightNumber', { n: num(game.night) }), 'ask-big');
    if (amOut) return [news, title, youAreOut, outList];
    const picks = secret.friends.filter((id) => secret.friendPicks[id]).map((id) => el('p', { class: 'strong' }, t('partnerChose', { name: who(id).name, target: who(secret.friendPicks[id]).name })));
    if (!waiting) return [title, secret.picked && lead(t('pickSent', { name: who(secret.picked).name }), 'strong'), ...picks, role];
    const can = inside.filter((p) => (p.id !== me || secret.role === 'doctor') && !secret.friends.includes(p.id));
    return [news, title, el('p', { class: 'kind strong' }, t(`${secret.role}Role`)), lead(t(`${secret.role}Job`)), ...picks, faceButtons(can, (p) => send({ kind: 'pick', id: p.id }))];
  }
  const note = !amOut && secret.note && lead(`${who(secret.note.about).name} ${t(secret.note.mafia ? 'isMafia' : 'notMafia')}`, 'strong secret-note');
  if (game.phase === 'day') return [news, youAreOut, note, !amOut && role, lead(t('dayRules')), !amOut && readyToVote(ctx, inside)];
  return [news, youAreOut, note, lead(t('tapVote')),
    ...(waiting ? [el('h2', {}, t('whoGoes')), faceButtons(except(inside, me), (p) => send({ kind: 'vote', id: p.id })), el('div', { class: 'row gap' }, button(t('nobody'), () => send({ kind: 'vote', id: 'nobody' })))] : [!amOut && lead(t('voteSent'), 'strong')]), !amOut && el('div', { class: 'gap' }, role)];
}

export const VIEWS = { truth, imposter: odd('imposter'), question: odd('question'), number, mission, killer, charades, reverse, forbidden, spin, word, spectrum, lie, finger, movie, sound, never };
