import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { addPoints, manyFaces, pointsText, scoreList } from '../scores.js';
import { TOPICS } from '../content/ideas.js';

const deal = createDeck(TOPICS);
let turn = 0;

// One player says three things out loud. Everybody else points at the lie, and the group taps who got it right.
export function lie({ needPlayers }) {
  const people = store.players;
  if (people.length < 3) return [needPlayers(3)];
  turn %= people.length;
  const main = el('main', { class: 'wrap' });
  const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));
  const top = (seat, text) => el('div', { class: 'turn', role: 'status' }, playerEmoji(seat), el('p', { class: 'big' }, people[seat]), el('p', { class: 'lead' }, text));

  function tell() {
    const idea = el('p', { class: 'big' }, deal()[store.lang]);
    main.replaceChildren(top(turn, t('turn')), el('p', { class: 'lead' }, t('lieRules')),
      el('div', { class: 'card gap' }, el('p', { class: 'kind' }, t('idea')), idea, el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => { idea.textContent = deal()[store.lang]; } }, t('another')))),
      el('p', { class: 'note' }, t('liePoints')), go(t('weVoted'), found));
  }
  function found() {
    const others = people.map((name, seat) => ({ name, seat })).filter((p) => p.seat !== turn);
    const faces = manyFaces(others);
    main.replaceChildren(top(turn, t('sayWhich')), el('h2', {}, t('whoFound')), faces.node, go(t('givePoints'), () => {
      const right = faces.chosen();
      const fooled = others.length - right.length;
      right.forEach((seat) => addPoints('lie', people[seat]));
      addPoints('lie', people[turn], fooled);
      const teller = turn;
      turn = (turn + 1) % people.length;
      main.replaceChildren(top(teller, fooled ? t('fooled', { name: people[teller], points: pointsText(fooled) }) : t('fooledNobody', { name: people[teller] })), scoreList('lie'), go(t('nextUp', { name: people[turn] }), tell));
      scrollTo(0, 0);
    }));
    scrollTo(0, 0);
  }
  tell();
  return [main];
}
