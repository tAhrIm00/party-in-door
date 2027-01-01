import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store, save } from '../store.js';
import { createDeck } from '../random.js';
import { goalOf } from '../goal.js';
import { manyFaces, openWinner, standings } from '../scores.js';
import { NEVER } from '../content/never.js';

const deal = createDeck(NEVER, 'never');
let card;

// Everybody starts with the same number of fingers and loses one for each thing they have done.
// The fingers that are left are kept as this game's points, so the scores work as in the other games.
export function never({ needPlayers, rerender }) {
  const people = store.players;
  if (people.length < 2) return [needPlayers()];
  const left = store.scores.never ??= {};
  people.forEach((name) => { left[name] ??= goalOf('never'); });
  save();
  card ??= deal();
  const up = people.map((name, seat) => ({ name, seat })).filter((p) => left[p.name] > 0);
  const faces = manyFaces(up, (p) => el('span', {}, t(left[p.name] === 1 ? 'finger1' : 'fingerN', { n: num(left[p.name]) })));

  function next() {
    const hit = faces.chosen().map((seat) => people[seat]);
    hit.forEach((name) => { left[name] -= 1; });
    save();
    card = deal();
    const still = people.filter((name) => left[name] > 0);
    if (still.length < 2) {
      // When the last ones drop out together, they share the win.
      const best = still.length ? still : hit;
      const list = standings('never');
      openWinner(list, list.filter((p) => best.includes(p.name)), () => { delete store.scores.never; save(); rerender(); });
    } else rerender();
  }
  return [el('main', { class: 'wrap' }, el('div', { class: 'card', role: 'status' }, el('p', { class: 'kind' }, t('neverStart')), el('p', { class: 'big' }, card[store.lang])),
    el('h2', {}, t('whoHas')), faces.node,
    el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick: next }, t('nextOne'))))];
}
