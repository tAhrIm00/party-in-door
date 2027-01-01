// What one phone shows in the room games where one player is busy and the others wait or answer. views.js explains ctx.
import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { bottleAngle, createDeck, wheelAngle } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { pointsText } from '../scores.js';
import { play } from '../sound.js';
import { scaleLine, scaleSlider } from '../scale.js';
import { SPIN_MS, bottleScene, turnTo, wheelScene } from '../games/spin.js';
import { WHEEL } from '../content/prompts.js';
import { TOPICS } from '../content/ideas.js';
import { lieText } from '../games/lie.js';
import { bannedToo, callList } from '../games/round.js';
import { big, button, face, go, lead, say, whileShown } from './parts.js';

// Charades, reverse charades, forbidden words and making sounds. `id` starts the names of their texts.
export const timed = (id) => ({ game, secret, me, people, who, waiting, send, scores, now, won }) => {
  const busy = people[game.turn];
  const mine = busy.id === me;
  // What happened to each word, with the words that were not allowed.
  const wordsIn = (done) => el('ul', { class: 'answers' }, done.map((d) => el('li', { class: d.what }, bannedToo(d.item), el('span', {}, t(`${d.what}Flash`)))));
  if (game.phase === 'check') {
    if (!waiting) return [face(busy, lead(t(mine ? 'theyCheck' : 'checkSent'), 'strong')), wordsIn(game.done)];
    const list = callList(game.done.map((d) => d.item), game.done.map((d) => d.what === 'got'));
    return [face(busy, lead(t('didTheyCheat', { name: busy.name }), 'strong')), lead(t('tapCheats')), el('p', { class: 'note' }, t('mostAgree')), list.node, go(t('checked'), () => send({ kind: 'check', calls: list.called() }))];
  }
  if (game.phase === 'ready') {
    const { last } = game;
    const slips = last?.done.filter((d) => ['slip', 'called'].includes(d.what)).length;
    const before = last && [won ? null : face(who(last.who), lead(t('right', { n: num(last.done.filter((d) => d.what === 'got').length) }), 'strong')), slips > 0 && lead(t('slips', { n: num(slips) }), 'center'), scores(),
      last.done.length > 0 && el('details', { open: id === 'forbidden' }, el('summary', {}, t('seeWords')), wordsIn(last.done))];
    if (won) return before;
    return [...(before ?? []), el('div', { class: before ? 'gap' : '' }, face(busy, lead(t(mine ? 'turn' : 'upNext')))), lead(t(mine ? `${id}Do` : `${id}Watch`, { name: busy.name })),
      waiting && go(t('start'), () => send({ kind: 'start' }))];
  }
  const clock = el('p', { class: 'clock big', role: 'timer' });
  const { item } = secret;
  const begins = game.ends - game.seconds * 1000;
  const left = () => Math.ceil((game.ends - now()) / 1000);
  let last;
  if (item) {
    const text = big('');
    const banned = item[`${store.lang}Banned`];
    const list = el('div');
    const buttons = ['pass', banned && 'slip', 'got'].filter(Boolean).map((what) => button(t(what), () => {
      buttons.forEach((b) => { b.disabled = true; });
      play(what);
      send({ kind: 'answer', what, n: game.n });
    }, what === 'got' ? 'solid' : ''));
    let open;
    let asked = 0;
    whileShown(clock, () => {
      const ready = now() >= begins;
      if (ready !== open) {
        open = ready;
        text.textContent = ready ? say(item) : '';
        list.replaceChildren(...(ready && banned ? [el('ul', { class: 'banned' }, banned.map((w) => el('li', {}, w)))] : []));
        buttons.forEach((b) => { b.disabled = !ready; });
      }
      const seconds = Math.max(0, ready ? left() : Math.ceil((begins - now()) / 1000));
      if (seconds !== last) { if (last !== undefined && (!ready || seconds <= 5)) play(seconds ? 'tick' : 'end'); last = seconds; clock.textContent = num(ready ? seconds : Math.min(3, seconds)); }
      // Asks again if the first message got lost.
      if (now() >= game.ends && now() > asked + 2000) { asked = now(); send({ kind: 'time' }); }
    });
    return [el('div', { class: 'round-top' }, clock, button(t('endRound'), () => send({ kind: 'stop' }), 'small')), lead(t(mine ? `${id}Note` : 'reverseActs', { name: busy.name }), 'strong'),
      el('div', { class: 'card random' }, text, list), el('div', { class: 'row gap' }, buttons)];
  }
  let asked = 0;
  whileShown(clock, () => {
    const seconds = Math.max(0, now() < begins ? game.seconds : left());
    if (seconds !== last) { last = seconds; clock.textContent = num(seconds); }
    // This phone ends the round only when the busy player's phone does not.
    if (now() > game.ends + 3000 && now() > asked + 2000) { asked = now(); send({ kind: 'time' }); }
  });
  return [el('div', { class: 'center' }, clock), face(busy, lead(t(mine ? `${id}You` : `${id}Now`), 'strong')), el('p', { class: 'big center tally' }, t('right', { n: num(game.got) }))];
};
export const charades = timed('act');
export const reverse = timed('reverse');
export const forbidden = timed('forbidden');

// When each spin was first drawn here, so that drawing the page again does not start it again.
const started = new Map();
export function spin({ game, me, people, waiting, send, scores, won }) {
  if (won) return [scores()];
  const bottle = game.way === 'bottle';
  const labels = game.wheel ?? WHEEL[store.lang];
  const busy = people[game.turn];
  const { node, part, seats } = bottle ? bottleScene(people) : wheelScene(labels);
  if (game.phase === 'spin') {
    return [face(busy, lead(t(waiting ? 'turn' : 'theirSpin'))), node, waiting && go(t('spinNow'), () => send({ kind: 'spin' }))];
  }
  const key = `${game.round} ${game.spins}`;
  if (!started.has(key)) started.set(key, Date.now());
  const past = Date.now() - started.get(key);
  turnTo(part, bottle ? bottleAngle(0, game.at, people.length) : wheelAngle(0, game.at, labels.length), past < 300);
  const doer = bottle ? people[game.at] : busy;
  seats?.[game.at].classList.add('win');
  const later = el('div', { class: 'later', style: `animation-delay:${Math.max(0, SPIN_MS - past)}ms` },
    big(bottle ? (doer.id === me ? t('itsYou') : doer.name) : labels[game.at], 'result'),
    bottle && el('div', { class: 'card' }, el('p', { class: 'kind' }, t('dareNamed', { name: doer.name })), big(say(game.card))),
    waiting ? el('div', { class: 'row gap' }, button(t('did'), () => send({ kind: 'did' }), 'solid'), button(t('skip'), () => send({ kind: 'skip' })), bottle && button(t('newDare'), () => send({ kind: 'another' })))
      : el('p', { class: 'note center' }, t('theyDo', { name: doer.name })));
  return [node, later];
}

export function word({ game, secret, me, people, send }) {
  const item = game.item ?? secret.item;
  const busy = people[game.turn];
  const next = () => send({ kind: 'next', n: game.n });
  if (game.way === 'oneSees' && !item) return [face(busy, lead(t('seesWord'))), lead(t('guessWord'), 'center')];
  return [game.way === 'oneSees' && lead(t('onlyYouSee'), 'strong'), el('div', { class: 'card random', role: 'status' }, el('p', { class: 'kind' }, t(`pack_${item.pack}`)), big(say(item))),
    game.way === 'allSee' ? el('div', { class: 'row gap' }, button(t('newWord'), next, 'solid')) : busy.id === me && go(t('passWord'), next)];
}

export function spectrum(ctx) {
  const { game, secret, me, people, who, waiting, send, scores, won } = ctx;
  const giver = people[game.turn];
  const mine = giver.id === me;
  if (game.phase === 'guess') {
    const clue = el('div', { class: 'card' }, el('p', { class: 'kind' }, t('clueFrom', { name: giver.name })), big(game.clue));
    if (mine) return [clue, scaleLine(secret.scale, { target: secret.target }), lead(t('keepQuiet'))];
    if (!waiting) return [clue, scaleLine(game.scale, { marks: [{ seat: who(me).seat, n: secret.guess ?? 50 }] }), lead(t('guessSent'), 'strong')];
    const slider = scaleSlider(game.scale);
    return [clue, slider.node, lead(t('slideTo')), go(t('thatsIt'), () => send({ kind: 'guess', n: slider.value() }))];
  }
  const { last } = game;
  const before = last ? [el('div', { class: 'card' }, el('p', { class: 'kind' }, t('clueFrom', { name: who(last.who).name })), big(last.clue)),
    scaleLine(last.scale, { target: last.target, marks: Object.entries(last.guesses).map(([id, n]) => ({ seat: who(id).seat, n })) }),
    lead(people.filter((p) => last.earned[p.id]).map((p) => `${p.name} +${num(last.earned[p.id])}`).join(' · ') || t('allFar'), 'strong center'), scores()] : [];
  if (won) return before;
  if (!waiting) return [...before, el('div', { class: before.length ? 'gap' : '' }, face(giver, lead(t('thinksClue'))))];
  const clue = el('input', { id: 'clue', maxlength: 40, autocomplete: 'off', enterkeyhint: 'done', placeholder: t('yourClue'), 'aria-label': t('yourClue') });
  return [...before, el('div', { class: before.length ? 'gap' : '' }, face(giver, lead(t('turn')))), lead(t('spectrumRoom')), scaleLine(secret.scale, { target: secret.target }),
    el('form', { class: 'answer gap', onsubmit: (event) => { event.preventDefault(); if (clue.value.trim()) send({ kind: 'clue', text: clue.value }); else clue.focus(); } }, clue,
      el('div', { class: 'row gap' }, el('button', { class: 'btn solid', type: 'submit' }, t('sendClue')), button(t('otherScale'), () => send({ kind: 'swap' }))))];
}

const dealTopic = createDeck(TOPICS, 'topics');
export function lie({ game, secret, me, people, who, waiting, send, scores, won }) {
  const teller = people[game.turn];
  const tell = lieText(game.way);
  if (game.phase === 'vote') {
    const lines = (tap) => el('div', { class: 'options' }, game.lines.map((line, n) => (tap ? button(line, () => send({ kind: 'vote', n }), 'white') : el('p', { class: n === secret.vote ? 'mark' : '' }, line))));
    const top = face(teller, lead(tell(teller.id === me ? 'theyVote' : 'whichLie')));
    return waiting ? [top, lines(true)] : [top, lines(false), teller.id !== me && lead(t('voteSent'), 'strong')];
  }
  const { last } = game;
  const before = last ? [face(who(last.who), lead(tell('lieWas'))),
    el('div', { class: 'options' }, last.lines.map((line, n) => el('div', { class: n === last.lie ? 'mark' : '' }, el('p', {}, line), el('div', { class: 'tiny' }, people.filter((p) => last.votes[p.id] === n).map((p) => playerEmoji(p.seat)))))),
    lead(last.fooled ? t('fooled', { name: who(last.who).name, points: pointsText(last.fooled) }) : tell('fooledNobody', { name: who(last.who).name }), 'strong'), scores()] : [];
  if (won) return before;
  if (!waiting) return [...before, el('div', { class: before.length ? 'gap' : '' }, face(teller, lead(tell('writesLie'))))];
  let wrong;
  const note = el('p', { class: 'note', role: 'status' });
  const rows = [0, 1, 2].map((n) => {
    const input = el('input', { id: `line-${n}`, maxlength: 80, autocomplete: 'off', placeholder: t('sentence', { n: num(n + 1) }), 'aria-label': t('sentence', { n: num(n + 1) }) });
    const mark = el('button', { class: 'btn small', type: 'button', 'aria-pressed': 'false', onclick: () => { wrong = n; rows.forEach((row, i) => row.mark.setAttribute('aria-pressed', i === n)); } }, tell('theLie'));
    return { input, mark };
  });
  const topic = el('span', {}, say(dealTopic()));
  const submit = (event) => {
    event.preventDefault();
    const empty = rows.find(({ input }) => !input.value.trim());
    if (empty) { note.textContent = t('needThree'); empty.input.focus(); return; }
    if (wrong === undefined) { note.textContent = tell('needLie'); return; }
    send({ kind: 'tell', lines: rows.map(({ input }) => input.value), lie: wrong });
  };
  return [...before, el('div', { class: before.length ? 'gap' : '' }, face(teller, lead(t('turn')))), lead(tell('lieRoom')),
    el('p', { class: 'idea' }, `${t('idea')} `, topic, ' ', button(t('another'), () => { topic.textContent = say(dealTopic()); }, 'small')),
    el('form', { class: 'answer lines gap', onsubmit: submit }, rows.map(({ input, mark }) => el('div', {}, input, mark)), note, el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'submit' }, t('sendThem'))))];
}
