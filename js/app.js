import { el, icon } from './dom.js';
import { t, num } from './i18n.js';
import { store, save, addPlayer, MAX_NAME } from './store.js';
import { finger } from './games/finger.js';
import { truth } from './games/truth.js';
import { spin } from './games/spin.js';
import { charades, reverse, forbidden } from './games/round.js';
import { movie } from './games/movie.js';
import { word } from './games/word.js';
import { imposter, question } from './games/odd.js';
import { number } from './games/number.js';
import { mission } from './games/mission.js';
import { killer } from './games/killer.js';
import { never } from './games/never.js';
import { lie } from './games/lie.js';
import { spectrum } from './games/spectrum.js';
import { sound } from './games/sound.js';
import { playerEmoji } from './emoji.js';
import { goalButton, keepsScore, openScores, watchGoal } from './scores.js';
import { loadFresh } from './fresh.js';
import { ROOM_GAMES, entryPage, homeBar, phonePicker, roomPage, roomsWork } from './room/room.js';

// To add a game: write js/games/<name>.js, add its texts to i18n.js, and list it here.
// `scores` shows the trophy button; points are added inside each game.
const GAMES = [
  { id: 'finger-picker', key: 'finger', color: 'orange', screen: finger, fill: true, scores: true },
  { id: 'truth-or-dare', key: 'truth', color: 'blue', screen: truth, scores: true },
  { id: 'charades', key: 'charades', color: 'yellow', screen: charades, scores: true },
  { id: 'reverse-charades', key: 'reverse', color: 'pink', screen: reverse, scores: true },
  { id: 'forbidden-words', key: 'forbidden', color: 'green', screen: forbidden, scores: true },
  { id: 'guess-the-movie', key: 'movie', color: 'orange', screen: movie, scores: true },
  { id: 'random-word', key: 'word', color: 'blue', screen: word },
  { id: 'spin', key: 'spin', color: 'yellow', screen: spin, scores: true },
  { id: 'imposter', key: 'imposter', color: 'green', screen: imposter, scores: true },
  { id: 'odd-question-out', key: 'question', color: 'orange', screen: question, scores: true },
  { id: 'number-on-your-head', key: 'number', color: 'blue', screen: number, scores: true },
  { id: 'secret-mission', key: 'mission', color: 'orange', screen: mission, scores: true },
  { id: 'never-have-i-ever', key: 'never', color: 'pink', screen: never, scores: true },
  { id: 'two-truths-and-a-lie', key: 'lie', color: 'yellow', screen: lie, scores: true },
  { id: 'guess-the-spectrum', key: 'spectrum', color: 'blue', screen: spectrum, scores: true },
  { id: 'guess-the-sound', key: 'sound', color: 'orange', screen: sound, scores: true },
  { id: 'find-the-killer', key: 'killer', color: 'green', screen: killer, scores: true },
];

const root = document.getElementById('app');
let leave = [];
let returnTo = '';

const go = (id) => { location.hash = id; };

function langButton() {
  const next = store.lang === 'en' ? 'bn' : 'en';
  return el('button', { class: 'btn small', type: 'button', lang: next, onclick: () => { store.lang = next; save(); render(); } }, t('other'));
}
const addPlayers = () => { returnTo = location.hash.slice(1); go('players'); };
function bar(title, showScores) {
  return el('header', { class: 'bar' },
    el('button', { class: 'back', type: 'button', 'aria-label': t('back'), onclick: () => go('games') }, icon('back', 28)),
    el('h1', { tabindex: -1 }, title),
    showScores && el('button', { class: 'btn small trophy', type: 'button', 'aria-label': t('scores'), onclick: showScores }, icon('scores', 24)), langButton());
}
function needPlayers(least = 2) {
  return el('main', { class: 'wrap' }, el('div', { class: 'card' }, el('p', { class: 'big' }, t('needPlayers', { n: num(least) })),
    el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: addPlayers }, t('addPlayers')))));
}

function home() {
  return el('div', { class: 'home' },
    el('header', { class: 'bar' }, el('h1', { class: 'big', tabindex: -1 }, 'PartyInDoor'),
      el('button', { class: 'btn small manage', type: 'button', onclick: () => { returnTo = 'games'; go('players'); } }, store.players.length ? `${t('players')} ${num(store.players.length)}` : t('addPlayers')), langButton()),
    el('ul', { class: 'deck' }, GAMES.map((game) => el('li', {},
      el('button', { class: `game c-${game.color}`, type: 'button', onclick: () => go(game.id) },
        el('span', {}, el('span', { class: 'name big' }, t(game.key)), el('span', { class: 'how' }, t(`${game.key}How`))), icon(game.key))))),
    roomsWork && homeBar());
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
  const [id, code] = location.hash.slice(1).split('/');
  const onLeave = (fn) => leave.push(fn);
  const game = GAMES.find((g) => g.id === id);
  if (game) {
    const parts = game.screen({ onLeave, needPlayers, addPlayers, rerender: render });
    // Never have I ever counts fingers down, so a new number of fingers starts it again.
    const newGoal = () => { if (game.key === 'never') delete store.scores.never; save(); render(); };
    const top = el('div', { class: 'choices' }, roomsWork && ROOM_GAMES.includes(game.key) && phonePicker(game.key), game.scores && keepsScore() && goalButton(game.key, newGoal));
    const scores = game.scores && (() => openScores(game.key, { addPlayers, rerender: render }));
    root.replaceChildren(el('div', { class: game.fill ? `fill c-${game.color}` : '' }, bar(t(game.key), scores), ...[top.childElementCount && top, ...parts].filter(Boolean)));
    watchGoal(game.scores && game.key !== 'never' && game.key, render);
    return;
  }
  watchGoal();
  if (roomsWork && id === 'room' && code) root.replaceChildren(roomPage(bar, code.toUpperCase(), onLeave));
  else if (roomsWork && (id === 'make' || id === 'join')) root.replaceChildren(entryPage(bar, id === 'make'));
  else root.replaceChildren(id === 'players' ? players() : home());
}

addEventListener('hashchange', () => {
  render();
  scrollTo(0, 0);
  root.querySelector('h1').focus({ preventScroll: true });
});
render();
loadFresh();
