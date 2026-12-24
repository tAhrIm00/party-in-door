import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck } from '../random.js';
import { face, avatar } from '../face.js';
import { DARES, TRUTHS } from '../content/prompts.js';

const decks = { T: createDeck(TRUTHS), D: createDeck(DARES) };
let turn = 0;

export function truth({ needPlayers }) {
  if (store.players.length < 2) return [needPlayers()];
  const body = el('main', { class: 'wrap' });

  function ask() {
    turn %= store.players.length;
    body.replaceChildren(
      el('div', { class: 'turn', role: 'status' }, avatar(turn), el('p', {}, t('turn')), el('p', { class: 'big' }, store.players[turn])),
      el('div', { class: 'pair' },
        el('button', { class: 'pick big c-blue', type: 'button', onclick: () => show('T') }, face('shy'), t('T')),
        el('button', { class: 'pick big c-orange', type: 'button', onclick: () => show('D') }, face('sly'), t('D'))));
  }
  function show(kind) {
    const prompt = el('p', { class: 'big' }, decks[kind]()[store.lang]);
    const next = el('button', { class: 'btn solid', type: 'button', onclick: () => { turn += 1; ask(); body.querySelector('.pick').focus(); } }, t('next'));
    body.replaceChildren(
      el('div', { class: 'turn' }, avatar(turn, kind === 'T' ? 'shy' : 'wow'), el('p', { class: 'big' }, store.players[turn])),
      el('div', { class: 'card', role: 'status' }, el('p', { class: 'kind' }, t(kind)), prompt,
        el('div', { class: 'row' }, next,
          el('button', { class: 'btn', type: 'button', onclick: () => { prompt.textContent = decks[kind]()[store.lang]; } }, t('another')))));
    next.focus({ preventScroll: true });
  }
  ask();
  return [body];
}
