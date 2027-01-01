// Rooms: everybody plays on their own phone. The host's phone runs the rules in engine.js and link.js carries the
// moves and the results. If the host goes away, another phone takes over with the same saved room.
import { el } from '../dom.js';
import { t, num } from '../i18n.js';
import { store, save, cleanName, MAX_NAME } from '../store.js';
import { playerEmoji } from '../emoji.js';
import { openDialog, toast } from '../dialog.js';
import { openBoard, scoreRows } from '../scores.js';
import { chosenWay, wayPicker } from '../ways.js';
import { LEVELS } from '../games/truth.js';
import { packPicker } from '../packs.js';
import { goalOf, goalPicker, goalText } from '../goal.js';
import { wheelEditor, wheelLabels } from '../games/spin.js';
import { secondsPicker } from '../games/round.js';
import { play } from '../sound.js';
import { latestSeen, learnSeen } from '../seen.js';
import { HAS_TALK, talkPicker } from '../talk.js';
import { WORDS } from '../content/words.js';
import { MOVIES } from '../content/movies.js';
import { RULES, act, begin, clearScores, newRoom, publicState, secretState } from './engine.js';
import { CODE_LENGTH, becomeHost, createRoom, followRoom, isInRoom, joinRoom, leaveRoom, leaveUnseen, loadRoom, lockRoom, removeMember, roomsWork, saveRoom, sendMove } from './link.js';
import { VIEWS } from './views.js';

export { roomsWork };
export const ROOM_GAMES = Object.keys(RULES);
const ways = (...ids) => ids.map((id) => ({ id }));
const WAYS = { truth: LEVELS, imposter: ways('otherWord', 'noWord'), killer: ways('wink', 'mafia'), spin: ways('bottle', 'wheel'), number: ways('toThousand', 'toHundred'), lie: ways('oneLie', 'oneTruth'), sound: ways('hear', 'make'), word: ways('allSee', 'oneSees') };
// Which of the host's settings each game uses.
const isTimed = ({ game, way }) => ['charades', 'reverse', 'forbidden'].includes(game) || way === 'make';
const PACKS = { imposter: [WORDS, 'packs'], charades: [WORDS, 'packs'], reverse: [WORDS, 'packs'], word: [WORDS, 'packs'], movie: [MOVIES, 'movies'] };
const least = ({ game, way }) => (way === 'mafia' ? 5 : RULES[game].least);
// How long the host may be gone before another phone takes over.
const PATIENCE = 8000;
// How many dealt words of each kind the room remembers, for the next phone that runs it.
const SEEN = 120;
// How long a phone may say that it is connecting before it offers to try again.
const SLOW_MS = 8000;

const button = (text, onclick, style = '') => el('button', { class: `btn ${style}`, type: 'button', onclick }, text);
const go = (hash) => { location.hash = hash; };

// The room this phone is in: { code, view, room, seen, tab, rounds, stop }. It stays connected on every page of the app.
let live;
// Redraws the room page. Does nothing while another page is open.
let draw = () => {};
// The game somebody chose before making a room.
let wanted;

const seated = (members) => Object.entries(members).map(([id, m]) => ({ id, ...m })).sort((a, b) => a.seat - b.seat);
const amHost = (mine) => mine.view.host === mine.view.me;
const now = (mine) => Date.now() + mine.view.ahead;

function open(code) {
  if (live?.code === code) return;
  close();
  const mine = live = { code, seen: new Set(), tab: 'main', rounds: {} };
  store.room = code;
  save();
  const moves = (list) => {
    const fresh = list.filter(({ key }) => !mine.seen.has(key));
    fresh.forEach(({ key }) => mine.seen.add(key));
    if (fresh.length) change(mine, (room) => fresh.forEach(({ from, move }) => tryMove(room, from, move, mine)), fresh.map(({ key }) => key));
  };
  const changed = (view) => {
    if (live !== mine) return;
    mine.view = view;
    if (!view.host || !view.members[view.me]) { forget(); toast(t('roomClosed')); draw(); return; }
    if (!amHost(mine)) mine.room = undefined;
    chooseWanted(mine);
    greet(mine);
    watchHost(mine);
    draw();
  };
  followRoom(code, changed, moves).then((stop) => { if (live === mine) mine.stop = stop; else stop(); }, () => { if (live === mine) { close(); draw(); } });
  stayAwake();
}
function chooseWanted(mine) {
  if (!wanted || !mine.view) return;
  if (amHost(mine)) choose(mine, wanted);
  wanted = undefined;
}
// Host only. Somebody who left in the middle of a round and came back missed what was sent, so everybody gets it again.
function greet(mine) {
  const before = mine.known;
  mine.known = amHost(mine) ? Object.keys(mine.view.members) : undefined;
  const playing = Object.values(mine.view.state?.slots ?? {}).flatMap((slot) => slot.people.map((p) => p.id));
  if (mine.known?.some((id) => playing.includes(id) && !before?.includes(id))) change(mine, () => {});
}
function close() {
  live?.stop?.();
  clearTimeout(live?.timer);
  live = undefined;
}
function forget() {
  close();
  store.room = '';
  save();
}
// A move that makes no sense is skipped, so one player cannot stop the game for everybody.
function tryMove(room, from, text, mine) {
  const before = structuredClone(room);
  try { act(room, from, JSON.parse(text) ?? {}, mine.view.host, now(mine)); } catch {
    for (const key of Object.keys(room)) delete room[key];
    Object.assign(room, before);
  }
}

// A sleeping phone drops out of the room, so the screen stays on while this page can be seen.
async function stayAwake() {
  if (live && document.visibilityState === 'visible') await navigator.wakeLock?.request('screen').catch(() => {});
}
document.addEventListener('visibilitychange', stayAwake);

function watchHost(mine) {
  const { members, host, me, online } = mine.view;
  if (members[host]?.online) { clearTimeout(mine.timer); mine.timer = undefined; return; }
  mine.timer ??= setTimeout(() => {
    mine.timer = undefined;
    const now = mine.view;
    if (now.online && !now.members[now.host]?.online && seated(now.members).find((p) => p.online)?.id === me) becomeHost(mine.code, me).catch(() => {});
  }, members[host] && online ? PATIENCE : 0);
}

// Host only. Changes the room, then sends everybody what they may see.
async function change(mine, work, used) {
  mine.room ??= loadRoom(mine.code).then((room) => { learnSeen(room?.seen); return room ?? newRoom(); });
  try {
    const room = await mine.room;
    if (live !== mine || !amHost(mine)) return;
    work(room);
    room.stamp = (room.stamp ?? 0) + 1;
    room.seen = latestSeen(SEEN);
    await saveRoom(mine.code, room, publicState(room), Object.fromEntries(Object.keys(mine.view.members).map((id) => [id, secretState(room, id)])), used);
  } catch {
    // Another phone became the host, so what this one remembers is out of date.
    mine.room = undefined;
  }
}
// Puts the host's choices for a game where everybody can see them.
const choose = (mine, game) => change(mine, (room) => {
  const way = WAYS[game] && chosenWay(game, WAYS[game]).id;
  room.pick = { game, way, goal: RULES[game].noPoints ? 0 : goalOf(game), ...(isTimed({ game, way }) && { seconds: store.seconds }), ...(HAS_TALK.includes(game) && store.talk && { talk: store.talk }) };
});
const start = (mine, { game, ...options }) => change(mine, (room) => {
  begin(room, game, seated(mine.view.members).filter((p) => p.online).map(({ id, name, seat }) => ({ id, name, seat })), { ...options, ...(options.way === 'wheel' && store.wheel && wheelLabels().length > 1 && { wheel: wheelLabels() }) }, now(mine));
});

async function leave(mine) {
  const { me, members, host } = mine.view;
  forget();
  go('games');
  await leaveRoom(mine.code, me, { members, host }).catch(() => {});
}
// Works even while this phone cannot connect. The room hears about it as soon as it can.
function leaveNow(code) {
  if (live?.code === code && live.view) { leave(live); return; }
  forget();
  go('games');
  leaveUnseen(code).catch(() => {});
}

function confirm(text, yes, done) {
  const dialog = openDialog('sheet', el('p', { class: 'big' }, text), el('div', { class: 'row' },
    button(yes, () => { dialog.close(); done(); }, 'solid'), button(t('keepPlaying'), () => dialog.close())));
}
async function share(code) {
  const url = `${location.origin}${location.pathname}#room/${code}`;
  try {
    if (navigator.share) await navigator.share({ title: 'PartyInDoor', text: t('shareText', { code }), url });
    else { await navigator.clipboard.writeText(url); toast(t('linkCopied')); }
  } catch (error) {
    // Closing the share menu is not a failure.
    if (error.name !== 'AbortError') toast(url);
  }
}

// The bar at the bottom of the home page.
export function homeBar() {
  return el('nav', { class: 'home-bar' }, store.room
    ? button(t('backToRoom', { code: store.room }), () => go(`room/${store.room}`), 'white')
    : [button(t('makeRoom'), () => { wanted = undefined; go('make'); }, 'white'), button(t('joinRoom'), () => go('join'))]);
}
// On the page of a game that also works in a room: one phone, or everybody on their own.
export function phonePicker(game) {
  return el('div', { class: 'phones', role: 'group', 'aria-label': t('ways') }, el('button', { class: 'btn small', type: 'button', 'aria-pressed': 'true' }, t('onePhone')),
    el('button', { class: 'btn small', type: 'button', 'aria-pressed': 'false', onclick: () => { wanted = game; go(store.room ? `room/${store.room}` : 'make'); } }, t('ownPhones')));
}

// After a while without a connection, says so and offers a fresh start instead of waiting forever.
function slowHelp() {
  const help = el('div', { role: 'status' });
  setTimeout(() => help.replaceChildren(el('p', { class: 'lead' }, t('slowConnection')), el('div', { class: 'row gap' }, button(t('tryAgain'), () => location.reload(), 'solid'))), SLOW_MS);
  return help;
}
// Asks for a name, and for the code unless this phone makes the room.
export function entryPage(bar, making, code = '') {
  const name = el('input', { id: 'my-name', maxlength: MAX_NAME, autocomplete: 'off', value: store.me, enterkeyhint: 'done' });
  const letters = el('input', { id: 'code', class: 'big', maxlength: CODE_LENGTH, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', value: code, enterkeyhint: 'done' });
  const note = el('p', { class: 'note', role: 'status' });
  const send = el('button', { class: 'btn solid go', type: 'submit' }, t(making ? 'makeRoom' : 'joinRoom'));
  const submit = async (event) => {
    event.preventDefault();
    const me = cleanName(name.value);
    const typed = letters.value.trim().toUpperCase();
    if (!me) { note.textContent = t('empty'); name.focus(); return; }
    if (!making && typed.length < 4) { note.textContent = t('codeShort'); letters.focus(); return; }
    store.me = me;
    save();
    send.disabled = true;
    note.textContent = t('connecting');
    const help = slowHelp();
    note.after(help);
    try {
      const made = making ? await createRoom(me) : typed;
      const outcome = making ? 'in' : await joinRoom(typed, me);
      if (outcome === 'in') {
        open(made);
        if (location.hash === `#room/${made}`) draw(); else go(`room/${made}`);
        return;
      }
      note.textContent = t(outcome);
    } catch { note.textContent = t('noConnection'); }
    help.remove();
    send.disabled = false;
  };
  return el('div', {}, bar(t(making ? 'makeRoom' : 'joinRoom')), el('main', { class: 'wrap' }, el('form', { class: 'entry', onsubmit: submit },
    el('label', { for: 'my-name' }, t('yourName')), name, !making && [el('label', { for: 'code' }, t('roomCode')), letters], note, send),
  making && el('p', { class: 'lead gap' }, t('makeHow'))));
}

export function roomPage(bar, code, onLeave) {
  const page = el('div', { class: 'room' });
  // What is on the screen now. Drawing it again would lose what somebody is typing.
  let shown;
  let entry;
  // The host just tapped another game, so its settings should come into view.
  let jump = false;
  const put = (key, parts) => {
    if (key === shown) return;
    const moved = shown?.slice(0, 40) !== key.slice(0, 40);
    shown = key;
    page.replaceChildren(...parts().filter(Boolean));
    if (moved) scrollTo(0, 0);
    else if (jump) page.querySelector('.settings')?.scrollIntoView();
    jump = false;
  };
  const status = el('div', { class: 'status' });
  const wait = () => put('wait', () => [bar(t('room')), el('main', { class: 'wrap' }, el('p', { class: 'lead' }, t('connecting')), slowHelp(), el('div', { class: 'row gap' }, button(t('leaveRoom'), () => leaveNow(code))))]);

  draw = () => {
    if (live?.code !== code) { if (entry) put('entry', () => [entryPage(bar, false, code)]); return; }
    entry = true;
    if (!live.view) { wait(); return; }
    const mine = live;
    const { view } = mine;
    const slots = view.state?.slots ?? {};
    // A round that just started comes to the front.
    for (const name of ['mission', 'main']) {
      if (slots[name] && slots[name].round !== mine.rounds[name]) mine.tab = name;
      mine.rounds[name] = slots[name]?.round;
    }
    const tab = slots.mission && mine.tab === 'mission' ? 'mission' : 'main';
    const tabs = slots.mission && el('div', { class: 'tabs', role: 'group' }, ['main', 'mission'].map((name) => el('button', {
      class: 'btn small', type: 'button', 'aria-pressed': String(name === tab), onclick: () => { mine.tab = name; draw(); },
    }, t(name === 'mission' ? 'mission' : slots.main?.game ?? 'room'))));
    if (slots[tab]) game(mine, tab, slots[tab], tabs); else lobby(mine, tabs);
    page.classList.toggle('offline', !view.online);
    page.dataset.note = t('noConnection');
  };

  // A mistake in one game must not leave anybody stuck in the room.
  function drawGame(name, ctx) {
    try { return VIEWS[name](ctx).filter(Boolean); } catch (error) {
      console.error(error);
      return [el('p', { class: 'lead' }, t('gameBroke')), el('div', { class: 'row gap' }, button(t('leaveRoom'), () => leaveNow(code)))];
    }
  }
  function lobby(mine, tabs) {
    const { members, host, me, state, locked } = mine.view;
    const isHost = amHost(mine);
    const everyone = seated(members);
    const pick = state?.pick;
    const here = everyone.filter((p) => p.online).length;
    put('lobby'.padEnd(40) + JSON.stringify([store.lang, everyone, host, locked, pick, Boolean(tabs)]), () => [
      el('div', { class: 'c-blue room-top' }, bar(pick ? t('gameRoom', { game: t(pick.game) }) : t('room')), el('p', { class: 'lead' }, t('codeHow')), el('p', { class: 'big code' }, code),
        locked && el('p', { class: 'lead' }, t('lockedNow')),
        el('div', { class: 'row' }, button(t('shareLink'), () => share(code), 'small'), isHost && button(t(locked ? 'unlockRoom' : 'lockRoom'), () => lockRoom(code, !locked).catch(() => {}), 'small'))),
      tabs && el('div', { class: 'gap' }, tabs),
      el('main', { class: 'wrap' }, el('h2', { class: 'big in' }, t(here === 1 ? 'onlyYouIn' : 'playersIn', { n: num(here) })),
        el('ul', { class: `people${everyone.length > 6 ? ' many' : ''}` }, everyone.map((p) => el('li', { class: p.online ? '' : 'away' }, playerEmoji(p.seat), el('span', { class: 'big' }, p.name),
          !p.online && el('small', {}, t('away')), isHost && p.id !== me && button(t('remove'), () => remove(p), 'small')))),
        ...(isHost ? hostChoices(mine, pick, here) : [el('p', { class: 'lead center' }, `${t('isHost', { name: members[host]?.name ?? '…' })} ${pick ? t(`${pick.game}How`) : t('hostChooses')}`),
          pick && !RULES[pick.game].noPoints && el('p', { class: 'lead center strong' }, goalText(pick.game, pick.goal))]),
        el('div', { class: 'row gap' }, button(t('leaveRoom'), () => (here > 1 ? confirm(t('leaveSure'), t('leaveRoom'), () => leave(mine)) : leave(mine))))),
    ]);
  }
  // Somebody who is still here could come straight back, so removing them locks the room first.
  function remove(p) {
    const out = () => removeMember(code, p.id, p.seat).catch(() => {});
    if (p.online) confirm(t('removeSure', { name: p.name }), t('remove'), () => lockRoom(code, true).then(out, () => {})); else out();
  }
  function hostChoices(mine, pick, here) {
    const few = pick && here < least(pick);
    const again = () => choose(mine, pick.game);
    const settings = pick && [
      el('h2', { class: 'big' }, t(pick.game)), el('p', { class: 'lead' }, t(`${pick.game}How`)),
      WAYS[pick.game] && wayPicker(pick.game, WAYS[pick.game], again),
      !RULES[pick.game].noPoints && [el('h2', {}, t(pick.game === 'never' ? 'fingers' : 'goal')), goalPicker(pick.game, again)],
      HAS_TALK.includes(pick.game) && [el('h2', {}, t('talkTime')), talkPicker(again), el('p', { class: 'note' }, t('talkHow'))],
      isTimed(pick) && [el('h2', {}, t('time')), secondsPicker(again)],
      pick.way === 'wheel' && wheelEditor(() => { shown = 'lobby'.padEnd(40); draw(); }),
      PACKS[pick.game] && el('details', {}, el('summary', {}, t('packs')), packPicker(...PACKS[pick.game])),
    ].flat().filter(Boolean);
    // The chosen game comes first, with everything the host can set. The other games are below it.
    return [pick && el('div', { class: 'settings' }, settings), el('h2', {}, t(pick ? 'otherGame' : 'chooseGame')),
      el('div', { class: 'chips', role: 'group', 'aria-label': t('chooseGame') }, ROOM_GAMES.map((name) => el('button', { class: 'btn small', type: 'button', 'aria-pressed': String(name === pick?.game), onclick: () => { jump = true; choose(mine, name); } }, t(name)))),
      el('div', { class: 'sticky' }, few && el('p', { class: 'note' }, t('roomNeeds', { n: num(least(pick)) })),
        el('button', { class: 'btn solid go', type: 'button', disabled: !pick || few, onclick: () => start(mine, pick) }, t('startGame')))];
  }

  function game(mine, name, slot, tabs) {
    const { members, me, host, state, secret } = mine.view;
    // The counts of questions change on the page itself, so that nobody loses what they are typing.
    const { waiting, asked, ...rest } = slot;
    const own = secret?.[name];
    const playing = slot.people.some((p) => p.id === me);
    // The secret card travels separately. Wait until both belong together.
    if (playing && (own?.round !== slot.round || secret.stamp !== state.stamp)) { if (!shown) wait(); return; }
    const isHost = amHost(mine);
    const waitsForMe = waiting.includes(me);
    const { won } = slot;
    const over = Boolean(won) || ['result', 'over'].includes(slot.phase);
    const points = state.scores[slot.game] ?? {};
    const rows = () => seated(members).map((p) => ({ name: p.name, i: p.seat, points: points[p.id] ?? 0 })).sort((a, b) => b.points - a.points);
    const who = (id) => slot.people.find((p) => p.id === id);
    const send = (move) => sendMove(code, me, { ...move, slot: name, round: slot.round }).catch(() => toast(t('noConnection')));
    const newGame = () => { change(mine, (room) => clearScores(room, slot.game)); start(mine, { game: slot.game, ...slot.options }); };
    const board = !RULES[slot.game].noPoints && (() => openBoard(rows(), isHost && newGame));
    const finish = () => change(mine, (room) => { delete room.slots[name]; if (won) clearScores(room, slot.game); });
    const next = isHost
      ? [over && el('div', { class: 'sticky' }, button(t(won ? 'newGame' : 'playAgain'), won ? newGame : () => start(mine, { game: slot.game, ...slot.options }), 'solid go')),
        el('div', { class: 'row gap' }, button(t('otherGame'), () => (over ? finish() : confirm(t('endSure'), t('endRoundAll'), finish))))]
      : [over && el('p', { class: 'note' }, t('hostNext', { name: members[host]?.name ?? '…' }))];
    // An open mission has its own end button, and its result is closed here.
    const controls = name === 'mission' && !over ? [] : next;
    const ctx = { game: slot, secret: own, me, people: slot.people, who, won, isHost: isHost && !won, waiting: waitsForMe, send, now: () => now(mine), latest: () => mine.view.state?.slots?.[name] ?? slot,
      scores: () => el('div', {}, scoreRows(rows()), !won && slot.options.goal > 0 && el('p', { class: 'note' }, goalText(slot.game, slot.options.goal))) };
    if (won && mine.cheered !== slot.round) { mine.cheered = slot.round; play('end'); }
    put(`${name}${slot.round}${slot.phase}${Boolean(won)} `.padEnd(40) + JSON.stringify([store.lang, rest, own, waitsForMe, isHost, points, Boolean(tabs) && Object.keys(state.slots)]), () => [
      bar(t(slot.game), board), tabs,
      el('main', { class: 'wrap' }, won && winner(won.map(who)), ...(playing || won ? drawGame(slot.game, ctx)
        : [el('p', { class: 'lead strong' }, t('nextRound'))]), status, ...controls.filter(Boolean)),
    ]);
    const others = waiting.filter((id) => id !== me).map((id) => `${who(id).name}${members[id]?.online ? '' : ` (${t('away')})`}`);
    // While a bottle still turns, the name would give the result away.
    const quiet = ['land', 'dare'].includes(slot.phase);
    status.replaceChildren(...(others.length && !waitsForMe ? [!quiet && el('p', { class: 'note', role: 'status' }, t('waitingFor', { names: others.join(', ') })),
      isHost && el('div', { class: 'row' }, button(t('goOn'), () => send({ kind: 'goOn' })))].filter(Boolean) : []));
  }

  function winner(top) {
    return el('div', { class: 'winner block', role: 'status' }, el('div', { class: 'crowd' }, top.map((p) => playerEmoji(p.seat))),
      el('h2', { class: 'big' }, top.length === 1 ? t('wins', { name: top[0].name }) : t('tie')), top.length > 1 && el('p', { class: 'lead' }, top.map((p) => p.name).join(', ')));
  }

  onLeave(() => { draw = () => {}; });
  if (live?.code !== code) {
    wait();
    isInRoom(code).catch(() => false).then((inside) => {
      if (!page.isConnected) return;
      if (inside) open(code);
      else { if (store.room === code) forget(); entry = true; }
      draw();
    });
  } else { chooseWanted(live); draw(); }
  return page;
}
