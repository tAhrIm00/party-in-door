import { el } from './dom.js';

// Each mood is a list of [drawing, filled]. Unfilled drawings are thick lines.
const eyes = (r) => [[`M${32 - r} 41a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0M${68 - r} 41a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, true]];
const MOOD = {
  wow: [...eyes(6.5), ['M40 69a10 13 0 1 0 20 0a10 13 0 1 0-20 0', true]],
  sly: [...eyes(6.5), ['M21 26l20 7M79 26l-20 7M35 69q20 10 31-7']],
  shy: [...eyes(5.5), ['M41 65q9 9 18 0']],
  laugh: [['M24 44q8-12 16 0M60 44q8-12 16 0'], ['M27 60h46a23 23 0 0 1-46 0z', true]],
  wink: [['M25.500 41a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0', true], ['M60 41h16M32 63q18 21 36 0']],
  dizzy: [['M25 34l14 14m0-14l-14 14M61 34l14 14m0-14l-14 14M30 69q7-10 13.500 0t13.500 0t13.500 0']],
};
const MOODS = Object.keys(MOOD);
export const COLORS = ['orange', 'blue', 'yellow', 'pink', 'mint', 'violet', 'lime', 'teal', 'sand', 'red'];

export function face(mood) {
  return el('svg', { class: 'face', viewBox: '0 0 100 100', 'aria-hidden': 'true' },
    MOOD[mood].map(([d, filled]) => el('path', filled ? { d, fill: 'currentColor' } : { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
}

// Every seat keeps its own colour and mood, so players can spot themselves.
export const colorOf = (i) => COLORS[i % COLORS.length];
export const avatar = (i, mood = MOODS[i % MOODS.length]) => el('span', { class: `avatar c-${colorOf(i)}` }, face(mood));
