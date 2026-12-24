import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { randomInt, createDeck } from '../random.js';
import { DARES } from '../content/prompts.js';
import { face, COLORS, colorOf } from '../face.js';

const HOLD_SECONDS = 3;
const REVEAL_MS = 1400;
const deal = createDeck(DARES);
let byName = !(navigator.maxTouchPoints > 1);

export function finger({ onLeave, needPlayers, rerender }) {
  return byName ? names({ onLeave, needPlayers, rerender }) : fingers({ onLeave, rerender });
}

function modeSwitch(rerender) {
  return el('div', { class: 'foot' }, el('button', { class: 'btn small', type: 'button', onclick: () => { byName = !byName; rerender(); } }, t(byName ? 'useFingers' : 'useNames')));
}

const newDisc = (color) => ({ color, node: el('div', { class: `disc c-${color}` }, face('shy')) });
const setMood = (disc, mood) => disc.node.querySelector('.face').replaceWith(face(mood));

// The chosen face grows where it is, so everyone sees whose it is. Then it moves to the
// middle, the others gather at the edges to laugh, and the dare appears below.
function reveal({ stage, discs, winner, title, again, onLeave }) {
  const others = discs.filter((d) => d !== winner);
  others.forEach((d) => { setMood(d, 'laugh'); d.node.classList.remove('wait'); });
  setMood(winner, 'wow');
  winner.node.classList.remove('wait');
  winner.node.classList.add('win');
  stage.classList.add(`c-${winner.color}`);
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
    for (const disc of discs.values()) {
      disc.node.classList.toggle('wait', discs.size > 1);
      setMood(disc, discs.size > 1 ? 'wow' : 'shy');
    }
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
    reveal({ stage, discs: all, winner: all[randomInt(all.length)], title: t('itsYou'), again: rerender, onLeave });
  }
  function place(disc, event) {
    const box = stage.getBoundingClientRect();
    disc.node.style.left = `${event.clientX - box.left}px`;
    disc.node.style.top = `${event.clientY - box.top}px`;
  }

  stage.addEventListener('pointerdown', (event) => {
    if (done || discs.size >= COLORS.length) return;
    event.preventDefault();
    const used = new Set([...discs.values()].map((d) => d.color));
    const disc = newDisc(COLORS.find((c) => !used.has(c)));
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
  const many = store.players.length > 6;
  // Seats the faces on an oval so they fit both tall and wide screens.
  const discs = store.players.map((name, i) => {
    const disc = newDisc(colorOf(i));
    const angle = (i / store.players.length) * 2 * Math.PI - Math.PI / 2;
    disc.node.style.cssText = `left:${50 + 36 * Math.cos(angle)}%;top:calc(76px + (100% - 270px) * ${(1 + Math.sin(angle)) / 2})`;
    disc.node.classList.toggle('little', many);
    disc.node.append(el('span', { class: 'tag' }, name));
    return disc;
  });
  const button = el('button', { class: 'btn solid', type: 'button', onclick: pick }, t('pick'));
  const stage = el('div', { class: 'stage' }, discs.map((d) => d.node));
  const bottom = el('div', { class: 'foot' }, button, navigator.maxTouchPoints > 1 ? foot.firstChild : null);

  function pick() {
    bottom.style.visibility = 'hidden';
    discs.forEach((d) => { d.node.classList.add('wait'); setMood(d, 'wow'); });
    timer = setTimeout(() => {
      const index = randomInt(discs.length);
      bottom.remove();
      reveal({ stage, discs, winner: discs[index], title: t('itsYouNamed', { name: store.players[index] }), again: rerender, onLeave });
    }, 1600);
  }
  onLeave(() => clearTimeout(timer));
  return [stage, bottom];
}
