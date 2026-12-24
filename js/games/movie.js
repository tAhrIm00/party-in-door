import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { award, keepsScore, peopleButtons } from '../scores.js';
import { packDealer, packPicker } from '../packs.js';
import { MOVIES } from '../content/movies.js';

const deal = packDealer(MOVIES, 'movies');

export function movie() {
  const card = el('div', { class: 'card clue' });
  const actions = el('div', { class: 'gap' });
  let item;

  function next() {
    item = deal();
    card.replaceChildren(el('p', { class: 'kind' }, t(`pack_${item.pack}`)), el('p', { class: 'emojis' }, item.clue));
    actions.replaceChildren(el('div', { class: 'row' },
      el('button', { class: 'btn solid', type: 'button', onclick: show }, t('showAnswer')),
      el('button', { class: 'btn', type: 'button', onclick: next }, t('skip'))));
  }
  function show() {
    card.append(el('p', { class: 'big', role: 'status' }, item[store.lang]));
    const done = (name) => { award('movie', name); next(); };
    const nobody = el('button', { class: 'btn', type: 'button', onclick: next }, t(keepsScore() ? 'nobody' : 'nextMovie'));
    actions.replaceChildren(...(keepsScore() ? [el('h2', {}, t('whoGot')), peopleButtons(done)] : []), el('div', { class: 'row' }, nobody));
  }
  next();
  return [el('main', { class: 'wrap' }, card, actions, el('h2', {}, t('packs')), packPicker(MOVIES, 'movies', next))];
}
