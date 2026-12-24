import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { randomInt, createDeck } from '../random.js';
import { DARES } from '../content/prompts.js';

const COLORS = ['orange', 'blue', 'yellow', 'pink', 'green', 'violet', 'white', 'brown', 'mint', 'navy'];
const HOLD_SECONDS = 3;
const REVEAL_MS = 1100;
const deal = createDeck(DARES);
let byName = !(navigator.maxTouchPoints > 1);

export function finger({ onLeave, needPlayers, rerender }) {
  return byName ? names({ onLeave, needPlayers, rerender }) : fingers({ onLeave, rerender });
}

// Fills the stage with the winner's colour and keeps the enlarged circle fully on screen.
function crown(stage, node, color) {
  const edge = 100;
  const keepIn = (value, size) => `${Math.min(Math.max(value, edge), size - edge)}px`;
  node.style.left = keepIn(node.offsetLeft + node.offsetWidth / 2, stage.clientWidth);
  node.style.top = keepIn(node.offsetTop + node.offsetHeight / 2, stage.clientHeight);
  stage.classList.add(`c-${color}`);
  // On white, the white winner circle would vanish.
  if (color === 'white') node.style.boxShadow = 'inset 0 0 0 8px var(--navy)';
}

function modeSwitch(rerender) {
  return el('div', { class: 'foot' }, el('button', { class: 'btn small', type: 'button', onclick: () => { byName = !byName; rerender(); } }, t(byName ? 'useFingers' : 'useNames')));
}

// low: the card sits at the bottom, away from a finger in the top half.
function dareCard(title, low, again) {
  const prompt = el('p', { class: 'big' }, deal()[store.lang]);
  return el('div', { class: `card ${low ? 'low' : 'high'}`, role: 'status' },
    el('p', { class: 'kind' }, title), prompt,
    el('div', { class: 'row' },
      el('button', { class: 'btn solid', type: 'button', onclick: again }, t('did')),
      el('button', { class: 'btn', type: 'button', onclick: () => { prompt.textContent = deal()[store.lang]; } }, t('newDare'))));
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
    const winner = all[randomInt(all.length)];
    for (const disc of all) {
      disc.node.classList.remove('wait');
      disc.node.classList.add(disc === winner ? 'win' : 'out');
    }
    winner.node.textContent = t('you');
    winner.node.classList.add('big');
    crown(stage, winner.node, winner.color);
    const inTopHalf = winner.y < stage.clientHeight / 2;
    timer = setTimeout(() => stage.append(dareCard(t('dareFor'), inTopHalf, rerender)), REVEAL_MS);
  }
  function place(disc, event) {
    const box = stage.getBoundingClientRect();
    disc.y = event.clientY - box.top;
    disc.node.style.left = `${event.clientX - box.left}px`;
    disc.node.style.top = `${disc.y}px`;
  }

  stage.addEventListener('pointerdown', (event) => {
    if (done || discs.size >= COLORS.length) return;
    event.preventDefault();
    const used = new Set([...discs.values()].map((d) => d.color));
    const color = COLORS.find((c) => !used.has(c));
    const disc = { color, node: el('div', { class: `disc c-${color}` }) };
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
  const discs = store.players.map((name, i) => el('div', { class: `disc big c-${COLORS[i % COLORS.length]}` }, name));
  // Seats the circles on an oval so they fit both tall and wide screens.
  discs.forEach((node, i) => {
    const angle = (i / discs.length) * 2 * Math.PI - Math.PI / 2;
    node.style.left = `${50 + 33 * Math.cos(angle)}%`;
    node.style.top = `${46 + 34 * Math.sin(angle)}%`;
    if (discs.length > 6) node.style.cssText += ';width:88px;height:88px;margin:-44px 0 0 -44px;font-size:19px';
  });
  const button = el('button', { class: 'btn solid', type: 'button', onclick: pick }, t('pick'));
  const stage = el('div', { class: 'stage' }, discs, el('div', { class: 'hint' }));
  const bottom = el('div', { class: 'foot' }, button, navigator.maxTouchPoints > 1 ? foot.firstChild : null);

  function pick() {
    button.disabled = true;
    const winner = randomInt(discs.length);
    discs.forEach((d) => d.classList.add('wait'));
    timer = setTimeout(() => {
      discs.forEach((d, i) => { d.classList.remove('wait'); d.classList.add(i === winner ? 'win' : 'out'); });
      const inTopHalf = parseFloat(discs[winner].style.top) < 50;
      crown(stage, discs[winner], COLORS[winner % COLORS.length]);
      timer = setTimeout(() => {
        bottom.style.visibility = 'hidden';
        stage.append(dareCard(t('dareNamed', { name: store.players[winner] }), inTopHalf, rerender));
      }, REVEAL_MS);
    }, 1600);
  }
  onLeave(() => clearTimeout(timer));
  return [stage, bottom];
}
