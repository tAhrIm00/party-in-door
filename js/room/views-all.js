// What one phone shows in the room games where everybody plays at the same time. views.js explains ctx.
import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { playerEmoji } from '../emoji.js';
import { pointsText } from '../scores.js';
import { playFile } from '../sound.js';
import { big, button, go, lead, say } from './parts.js';
import { timed } from './views-turns.js';

// When each pick was first drawn here, so that drawing the page again does not hide the answer again.
const started = new Map();
const WAIT_MS = 1600;

export function finger({ game, me, people, who, waiting, send, scores, won }) {
  if (won) return [scores()];
  if (game.phase === 'in') {
    return [lead(t('fingerRoom')), waiting ? el('button', { class: 'touch big c-orange', type: 'button', onclick: () => send({ kind: 'in' }) }, t('imIn')) : lead(t('youreIn'), 'strong center'),
      el('ul', { class: `people${people.length > 6 ? ' many' : ''}` }, people.map((p) => el('li', { class: game.inside[p.id] ? 'inside' : 'away' }, playerEmoji(p.seat), el('span', { class: 'big' }, p.name)))), scores()];
  }
  const key = `${game.round} ${game.n}`;
  if (!started.has(key)) started.set(key, Date.now());
  const rest = Math.max(0, WAIT_MS - (Date.now() - started.get(key)));
  const picked = who(game.picked);
  return [rest > 0 && el('div', { class: 'crowd shuffle', style: `animation-delay:${rest}ms` }, people.map((p) => playerEmoji(p.seat))),
    el('div', { class: 'later', style: `animation-delay:${rest}ms` }, el('div', { class: 'turn', role: 'status' }, playerEmoji(picked.seat, 'shock'), big(picked.id === me ? t('itsYou') : picked.name)),
      el('div', { class: 'card' }, el('p', { class: 'kind' }, t('D')), big(say(game.card)),
        waiting && el('div', { class: 'row' }, button(t('did'), () => send({ kind: 'did' }), 'solid'), button(t('skip'), () => send({ kind: 'skip' })), button(t('newDare'), () => send({ kind: 'another' })))),
      !waiting && el('p', { class: 'note center' }, t('theyDo', { name: picked.name })))];
}

// Guess the movie and guess the sound: `clue` draws what the players see or hear, `next` names the button for a new one.
const quiz = (clue, question, next) => ({ game, secret, people, isHost, waiting, send, scores, won }) => {
  if (game.phase === 'guess') {
    return [clue(game), lead(t(question), 'strong'), el('div', { class: 'options two' }, game.options.map((option, i) => (waiting ? button(say(option), () => send({ kind: 'choose', i }), 'white')
      : el('p', { class: i === secret.choice ? 'mark' : '' }, say(option))))),
    waiting ? el('div', { class: 'row gap' }, button(t('noIdea'), () => send({ kind: 'choose', i: -1 }))) : lead(t('answerSent'), 'strong gap')];
  }
  const best = people.find((p) => game.earned[p.id] === 2);
  return [clue(game), el('div', { class: 'options two' }, game.options.map((option, i) => el('div', { class: i === game.right ? 'mark' : '' }, el('p', {}, say(option)), el('div', { class: 'tiny' }, people.filter((p) => game.picks[p.id] === i).map((p) => playerEmoji(p.seat)))))),
    lead(best ? t('firstRight', { name: best.name, points: pointsText(2) }) : t('nobodyRight'), 'strong gap'), scores(), !won && (isHost ? go(t(next), () => send({ kind: 'next' })) : el('p', { class: 'note' }, t('hostGoesOn')))];
};
export const movie = quiz((game) => el('div', { class: 'card clue' }, el('p', { class: 'kind' }, t(`pack_${game.pack}`)), el('p', { class: 'emojis' }, game.clue)), 'whichFilm', 'nextMovie');

const hear = quiz((game) => el('div', { class: 'card clue' }, el('p', { class: 'kind' }, t('listen')), el('div', { class: 'row' }, button(t('playSound'), () => playFile(game.clue), 'solid big-play'))), 'whatSound', 'nextSound');
const make = timed('make');
export const sound = (ctx) => (ctx.game.way === 'make' ? make : hear)(ctx);

export function never({ game, me, people, isHost, waiting, send, won }) {
  const card = el('div', { class: 'card' }, el('p', { class: 'kind' }, t('neverStart')), big(say(game.card)));
  const list = (more) => el('ul', { class: 'scores gap' }, people.map((p) => el('li', { class: game.left[p.id] ? '' : 'away' }, playerEmoji(p.seat), el('span', { class: 'said' }, big(p.name), more?.(p)), el('span', { class: 'big' }, num(game.left[p.id])))));
  if (game.phase === 'told') {
    const told = (p) => (game.said[p.id] === undefined ? null : el('span', {}, t(game.said[p.id] ? 'hasDone' : 'hasNot')));
    return [card, el('h2', {}, t('fingersLeft')), list(told), !won && (isHost ? go(t('nextOne'), () => send({ kind: 'next' })) : el('p', { class: 'note' }, t('hostGoesOn')))];
  }
  const out = !game.left[me];
  return [card, waiting ? el('div', { class: 'pair gap' }, button(t('iHave'), () => send({ kind: 'say', done: true }), 'solid'), button(t('iHavent'), () => send({ kind: 'say', done: false })))
    : lead(t(out ? 'noFingers' : 'answerSent'), 'strong gap'), el('h2', {}, t('fingersLeft')), list()];
}
