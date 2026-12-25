// Everything that talks to Firebase. Game data travels as JSON text, because the database drops empty lists and nulls.
import { CONFIG } from './config.js';
import { MAX_PLAYERS } from '../store.js';
import { randomInt } from '../random.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
// No vowels, so a code never spells a word, and no letters or digits that look alike.
const LETTERS = 'BCDFGHJKMNPQRTVWXZ346789';
// Long enough that nobody finds a room by trying codes.
export const CODE_LENGTH = 6;
// After this long a room that nobody is in may be cleared away. The database allows it from the same age.
const ROOM_LIFE = 86400000;
export const roomsWork = Boolean(CONFIG);

let db;
let api;
let opening;

// Firebase remembers the address of the exact server a phone used last time, and that it once failed to connect. Coming back later,
// it can then try over and over in a way that no longer works. Starting without those notes always uses the main address.
function forgetServer() {
  try { Object.keys(localStorage).filter((key) => /^firebase:(host:|previous_websocket_failure)/.test(key)).forEach((key) => localStorage.removeItem(key)); } catch { /* Nothing is remembered then. */ }
}

// Signs in without an account. The browser remembers who it is, so a reload comes back as the same player.
function connect() {
  opening ??= (async () => {
    const [{ initializeApp }, auth, database] = await Promise.all(['app', 'auth', 'database'].map((part) => import(`${SDK}firebase-${part}.js`)));
    const app = initializeApp(CONFIG);
    // Not getAuth, because on phones that first loads Google's sign-in window, which this app never opens.
    const login = auth.initializeAuth(app, { persistence: [auth.indexedDBLocalPersistence, auth.browserLocalPersistence] });
    forgetServer();
    database.forceWebSockets();
    db = database.getDatabase(app);
    api = database;
    if (CONFIG.practice) {
      auth.connectAuthEmulator(login, CONFIG.practice.auth, { disableWarnings: true });
      database.connectDatabaseEmulator(db, CONFIG.practice.host, CONFIG.practice.port);
    }
    await login.authStateReady();
    return (login.currentUser ?? (await auth.signInAnonymously(login)).user).uid;
  })();
  opening.catch(() => { opening = undefined; });
  return opening;
}
const at = (path) => api.ref(db, `rooms/${path}`);
const read = async (path) => (await api.get(at(path))).val();

export async function createRoom(name) {
  const me = await connect();
  for (let tries = 0; tries < 8; tries++) {
    const code = Array.from({ length: CODE_LENGTH }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    try {
      await api.set(at(code), { made: api.serverTimestamp(), host: me, seats: { 0: me }, members: { [me]: { name, seat: 0, online: true } } });
      return code;
    } catch (error) {
      // A room with this code is still in use, so try another one.
      if (error.code !== 'PERMISSION_DENIED') throw error;
    }
  }
  throw new Error('no free code');
}

// Clears a room away when it is old and nobody is in it, so that names do not stay in the database. Returns true when it did.
async function clearOld(code, members) {
  if (Object.values(members).some((m) => m.online) || await read(`${code}/made`) > Date.now() - ROOM_LIFE) return false;
  return api.remove(at(code)).then(() => true, () => false);
}

// Returns 'in', or the reason this phone cannot join: 'noRoom', 'roomLocked', 'roomFull' or 'same' (the name is taken).
export async function joinRoom(code, name) {
  const me = await connect();
  if (!await read(`${code}/host`)) return 'noRoom';
  if (await read(`${code}/locked`)) return await isInRoom(code).catch(() => false) ? 'in' : 'roomLocked';
  const members = await read(`${code}/members`) ?? {};
  if (await clearOld(code, members)) return 'noRoom';
  if (members[me]) return 'in';
  if (Object.values(members).some((m) => m.name.toLowerCase() === name.toLowerCase())) return 'same';
  // A phone that lost its connection while joining may already have a seat.
  const kept = Object.entries(await read(`${code}/seats`) ?? {}).find(([, id]) => id === me)?.[0];
  for (let seat = Number(kept ?? 0); seat < MAX_PLAYERS; seat++) {
    const { committed } = kept !== undefined ? { committed: true } : await api.runTransaction(at(`${code}/seats/${seat}`), (taken) => (taken === null ? me : undefined));
    if (!committed) continue;
    await api.set(at(`${code}/members/${me}`), { name, seat, online: true });
    return 'in';
  }
  return 'roomFull';
}
// True when this phone is already a player in the room, for example after a reload.
export async function isInRoom(code) {
  const me = await connect();
  if (!await read(`${code}/host`)) return false;
  // Only members may read the list of a locked room, so for anybody else this fails.
  const members = await read(`${code}/members`) ?? {};
  return Boolean(members[me]) && !await clearOld(code, members);
}

// Follows a room. `changed` gets { me, online, ahead (how far the server's clock is ahead of this phone's, in ms), host, locked, members, state, secret } whenever any part changes.
// `moves` gets [{ key, from, move }], with `move` still as text, on the host's phone only. Returns a function that stops following.
export async function followRoom(code, changed, moves) {
  const me = await connect();
  const view = { me, online: true, ahead: 0 };
  const mine = at(`${code}/members/${me}/online`);
  const stops = [];
  let stopMoves;
  const follow = (path, use) => { const stop = api.onValue(at(`${code}/${path}`), (snap) => use(snap.val()), () => use(null)); stops.push(stop); return stop; };
  const keep = (name, value) => { view[name] = value; if (view.members !== undefined && view.host !== undefined && view.state !== undefined) changed(view); };

  stops.push(api.onValue(api.ref(db, '.info/connected'), async (snap) => {
    const online = snap.val() === true;
    if (online && view.members?.[me]) { await api.onDisconnect(mine).set(false); await api.set(mine, true).catch(() => {}); }
    keep('online', online);
  }));
  stops.push(api.onValue(api.ref(db, '.info/serverTimeOffset'), (snap) => { view.ahead = snap.val() ?? 0; }));
  let marked = false;
  follow('members', (members) => {
    keep('members', members ?? {});
    // The first time this phone sees itself in the list, it promises to be marked away if it drops out.
    if (members?.[me] && !marked) { marked = true; api.onDisconnect(mine).set(false).then(() => api.set(mine, true)).catch(() => {}); }
  });
  follow('host', (host) => {
    keep('host', host);
    if (host === me && !stopMoves) stopMoves = follow('moves', (all) => all && moves(Object.entries(all).map(([key, move]) => ({ key, ...move }))));
    if (host !== me && stopMoves) { stopMoves(); stopMoves = undefined; }
  });
  follow('locked', (locked) => keep('locked', locked === true));
  follow('state', (state) => keep('state', JSON.parse(state ?? 'null')));
  follow(`secret/${me}`, (secret) => keep('secret', JSON.parse(secret ?? '{}')));
  return () => stops.forEach((stop) => stop());
}

export const sendMove = (code, me, move) => api.push(at(`${code}/moves`), { from: me, move: JSON.stringify(move) });

// Host only. Saves everything and removes the moves that were used, all in one step.
export function saveRoom(code, room, state, secrets, used = []) {
  const change = { private: JSON.stringify(room), state: JSON.stringify(state) };
  for (const [id, secret] of Object.entries(secrets)) change[`secret/${id}`] = JSON.stringify(secret);
  for (const key of used) change[`moves/${key}`] = null;
  return api.update(at(code), change);
}
export const loadRoom = async (code) => JSON.parse(await read(`${code}/private`) ?? 'null');
// Works only while the current host is away. The database checks that.
export const becomeHost = (code, me) => api.set(at(`${code}/host`), me);

// Host only. While a room is locked nobody new can come in or see who is there.
export const lockRoom = (code, locked) => api.set(at(`${code}/locked`), locked);

export async function removeMember(code, id, seat) {
  await api.set(at(`${code}/members/${id}`), null);
  await api.set(at(`${code}/seats/${seat}`), null);
}
// For a phone that never got to see the room. Waits until there is a connection.
export async function leaveUnseen(code) {
  const me = await connect();
  const [members, host] = await Promise.all([read(`${code}/members`), read(`${code}/host`)]);
  if (members?.[me]) await leaveRoom(code, me, { members, host });
}
export async function leaveRoom(code, me, { members, host }) {
  const others = Object.keys(members).filter((id) => id !== me);
  if (!others.length && host === me) return api.remove(at(code));
  await api.onDisconnect(at(`${code}/members/${me}/online`)).cancel();
  return removeMember(code, me, members[me].seat);
}
