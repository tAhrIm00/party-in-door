import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { award } from '../scores.js';
import { DARES, TRUTHS } from '../content/prompts.js';

const decks = { T: createDeck(TRUTHS, 'truths'), D: createDeck(DARES, 'dares') };
let turn = 0;

export function truth({ needPlayers }) {
  if (store.players.length < 2) return [needPlayers()];
  const body = el('main', { class: 'wrap' });

  function ask() {
    turn %= store.players.length;
    body.replaceChildren(
      el('div', { class: 'turn', role: 'status' }, playerEmoji(turn), el('p', {}, t('turn')), el('p', { class: 'big' }, store.players[turn])),
      el('div', { class: 'pair' },
        el('button', { class: 'pick big c-blue', type: 'button', onclick: () => show('T') }, t('T')),
        el('button', { class: 'pick big c-orange', type: 'button', onclick: () => show('D') }, t('D'))));
  }
  function show(kind) {
    const prompt = el('p', { class: 'big' }, decks[kind]()[store.lang]);
    const move = () => { turn += 1; ask(); body.querySelector('.pick').focus(); };
    const did = el('button', { class: 'btn solid', type: 'button', onclick: () => { award('truth', store.players[turn]); move(); } }, t('did'));
    body.replaceChildren(
      el('div', { class: 'turn' }, playerEmoji(turn), el('p', { class: 'big' }, store.players[turn])),
      el('div', { class: 'card', role: 'status' }, el('p', { class: 'kind' }, t(kind)), prompt,
        el('div', { class: 'row' }, did,
          el('button', { class: 'btn', type: 'button', onclick: move }, t('skip')),
          el('button', { class: 'btn', type: 'button', onclick: () => { prompt.textContent = decks[kind]()[store.lang]; } }, t('another')))));
    did.focus({ preventScroll: true });
  }
  ask();
  return [body];
}
