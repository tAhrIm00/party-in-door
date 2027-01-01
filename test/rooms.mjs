// Plays the first room games with several phones at once, against the Firebase emulators (see README.md).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { allText } from '../js/i18n.js';
import { moreRooms } from './rooms-more.mjs';

const NAMES = ['Rafi', 'Nila', 'Sami', 'Tania', 'Jamil'];
const PRACTICE = `export const CONFIG = ${JSON.stringify({ apiKey: 'practice', projectId: 'demo-party', databaseURL: 'http://127.0.0.1:9000/?ns=demo-party-default-rtdb',
  practice: { auth: 'http://127.0.0.1:9099', host: '127.0.0.1', port: 9000 } })};`;

export async function roomGames({ page, shot, size, lang, newPhone }) {
  const label = `${size} ${lang}`;
  // Every phone has its own language, and the first one is the host's.
  const phones = [];
  async function phone(name, own, given) {
    const at = given ?? await newPhone();
    await at.context().route('**/js/room/config.js', (route) => route.fulfill({ contentType: 'text/javascript', body: PRACTICE }));
    await at.context().route('https://www.gstatic.com/firebasejs/**', async (route) => route.fulfill({ contentType: 'text/javascript', body: await readFile(`${process.env.FIREBASE}/${route.request().url().split('/').at(-1)}`) }));
    await at.goto('./');
    await at.evaluate((l) => localStorage.setItem('partyindoor.v1', JSON.stringify({ lang: l })), own);
    await at.reload();
    const words = allText[own];
    const one = { name, page: at, say: words, press: (key, scope = '') => at.click(`${scope} button:text-is("${words[key]}")`), sees: (text) => at.waitForSelector(`main :text("${text}")`),
      see: (key) => at.waitForSelector(`main :text("${words[key]}")`), tap: (who, scope = 'main') => at.click(`${scope} .who-list button:has-text("${who}")`) };
    phones.push(one);
    return one;
  }
  const host = await phone(NAMES[0], lang, page);
  await shot('room-home');

  // Make a room from the imposter page, so that game is already chosen.
  await page.goto('./#imposter');
  await host.press('ownPhones');
  await shot('room-make');
  await page.fill('#my-name', NAMES[0]);
  await host.press('makeRoom', 'main');
  const code = (await page.textContent('.code')).trim();
  assert.match(code, /^[A-Z0-9]{6}$/);
  await page.waitForSelector(`h1:text("${host.say.gameRoom.replace('{game}', host.say.imposter)}")`);
  assert.ok(await page.isDisabled('.go'), 'one player is too few');

  for (const [i, name] of NAMES.slice(1).entries()) {
    const one = await phone(name, i % 2 ? 'bn' : 'en');
    if (i === 0) {
      await one.press('joinRoom');
      await one.page.fill('#my-name', name);
      await one.page.fill('#code', '0000');
      await one.press('joinRoom', 'main');
      await one.see('noRoom');
      await one.page.fill('#code', code.toLowerCase());
      await one.page.fill('#my-name', NAMES[0].toLowerCase());
      await one.press('joinRoom', 'main');
      await one.see('same');
      if (size === 'phone') await one.page.screenshot({ path: `test/shots/${size}-${lang}-room-join.png` });
    } else await one.page.goto(`./#room/${code}`);
    await one.page.fill('#my-name', name);
    await one.press('joinRoom', 'main');
    await one.page.waitForSelector('.people');
  }
  await page.waitForSelector('.people li:nth-child(5)');
  await shot('room-lobby');

  // A locked room lets nobody new in. Removing somebody locks it too, so they cannot come straight back.
  await host.press('lockRoom');
  await page.waitForSelector(`.room-top :text("${host.say.lockedNow}")`);
  await shot('room-locked');
  const guest = await phone('Guest', lang);
  phones.pop();
  const enter = async () => { await guest.page.goto('./#join'); await guest.page.goto(`./#room/${code}`); await guest.page.fill('#my-name', 'Guest'); await guest.press('joinRoom', 'main'); };
  await enter();
  await guest.see('roomLocked');
  await host.press('unlockRoom');
  await enter();
  await page.click(`.people li:has-text("Guest") button`);
  await shot('room-remove');
  await host.press('remove', '.sheet');
  await guest.page.waitForSelector('#my-name');
  await enter();
  await guest.see('roomLocked');
  await host.press('unlockRoom');
  await guest.page.context().close();
  await page.waitForSelector('.people li:nth-child(5)');

  const by = (name) => phones.find((p) => p.name === name);
  const each = (work, who = phones) => Promise.all(who.map(work));
  // PART=first or PART=more plays only one half, so that the halves can run side by side.
  if (process.env.PART === 'more') return moreRooms({ now: host, phones, each, shot, label });
  const cards = () => each(async (one) => {
    await one.press('showCard');
    const text = await one.page.textContent('.mine .big');
    return text;
  });

  // Imposter: one card differs, and everybody votes on their own phone.
  await page.click(`.ways button:text-is("${host.say.noWordWay}")`);
  await host.press('startGame');
  const seen = await cards();
  const odd = phones.find((p, i) => seen[i] === p.say.theImposter);
  assert.equal(seen.filter((text, i) => text === phones[i].say.theImposter).length, 1, `${label}: ${seen}`);
  await shot('room-imposter-talk');

  // Nobody can read another player's secret, not even by asking the database directly.
  const spy = await by('Nila').page.evaluate(async (room) => {
    const lib = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js');
    const apps = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js');
    const db = lib.getDatabase(apps.getApp());
    const members = (await lib.get(lib.ref(db, `rooms/${room}/members`))).val();
    const id = (name) => Object.keys(members).find((k) => members[k].name === name);
    const attempt = async (work) => { try { await work(); return 'allowed'; } catch { return 'denied'; } };
    const at = (path) => lib.ref(db, `rooms/${room}/${path}`);
    const tries = [await attempt(() => lib.get(at(`secret/${id('Rafi')}`))), await attempt(() => lib.get(at('private'))), await attempt(() => lib.get(at('moves'))),
      await attempt(() => lib.set(at('host'), id('Nila'))), await attempt(() => lib.set(at('state'), '{}')), await attempt(() => lib.set(at(`members/${id('Sami')}/name`), 'x')),
      await attempt(() => lib.set(at('seats/1'), null).then(() => lib.set(at('seats/0'), id('Nila')))), await attempt(() => lib.push(at('moves'), { from: id('Sami'), move: '{}' })), await attempt(() => lib.get(at(`secret/${id('Nila')}`)))];
    // One of those tries gave up Nila's own place, so take it back.
    await lib.set(at('seats/1'), id('Nila'));
    return tries;
  }, code);
  assert.deepEqual(spy, [...Array(8).fill('denied'), 'allowed'], label);

  // The vote starts when everybody is ready, and not when the host wants it.
  await each((one) => one.press('readyVote'), phones.filter((p) => p !== by('Sami')));
  await host.page.waitForFunction(() => document.querySelectorAll('.ready .tiny .emoji').length === 4);
  await host.sees('Sami');
  await shot('room-imposter-ready');
  assert.equal(await page.locator('main .who-list').count(), 0);
  await by('Sami').press('readyVote');
  await host.see('whoIsImposter');
  await shot('room-imposter-vote');
  const other = phones.find((p) => p !== odd);
  await each((one) => one.tap(one === odd ? other.name : odd.name));
  await each((one) => one.page.waitForSelector(`.turn :text("${odd.name}")`));
  // Only the imposter's phone has the words to pick from. Everybody else waits.
  await odd.page.waitForSelector('.options button:nth-child(12)');
  await odd.page.screenshot({ path: `test/shots/${size}-${lang}-room-imposter-steal.png` });
  assert.equal(await other.page.locator('.options').count(), 0);
  await other.see('theyPick');
  await other.page.screenshot({ path: `test/shots/${size}-${lang}-room-imposter-steal-wait.png` });
  await odd.page.click('.options button:nth-child(1)');
  await each((one) => one.page.waitForSelector('.reveal'));
  await shot('room-imposter-result');

  // Odd question: typing survives other people's answers. A reload brings the same player back.
  await host.press('otherGame');
  await page.click(`.chips button:text-is("${host.say.question}")`);
  await host.press('startGame');
  await each((one) => one.page.waitForSelector('#answer'));
  // A made-up move that breaks the rules' code is skipped, and the game goes on.
  await by('Nila').page.evaluate(async (room) => {
    const sdk = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
    const [{ getApp }, { getAuth }, { sendMove }] = await Promise.all([import(`${sdk}app.js`), import(`${sdk}auth.js`), import('/js/room/link.js')]);
    for (let round = 1; round < 6; round++) await sendMove(room, getAuth(getApp()).currentUser.uid, { slot: 'main', round, kind: 'answer', text: { toString: 1 } });
  }, code);
  await page.fill('#answer', 'half typed');
  await by('Nila').page.fill('#answer', 'Rice');
  await by('Nila').press('sendAnswer');
  await by('Nila').see('answerSent');
  await by('Nila').page.reload();
  await by('Nila').see('answerSent');
  assert.equal(await page.inputValue('#answer'), 'half typed');
  await shot('room-question');
  await each(async (one) => { await one.page.fill('#answer', `${one.name} says`); await one.press('sendAnswer'); }, phones.filter((p) => p.name !== 'Nila'));
  await each((one) => one.sees('Rice'));
  await shot('room-question-talk');

  // Number on your head.
  await host.press('otherGame');
  await host.press('endRoundAll', '.sheet');
  await page.click(`.chips button:text-is("${host.say.number}")`);
  await host.press('startGame');
  await each((one) => one.page.waitForSelector('.numbers li:nth-child(4)'));
  for (let i = 0; i < 3; i++) await host.press('iAsked');
  await page.fill('.typed', '640');
  // Somebody else's tap does not change what is half typed.
  await by('Nila').press('iAsked');
  await page.waitForFunction(() => /[1১]/.test(document.querySelector('.numbers li small').textContent));
  await by('Nila').press('thatsIt');
  await by('Nila').see('guessSent');
  assert.equal(await page.inputValue('.typed'), '640');
  await shot('room-number');
  await each((one) => one.press('thatsIt'), phones.slice(0, 4).filter((p) => p !== by('Nila')));
  await host.sees('Jamil');
  await host.press('goOn');
  await each((one) => one.see('allNumbers'));
  await shot('room-number-result');

  // Missions go on while the room plays truth or dare.
  await host.press('otherGame');
  await page.click(`.chips button:text-is("${host.say.mission}")`);
  await host.press('startGame');
  await cards();
  await shot('room-mission');
  // Somebody leaves in the middle of a round and the others play on. Coming back shows that round again.
  const jamil = by('Jamil');
  await jamil.page.click(`.tabs button:text-is("${jamil.say.room}")`);
  await jamil.press('leaveRoom', 'main');
  await jamil.press('leaveRoom', '.sheet');
  await jamil.page.waitForSelector('.deck');
  await by('Sami').press('didMission');
  await jamil.press('joinRoom');
  await jamil.page.fill('#code', code);
  await jamil.press('joinRoom', 'main');
  await jamil.press('didMission');
  await page.click(`.tabs button:text-is("${host.say.room}")`);
  await page.click(`.chips button:text-is("${host.say.truth}")`);
  await page.waitForSelector(`.chips [aria-pressed=true]:text-is("${host.say.truth}")`);
  await host.press('startGame');
  await page.waitForSelector('.pick');
  await shot('room-truth');
  await page.click('.pick:last-child');
  await by('Nila').page.waitForSelector('.card .big');
  await shot('room-truth-card');
  await host.press('did');
  await by('Nila').page.waitForSelector('.pick');
  await by('Sami').page.click(`.tabs button:text-is("${by('Sami').say.mission}")`);
  await by('Sami').see('newMission');

  // The host's phone goes away in the middle of a turn. Another one carries on with the same round.
  await page.context().setOffline(true);
  await page.evaluate(() => { location.href = 'about:blank'; }).catch(() => {});
  await by('Nila').press('T');
  await by('Nila').page.waitForSelector('.card .big', { timeout: 20000 });
  await by('Nila').press('did');
  await by('Sami').page.click(`.tabs button:text-is("${by('Sami').say.truth}")`);
  await by('Sami').page.waitForSelector('.pick');
  // The old host comes back as a normal player.
  await page.context().setOffline(false);
  await page.goto(`./#room/${code}`);
  await page.waitForSelector('.turn');
  assert.equal(await page.locator(`button:text-is("${host.say.otherGame}")`).count(), 0, 'Nila is the host now');
  await by('Nila').press('otherGame');
  await by('Nila').press('endRoundAll', '.sheet');
  const now = by('Nila');

  // Mafia, played through until a side wins.
  await now.page.click(`.chips button:text-is("${now.say.killer}")`);
  await now.page.click(`.ways button:text-is("${now.say.mafiaWay}")`);
  await now.press('startGame');
  await each((one) => one.page.waitForSelector('.who-list'));
  await shot('room-mafia-night');
  for (let turn = 0; turn < 12; turn++) {
    if (await now.page.locator('.reveal, .crowd').count()) break;
    await each(async (one) => {
      const agree = one.page.locator(`main button:text-is("${one.say.readyVote}")`);
      if (await agree.count()) await agree.click({ timeout: 3000 }).catch(() => {});
      const choice = one.page.locator('main .who-list button').last();
      if (await choice.count()) await choice.click({ timeout: 3000 }).catch(() => {});
    });
    await now.page.waitForTimeout(500);
    if (turn === 0) await shot('room-mafia-day');
  }
  await now.page.waitForSelector('.crowd');
  await shot('room-mafia-over');

  // Wink murder that ends with a wrong accusation. Quitting and coming back then still shows the end.
  await now.press('otherGame');
  await now.page.click(`.ways button:text-is("${now.say.winkWay}")`);
  await now.press('startGame');
  const first = await cards();
  const safe = phones.filter((p, i) => first[i] !== p.say.killerRole);
  for (const one of safe.slice(0, 3)) { await one.press('accuse'); await one.tap(safe[3].name, '.sheet'); await one.see('youAreOut').catch(() => one.page.waitForSelector('.crowd', { timeout: 1000 })); }
  await each((one) => one.page.waitForSelector('.crowd'));
  await safe[0].page.reload();
  await safe[0].page.waitForSelector('.crowd');

  // Wink murder: the killer kills somebody through the app, and is then voted out.
  await now.press('otherGame');
  await now.page.click(`.ways button:text-is("${now.say.winkWay}")`);
  await now.press('startGame');
  const roles = await cards();
  const killer = phones.find((p, i) => roles[i] === p.say.killerRole);
  const [victim, hunter] = phones.filter((p) => p !== killer);
  assert.equal(await hunter.page.locator(`button:text-is("${hunter.say.wink}")`).count(), 0, 'only the killer has the button');
  const see = (one, name) => one.page.screenshot({ path: `test/shots/${size}-${lang}-room-wink-${name}.png` });
  await see(killer, 'killer');
  await killer.press('wink');
  await see(killer, 'pick');
  await killer.tap(victim.name, '.sheet');
  await victim.see('dieQuietly');
  await see(victim, 'dead');
  await killer.page.waitForSelector('.wink .btn:disabled');
  await see(killer, 'waits');
  assert.equal(await hunter.page.locator('.turn').count(), 0, 'the others do not know yet');
  await hunter.see('winkedNews');
  await victim.see('youWereKilled');
  await see(hunter, 'news');
  // Everybody who is left agrees to vote, and the vote finds the killer.
  const left = phones.filter((p) => p !== victim);
  await each((one) => one.press('readyVote'), left);
  await each((one) => one.see('tapVote'), left);
  await see(hunter, 'vote');
  await each((one) => one.tap(one === killer ? hunter.name : killer.name), left);
  await each((one) => one.see('killerVoted'));
  await see(hunter, 'voted');

  await now.press('otherGame');
  if (process.env.PART !== 'first') await moreRooms({ now, phones, each, shot, label });

  // Leaving takes you off the list. The last one out closes the room.
  for (const [i, one] of [...phones].reverse().entries()) {
    await one.press('leaveRoom', 'main');
    if (i < 4) await one.press('leaveRoom', '.sheet');
    await one.page.waitForSelector('.deck');
  }
  await host.press('joinRoom');
  await page.fill('#my-name', 'Rafi');
  await page.fill('#code', code);
  await host.press('joinRoom', 'main');
  await host.see('noRoom');
}
