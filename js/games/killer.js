import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store } from '../store.js';
import { randomInt, shuffle } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { openDialog, toast } from '../dialog.js';
import { addPoints, peopleButtons, scoreList } from '../scores.js';
import { cardButton, passPhone, samePeople } from '../secret.js';
import { chosenWay, wayPicker } from '../ways.js';
import { talkClock, talkPicker } from '../talk.js';

const WAYS = [{ id: 'wink', least: 4 }, { id: 'mafia', least: 5 }];
const COLOR = 'green';
let round;

// Mafia: one mafia player for up to 6 people, two for 7 to 9, three for 10 to 12.
export function dealRoles(count) {
  const mafia = Math.max(1, Math.floor((count - 1) / 3));
  return shuffle(Array.from({ length: count }, (_, i) => (i < mafia ? 'mafia' : ['doctor', 'detective'][i - mafia] ?? 'villager')));
}
// Which side has won, if any. The mafia wins once the others no longer outnumber it.
export function winningSide(roles, out) {
  const inside = roles.filter((_, i) => !out.includes(i));
  const mafia = inside.filter((role) => role === 'mafia').length;
  if (!mafia) return 'village';
  return mafia >= inside.length - mafia ? 'mafia' : null;
}

export function killer({ needPlayers, addPlayers }) {
  if (store.players.length < WAYS[0].least) return [needPlayers(WAYS[0].least)];
  if (!samePeople(round)) round = undefined;
  const main = el('main', { class: 'wrap' });
  const show = (...parts) => { main.replaceChildren(...parts.filter(Boolean)); scrollTo(0, 0); };
  const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));
  const isIn = (i) => !round.out.includes(i);
  const playing = () => round.people.map((_, i) => i).filter(isIn);

  function setup() {
    round = undefined;
    const way = chosenWay('killer', WAYS);
    const enough = store.players.length >= way.least;
    show(wayPicker('killer', WAYS, setup), el('p', { class: 'lead' }, t(`${way.id}Rules`)), el('p', { class: 'note' }, t(`${way.id}Points`)),
      !enough && el('p', { class: 'lead strong' }, t('needPlayers', { n: num(way.least) })),
      enough && el('h2', {}, t('talkTime')), enough && talkPicker(setup), enough && el('p', { class: 'note' }, t('talkHow')),
      enough ? go(t('start'), way.id === 'wink' ? startWink : startMafia) : go(t('addPlayers'), addPlayers));
  }

  // With a talk timer, a wink game goes to the vote when the time is up. In mafia it says that it is time to vote.
  const startTalk = () => { round.ends = store.talk ? Date.now() + store.talk * 1000 : undefined; };
  const clock = (over) => round.ends && talkClock(round.ends, Date.now, over);

  // Wink murder
  function startWink() {
    const people = [...store.players];
    const fresh = { people, phase: 'wink', out: [], roles: people.map(() => 'safe') };
    fresh.roles[randomInt(people.length)] = 'killer';
    passPhone({ color: COLOR, people: people.map((_, i) => i), done: () => { round = fresh; startTalk(); draw(); }, card: (i, next) => [
      el('p', { class: 'big' }, t(`${fresh.roles[i]}Role`)), el('p', { class: 'lead' }, t(`${fresh.roles[i]}Job`)), el('div', { class: 'row' }, cardButton(t('hideIt'), next)),
    ] });
  }
  const theKiller = () => round.roles.indexOf('killer');
  function leaveWink(i) {
    round.out.push(i);
    if (i === theKiller()) return end('village', []);
    if (playing().length <= 2) return end('mafia', [theKiller()], 2);
    draw();
  }
  function askOut(i) {
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('areYouOut', { name: round.people[i] })), el('div', { class: 'row' },
      el('button', { class: 'btn solid', type: 'button', onclick: () => { dialog.close(); leaveWink(i); } }, t('yesOut')),
      el('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, t('close'))));
  }
  function accuse() {
    const close = el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, t('close')));
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, t('whoAccuses')), peopleButtons((name, by) => {
      dialog.replaceChildren(el('h2', { class: 'big' }, t('whoIsKiller', { name })), peopleButtons((_, i) => {
        dialog.close();
        if (i === theKiller()) return end('village', [by], 2);
        toast(t('wrongOut', { name }));
        leaveWink(by);
      }, (i) => isIn(i) && i !== by), close);
    }, isIn), close);
  }

  // Mafia. Every night each player holds the phone and taps one name, so nobody can tell the roles apart.
  function startMafia() {
    const people = [...store.players];
    round = { people, phase: 'night', night: 1, out: [], roles: dealRoles(people.length), news: null };
    playNight();
  }
  function playNight() {
    const { roles, people } = round;
    let target;
    let saved;
    let partner;
    passPhone({ color: COLOR, people: playing(), stopped: draw, card(i, next, box) {
      const role = roles[i];
      const friends = role === 'mafia' ? people.filter((_, n) => n !== i && roles[n] === 'mafia') : [];
      const pick = (name, n) => {
        if (role === 'mafia') { target = n; partner = people[i]; }
        if (role === 'doctor') saved = n;
        box.replaceChildren(el('p', { class: 'big' }, name), el('p', { class: 'lead' }, t(role === 'detective' ? (roles[n] === 'mafia' ? 'isMafia' : 'notMafia') : `${role}Picked`, { name })),
          el('div', { class: 'row' }, cardButton(t('hideIt'), next)));
        box.scrollTop = 0;
      };
      return [el('p', { class: 'big' }, t(`${role}Role`)), el('p', { class: 'lead' }, t(`${role}Job`)),
        friends.length > 0 && el('p', {}, t('partners', { names: friends.join(', ') })),
        role === 'mafia' && partner !== undefined && el('p', { class: 'strong' }, t('partnerPicked', { name: partner, target: people[target] })),
        peopleButtons(pick, (n) => isIn(n) && (n !== i || role === 'doctor') && !(role === 'mafia' && roles[n] === 'mafia'))];
    }, done() {
      if (target === saved) round.news = { kind: 'quiet' };
      else { round.out.push(target); round.news = { kind: 'killed', i: target }; }
      round.phase = 'day';
      startTalk();
      checkMafia();
    } });
  }
  function checkMafia() {
    const side = winningSide(round.roles, round.out);
    if (!side) return draw();
    end(side, round.roles.map((role, i) => ((role === 'mafia') === (side === 'mafia') ? i : -1)).filter((i) => i >= 0), side === 'mafia' ? 2 : 1);
  }
  function news() {
    if (!round.news) return null;
    const { kind, i } = round.news;
    return el('div', { class: 'turn', role: 'status' }, i !== undefined && playerEmoji(i), i !== undefined && el('p', { class: 'big' }, round.people[i]),
      el('p', { class: 'lead strong' }, t(`${kind}News`)), i !== undefined && el('p', { class: 'lead' }, t(`${round.roles[i]}Was`)));
  }
  function votedOut(i) {
    if (i === undefined) round.news = { kind: 'nobodyOut' };
    else { round.out.push(i); round.news = { kind: 'votedOut', i }; }
    round.phase = 'night';
    round.night += 1;
    checkMafia();
  }

  function end(side, scorers, points) {
    scorers.forEach((i) => addPoints('killer', round.people[i], points));
    Object.assign(round, { phase: 'over', side, scorers });
    draw();
  }

  const phases = {
    // Everybody points at the same time, so the group decides together.
    winkVote() {
      const back = (text) => el('button', { class: 'btn', type: 'button', onclick: () => { round.phase = 'wink'; startTalk(); draw(); } }, t(text));
      show(el('p', { class: 'big ask-big' }, t('pointNow')), el('p', { class: 'lead' }, t('mostVotes')), peopleButtons((name, i) => {
        round.phase = 'wink';
        startTalk();
        if (i !== theKiller()) { toast(t('votedWrong', { name })); return leaveWink(i); }
        round.byVote = true;
        return end('village', playing().filter((n) => n !== i), 1);
      }, isIn), el('div', { class: 'row gap' }, back('tieVote'), back('talkMore')));
    },
    wink() {
      show(clock(() => { if (!document.querySelector('dialog[open]')) { round.phase = 'winkVote'; draw(); } }), el('p', { class: 'lead' }, t('winkBoard')), el('ul', { class: 'board' }, round.people.map((name, i) => el('li', { class: isIn(i) ? '' : 'out' },
        el('button', { type: 'button', disabled: !isIn(i), onclick: () => askOut(i) }, playerEmoji(i), el('span', { class: 'said' }, el('span', { class: 'big' }, name), !isIn(i) && el('span', {}, t('isOut'))))))),
        el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: accuse }, t('accuse'))), go(t('voteTogether'), () => { round.phase = 'winkVote'; draw(); }));
    },
    night() {
      show(news(), el('h2', { class: 'big ask-big' }, t('nightNumber', { n: num(round.night) })), el('p', { class: 'lead' }, t('nightRules')), go(t('startNight'), playNight));
    },
    day() {
      show(news(), clock(() => {}), el('p', { class: 'lead' }, t('dayRules')), el('h2', {}, t('whoGoes')), peopleButtons((_, i) => votedOut(i), isIn),
        el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: () => votedOut() }, t('nobody'))));
    },
    over() {
      const { side, roles, people, scorers } = round;
      const wink = roles.includes('killer');
      const faces = wink ? [theKiller()] : roles.map((role, i) => (role === 'mafia' ? i : -1)).filter((i) => i >= 0);
      const names = faces.map((i) => people[i]).join(', ');
      show(el('div', { class: 'turn', role: 'status' }, el('div', { class: 'crowd' }, faces.map((i) => playerEmoji(i))), el('p', { class: 'big' }, names), el('p', { class: 'lead' }, t(wink ? 'killerWas' : 'mafiaWere'))),
        el('p', { class: 'lead strong' }, wink ? t(round.byVote ? 'killerVoted' : side === 'mafia' ? 'killerWon' : scorers.length ? 'killerCaught' : 'killerSlipped', { name: people[scorers[0]] }) : t(`${side}Won`)),
        !wink && el('ul', { class: 'answers' }, people.map((name, i) => el('li', {}, el('span', {}, name), el('span', {}, t(`${roles[i]}Role`))))),
        scoreList('killer'), go(t('playAgain'), setup));
    },
  };
  function draw() { phases[round.phase](); }

  if (round) draw(); else setup();
  return [main];
}
