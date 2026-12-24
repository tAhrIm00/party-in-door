// The line between two ends, used by guess the spectrum on one phone and in rooms.
import { el } from './dom.js';
import { t } from './i18n.js';
import { store } from './store.js';
import { playerEmoji } from './emoji.js';

// target: shows where the hidden point is, with the parts that are worth points. marks: [{ seat, n }] shows the guesses.
export function scaleLine(scale, { target, marks = [] } = {}) {
  const zone = (off, points) => el('span', { class: `zone z${points}`, style: `left:${Math.max(0, target - off)}%;right:${Math.max(0, 100 - target - off)}%` });
  const [from, to] = scale[store.lang];
  return el('div', { class: 'scale' },
    marks.length > 0 && el('div', { class: 'marks' }, marks.map(({ seat, n }, i) => el('span', { style: `left:${Number(n)}%;--row:${i % 3}` }, playerEmoji(seat)))),
    el('div', { class: 'track' }, target !== undefined && [zone(18, 1), zone(10, 2), zone(4, 3)]),
    el('div', { class: 'ends big' }, el('span', {}, from), el('span', {}, to)));
}
// A slider on the same line. Returns the element and a function that reads the guess.
export function scaleSlider(scale) {
  const slider = el('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': t('yourGuess') });
  const line = scaleLine(scale);
  line.querySelector('.track').append(slider);
  return { node: line, value: () => slider.valueAsNumber };
}
