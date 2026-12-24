import { el } from './dom.js';

const INK = '#10214f';
const WHITE = '#fff';
const RED = '#e8203a';
const CORAL = '#ff5a3c';
const YELLOW = '#ffc93c';
const line = (d, width = 6, stroke = INK) => ['path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }];
const shape = (d, fill = INK) => ['path', { d, fill }];
const dot = (cx, cy, r, fill = INK) => ['circle', { cx, cy, r, fill }];
const oval = (cx, cy, rx, ry, fill = INK) => ['ellipse', { cx, cy, rx, ry, fill }];
const heart = (x) => ['path', { d: 'M0 9C-16-2-9-13 0-6 9-13 16-2 0 9z', fill: RED, transform: `translate(${x} 42) scale(1.35)` }];

// Every emoji is drawn on a 100 by 100 square, on top of a round face.
const EMOJI = {
  cool: [shape('M12 32h76v6q-2 20-18 20q-13 0-16-16h-8q-3 16-16 16q-16 0-18-20z'), line('M22 38l8 12M62 38l8 12', 3.5, WHITE), line('M34 72q16 12 32 0')],
  love: [heart(32), heart(68), shape('M28 62h44a22 20 0 0 1-44 0z')],
  tongue: [dot(33, 40, 7), line('M58 42q9-11 18 0'), shape('M26 58h48a24 20 0 0 1-48 0z'), shape('M42 66h22v15a11 11 0 0 1-22 0z', '#ff5a6e'), line('M53 68v10', 2.5, '#c4283f')],
  tears: [line('M22 42q10-13 20 0M58 42q10-13 20 0'), shape('M24 56h52a26 25 0 0 1-52 0z'), shape('M29 56h42v7H29z', WHITE), shape('M20 48q-16 12-10 20q8 7 13-3q2-7-3-17zM80 48q16 12 10 20q-8 7-13-3q-2-7 3-17z', '#3fa9f5')],
  shy: [dot(34, 46, 6), dot(66, 46, 6), dot(22, 62, 8, '#ff8a6b'), dot(78, 62, 8, '#ff8a6b'), line('M40 68q10 9 20 0')],
  shock: [line('M20 23q9-8 18-4M80 23q-9-8-18-4', 5), dot(33, 42, 13, WHITE), dot(67, 42, 13, WHITE), dot(33, 42, 5.5), dot(67, 42, 5.5), oval(50, 76, 11, 14), shape('M41 82a10 8 0 0 1 18 0a11 14 0 0 1-18 0z', CORAL)],
  zip: [dot(33, 38, 7), dot(67, 38, 7), line('M24 68h52', 9, WHITE), line('M24 68h52', 2.5), line('M31 62v12M40 62v12M49 62v12M58 62v12M67 62v12', 3), shape('M72 62h12v12H72z', '#8a97b8'), line('M80 74l5 9', 4, '#8a97b8')],
  film: [shape('M10 30h80v8h-4l-3 18q-1 5-6 5H60q-5 0-6-5l-2-8h-4l-2 8q-1 5-6 5H23q-5 0-6-5l-3-18h-4z', WHITE), shape('M20 36h24l-3 18H24z', RED), shape('M56 36h24l-4 18H59z', '#19b5e8'), shape('M30 70h40a20 17 0 0 1-40 0z'), shape('M38 81q12-8 24 0q-12 9-24 0z', CORAL)],
  mask: [shape('M10 34q20-9 40 0q20-9 40 0q2 26-20 24q-13-1-20-10q-7 9-20 10q-22 2-20-24z'), oval(31, 43, 9, 7, WHITE), oval(69, 43, 9, 7, WHITE), dot(35, 43, 4), dot(73, 43, 4), line('M38 74q16 8 27-7')],
  devil: [line('M22 30l20 9M78 30l-20 9'), dot(35, 46, 6), dot(65, 46, 6), shape('M24 60q26 12 52 0q-4 26-26 26T24 60z'), shape('M30 63q20 8 40 0l-2 7q-18 6-36 0z', WHITE)],
};
const HORNS = shape('M14 26Q4 10 10-4Q20 6 36 9zM86 26Q96 10 90-4Q80 6 64 9z', RED);

// One light colour per player, so no two of the 12 players match. All stand out on orange and on sky blue.
export const SKINS = [YELLOW, '#ff9ec4', '#8fe3c0', '#9cc4ff', '#cff25e', '#d2b2ff', WHITE, '#4fc3d9', '#f1d2a9', '#c3ccdd', '#7ed67a', '#ffe99a'];
const FACES = Object.keys(EMOJI);

export function emoji(name, skin = YELLOW) {
  const parts = [dot(50, 50, 50, skin), ...EMOJI[name]];
  if (name === 'devil') parts.unshift(HORNS);
  return el('svg', { class: 'emoji', viewBox: '0 0 100 100', 'aria-hidden': 'true' }, parts.map(([tag, props]) => el(tag, props)));
}
// Player number i always gets the same colour and emoji, on every screen.
export const playerEmoji = (i, name = FACES[i % FACES.length]) => emoji(name, SKINS[i % SKINS.length]);
