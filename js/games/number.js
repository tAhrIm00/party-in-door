import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { createDeck, randomInt } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { addPoints, pointsText, scoreList } from '../scores.js';
import { play } from '../sound.js';
import { fit } from './round.js';
import { chosenWay, wayPicker } from '../ways.js';
import { BIG_IDEAS, IDEAS } from '../content/questions.js';

const WAYS = [{ id: 'toThousand' }, { id: 'toHundred' }];
// The biggest number that can come up.
export const mostOf = (way) => (way === 'toHundred' ? 100 : 1000);
const ideas = { 100: createDeck(IDEAS, 'ideas'), 1000: createDeck(BIG_IDEAS, 'bigIdeas') };
let turn = 0;

// Closer guesses are worth more. With bigger numbers a guess may be further off.
export function numberPoints(number, guess, most = 100) {
  const off = Math.abs(number - guess);
  if (off === 0) return 3;
  if (off <= most / 20) return 2;
  return off <= most * 0.15 ? 1 : 0;
}

// A right or close guess is worth more after only a few questions. The questions have to be counted for that.
const few = (most) => (most === 100 ? [3, 6] : [5, 10]);
export const questionBonus = (asked, points, most = 100) => (points && asked ? few(most).filter((limit) => asked <= limit).length : 0);

// Choosing a number: type it, slide to it, or go one step at a time. Returns the element and a function that gives the number.
export function guessPicker(most, style = '') {
  let value = most / 2;
  const shown = el('input', { class: 'big typed', type: 'text', inputmode: 'numeric', maxlength: 6, autocomplete: 'off', enterkeyhint: 'done', 'aria-label': t('yourGuess') });
  const slider = el('input', { type: 'range', min: 1, max: most, 'aria-label': t('yourGuess'), oninput: () => set(slider.valueAsNumber) });
  const set = (n) => { value = Math.min(most, Math.max(1, n)); slider.valueAsNumber = value; shown.value = num(value); };
  // Bangla digits count too. What is typed is only tidied up afterwards, so that the cursor does not jump.
  shown.addEventListener('input', () => { const n = Number(shown.value.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '')); if (n) { value = Math.min(most, n); slider.valueAsNumber = value; } });
  shown.addEventListener('focus', () => shown.select());
  shown.addEventListener('blur', () => set(value));
  shown.addEventListener('keydown', (event) => { if (event.key === 'Enter') shown.blur(); });
  const nudge = (by) => el('button', { class: `btn ${style}`, type: 'button', 'aria-label': num(by), onclick: () => set(value + by) }, `${by > 0 ? '+' : '−'}${Math.abs(by) > 1 ? num(Math.abs(by)) : ''}`);
  set(value);
  return { value: () => value, node: el('div', { class: 'guess' }, shown, el('div', { class: 'slide' }, nudge(-1), slider, nudge(1)), most > 100 && el('div', { class: 'steps' }, nudge(-50), nudge(-10), nudge(10), nudge(50))) };
}

// Counts questions with one big button. `changed` gets the new number.
export function questionCounter(start, changed, style = '') {
  let n = start;
  const shown = el('p', { class: 'strong', role: 'status' });
  const less = el('button', { class: `btn small ${style}`, type: 'button', 'aria-label': t('oneLess'), onclick: () => set(n - 1) }, '−');
  const draw = () => { shown.textContent = t(n === 1 ? 'oneQuestion' : 'someQuestions', { n: num(n) }); less.disabled = !n; };
  const set = (next) => { n = next; draw(); changed(n); };
  draw();
  return el('div', { class: 'counter' }, el('button', { class: `btn ${style}`, type: 'button', onclick: () => set(n + 1) }, t('iAsked')), less, shown);
}

export function number({ onLeave, needPlayers }) {
  if (store.players.length < 2) return [needPlayers()];
  const people = store.players;
  turn %= people.length;
  const main = el('main', { class: 'wrap' });
  const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));
  let timer;
  onLeave(() => clearTimeout(timer));

  function setup() {
    const way = chosenWay('number', WAYS).id;
    const dealIdea = ideas[mostOf(way)];
    const idea = el('p', { class: 'big' }, dealIdea()[store.lang]);
    main.replaceChildren(wayPicker('number', WAYS, setup),
      el('div', { class: 'turn' }, playerEmoji(turn), el('p', {}, t('foreheadTurn')), el('p', { class: 'big' }, people[turn]),
        el('button', { class: 'btn small', type: 'button', onclick: () => { turn = (turn + 1) % people.length; setup(); } }, t('someoneElse'))),
      el('p', { class: 'lead' }, t('numberRules', { most: num(mostOf(way)) })),
      el('div', { class: 'card gap' }, el('p', { class: 'kind' }, t('askLike')), idea,
        el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => { idea.textContent = dealIdea()[store.lang]; } }, t('another')))),
      el('p', { class: 'note' }, t(`${way}Points`)), go(t('start'), () => hold(mostOf(way))));
  }

  // The number faces the friends while the phone is on the player's forehead.
  function hold(most) {
    const secret = 1 + randomInt(most);
    let asked = 0;
    const word = el('p', { class: 'big', 'aria-live': 'polite' });
    const hide = el('button', { class: 'btn solid', type: 'button', disabled: true, onclick: () => guess(dialog, secret, most, asked) }, t('hideNumber'));
    const counter = questionCounter(0, (n) => { asked = n; }, 'white');
    counter.hidden = true;
    const dialog = openDialog('round c-blue',
      el('div', { class: 'round-top' }, el('p', { class: 'step' }, ''), el('button', { class: 'btn small white', type: 'button', onclick: () => dialog.close() }, t('stop'))),
      el('div', { class: 'note' }, t('foreheadReady')), el('div', { class: 'word' }, word), counter, el('div', { class: 'row' }, hide));
    const refit = () => fit(word);
    addEventListener('resize', refit);
    dialog.addEventListener('close', () => { clearTimeout(timer); removeEventListener('resize', refit); });
    onLeave(() => removeEventListener('resize', refit));
    const count = (left) => {
      word.textContent = num(left || secret);
      refit();
      if (left) { play('tick'); timer = setTimeout(() => count(left - 1), 1000); return; }
      dialog.querySelector('.note').textContent = t('numberNote', { name: people[turn] });
      hide.disabled = false;
      counter.hidden = false;
      refit();
    };
    count(3);
  }

  function guess(dialog, secret, most, asked) {
    const picker = guessPicker(most, 'white');
    dialog.replaceChildren(el('div', { class: 'secret' }, el('p', { class: 'lead' }, t('guessNow', { name: people[turn] })), picker.node,
      el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: () => { dialog.close(); result(secret, picker.value(), most, asked); } }, t('thatsIt')))));
  }

  function result(secret, said, most, asked) {
    const name = people[turn];
    const close = numberPoints(secret, said, most);
    const bonus = questionBonus(asked, close, most);
    const points = close + bonus;
    addPoints('number', name, points);
    const at = turn;
    turn = (turn + 1) % people.length;
    main.replaceChildren(
      el('div', { class: 'turn', role: 'status' }, playerEmoji(at), el('p', { class: 'lead' }, t('numberWas', { name })), el('p', { class: 'big' }, num(secret)),
        el('p', { class: 'lead' }, t(points === 3 ? 'spotOn' : 'saidNumber', { n: num(said) })), el('p', { class: 'lead strong' }, pointsText(points)), el('p', { class: 'lead' }, t(asked === 1 ? 'oneQuestion' : 'someQuestions', { n: num(asked) })), bonus > 0 && el('p', { class: 'note' }, t('fewQuestions', { n: num(bonus) }))),
      scoreList('number'), go(t('nextUp', { name: people[turn] }), setup));
    scrollTo(0, 0);
  }

  setup();
  return [main];
}
