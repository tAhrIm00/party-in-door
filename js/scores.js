import { el } from './dom.js';
import { t, num } from './i18n.js';
import { store, save } from './store.js';
import { playerEmoji } from './emoji.js';
import { openDialog, toast } from './dialog.js';
import { goalOf, goalPicker, goalText } from './goal.js';
import { play } from './sound.js';

// Every game keeps its own points, by player name, until someone starts a new game.
export const keepsScore = () => store.players.length > 1;
export const pointsText = (n) => t(n === 1 ? 'point' : 'points', { n: num(n) });

export function addPoints(game, name, n = 1) {
  const points = store.scores[game] ??= {};
  points[name] = Math.max(0, (points[name] ?? 0) + n);
  save();
  if (game === watched?.game) { clearTimeout(watched.timer); watched.timer = setTimeout(checkGoal, LOOK_MS); }
}

// Ends the open game when somebody has reached the goal. The result stays on the screen for a moment first.
const LOOK_MS = 2200;
let watched;
export function watchGoal(game, rerender) {
  clearTimeout(watched?.timer);
  watched = game && { game, rerender };
  if (game) checkGoal();
}
function checkGoal() {
  const { game, rerender } = watched;
  const list = standings(game);
  if (keepsScore() && goalOf(game) && list[0].points >= goalOf(game)) openWinner(list, leaders(list), () => { delete store.scores[game]; save(); rerender(); });
}
export function award(game, name) {
  if (!keepsScore()) return;
  addPoints(game, name);
  toast(t('gotPoint', { name }));
}
export function standings(game) {
  return store.players.map((name, i) => ({ name, i, points: store.scores[game]?.[name] ?? 0 })).sort((a, b) => b.points - a.points);
}
// Everyone who shares the top score, or nobody when no points were given. The list starts with the best.
export const leaders = (list) => list.filter((p) => p.points > 0 && p.points === list[0].points);
export const winners = (game) => leaders(standings(game));

export const scoreList = (game) => scoreRows(standings(game));
export function scoreRows(list) {
  return el('ol', { class: 'scores' }, list.map((p) => el('li', {}, playerEmoji(p.i), el('span', { class: 'who big' }, p.name), el('span', { class: 'big' }, num(p.points)))));
}

function winnerParts(list, top, ...buttons) {
  return [el('div', { class: 'crowd' }, top.map((p) => playerEmoji(p.i))),
    el('h2', { class: 'big' }, top.length === 1 ? t('wins', { name: top[0].name }) : t('tie')),
    el('p', { class: 'lead' }, top.length === 1 ? pointsText(top[0].points) : `${top.map((p) => p.name).join(', ')}: ${pointsText(top[0].points)}`),
    top.length === list.length ? '' : scoreRows(list), el('div', { class: 'row' }, ...buttons)];
}
// The end of a game. Closing it starts a new one.
export function openWinner(list, top, newGame) {
  const dialog = openDialog('sheet winner');
  dialog.append(...winnerParts(list, top, el('button', { class: 'btn solid', type: 'button', onclick: () => dialog.close() }, t('newGame'))));
  dialog.addEventListener('close', newGame);
  play('end');
}

export function openScores(game, { addPlayers, rerender }) {
  if (keepsScore()) return openBoard(standings(game), () => { delete store.scores[game]; save(); rerender(); });
  const dialog = openDialog('sheet', el('p', { class: 'big' }, t('scoreNeeds')), el('div', { class: 'row' },
    el('button', { class: 'btn solid', type: 'button', onclick: addPlayers }, t('addPlayers')),
    el('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, t('keepPlaying'))));
}
// The scores and the winner screen for a list of { name, i, points }. `newGame` clears them; leave it out to hide that button.
export function openBoard(list, newGame) {
  const dialog = openDialog('sheet');
  const close = el('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, t('keepPlaying'));
  const top = leaders(list);
  const end = el('button', { class: 'btn solid', type: 'button', disabled: !top.length, onclick: showWinner }, t('endGame'));
  dialog.append(el('h2', { class: 'big' }, t('scores')), scoreRows(list), top.length ? '' : el('p', { class: 'note' }, t('noPoints')), el('div', { class: 'row' }, end, close));

  function showWinner() {
    const again = newGame && el('button', { class: 'btn solid', type: 'button', onclick: () => { dialog.close(); newGame(); } }, t('newGame'));
    dialog.classList.add('winner');
    dialog.replaceChildren(...winnerParts(list, top, again, close));
    (again || close).focus();
  }
}

// Says how many points win the game, and changes it.
export function goalButton(game, changed) {
  const button = el('button', { class: 'btn small goal', type: 'button', onclick: () => {
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, t(game === 'never' ? 'fingers' : 'goal')), el('p', { class: 'lead gap' }, t(game === 'never' ? 'fingersHow' : 'goalHow')), goalPicker(game),
      el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: () => dialog.close() }, t('done'))));
    dialog.addEventListener('close', () => { button.textContent = goalText(game); changed(); });
  } }, goalText(game));
  return button;
}

// Buttons with a face and a name. `people` is a list of { name, seat }; `done` gets the one that was tapped.
export function faceButtons(people, done) {
  return el('div', { class: 'who-list' }, people.map((p) => el('button', { type: 'button', onclick: () => done(p) }, playerEmoji(p.seat), el('span', { class: 'big' }, p.name))));
}
// Faces that can be switched on and off. Returns the element and a function that lists the chosen seats.
export function manyFaces(people, below = () => null) {
  const chosen = new Set();
  const node = el('div', { class: 'who-list many' }, people.map((p) => {
    const face = el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (!chosen.delete(p.seat)) chosen.add(p.seat); face.setAttribute('aria-pressed', chosen.has(p.seat)); } },
      playerEmoji(p.seat), el('span', { class: 'big' }, p.name), below(p));
    return face;
  }));
  return { node, chosen: () => [...chosen] };
}
// Asks for one player, then calls `done` with the name and the player number. `only` limits who can be chosen.
export function peopleButtons(done, only = () => true) {
  return faceButtons(store.players.map((name, seat) => ({ name, seat })).filter(({ seat }) => only(seat)), ({ name, seat }) => done(name, seat));
}
