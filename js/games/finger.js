import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { randomInt, createDeck } from '../random.js';
import { award, keepsScore, peopleButtons } from '../scores.js';
import { openDialog } from '../dialog.js';
import { DARES, ofLevel } from '../content/prompts.js';
import { playerEmoji } from '../emoji.js';

const HOLD_SECONDS = 3;
const REVEAL_MS = 1400;
const MAX_FINGERS = 10;
const deal = createDeck(() => ofLevel(DARES, 'easy'), 'dares');
let byName = !(navigator.maxTouchPoints > 1);

export function finger({ onLeave, needPlayers, rerender }) {
  return byName ? names({ onLeave, needPlayers, rerender }) : fingers({ onLeave, rerender });
}

function modeSwitch(rerender) {
  return el('div', { class: 'foot' }, el('button', { class: 'btn small', type: 'button', onclick: () => { byName = !byName; rerender(); } }, t(byName ? 'useFingers' : 'useNames')));
}

const newDisc = (i) => ({ i, node: el('div', { class: 'disc' }, playerEmoji(i)) });
const setEmoji = (disc, name) => disc.node.replaceChildren(playerEmoji(disc.i, name));

// The chosen emoji grows where it is, so everyone sees whose it is. Then it moves to the
// middle, the others gather at the edges to laugh, and the dare appears below.
function reveal({ stage, discs, winner, title, again, onLeave }) {
  const others = discs.filter((d) => d !== winner);
  others.forEach((d) => { setEmoji(d, 'tears'); d.node.classList.remove('wait'); });
  setEmoji(winner, 'shock');
  winner.node.classList.remove('wait');
  winner.node.classList.add('win');
  const timer = setTimeout(() => {
    stage.classList.add('done');
    winner.node.removeAttribute('style');
    winner.node.classList.add('center');
    const rows = Math.ceil(others.length / 2);
    others.forEach((d, i) => {
      const row = rows > 1 ? Math.floor(i / 2) / (rows - 1) : 0;
      d.node.style.cssText = `left:${i % 2 ? 90 : 10}%;top:${10 + row * 36}%`;
      d.node.classList.add('watch');
    });
    const prompt = el('p', { class: 'dare' }, deal()[store.lang]);
    stage.append(el('div', { class: 'verdict', role: 'status' },
      el('p', { class: 'big' }, title), prompt,
      el('div', { class: 'row' },
        el('button', { class: 'btn solid', type: 'button', onclick: again }, t('did')),
        el('button', { class: 'btn white', type: 'button', onclick: () => { prompt.textContent = deal()[store.lang]; } }, t('newDare')))));
  }, REVEAL_MS);
  onLeave(() => clearTimeout(timer));
}

function fingers({ onLeave, rerender }) {
  const discs = new Map();
  let timer;
  let done = false;
  const title = el('p', { class: 'big' }, t('hold'));
  const how = el('p', {}, t('holdHow'));
  const hint = el('div', { class: 'hint', 'aria-live': 'polite' }, title, how);
  const stage = el('div', { class: 'stage' }, hint);
  const foot = modeSwitch(rerender);

  // Any finger that joins or leaves restarts the count, so nobody is picked by surprise.
  function restart() {
    clearTimeout(timer);
    for (const disc of discs.values()) disc.node.classList.toggle('wait', discs.size > 1);
    how.hidden = discs.size > 0;
    if (discs.size === 0) title.textContent = t('hold');
    else if (discs.size === 1) title.textContent = t('more');
    else count(HOLD_SECONDS);
  }
  function count(left) {
    if (left === 0) return choose();
    title.textContent = num(left);
    timer = setTimeout(() => count(left - 1), 1000);
  }
  function choose() {
    done = true;
    hint.remove();
    foot.remove();
    const all = [...discs.values()];
    reveal({ stage, discs: all, winner: all[randomInt(all.length)], title: t('itsYou'), again: whoDidIt, onLeave });
  }
  // Fingers have no names, so the group says whose finger it was.
  function whoDidIt() {
    if (!keepsScore()) return rerender();
    const done = (name) => { if (name) award('finger', name); dialog.close(); rerender(); };
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('whoDid')), peopleButtons(done), el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => done() }, t('noPoint'))));
  }
  function place(disc, event) {
    const box = stage.getBoundingClientRect();
    disc.node.style.left = `${event.clientX - box.left}px`;
    disc.node.style.top = `${event.clientY - box.top}px`;
  }

  stage.addEventListener('pointerdown', (event) => {
    if (done || discs.size >= MAX_FINGERS) return;
    event.preventDefault();
    const used = new Set([...discs.values()].map((d) => d.i));
    let free = 0;
    while (used.has(free)) free += 1;
    const disc = newDisc(free);
    discs.set(event.pointerId, disc);
    place(disc, event);
    stage.append(disc.node);
    restart();
  });
  const move = (event) => { if (!done && discs.has(event.pointerId)) place(discs.get(event.pointerId), event); };
  const lift = (event) => {
    if (done || !discs.has(event.pointerId)) return;
    discs.get(event.pointerId).node.remove();
    discs.delete(event.pointerId);
    restart();
  };
  stage.addEventListener('contextmenu', (event) => event.preventDefault());
  addEventListener('pointermove', move);
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  onLeave(() => {
    clearTimeout(timer);
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', lift);
    removeEventListener('pointercancel', lift);
  });
  return [stage, foot];
}

function names({ onLeave, needPlayers, rerender }) {
  const foot = modeSwitch(rerender);
  if (store.players.length < 2) return [needPlayers(), navigator.maxTouchPoints > 1 ? foot : null];
  let timer;
  const people = store.players.map((name, i) => el('li', {}, playerEmoji(i), el('span', { class: 'big' }, name)));
  const button = el('button', { class: 'btn solid', type: 'button', onclick: pick }, t('pick'));
  const stage = el('div', { class: 'stage names' }, el('p', { class: 'ask big' }, t('whoGets')),
    el('ul', { class: `people ${people.length > 6 ? 'many' : ''}` }, people));
  const bottom = el('div', { class: 'foot' }, button, navigator.maxTouchPoints > 1 ? foot.firstChild : null);

  function pick() {
    bottom.style.visibility = 'hidden';
    people.forEach((person) => person.classList.add('wait'));
    timer = setTimeout(() => {
      const index = randomInt(people.length);
      // Swaps the list for loose emojis in the same places, ready to move.
      const box = stage.getBoundingClientRect();
      const discs = people.map((person, i) => {
        const from = person.querySelector('.emoji').getBoundingClientRect();
        const disc = newDisc(i);
        disc.node.style.left = `${from.left + from.width / 2 - box.left}px`;
        disc.node.style.top = `${from.top + from.height / 2 - box.top}px`;
        return disc;
      });
      bottom.remove();
      stage.classList.remove('names');
      stage.replaceChildren(...discs.map((d) => d.node));
      reveal({ stage, discs, winner: discs[index], title: t('itsYouNamed', { name: store.players[index] }), again: () => { award('finger', store.players[index]); rerender(); }, onLeave });
    }, 1600);
  }
  onLeave(() => clearTimeout(timer));
  return [stage, bottom];
}
