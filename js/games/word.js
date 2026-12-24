import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { packDealer, packPicker } from '../packs.js';
import { WORDS } from '../content/words.js';

const deal = packDealer(WORDS, 'packs');

export function word() {
  const pack = el('p', { class: 'kind' });
  const text = el('p', { class: 'big' });
  const next = () => { const item = deal(); pack.textContent = t(`pack_${item.pack}`); text.textContent = item[store.lang]; };
  next();
  return [el('main', { class: 'wrap' },
    el('div', { class: 'card random', role: 'status' }, pack, text),
    el('div', { class: 'row gap' }, el('button', { class: 'btn solid', type: 'button', onclick: next }, t('newWord'))),
    el('h2', {}, t('packs')), packPicker(WORDS, 'packs', next))];
}
