import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store, save } from '../store.js';
import { createDeck } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { addPoints, keepsScore, scoreList } from '../scores.js';
import { packDealer, packPicker } from '../packs.js';
import { chosenWay, wayPicker } from '../ways.js';
import { askForTilt, watchTilt } from '../tilt.js';
import { play } from '../sound.js';
import { WORDS } from '../content/words.js';
import { FORBIDDEN } from '../content/forbidden.js';

const LENGTHS = [60, 90, 120];
const FLASH_MS = 650;

// Makes the text as big as its box allows.
export function fit(node) {
  const box = node.parentElement;
  let size = Math.min(170, box.clientHeight * 0.6);
  do node.style.fontSize = `${size}px`; while ((node.scrollWidth > box.clientWidth || node.scrollHeight > box.clientHeight) && (size *= 0.92) > 20);
}

export const secondsPicker = (changed) => el('div', { class: 'chips', role: 'group', 'aria-label': t('time') }, LENGTHS.map((s) => el('button', {
  class: 'btn small', type: 'button', 'aria-pressed': String(store.seconds === s), onclick: () => { store.seconds = s; save(); changed(); },
}, t('seconds', { n: num(s) }))));

// A word with the words that were not allowed next to it, if it has any.
export const bannedToo = (item) => el('span', { class: 'said' }, el('span', {}, item[store.lang]), item[`${store.lang}Banned`] && el('small', {}, item[`${store.lang}Banned`].join(', ')));

// The others check a round of forbidden words. They tap the words where a banned word was said.
//   can: for every item, whether it can still be called out.  called(): the places of the ones they tapped
export function callList(items, can) {
  const on = new Set();
  return { called: () => [...on], node: el('ul', { class: 'calls' }, items.map((item, i) => can[i] && el('li', {}, el('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: ({ currentTarget }) => {
    if (!on.delete(i)) on.add(i);
    currentTarget.setAttribute('aria-pressed', String(on.has(i)));
    currentTarget.lastChild.textContent = on.has(i) ? t('saidIt') : '';
  } }, bannedToo(item), el('span', { class: 'strong' }))))) };
}

// One timed round: a word at a time, with buttons for got it and pass.
//   banned: shows the words that may not be said, and a button for slips
//   ways: ways to play, which the group picks from when there are two
//     actor: names the friend who acts each word, who also earns a point
//     tilt: the phone may be on a forehead, so nodding works too
export function timedGame({ key, color, deal, picksPacks, banned, ways = [{ id: key }] }) {
  let turn = 0;

  return ({ onLeave, rerender }) => {
    const people = store.players;
    const scoring = keepsScore();
    turn %= Math.max(people.length, 1);
    const main = el('main', { class: 'wrap setup' });
    let stop = () => {};
    onLeave(() => stop());

    function setup() {
      const way = chosenWay(key, ways);
      main.replaceChildren(...[
        ways.length > 1 && wayPicker(key, ways, setup),
        scoring && el('div', { class: 'turn' }, playerEmoji(turn), el('p', {}, t(`${way.id}Turn`)), el('p', { class: 'big' }, people[turn]),
          el('button', { class: 'btn small', type: 'button', onclick: () => { turn = (turn + 1) % people.length; setup(); } }, t('someoneElse'))),
        el('p', { class: 'lead' }, t(`${way.id}Rules`)),
        picksPacks && el('h2', {}, t('packs')), picksPacks && packPicker(WORDS, 'packs'),
        el('h2', {}, t('time')), secondsPicker(setup),
        el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick: start }, t('start'))),
      ].filter(Boolean));
    }

    function start() {
      const { id, actor, tilt } = chosenWay(key, ways);
      if (tilt) askForTilt();
      const answers = [];
      const others = people.map((_, i) => i).filter((i) => i !== turn);
      let item;
      let who;
      let busy = true;
      let ends;
      let ticking;
      const timers = new Set();
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

      const clock = el('p', { class: 'clock big', role: 'timer' });
      const note = el('div', { class: 'note' }, t(`${id}Ready`));
      const word = el('p', { class: 'big', 'aria-live': 'polite' });
      const list = el('ul', { class: 'banned' });
      const button = (kind, style) => el('button', { class: `btn ${style}`, type: 'button', disabled: true, onclick: () => answer(kind) }, t(kind));
      const buttons = [button('pass', 'white'), banned && button('slip', 'white'), button('got', 'solid')].filter(Boolean);
      const dialog = openDialog(`round c-${color}`,
        el('div', { class: 'round-top' }, clock, el('button', { class: 'btn small white', type: 'button', onclick: () => finish() }, t('endRound'))),
        note, el('div', { class: 'word' }, word), banned && list, el('div', { class: 'row' }, buttons));
      dialog.addEventListener('cancel', (event) => { event.preventDefault(); finish(); });

      const refit = () => fit(word);
      addEventListener('resize', refit);
      const stopTilt = tilt ? watchTilt(() => { dialog.classList.add('tilts'); }, answer) : () => {};
      let lock;
      navigator.wakeLock?.request('screen').then((l) => { lock = l; if (!dialog.open) l.release(); }).catch(() => {});
      stop = () => {
        timers.forEach(clearTimeout);
        clearInterval(ticking);
        removeEventListener('resize', refit);
        stopTilt();
        lock?.release();
        stop = () => {};
      };

      const say = (text) => { word.textContent = text; refit(); };
      function countIn(left) {
        if (left === 0) return begin();
        play('tick');
        say(num(left));
        later(() => countIn(left - 1), 1000);
      }
      function begin() {
        ends = Date.now() + store.seconds * 1000;
        const tick = () => {
          const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
          if (clock.textContent !== num(left)) { clock.textContent = num(left); if (left > 0 && left <= 5) play('tick'); }
          if (left === 0) finish();
        };
        tick();
        ticking = setInterval(tick, 200);
        next();
      }
      function next() {
        dialog.classList.remove('flash-got', 'flash-pass', 'flash-slip');
        item = deal();
        who = others[answers.length % others.length];
        note.replaceChildren(...(actor && scoring ? [playerEmoji(who), t('acts', { name: people[who] })] : [t(`${id}Note`)]));
        if (banned) list.replaceChildren(...item[`${store.lang}Banned`].map((w) => el('li', {}, w)));
        say(item[store.lang]);
        busy = false;
        buttons.forEach((b) => { b.disabled = false; });
      }
      function answer(kind) {
        if (busy) return;
        busy = true;
        buttons.forEach((b) => { b.disabled = true; });
        answers.push({ item, kind, who });
        play(kind);
        navigator.vibrate?.(60);
        dialog.classList.add(`flash-${kind}`);
        list.replaceChildren();
        say(t(`${kind}Flash`));
        later(next, FLASH_MS);
      }
      function finish() {
        stop();
        if (ends) play('end');
        dialog.close();
        if (!ends) setup(); else if (banned && answers.some((a) => a.kind === 'got')) check(answers); else results(answers, actor);
      }
      countIn(3);
    }

    // Everybody looks at the words together before the points are given.
    function check(answers) {
      const list = callList(answers.map((a) => a.item), answers.map((a) => a.kind === 'got'));
      const checked = () => { list.called().forEach((i) => { answers[i].kind = 'called'; }); results(answers); };
      main.replaceChildren(el('div', { class: 'turn', role: 'status' }, scoring && playerEmoji(turn), el('p', { class: 'big' }, scoring ? t('didTheyCheat', { name: people[turn] }) : t('didYouCheat'))),
        el('p', { class: 'lead' }, t('tapCheats')), list.node, el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick: checked }, t('checked'))));
      scrollTo(0, 0);
    }

    function results(answers, actor) {
      const count = (...kinds) => answers.filter((a) => kinds.includes(a.kind)).length;
      const slips = count('slip', 'called');
      const score = Math.max(0, count('got') - slips);
      if (scoring) {
        addPoints(key, people[turn], score);
        if (actor) answers.filter((a) => a.kind === 'got').forEach((a) => addPoints(key, people[a.who]));
        turn = (turn + 1) % people.length;
      }
      const again = el('button', { class: 'btn solid go', type: 'button', onclick: setup }, scoring ? t('nextUp', { name: people[turn] }) : t('playAgain'));
      main.replaceChildren(...[
        el('div', { class: 'turn', role: 'status' }, el('p', { class: 'big' }, t('right', { n: num(count('got')) })), slips ? el('p', {}, t('slips', { n: num(slips) })) : ''),
        scoring && scoreList(key),
        el('ul', { class: 'answers' }, answers.map(({ item, kind }) => el('li', { class: kind }, bannedToo(item), el('span', {}, t(`${kind}Flash`))))),
        el('div', { class: 'sticky' }, again),
      ].filter(Boolean));
      scrollTo(0, 0);
      again.focus({ preventScroll: true });
    }

    setup();
    return [main];
  };
}

const dealWord = packDealer(WORDS, 'packs');
export const charades = timedGame({ key: 'charades', color: 'yellow', deal: dealWord, picksPacks: true, ways: [{ id: 'act' }, { id: 'forehead', actor: true, tilt: true }] });
export const reverse = timedGame({ key: 'reverse', color: 'pink', deal: dealWord, picksPacks: true });
export const forbidden = timedGame({ key: 'forbidden', color: 'green', deal: createDeck(FORBIDDEN, 'forbidden'), banned: true });
