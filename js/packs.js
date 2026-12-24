import { el } from './dom.js';
import { t } from './i18n.js';
import { store, save } from './store.js';
import { createDeck } from './random.js';

// Deals from every chosen pack mixed together. The pile is kept, so words do not repeat between rounds.
export function packDealer(packs, setting) {
  let key;
  let deal;
  return () => {
    const chosen = store[setting].filter((id) => packs[id]);
    if (key !== chosen.join()) { key = chosen.join(); deal = createDeck(() => (chosen.length ? chosen : Object.keys(packs)).flatMap((id) => packs[id])); }
    return deal();
  };
}

// Buttons that switch packs on and off. The last one stays on, so there is always something to deal.
export function packPicker(packs, setting, changed = () => {}) {
  const ids = Object.keys(packs);
  const update = (next) => { store[setting] = next; save(); draw(); changed(); };
  const box = el('div', { class: 'chips', role: 'group', 'aria-label': t('packs') });
  const all = el('button', { class: 'btn small', type: 'button', onclick: () => update([...ids]) }, t('allPacks'));
  const chips = ids.map((id) => el('button', { class: 'btn small', type: 'button', onclick: () => {
    const on = store[setting].includes(id);
    if (on && store[setting].length === 1) return;
    update(ids.filter((x) => (x === id ? !on : store[setting].includes(x))));
  } }, t(`pack_${id}`)));
  function draw() {
    all.setAttribute('aria-pressed', store[setting].length === ids.length);
    chips.forEach((chip, i) => chip.setAttribute('aria-pressed', store[setting].includes(ids[i])));
  }
  draw();
  box.append(all, ...chips);
  return box;
}
