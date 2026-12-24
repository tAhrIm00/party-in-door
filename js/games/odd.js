import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck, randomInt } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { addPoints, peopleButtons, scoreList } from '../scores.js';
import { packDealer, packPicker } from '../packs.js';
import { cardButton, passPhone, samePeople } from '../secret.js';
import { chosenWay, wayPicker } from '../ways.js';
import { WORDS } from '../content/words.js';
import { QUESTIONS } from '../content/questions.js';

const LEAST = 3;

// Everybody gets the same secret except one player. The group talks, votes, and sees who it was.
//   deal(way): { common, odd }, the two secrets
//   card(round, i, next): what player i sees while holding the phone
//   talk(round): what the group sees while it talks
//   forget: players may look at their own card again
function oddGame({ key, color, ways, picksPacks, deal, card, talk, forget }) {
  let round;

  return ({ needPlayers }) => {
    if (store.players.length < LEAST) return [needPlayers(LEAST)];
    if (!samePeople(round)) round = undefined;
    const main = el('main', { class: 'wrap' });
    const show = (...parts) => { main.replaceChildren(...parts.filter(Boolean)); scrollTo(0, 0); };
    const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));

    function setup() {
      round = undefined;
      show(ways && wayPicker(key, ways, setup), el('p', { class: 'lead' }, t(`${ways ? chosenWay(key, ways).id : key}Rules`)), el('p', { class: 'note' }, t('oddPoints')),
        picksPacks && el('h2', {}, t('packs')), picksPacks && packPicker(WORDS, 'packs'), go(t('start'), start));
    }
    function start() {
      const people = [...store.players];
      const fresh = { people, odd: randomInt(people.length), first: randomInt(people.length), answers: [], phase: 'talk', ...deal(ways && chosenWay(key, ways).id) };
      passPhone({ color, people: people.map((_, i) => i), card: (i, next) => card(fresh, i, next), done: () => { round = fresh; draw(); } });
    }
    const phases = {
      talk() {
        show(...talk(round), forget && el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: lookAgain }, t('forgot'))),
          go(t('voteNow'), () => { round.phase = 'vote'; draw(); }));
      },
      vote() {
        show(el('p', { class: 'big ask-big' }, t('pointNow')), el('p', { class: 'lead' }, t('mostVotes')), peopleButtons((_, i) => finish(i)),
          el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: () => finish(-1) }, t('tieVote')),
            el('button', { class: 'btn', type: 'button', onclick: () => { round.phase = 'talk'; draw(); } }, t('talkMore'))));
      },
      result() {
        const { odd, voted, people } = round;
        const name = people[odd];
        show(el('div', { class: 'turn', role: 'status' }, playerEmoji(odd), el('p', { class: 'big' }, name), el('p', { class: 'lead' }, t(`${key}Was`))),
          el('p', { class: 'lead strong' }, voted === odd ? t('oddCaught') : t('oddEscaped', { name })),
          el('dl', { class: 'reveal' }, el('dt', {}, t(`${key}Common`)), el('dd', { class: 'big' }, round.common[store.lang]),
            el('dt', {}, t(`${key}Odd`, { name })), el('dd', { class: 'big' }, round.other ? round.other[store.lang] : t('noWord'))),
          scoreList(key), go(t('playAgain'), setup));
      },
    };
    const draw = () => phases[round.phase]();
    function finish(voted) {
      const { odd, people } = round;
      Object.assign(round, { voted, phase: 'result' });
      if (voted === odd) people.forEach((name, i) => i !== odd && addPoints(key, name));
      else addPoints(key, people[odd], 2);
      draw();
    }
    function lookAgain() {
      const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('whoForgot')),
        peopleButtons((_, i) => { dialog.close(); passPhone({ color, people: [i], card: (n, next) => card(round, n, next), done: () => {} }); }),
        el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, t('close'))));
    }

    if (round) draw(); else setup();
    return [main];
  };
}

const dealWord = packDealer(WORDS, 'packs');
export const imposter = oddGame({
  key: 'imposter', color: 'green', picksPacks: true, forget: true,
  ways: [{ id: 'otherWord' }, { id: 'noWord' }],
  deal(way) {
    const common = dealWord();
    if (way === 'noWord') return { common };
    const rest = WORDS[common.pack].filter((word) => word !== common);
    return { common, other: rest[randomInt(rest.length)] };
  },
  card(round, i, next) {
    const word = i === round.odd ? round.other : round.common;
    // With two words nobody knows who is odd, so every card says the same thing around the word.
    return [el('p', { class: 'kind' }, t(word ? 'yourWord' : 'youAre')), el('p', { class: 'big' }, word ? word[store.lang] : t('theImposter')),
      el('p', {}, t(!word ? 'blendIn' : round.other ? 'maybeYou' : 'findThem')), el('div', { class: 'row' }, cardButton(t('hideIt'), next))];
  },
  talk: ({ first, people }) => [el('div', { class: 'turn' }, playerEmoji(first), el('p', { class: 'big' }, people[first]), el('p', { class: 'lead' }, t('goesFirst'))),
    el('p', { class: 'lead' }, t('imposterTalk'))],
});

const dealQuestion = createDeck(QUESTIONS);
export const question = oddGame({
  key: 'question', color: 'orange',
  deal() {
    const pair = dealQuestion();
    const flip = randomInt(2);
    return { common: pair[flip], other: pair[1 - flip] };
  },
  card(round, i, next) {
    const answer = el('input', { id: 'answer', maxlength: 40, autocomplete: 'off', enterkeyhint: 'done', placeholder: t('yourAnswer'), 'aria-label': t('yourAnswer') });
    const save = cardButton(t('saveHide'), () => {});
    save.type = 'submit';
    return [el('p', { class: 'big ask-big' }, (i === round.odd ? round.other : round.common)[store.lang]),
      el('form', { class: 'answer', onsubmit: (event) => {
        event.preventDefault();
        const text = answer.value.trim();
        if (!text) return answer.focus();
        round.answers[i] = text;
        next();
      } }, answer, el('div', { class: 'row' }, save))];
  },
  talk: ({ common, answers, people }) => [el('div', { class: 'card' }, el('p', { class: 'kind' }, t('theQuestion')), el('p', { class: 'big' }, common[store.lang])),
    el('ul', { class: 'scores gap' }, people.map((name, i) => el('li', {}, playerEmoji(i), el('span', { class: 'said' }, el('span', {}, name), el('span', { class: 'big' }, answers[i]))))),
    el('p', { class: 'lead' }, t('questionTalk'))],
});
