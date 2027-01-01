// The talk timer: when the time is up, the vote starts even if somebody still wants to talk. Off until the group picks a time.
import { el } from './dom.js';
import { t, num } from './i18n.js';
import { store, save } from './store.js';
import { play } from './sound.js';

const TIMES = [0, 60, 120, 180, 300];
export const HAS_TALK = ['imposter', 'killer'];

export const talkPicker = (changed) => el('div', { class: 'chips', role: 'group', 'aria-label': t('talkTime') }, TIMES.map((s) => el('button', {
  class: 'btn small', type: 'button', 'aria-pressed': String(store.talk === s), onclick: () => { store.talk = s; save(); changed(); },
}, s ? t('minutes', { n: num(s / 60) }) : t('noTimer'))));

// Shows how long is left until `ends`, for as long as it is on the page. `over` runs when the time is up, and again every
// two seconds until the page changes, in case the first message got lost.
export function talkClock(ends, now, over) {
  const node = el('p', { class: 'strong talk', role: 'timer' });
  let last;
  let asked = 0;
  const tick = () => {
    const left = Math.max(0, Math.ceil((ends - now()) / 1000));
    if (left !== last) {
      if (last !== undefined && left <= 5) play(left ? 'tick' : 'end');
      last = left;
      const seconds = left % 60;
      node.textContent = t('voteIn', { time: `${num(Math.floor(left / 60))}:${seconds < 10 ? num(0) : ''}${num(seconds)}` });
    }
    if (!left && now() > asked + 2000) { asked = now(); over(); }
  };
  const timer = setInterval(() => { if (node.isConnected) tick(); else clearInterval(timer); }, 200);
  if (ends > now()) tick();
  return node;
}
