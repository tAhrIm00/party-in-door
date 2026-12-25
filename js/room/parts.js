// Small pieces that the room views share.
import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { playerEmoji } from '../emoji.js';

export const say = (text) => text[store.lang];
export const big = (text, more = '') => el('p', { class: `big ${more}` }, text);
export const lead = (text, more = '') => el('p', { class: `lead ${more}` }, text);
export const button = (text, onclick, style = '') => el('button', { class: `btn ${style}`, type: 'button', onclick }, text);
export const go = (text, onclick) => el('div', { class: 'sticky' }, button(text, onclick, 'solid go'));
export const face = (person, ...below) => el('div', { class: 'turn', role: 'status' }, playerEmoji(person.seat), big(person.name), ...below);
export const except = (people, ...ids) => people.filter((p) => !ids.includes(p.id));

// Runs `tick` a few times a second for as long as `node` is on the page.
export function whileShown(node, tick) {
  const timer = setInterval(() => { if (node.isConnected) tick(); else clearInterval(timer); }, 200);
  tick();
}

// A private card starts closed, so nobody reads it over a shoulder. It stays open on this phone until it is closed.
// `more` makes one more element, which only the open card shows.
let openCard;
export function myCard(key, kind, text, note, more) {
  const box = el('div', { class: 'card mine' });
  const draw = () => {
    const open = openCard === key;
    const flip = button(t(open ? 'hideIt' : 'showCard'), () => { openCard = open ? null : key; draw(); }, open ? '' : 'solid');
    box.replaceChildren(...[el('p', { class: 'kind' }, open ? kind : t('justYou')), open && big(text), open && note && el('p', {}, note), open && more?.(), el('div', { class: 'row' }, flip)].filter(Boolean));
  };
  draw();
  return box;
}
