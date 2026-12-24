import { randomInt } from '../random.js';

// The player most people voted for, or null when it is a tie or nobody voted.
export function topVote(votes) {
  const count = {};
  for (const id of Object.values(votes)) count[id] = (count[id] ?? 0) + 1;
  const [first, second] = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return first && first[1] !== second?.[1] ? first[0] : null;
}
export const pickOne = (list) => list[randomInt(list.length)];
export const missing = (ids, given) => ids.filter((id) => given[id] === undefined);
