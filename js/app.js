import { el, icon } from './dom.js';
import { t, num } from './i18n.js';
import { store, save, addPlayer, MAX_NAME } from './store.js';
import { finger } from './games/finger.js';
import { truth } from './games/truth.js';
import { spin } from './games/spin.js';
import { playerEmoji } from './emoji.js';

// To add a game: write js/games/<name>.js, add its texts to i18n.js, and list it here.
const GAMES = [
  { id: 'finger-picker', key: 'finger', color: 'orange', icon: 'finger', screen: finger, fill: true },
  { id: 'truth-or-dare', key: 'truth', color: 'blue', icon: 'truth', screen: truth },
  { id: 'spin', key: 'spin', color: 'yellow', icon: 'spin', screen: spin },
];

const root = document.getElementById('app');
let leave = [];
let returnTo = '';

const go = (id) => { location.hash = id; };

function langButton() {
  const next = store.lang === 'en' ? 'bn' : 'en';
  return el('button', { class: 'btn small', type: 'button', lang: next, onclick: () => { store.lang = next; save(); render(); } }, t('other'));
}
function bar(title) {
  return el('header', { class: 'bar' },
    el('button', { class: 'back', type: 'button', 'aria-label': t('back'), onclick: () => go('games') }, icon('back', 28)),
    el('h1', { tabindex: -1 }, title), langButton());
}
function needPlayers() {
  return el('main', { class: 'wrap' }, el('div', { class: 'card' }, el('p', { class: 'big' }, t('needTwo')),
    el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: () => { returnTo = location.hash.slice(1); go('players'); } }, t('addPlayers')))));
}

function home() {
  return el('div', { class: 'home' },
    el('header', { class: 'bar' }, el('h1', { class: 'big', tabindex: -1 }, 'PartyInDoor'),
      el('button', { class: 'btn small manage', type: 'button', onclick: () => { returnTo = 'games'; go('players'); } }, store.players.length ? `${t('players')} ${num(store.players.length)}` : t('addPlayers')), langButton()),
    el('ul', { class: 'deck' }, GAMES.map((game) => el('li', {},
      el('button', { class: `game c-${game.color}`, type: 'button', onclick: () => go(game.id) },
        el('span', {}, el('span', { class: 'name big' }, t(game.key)), el('span', { class: 'how' }, t(`${game.key}How`))), icon(game.icon))))),
    el('p', { class: 'soon' }, t('soon')));
}

function players() {
  const list = el('ul', { class: 'players' });
  const note = el('p', { class: 'note', role: 'status' });
  const input = el('input', { id: 'player-name', maxlength: MAX_NAME, autocomplete: 'off', enterkeyhint: 'done', placeholder: t('name'), 'aria-label': t('name') });
  const draw = () => list.replaceChildren(...store.players.map((name, i) => el('li', {}, playerEmoji(i), el('span', { class: 'who big' }, name),
    el('button', { class: 'btn small', type: 'button', 'aria-label': `${t('remove')} ${name}`, onclick: () => { store.players.splice(i, 1); save(); draw(); input.focus(); } }, t('remove')))));
  draw();
  return el('div', {}, bar(t('whoPlays')), el('main', { class: 'wrap' },
    el('form', { class: 'add', onsubmit: (e) => {
      e.preventDefault();
      const outcome = addPlayer(input.value);
      note.textContent = outcome === 'added' ? '' : t(outcome);
      if (outcome === 'added') { input.value = ''; draw(); }
      input.focus();
    } }, input, el('button', { class: 'btn solid', type: 'submit' }, t('add'))),
    note, list, el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => go(returnTo || 'games') }, t('done')))));
}

function render() {
  leave.forEach((fn) => fn());
  leave = [];
  document.documentElement.lang = store.lang;
  const id = location.hash.slice(1);
  const game = GAMES.find((g) => g.id === id);
  if (game) {
    const parts = game.screen({ onLeave: (fn) => leave.push(fn), needPlayers, rerender: render });
    root.replaceChildren(el('div', { class: game.fill ? `fill c-${game.color}` : '' }, bar(t(game.key)), ...parts.filter(Boolean)));
  } else root.replaceChildren(id === 'players' ? players() : home());
}

addEventListener('hashchange', () => {
  render();
  scrollTo(0, 0);
  root.querySelector('h1').focus({ preventScroll: true });
});
render();
