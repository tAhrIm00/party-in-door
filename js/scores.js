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
// Everyone who shares the top score, or nobody when no points were given.
export function winners(game) {
  const list = standings(game);
  return list.filter((p) => p.points > 0 && p.points === list[0].points);
}

export function scoreList(game) {
  return el('ol', { class: 'scores' }, standings(game).map((p) => el('li', {}, playerEmoji(p.i), el('span', { class: 'who big' }, p.name), el('span', { class: 'big' }, num(p.points)))));
}

export function openScores(game, { addPlayers, rerender }) {
  const dialog = openDialog('sheet');
  const close = el('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, t('keepPlaying'));
  if (!keepsScore()) {
    dialog.append(el('p', { class: 'big' }, t('scoreNeeds')), el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: addPlayers }, t('addPlayers')), close));
    return;
  }
  const top = winners(game);
  const end = el('button', { class: 'btn solid', type: 'button', disabled: !top.length, onclick: showWinner }, t('endGame'));
  dialog.append(el('h2', { class: 'big' }, t('scores')), scoreList(game), top.length ? '' : el('p', { class: 'note' }, t('noPoints')), el('div', { class: 'row' }, end, close));

  function showWinner() {
    dialog.classList.add('winner');
    const again = el('button', { class: 'btn solid', type: 'button', onclick: () => { delete store.scores[game]; save(); dialog.close(); rerender(); } }, t('newGame'));
    dialog.replaceChildren(
      el('div', { class: 'crowd' }, top.map((p) => playerEmoji(p.i))),
      el('h2', { class: 'big' }, top.length === 1 ? t('wins', { name: top[0].name }) : t('tie')),
      el('p', { class: 'lead' }, top.length === 1 ? pointsText(top[0].points) : `${top.map((p) => p.name).join(', ')}: ${pointsText(top[0].points)}`),
      top.length === store.players.length ? '' : scoreList(game),
      el('div', { class: 'row' }, again, close));
    again.focus();
  }
}

// Asks for one player, then calls `done` with the name and the player number. `only` limits who can be chosen.
export function peopleButtons(done, only = () => true) {
  return el('div', { class: 'who-list' }, store.players.map((name, i) => only(i) && el('button', { type: 'button', onclick: () => done(name, i) }, playerEmoji(i), el('span', { class: 'big' }, name))));
}
