import { el } from './dom.js';
import { t, num } from './i18n.js';
import { store } from './store.js';
import { playerEmoji } from './emoji.js';
import { openDialog } from './dialog.js';

// Buttons wait this long before they work, so a double tap cannot open the next player's secret.
const WAIT_MS = 500;

// A button for the bottom of a secret card.
export function cardButton(text, onclick, style = 'solid') {
  const button = el('button', { class: `btn ${style}`, type: 'button', disabled: true, onclick }, text);
  setTimeout(() => { button.disabled = false; }, WAIT_MS);
  return button;
}

// Hands one phone around. Each player in `people` (player numbers) opens a private card and hides it again.
//   card(i, next, box): the parts of player i's card, which are shown in `box`. Something in it must call `next`.
//   color: orange, blue or green. Some players' faces would vanish on pink and yellow.
//   done: everyone has had a turn. `stopped`: somebody ended it early.
export function passPhone({ color, people, card, done, stopped = () => {} }) {
  let at = 0;
  let finished = false;
  const step = el('p', { class: 'step' }, '');
  const box = el('div', { class: 'secret' });
  const dialog = openDialog(`round c-${color}`,
    el('div', { class: 'round-top' }, step, el('button', { class: 'btn small white', type: 'button', onclick: () => dialog.close() }, t('stop'))), box);
  dialog.addEventListener('cancel', (event) => event.preventDefault());
  dialog.addEventListener('close', () => (finished ? done() : stopped()));

  function hand() {
    const i = people[at];
    const name = store.players[i];
    step.textContent = people.length > 1 ? t('step', { n: num(at + 1), all: num(people.length) }) : '';
    box.replaceChildren(el('p', { class: 'lead' }, t('passTo')), playerEmoji(i), el('p', { class: 'big who' }, name),
      el('div', { class: 'row' }, cardButton(t('showMine'), show)));
    box.scrollTop = 0;
  }
  function show() {
    const i = people[at];
    box.replaceChildren(el('p', { class: 'lead' }, t('onlyYou', { name: store.players[i] })), ...card(i, next, box).filter(Boolean));
    box.scrollTop = 0;
  }
  function next() {
    at += 1;
    if (at < people.length) return hand();
    finished = true;
    dialog.close();
  }
  hand();
}

// A round is thrown away when the group adds or removes players in the middle of it.
export const samePeople = (round) => Boolean(round) && JSON.stringify(round.people) === JSON.stringify(store.players);
