import { randomInt } from '../random.js';

// The player most people voted for, or null when it is a tie or nobody voted.
export function topVote(votes) {
  const count = {};
  for (const id of Object.values(votes)) count[id] = (count[id] ?? 0) + 1;
  const [first, second] = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return first && first[1] !== second?.[1] ? first[0] : null;
}
export const pickOne = (list) => list[randomInt(list.length)];
// Nobody starts a vote alone. Everybody who is `inside` says they are ready, and can take it back. Once more than half
// are ready the others are waited for, and only then may the host go on without somebody who is away.
//   setReady notes one player's tap. It returns false when that changes nothing.
export function setReady(data, from, on) {
  if (data.ready.includes(from) === Boolean(on)) return false;
  data.ready = on ? [...data.ready, from] : data.ready.filter((id) => id !== from);
  return true;
}
export const notReady = (data, inside) => {
  const rest = inside.filter((id) => !data.ready.includes(id));
  return (inside.length - rest.length) * 2 > inside.length ? rest : [];
};
export const allReady = (data, inside) => inside.every((id) => data.ready.includes(id));

// With a talk timer, `talk` is how many seconds the group may talk, and `ends` is when the vote starts by itself.
// Phones agree on the time to within a moment.
export function startTalk(data, now) {
  if (data.talk) data.ends = now + data.talk * 1000;
  return data;
}
export const talkIsOver = (data, now) => Boolean(data.ends) && now >= data.ends - 800;

export const missing = (ids, given) => ids.filter((id) => given[id] === undefined);
