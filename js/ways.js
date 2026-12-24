import { el } from './dom.js';
import { t } from './i18n.js';
import { store, save } from './store.js';

// Some games can be played in more than one way. The choice is remembered per game.
// The `id` of a way starts the names of its texts in i18n.js.
export const chosenWay = (game, ways) => ways.find(({ id }) => id === store.ways[game]) ?? ways[0];

export function wayPicker(game, ways, changed) {
  const now = chosenWay(game, ways);
  return el('div', { class: 'chips ways', role: 'group', 'aria-label': t('ways') }, ways.map((way) => el('button', {
    class: 'btn small', type: 'button', 'aria-pressed': String(way === now), onclick: () => { store.ways[game] = way.id; save(); changed(); },
  }, t(`${way.id}Way`))));
}
