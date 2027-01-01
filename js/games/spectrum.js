import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck, randomInt } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { addPoints, pointsText, scoreList } from '../scores.js';
import { cardButton, passPhone } from '../secret.js';
import { scaleLine, scaleSlider } from '../scale.js';
import { scalePoints } from '../room/rules-turns.js';
import { SCALES } from '../content/scales.js';

const deal = createDeck(SCALES, 'scales');
let turn = 0;

// One player sees a hidden point on a scale and gives a clue. The next player moves the slider with the group's help,
// and both of them get the points.
export function spectrum({ needPlayers }) {
  const people = store.players;
  if (people.length < 2) return [needPlayers()];
  turn %= people.length;
  const main = el('main', { class: 'wrap' });
  const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));
  const top = (seat, text) => el('div', { class: 'turn', role: 'status' }, playerEmoji(seat), el('p', { class: 'big' }, people[seat]), el('p', { class: 'lead' }, text));

  function setup() {
    main.replaceChildren(top(turn, t('turn')), el('p', { class: 'lead' }, t('spectrumRules', { name: people[(turn + 1) % people.length] })), el('p', { class: 'note' }, t('spectrumPoints')),
      go(t('showPoint'), () => {
        const scale = deal();
        const target = 5 + randomInt(91);
        passPhone({ color: 'blue', people: [turn], done: () => guess(scale, target),
          card: (i, next) => [el('p', { class: 'kind' }, t('justYou')), scaleLine(scale, { target }), el('p', { class: 'lead' }, t('sayClue')), el('div', { class: 'row' }, cardButton(t('hideIt'), next))] });
      }));
  }
  function guess(scale, target) {
    const guesser = (turn + 1) % people.length;
    const slider = scaleSlider(scale);
    main.replaceChildren(top(guesser, t('foreheadTurn')), slider.node, el('p', { class: 'lead' }, t('slideTo')), go(t('thatsIt'), () => {
      const n = slider.value();
      const points = scalePoints(target, n);
      [turn, guesser].forEach((seat) => addPoints('spectrum', people[seat], points));
      const names = `${people[turn]} + ${people[guesser]}`;
      turn = (turn + 1) % people.length;
      main.replaceChildren(el('p', { class: 'big ask-big center', role: 'status' }, points ? `${names}: ${pointsText(points)}` : t('allFar')), scaleLine(scale, { target, marks: [{ seat: guesser, n }] }), scoreList('spectrum'), go(t('nextUp', { name: people[turn] }), setup));
      scrollTo(0, 0);
    }));
    scrollTo(0, 0);
  }
  setup();
  return [main];
}
