import { el } from './dom.js';
import { t, num } from './i18n.js';
import { store, save } from './store.js';
import { playerEmoji } from './emoji.js';
import { openDialog, toast } from './dialog.js';

// Every game keeps its own points, by player name, until someone starts a new game.
export const keepsScore = () => store.players.length > 1;
export const pointsText = (n) => t(n === 1 ? 'point' : 'points', { n: num(n) });

export function addPoints(game, name, n = 1) {
  const points = store.scores[game] ??= {};
  points[name] = Math.max(0, (points[name] ?? 0) + n);
  save();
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
    dialog.classList.add('winner');
    const again = newGame && el('button', { class: 'btn solid', type: 'button', onclick: () => { dialog.close(); newGame(); } }, t('newGame'));
    dialog.replaceChildren(
      el('div', { class: 'crowd' }, top.map((p) => playerEmoji(p.i))),
      el('h2', { class: 'big' }, top.length === 1 ? t('wins', { name: top[0].name }) : t('tie')),
      el('p', { class: 'lead' }, top.length === 1 ? pointsText(top[0].points) : `${top.map((p) => p.name).join(', ')}: ${pointsText(top[0].points)}`),
      top.length === list.length ? '' : scoreRows(list),
      el('div', { class: 'row' }, again, close));
    (again || close).focus();
  }
}

// Buttons with a face and a name. `people` is a list of { name, seat }; `done` gets the one that was tapped.
export function faceButtons(people, done) {
  return el('div', { class: 'who-list' }, people.map((p) => el('button', { type: 'button', onclick: () => done(p) }, playerEmoji(p.seat), el('span', { class: 'big' }, p.name))));
}
// Asks for one player, then calls `done` with the name and the player number. `only` limits who can be chosen.
export function peopleButtons(done, only = () => true) {
  return faceButtons(store.players.map((name, seat) => ({ name, seat })).filter(({ seat }) => only(seat)), ({ name, seat }) => done(name, seat));
}
