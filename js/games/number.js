import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { createDeck, randomInt } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { addPoints, pointsText, scoreList } from '../scores.js';
import { play } from '../sound.js';
import { fit } from './round.js';
import { IDEAS } from '../content/questions.js';

const dealIdea = createDeck(IDEAS);
let turn = 0;

// Closer guesses are worth more.
export function numberPoints(number, guess) {
  const off = Math.abs(number - guess);
  if (off === 0) return 3;
  if (off <= 5) return 2;
  return off <= 15 ? 1 : 0;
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
    const idea = el('p', { class: 'big' }, dealIdea()[store.lang]);
    main.replaceChildren(
      el('div', { class: 'turn' }, playerEmoji(turn), el('p', {}, t('foreheadTurn')), el('p', { class: 'big' }, people[turn]),
        el('button', { class: 'btn small', type: 'button', onclick: () => { turn = (turn + 1) % people.length; setup(); } }, t('someoneElse'))),
      el('p', { class: 'lead' }, t('numberRules')),
      el('div', { class: 'card gap' }, el('p', { class: 'kind' }, t('askLike')), idea,
        el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => { idea.textContent = dealIdea()[store.lang]; } }, t('another')))),
      el('p', { class: 'note' }, t('numberPoints')), go(t('start'), hold));
  }

  // The number faces the friends while the phone is on the player's forehead.
  function hold() {
    const secret = 1 + randomInt(100);
    const word = el('p', { class: 'big', 'aria-live': 'polite' });
    const hide = el('button', { class: 'btn solid', type: 'button', disabled: true, onclick: () => guess(dialog, secret) }, t('hideNumber'));
    const dialog = openDialog('round c-blue',
      el('div', { class: 'round-top' }, el('p', { class: 'step' }, ''), el('button', { class: 'btn small white', type: 'button', onclick: () => dialog.close() }, t('stop'))),
      el('div', { class: 'note' }, t('foreheadReady')), el('div', { class: 'word' }, word), el('div', { class: 'row' }, hide));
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
    };
    count(3);
  }

  function guess(dialog, secret) {
    const shown = el('output', { class: 'big' }, num(50));
    const slider = el('input', { type: 'range', min: 1, max: 100, value: 50, 'aria-label': t('yourGuess'), oninput: () => { shown.textContent = num(slider.valueAsNumber); } });
    const nudge = (by) => el('button', { class: 'btn white', type: 'button', 'aria-label': num(by), onclick: () => { slider.valueAsNumber += by; shown.textContent = num(slider.valueAsNumber); } }, by > 0 ? '+' : '−');
    dialog.replaceChildren(el('div', { class: 'secret' }, el('p', { class: 'lead' }, t('guessNow', { name: people[turn] })), shown,
      el('div', { class: 'slide' }, nudge(-1), slider, nudge(1)),
      el('div', { class: 'row' }, el('button', { class: 'btn solid', type: 'button', onclick: () => { dialog.close(); result(secret, slider.valueAsNumber); } }, t('thatsIt')))));
  }

  function result(secret, said) {
    const name = people[turn];
    const points = numberPoints(secret, said);
    addPoints('number', name, points);
    const at = turn;
    turn = (turn + 1) % people.length;
    main.replaceChildren(
      el('div', { class: 'turn', role: 'status' }, playerEmoji(at), el('p', { class: 'lead' }, t('numberWas', { name })), el('p', { class: 'big' }, num(secret)),
        el('p', { class: 'lead' }, t(points === 3 ? 'spotOn' : 'saidNumber', { n: num(said) })), el('p', { class: 'lead strong' }, pointsText(points))),
      scoreList('number'), go(t('nextUp', { name: people[turn] }), setup));
    scrollTo(0, 0);
  }

  setup();
  return [main];
}
