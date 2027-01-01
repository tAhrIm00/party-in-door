import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store, save } from '../store.js';
import { randomInt, createDeck, wheelAngle, bottleAngle } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { award } from '../scores.js';
import { DARES, WHEEL, ofLevel } from '../content/prompts.js';

const COLORS = ['orange', 'blue', 'yellow', 'pink', 'green'];
const FILL = { orange: ['#ff5a3c', '#10214f'], blue: ['#1f47d6', '#fff'], yellow: ['#ffc93c', '#10214f'], pink: ['#ff9ec4', '#10214f'], green: ['#0a6b58', '#fff'], violet: ['#6a2fb5', '#fff'] };
export const MAX_SLICES = 12;
export const SPIN_MS = 3700;
const deal = createDeck(() => ofLevel(DARES, 'easy'), 'dares');
let mode = 'bottle';

// The last slot sits next to the first, so it needs its own colour when they would match.
export function slotColor(i, count) {
  return i === count - 1 && i > 0 && i % COLORS.length === 0 ? 'violet' : COLORS[i % COLORS.length];
}

export function spin({ onLeave, needPlayers, rerender }) {
  const tab = (name) => el('button', { class: 'btn small', type: 'button', 'aria-pressed': String(mode === name), onclick: () => { mode = name; rerender(); } }, t(name));
  const tabs = el('div', { class: 'tabs' }, tab('bottle'), tab('wheel'));
  if (mode === 'bottle') return [tabs, store.players.length < 2 ? needPlayers() : bottle(onLeave)];
  return [tabs, wheel(onLeave, rerender)];
}

// Turns `node` to land on a random slot, then calls `land` with the slot number.
function spinner(node, count, angleFor, onLeave, land) {
  let angle = 0;
  let timer;
  onLeave(() => clearTimeout(timer));
  return (button) => {
    button.disabled = true;
    const index = randomInt(count);
    angle = angleFor(angle, index, count);
    node.style.transform = `rotate(${angle}deg)`;
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SPIN_MS;
    timer = setTimeout(() => { button.disabled = false; land(index); }, wait);
  };
}

// Draws `node` turned to `angle`. With `moving` it spins there from its first place.
export function turnTo(node, angle, moving) {
  if (!moving) { node.style.transition = 'none'; node.style.transform = `rotate(${angle}deg)`; return; }
  requestAnimationFrame(() => requestAnimationFrame(() => { node.style.transform = `rotate(${angle}deg)`; }));
}
// The bottle with everybody around it. `people` is a list of { name, seat }. `part` is what turns.
export function bottleScene(people) {
  const seats = people.map(({ name, seat }, i) => {
    const angle = (i / people.length) * 2 * Math.PI;
    return el('div', { class: 'seat big', style: `left:${50 + 40 * Math.sin(angle)}%;top:${50 - 43 * Math.cos(angle)}%` }, playerEmoji(seat), el('span', {}, name));
  });
  const part = el('g', { class: 'turns' },
    el('path', { d: 'M46 25h8v12c0 5 7 7 7 15v20a4 4 0 0 1-4 4H43a4 4 0 0 1-4-4V52c0-8 7-10 7-15z', fill: '#0a6b58' }),
    el('rect', { x: 45, y: 21, width: 10, height: 6, rx: 1.5, fill: '#10214f' }),
    el('rect', { x: 39, y: 54, width: 22, height: 13, fill: '#ffc93c' }));
  const node = el('div', { class: `spinner ${people.length > 7 ? 'many' : ''}` }, el('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' }, part), seats);
  return { node, part, seats };
}

function bottle(onLeave) {
  const people = store.players;
  const { node, part: glass, seats } = bottleScene(people.map((name, seat) => ({ name, seat })));
  const result = el('p', { class: 'result big', role: 'status' });
  const extra = el('div');
  const go = spinner(glass, people.length, bottleAngle, onLeave, (i) => {
    seats[i].classList.add('win');
    result.textContent = people[i];
    extra.replaceChildren(el('button', { class: 'btn', type: 'button', onclick: () => {
      extra.replaceChildren(el('div', { class: 'card', role: 'status', style: 'margin-top:22px' }, el('p', { class: 'kind' }, t('dareNamed', { name: people[i] })), el('p', { class: 'big' }, deal()[store.lang]),
        el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: () => { award('spin', people[i]); extra.replaceChildren(); } }, t('did')))));
      extra.scrollIntoView({ block: 'nearest' });
    } }, t('giveDare')));
    extra.className = 'row';
  });
  const button = el('button', { class: 'btn solid', type: 'button', onclick: () => {
    seats.forEach((s) => s.classList.remove('win'));
    result.textContent = '';
    extra.replaceChildren();
    go(button);
  } }, t('spinNow'));
  return el('main', { class: 'wrap' }, node,
    result, el('div', { class: 'row', style: 'margin-bottom:12px' }, button), extra);
}

function slicePath(i, count) {
  const point = (n) => { const a = (n / count) * 2 * Math.PI; return `${50 + 46 * Math.sin(a)} ${50 - 46 * Math.cos(a)}`; };
  return `M50 50L${point(i)}A46 46 0 0 1 ${point(i + 1)}Z`;
}

// Long labels go on two lines, split at the space nearest the middle, so they stay readable.
export function labelLines(label) {
  const spaces = [...label.matchAll(/\s+/g)].map((m) => m.index);
  if (label.length < 13 || !spaces.length) return [label];
  const at = spaces.reduce((a, b) => (Math.abs(b - label.length / 2) < Math.abs(a - label.length / 2) ? b : a));
  return [label.slice(0, at), label.slice(at).trim()];
}

export function wheelScene(labels) {
  const part = el('g', { class: 'turns' }, labels.map((label, i) => {
    const [fill, ink] = FILL[slotColor(i, labels.length)];
    const mid = (360 / labels.length) * (i + 0.5);
    const lines = labelLines(label);
    const size = Math.min(7, 66 / Math.max(...lines.map((l) => [...l].length)), 90 / labels.length / lines.length);
    return el('g', {}, el('path', { d: slicePath(i, labels.length), fill }),
      lines.map((line, n) => el('text', { x: 93, y: 50 + (n - (lines.length - 1) / 2) * size, class: 'big', fill: ink, 'font-size': size, 'text-anchor': 'end', 'dominant-baseline': 'central', transform: `rotate(${mid - 90} 50 50)` }, line)));
  }), el('circle', { cx: 50, cy: 50, r: 6, fill: '#10214f' }));
  const node = el('div', { class: 'spinner' }, el('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' }, part, el('path', { d: 'M45 -3h10l-5 9z', fill: '#10214f' })));
  return { node, part };
}
export const wheelLabels = () => (store.wheel ?? WHEEL[store.lang]).map((s) => s.trim()).filter(Boolean);

function wheel(onLeave, rerender) {
  const labels = wheelLabels();
  const { node, part: disc } = wheelScene(labels);
  const result = el('p', { class: 'result big', role: 'status' });
  const go = spinner(disc, labels.length, wheelAngle, onLeave, (i) => { result.textContent = labels[i]; });
  const button = el('button', { class: 'btn solid', type: 'button', disabled: labels.length < 2, onclick: () => { result.textContent = ''; go(button); } }, t('spinNow'));

  return el('main', { class: 'wrap' }, node, result, el('div', { class: 'row' }, button), wheelEditor(rerender));
}

// `changed` draws the page again, which closes nothing: the editor remembers that it was open.
export function wheelEditor(changed) {
  const slices = store.wheel ?? WHEEL[store.lang];
  const edit = (next) => { store.wheel = next; save(); changed(); };
  return el('details', { open: wheelEditor.open, ontoggle: (e) => { wheelEditor.open = e.target.open; } }, el('summary', {}, t('editWheel')),
    el('ul', { class: 'slices' }, slices.map((label, i) => el('li', {},
      el('input', { value: label, maxlength: 24, id: `slice-${i}`, 'aria-label': t('slice', { n: num(i + 1) }), onchange: (e) => edit(slices.with(i, e.target.value)) }),
      el('button', { class: 'btn small', type: 'button', disabled: slices.length <= 2, 'aria-label': `${t('remove')} ${label}`, onclick: () => edit(slices.toSpliced(i, 1)) }, t('remove'))))),
    el('div', { class: 'row' },
      el('button', { class: 'btn', type: 'button', disabled: slices.length >= MAX_SLICES, onclick: () => { edit([...slices, '']); document.getElementById(`slice-${slices.length}`)?.focus(); } }, t('addSlice')),
      el('button', { class: 'btn', type: 'button', onclick: () => edit(null) }, t('reset'))));
}
