import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store } from '../store.js';
import { createDeck, randomInt, shuffle } from '../random.js';
import { talkClock, talkPicker } from '../talk.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { addPoints, peopleButtons, scoreList } from '../scores.js';
import { packDealer, packPicker } from '../packs.js';
import { cardButton, passPhone, samePeople } from '../secret.js';
import { chosenWay, wayPicker } from '../ways.js';
import { WORDS } from '../content/words.js';
import { QUESTIONS } from '../content/questions.js';

const LEAST = 3;
const CHOICES = 12;

// The words an imposter picks from after being caught: the real one among others from the same pack, but never their own.
export function choicesFor(common, other) {
  const rest = shuffle(WORDS[common.pack].filter((word) => word.en !== common.en && word.en !== other?.en));
  return shuffle([common, ...rest.slice(0, CHOICES - 1)]);
}

// Everybody gets the same secret except one player. The group talks, votes, and sees who it was.
//   deal(way): { common, odd }, the two secrets
//   card(round, i, next): what player i sees while holding the phone
//   talk(round): what the group sees while it talks
//   forget: players may look at their own card again. timed: the group may set a talk timer
// A round with `choices` lets somebody who was caught win after all, by picking the right one.
function oddGame({ key, color, ways, picksPacks, deal, card, talk, forget, timed }) {
  let round;

  return ({ needPlayers }) => {
    if (store.players.length < LEAST) return [needPlayers(LEAST)];
    if (!samePeople(round)) round = undefined;
    const main = el('main', { class: 'wrap' });
    const show = (...parts) => { main.replaceChildren(...parts.filter(Boolean)); scrollTo(0, 0); };
    const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));

    function setup() {
      round = undefined;
      show(ways && wayPicker(key, ways, setup), el('p', { class: 'lead' }, t(`${ways ? chosenWay(key, ways).id : key}Rules`)), el('p', { class: 'note' }, `${t('oddPoints')}${timed ? ` ${t('stealPoints')}` : ''}`),
        picksPacks && el('h2', {}, t('packs')), picksPacks && packPicker(WORDS, 'packs'),
        timed && el('h2', {}, t('talkTime')), timed && talkPicker(setup), timed && el('p', { class: 'note' }, t('talkHow')), go(t('start'), start));
    }
    function start() {
      const people = [...store.players];
      const fresh = { people, odd: randomInt(people.length), first: randomInt(people.length), answers: [], phase: 'talk', ...deal(ways && chosenWay(key, ways).id) };
      passPhone({ color, people: people.map((_, i) => i), card: (i, next) => card(fresh, i, next), done: () => { round = fresh; startTalk(); draw(); } });
    }
    const startTalk = () => { round.ends = timed && store.talk ? Date.now() + store.talk * 1000 : undefined; };
    const phases = {
      talk() {
        show(...talk(round), round.ends && talkClock(round.ends, Date.now, () => { if (!document.querySelector('dialog[open]')) { round.phase = 'vote'; draw(); } }), forget && el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: lookAgain }, t('forgot'))),
          go(t('voteNow'), () => { round.phase = 'vote'; draw(); }));
      },
      vote() {
        show(el('p', { class: 'big ask-big' }, t('pointNow')), el('p', { class: 'lead' }, t('mostVotes')), peopleButtons((_, i) => finish(i)),
          el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: () => finish(-1) }, t('tieVote')),
            el('button', { class: 'btn', type: 'button', onclick: () => { round.phase = 'talk'; startTalk(); draw(); } }, t('talkMore'))));
      },
      // The imposter was caught, and picks a word while the others watch.
      steal() {
        const { odd, people, choices } = round;
        show(el('div', { class: 'turn', role: 'status' }, playerEmoji(odd), el('p', { class: 'big' }, people[odd]), el('p', { class: 'lead strong' }, t('caughtYou'))), el('p', { class: 'lead' }, t('stealHow')),
          el('div', { class: 'options two' }, choices.map((word) => el('button', { class: 'btn white', type: 'button', onclick: () => { round.picked = word; round.stolen = word.en === round.common.en; score(); } }, word[store.lang]))));
      },
      result() {
        const { odd, voted, people, stolen, picked } = round;
        const name = people[odd];
        show(el('div', { class: 'turn', role: 'status' }, playerEmoji(odd), el('p', { class: 'big' }, name), el('p', { class: 'lead' }, t(`${key}Was`))),
          el('p', { class: 'lead strong' }, stolen ? t('stole', { name }) : voted === odd ? t('oddCaught') : t('oddEscaped', { name })),
          picked && !stolen && el('p', { class: 'lead' }, t('pickedWrong', { name, word: picked[store.lang] })),
          el('dl', { class: 'reveal' }, el('dt', {}, t(`${key}Common`)), el('dd', { class: 'big' }, round.common[store.lang]),
            el('dt', {}, t(`${key}Odd`, { name })), el('dd', { class: 'big' }, round.other ? round.other[store.lang] : t('noWord'))),
          scoreList(key), go(t('playAgain'), setup));
      },
    };
    const draw = () => phases[round.phase]();
    function finish(voted) {
      round.voted = voted;
      if (voted !== round.odd || !round.choices) return score();
      round.phase = 'steal';
      return draw();
    }
    function score() {
      const { odd, people, voted, stolen } = round;
      round.phase = 'result';
      if (voted === odd && !stolen) people.forEach((name, i) => i !== odd && addPoints(key, name));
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
  key: 'imposter', color: 'green', picksPacks: true, forget: true, timed: true,
  ways: [{ id: 'otherWord' }, { id: 'noWord' }],
  deal(way) {
    const common = dealWord();
    const other = way === 'noWord' ? undefined : createDeck(WORDS[common.pack].filter((word) => word !== common), 'packs')();
    return { common, other, choices: choicesFor(common, other) };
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

const dealQuestion = createDeck(QUESTIONS, 'questions');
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
