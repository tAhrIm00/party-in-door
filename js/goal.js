// The points that win a game, chosen by the players and remembered for each game. 0 means there is no goal.
// In never have I ever it is the number of fingers everybody starts with.
import { el } from './dom.js';
import { t, num } from './i18n.js';
import { store, save } from './store.js';

const CHOICES = { never: [3, 5, 10] };
// One timed turn can bring in eight points or more, so those games start higher.
const START = { charades: 20, reverse: 20, forbidden: 20, never: 5 };
export const MAX_GOAL = 99;
export const goalOf = (game) => store.goals[game] ?? START[game] ?? 10;
export const goalText = (game, goal = goalOf(game)) => (game === 'never' ? t('fingersEach', { n: num(goal) }) : goal ? t('goalIs', { n: num(goal) }) : t('noGoalYet'));

export function goalPicker(game, changed = () => {}) {
  const box = el('div', { class: 'chips', role: 'group', 'aria-label': t(game === 'never' ? 'fingers' : 'goal') });
  const choices = CHOICES[game] ?? [5, 7, 10, 15, 20];
  const set = (n) => { store.goals[game] = n; save(); draw(); changed(); };
  function draw() {
    const goal = goalOf(game);
    const chip = (n, text) => el('button', { class: 'btn small', type: 'button', 'aria-pressed': String(goal === n), onclick: () => set(n) }, text);
    const own = el('input', { class: 'own', id: `goal-${game}`, type: 'number', inputmode: 'numeric', min: 1, max: MAX_GOAL, placeholder: t('ownNumber'), 'aria-label': t('ownNumber'), value: goal && !choices.includes(goal) ? goal : undefined,
      onchange: () => { if (own.value) set(Math.min(MAX_GOAL, Math.max(1, Math.round(own.valueAsNumber)))); } });
    box.replaceChildren(...choices.map((n) => chip(n, num(n))), own, ...(game === 'never' ? [] : [chip(0, t('noGoal'))]));
  }
  draw();
  return box;
}
