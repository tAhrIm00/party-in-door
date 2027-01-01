import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck } from '../random.js';
import { award, keepsScore, peopleButtons } from '../scores.js';
import { playFile, stopFile } from '../sound.js';
import { chosenWay, wayPicker } from '../ways.js';
import { timedGame } from './round.js';
import { SOUNDS_TO_MAKE, SOUND_LIST } from '../content/sounds.js';

const WAYS = [{ id: 'hear' }, { id: 'make' }];
const deal = createDeck(SOUND_LIST, 'sounds');
const make = timedGame({ key: 'sound', color: 'pink', deal: createDeck(SOUNDS_TO_MAKE, 'make'), ways: [{ id: 'make' }] });

export function sound(ctx) {
  const top = el('div', { class: 'wrap' }, wayPicker('sound', WAYS, ctx.rerender));
  return [top, ...(chosenWay('sound', WAYS).id === 'make' ? make(ctx) : hear(ctx))];
}

function hear({ onLeave }) {
  const card = el('div', { class: 'card clue' });
  const actions = el('div', { class: 'gap' });
  let item;
  onLeave(stopFile);

  function next() {
    stopFile();
    item = deal();
    card.replaceChildren(el('p', { class: 'kind' }, t('listen')), el('div', { class: 'row' }, el('button', { class: 'btn solid big-play', type: 'button', onclick: () => playFile(item.id) }, t('playSound'))));
    actions.replaceChildren(el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: show }, t('showAnswer')), el('button', { class: 'btn', type: 'button', onclick: next }, t('skip'))));
  }
  function show() {
    card.append(el('p', { class: 'big answer-text', role: 'status' }, item[store.lang]));
    const done = (name) => { award('sound', name); next(); };
    actions.replaceChildren(...(keepsScore() ? [el('h2', {}, t('whoGot')), peopleButtons(done)] : []), el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: next }, t(keepsScore() ? 'nobody' : 'nextSound'))));
  }
  next();
  return [el('main', { class: 'wrap' }, card, actions)];
}
