import { el } from '../dom.js';
import { t } from '../i18n.js';
import { store, save } from '../store.js';
import { createDeck } from '../random.js';
import { playerEmoji } from '../emoji.js';
import { openDialog } from '../dialog.js';
import { award, peopleButtons, scoreList } from '../scores.js';
import { cardButton, passPhone } from '../secret.js';
import { MISSIONS } from '../content/missions.js';

const deal = createDeck(MISSIONS, 'missions');

// Missions last a whole party, so they are saved: { [player name]: { en, bn, state } }.
// `state` is open, done, caught, or late when the group ended the missions first.
export function mission({ needPlayers }) {
  if (store.players.length < 2) return [needPlayers()];
  const main = el('main', { class: 'wrap' });
  const go = (text, onclick) => el('div', { class: 'sticky' }, el('button', { class: 'btn solid go', type: 'button', onclick }, text));
  const of = (i) => store.missions[store.players[i]];
  const everyone = () => store.players.map((_, i) => i);
  const set = (i, value) => { store.missions[store.players[i]] = value; save(); };

  // A dealt mission is saved as soon as its card opens, so stopping halfway keeps the ones already seen.
  function give(people) {
    passPhone({ color: 'orange', people, done: draw, stopped: draw, card: (i, next) => {
      if (of(i)?.state !== 'open') set(i, { ...deal(), state: 'open' });
      const text = el('p', { class: 'big ask-big' }, of(i)[store.lang]);
      return [el('p', { class: 'kind' }, t('yourMission')), text, el('p', {}, t('missionHint')),
        el('div', { class: 'row' }, cardButton(t('swapIt'), () => { set(i, { ...deal(), state: 'open' }); text.textContent = of(i)[store.lang]; }, 'white'), cardButton(t('hideIt'), next))];
    } });
  }

  function draw() {
    const open = everyone().filter((i) => of(i)?.state === 'open');
    const dealt = everyone().some((i) => of(i));
    if (!dealt) {
      main.replaceChildren(el('p', { class: 'lead' }, t('missionRules')), el('p', { class: 'note' }, t('missionPoints')), go(t('dealMissions'), () => give(everyone())));
      return;
    }
    main.replaceChildren(...[
      el('p', { class: 'lead' }, t(open.length ? 'missionBoard' : 'missionsOver')),
      el('ul', { class: 'board' }, everyone().map((i) => {
        const now = of(i);
        return el('li', {}, el('button', { type: 'button', onclick: () => ask(i) }, playerEmoji(i),
          el('span', { class: 'said' }, el('span', { class: 'big' }, store.players[i]), el('span', {}, now ? t(`${now.state}State`, { mission: now[store.lang] }) : t('noMission')))));
      })),
      !open.length && scoreList('mission'),
      open.length ? el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: endAll }, t('endMissions')))
        : go(t('newMissions'), () => { store.missions = {}; save(); give(everyone()); }),
    ].filter(Boolean));
  }

  function endAll() {
    everyone().forEach((i) => { if (of(i)?.state === 'open') of(i).state = 'late'; });
    save();
    draw();
    scrollTo(0, 0);
  }

  function ask(i) {
    const name = store.players[i];
    const button = (text, onclick, style = '') => el('button', { class: `btn ${style}`, type: 'button', onclick }, text);
    const close = button(t('close'), () => dialog.close());
    const end = (state, scorer) => { of(i).state = state; save(); award('mission', scorer); dialog.close(); draw(); };
    const caught = () => dialog.replaceChildren(el('h2', { class: 'big' }, t('whoCaught', { name })), peopleButtons((by) => end('caught', by), (other) => other !== i), el('div', { class: 'row' }, close));
    const parts = of(i)?.state === 'open'
      ? [button(t('didMission'), () => end('done', name), 'solid'), button(t('gotCaught'), caught), button(t('seeMission'), () => { dialog.close(); give([i]); })]
      : [button(t('newMission'), () => { dialog.close(); give([i]); }, 'solid')];
    const dialog = openDialog('sheet', el('h2', { class: 'big' }, name), el('div', { class: 'stack' }, parts, close));
  }

  draw();
  return [main];
}
