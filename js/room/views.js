// What one phone shows for each room game. Every view gets:
//   game: what everybody may see.  secret: what only this player may see.  me: this player's id
//   people: [{ id, name, seat }] in this round.  who(id): one of them.  isHost
//   send(move): tells the host's phone.  scores(): the points so far
import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { faceButtons, pointsText } from '../scores.js';

const say = (text) => text[store.lang];
const big = (text, more = '') => el('p', { class: `big ${more}` }, text);
const lead = (text, more = '') => el('p', { class: `lead ${more}` }, text);
const button = (text, onclick, style = '') => el('button', { class: `btn ${style}`, type: 'button', onclick }, text);
const go = (text, onclick) => el('div', { class: 'sticky' }, button(text, onclick, 'solid go'));
const face = (person, ...below) => el('div', { class: 'turn', role: 'status' }, playerEmoji(person.seat), big(person.name), ...below);
const except = (people, ...ids) => people.filter((p) => !ids.includes(p.id));

// A private card starts closed, so nobody reads it over a shoulder. It stays open on this phone until it is closed.
let openCard;
function myCard(key, kind, text, note) {
  const box = el('div', { class: 'card mine' });
  const draw = () => {
    const open = openCard === key;
    const flip = button(t(open ? 'hideIt' : 'showCard'), () => { openCard = open ? null : key; draw(); }, open ? '' : 'solid');
    box.replaceChildren(...[el('p', { class: 'kind' }, open ? kind : t('justYou')), open && big(text), open && note && el('p', {}, note), el('div', { class: 'row' }, flip)].filter(Boolean));
  };
  draw();
  return box;
}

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
        isHost ? go(t('voteNow'), () => send({ kind: 'voteNow' })) : el('p', { class: 'note' }, t('hostStartsVote'))];
    }
    if (game.phase === 'vote') {
      if (!ctx.waiting) return [lead(t('voteSent'), 'strong')];
      return [big(t(key === 'question' ? 'whoHadOther' : 'whoIsImposter'), 'ask-big'), lead(t('tapVote')), faceButtons(except(people, me), (p) => send({ kind: 'vote', id: p.id })), key !== 'question' && el('div', { class: 'gap' }, card())];
    }
    const { name } = who(game.odd);
    return [face(who(game.odd), lead(t(`${key}Was`))), lead(game.voted === game.odd ? t('oddCaught') : t('oddEscaped', { name }), 'strong'), votes(ctx),
      el('dl', { class: 'reveal' }, el('dt', {}, t(`${key}Common`)), el('dd', { class: 'big' }, say(game.common)),
        el('dt', {}, t(`${key}Odd`, { name })), el('dd', { class: 'big' }, game.other ? say(game.other) : t('noWord'))), scores()];
  };
}

function number({ game, secret, me, people, who, waiting, send, scores }) {
  if (game.phase === 'result') {
    return [lead(t('allNumbers'), 'strong'), el('ul', { class: 'scores' }, people.map((p) => el('li', {}, playerEmoji(p.seat),
      el('span', { class: 'said' }, el('span', { class: 'big' }, `${p.name}: ${num(game.numbers[p.id])}`),
        el('span', {}, [game.guesses[p.id] === null ? t('noGuess') : t('theySaid', { n: num(game.guesses[p.id]) }), pointsText(game.earned[p.id])].join(' · ')))))), el('h2', {}, t('scores')), scores()];
  }
  const others = el('ul', { class: 'numbers' }, except(people, me).map((p) => el('li', {}, playerEmoji(p.seat), el('span', { class: 'big' }, num(secret.numbers[p.id])), el('span', {}, p.name))));
  const shown = el('output', { class: 'big' }, num(50));
  const slider = el('input', { type: 'range', min: 1, max: 100, value: 50, 'aria-label': t('yourGuess'), oninput: () => { shown.textContent = num(slider.valueAsNumber); } });
  const nudge = (by) => el('button', { class: 'btn', type: 'button', 'aria-label': num(by), onclick: () => { slider.valueAsNumber += by; shown.textContent = num(slider.valueAsNumber); } }, by > 0 ? '+' : '−');
  return [lead(t('othersNumbers')), others, ...(waiting
    ? [el('h2', {}, t('guessNow', { name: who(me).name })), el('p', { class: 'note' }, t('numberPoints')), el('div', { class: 'guess' }, shown, el('div', { class: 'slide' }, nudge(-1), slider, nudge(1))), go(t('thatsIt'), () => send({ kind: 'guess', n: slider.valueAsNumber }))]
    : [lead(t('guessSent'), 'strong')])];
}

function truth({ game, me, people, waiting, send, scores }) {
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

function killer(ctx) {
  const { game, secret, me, people, who, waiting, send, scores } = ctx;
  const inside = except(people, ...game.out);
  const amOut = game.out.includes(me);
  const role = myCard(game.round, t('justYou'), t(`${secret.role}Role`), secret.friends.length ? t('partners', { names: secret.friends.map((id) => who(id).name).join(', ') }) : t(`${secret.role}${game.way === 'mafia' ? 'About' : 'Job'}`));
  const outList = game.out.length > 0 && el('p', { class: 'note' }, t('outSoFar', { names: game.out.map((id) => who(id).name).join(', ') }));
  const youAreOut = amOut && lead(t('youAreOut'), 'strong');
  const news = game.news && (game.news.id ? face(who(game.news.id), lead(t(`${game.news.kind}News`), 'strong'), game.known[game.news.id] && lead(t(`${game.known[game.news.id]}Was`))) : lead(t(`${game.news.kind}News`), 'strong'));

  if (game.phase === 'over') {
    const wink = game.way !== 'mafia';
    const bad = people.filter((p) => ['killer', 'mafia'].includes(game.known[p.id]));
    return [el('div', { class: 'turn', role: 'status' }, el('div', { class: 'crowd' }, bad.map((p) => playerEmoji(p.seat))), big(bad.map((p) => p.name).join(', ')), lead(t(wink ? 'killerWas' : 'mafiaWere'))),
      lead(wink ? t(game.side === 'mafia' ? 'killerWon' : game.scorers.length ? 'killerCaught' : 'killerSlipped', { name: who(game.scorers[0])?.name }) : t(`${game.side}Won`), 'strong'),
      !wink && el('ul', { class: 'answers' }, people.map((p) => el('li', {}, el('span', {}, p.name), el('span', {}, t(`${game.known[p.id]}Role`))))), scores()];
  }
  if (game.phase === 'wink') {
    const accuse = () => {
      const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('whoIsKiller', { name: who(me).name })), faceButtons(except(inside, me), (p) => { dialog.close(); send({ kind: 'accuse', id: p.id }); }),
        el('div', { class: 'row' }, button(t('close'), () => dialog.close())));
    };
    return [news, youAreOut || role, outList, !amOut && el('div', { class: 'row gap' }, button(t('iAmOut'), () => send({ kind: 'out' })), button(t('accuse'), accuse, 'solid'))];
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
  return [news, youAreOut, note, !amOut && role, lead(t('dayRules')),
    ...(waiting ? [el('h2', {}, t('whoGoes')), faceButtons(except(inside, me), (p) => send({ kind: 'vote', id: p.id })), el('div', { class: 'row gap' }, button(t('nobody'), () => send({ kind: 'vote', id: 'nobody' })))] : [!amOut && lead(t('voteSent'), 'strong')])];
}

export const VIEWS = { truth, imposter: odd('imposter'), question: odd('question'), number, mission, killer };
