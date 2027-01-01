// Plays the games where one phone goes around, at one screen size.
import assert from 'node:assert/strict';
import { allText } from '../js/i18n.js';

const NAMES = ['Rafi', 'Nila', 'Sami', 'Tania', 'Jamil'];
const digits = (text) => Number(text.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''));

export async function secretGames({ page, shot, size, lang }) {
  const label = `${size} ${lang}`;
  const say = allText[lang];
  await page.clock.install();
  const load = async (players) => { await page.evaluate(([p, l]) => localStorage.setItem('partyindoor.v1', JSON.stringify({ players: p, lang: l })), [players, lang]); };
  const visit = async (id) => { await page.goto(`./#${id}`); await page.reload(); await page.evaluate(() => document.fonts.ready); };
  const press = (key, scope = '') => page.click(`${scope} button:text-is("${say[key]}")`);
  const noOverflow = async (what) => assert.ok(await page.evaluate(() => { const box = document.querySelector('.secret'); return box.scrollWidth <= box.clientWidth; }), `${label}: ${what} is too wide`);
  // Goes through every private card, and returns what each player saw.
  const passAround = async (count, name, read, act = () => press('hideIt', '.secret')) => {
    const seen = [];
    for (let i = 0; i < count; i++) {
      const who = await page.textContent('.secret .who');
      assert.equal(await page.locator('.secret p').count(), 2, 'the hand-over screen shows only a name');
      if (i === 0 && name) await shot(`${name}-pass`);
      await page.clock.runFor(600);
      await press('showMine', '.secret');
      await page.clock.runFor(600);
      await noOverflow(name);
      seen.push([who, await read(who)]);
      if (i === 0 && name) await shot(`${name}-card`);
      await act(who, seen.at(-1)[1]);
    }
    await page.waitForSelector('dialog', { state: 'detached' });
    return seen;
  };
  const cardText = () => page.textContent('.secret > .big');
  const scores = async () => Object.fromEntries((await page.locator('main .scores li').allTextContents()).map((row) => [row.replace(/[\d০-৯]+$/, ''), digits(row)]));

  await page.goto('./');
  await load(NAMES.slice(0, 2));
  await visit('imposter');
  assert.equal(await page.locator('main .card').count(), 1, 'two players are too few');
  await load(NAMES);

  // Imposter with two words: one card differs, and no card says who is odd.
  await visit('imposter');
  await shot('imposter-setup');
  await press('start');
  const words = await passAround(5, 'imposter', cardText);
  const kinds = [...new Set(words.map(([, w]) => w))];
  assert.equal(kinds.length, 2, `${label}: ${words}`);
  const oddWord = kinds.find((k) => words.filter(([, w]) => w === k).length === 1);
  const odd = words.find(([, w]) => w === oddWord)[0];
  await shot('imposter-talk');
  // A forgotten word can be read again, and the round survives going to another page.
  await press('forgot');
  await page.click(`.sheet .who-list button:has-text("${NAMES[2]}")`);
  assert.equal((await passAround(1, '', cardText))[0][1], words[2][1]);
  await page.evaluate(() => { location.hash = 'games'; });
  await page.waitForSelector('.deck');
  await page.evaluate(() => { location.hash = 'imposter'; });
  await press('voteNow');
  await shot('imposter-vote');
  await page.click(`main .who-list button:has-text("${odd}")`);
  // Caught, but one try to pick the right word is left. A wrong one changes nothing.
  assert.equal(await page.locator('.options button').count(), 12);
  assert.equal(await page.locator(`.options button:text-is("${oddWord}")`).count(), 0);
  await shot('imposter-steal');
  const common = kinds.find((k) => k !== oddWord);
  await page.locator('.options button').filter({ hasNotText: common }).first().click();
  assert.deepEqual(await scores(), Object.fromEntries(NAMES.map((n) => [n, n === odd ? 0 : 1])));
  assert.equal(await page.textContent('.turn .big'), odd);
  await shot('imposter-result');

  // Imposter with no word, and a wrong vote: the imposter scores.
  await press('playAgain');
  await press('noWordWay');
  await press('start');
  const cards = await passAround(5, '', cardText);
  const fake = cards.filter(([, w]) => w === say.theImposter);
  assert.equal(fake.length, 1);
  await press('voteNow');
  await press('tieVote');
  assert.equal((await scores())[fake[0][0]], (fake[0][0] === odd ? 0 : 1) + 2);

  // The talk timer goes to the vote by itself, and a caught imposter who picks the right word wins.
  await press('playAgain');
  await page.click('.chips .btn:has-text("' + (say.minutes.replace('{n}', say.other === 'English' ? '১' : '1')) + '")');
  await press('start');
  const timed = await passAround(5, '', cardText);
  const hidden = timed.find(([, w]) => w === say.theImposter)[0];
  await shot('imposter-timer');
  await page.clock.runFor(50000);
  assert.equal(await page.locator('.talk').count(), 1);
  await page.clock.runFor(11000);
  assert.equal(await page.locator('.talk').count(), 0);
  const had = (await scores().catch(() => ({})))[hidden];
  await page.click(`main .who-list button:has-text("${hidden}")`);
  await page.click(`.options button:text-is("${timed.find(([, w]) => w !== say.theImposter)[1]}")`);
  await page.waitForSelector('.scores');
  assert.ok(!had && (await page.textContent('main')).includes(say.stole.replace('{name}', hidden)));
  await shot('imposter-stole');
  await page.evaluate(async () => { const { store, save } = await import('/js/store.js'); store.talk = 0; save(); });

  // Stopping halfway goes back to the start.
  await press('playAgain');
  await press('start');
  await press('stop');
  await page.waitForSelector('dialog', { state: 'detached' });
  assert.equal(await page.locator('.ways').count(), 1);

  // Odd question out: an empty answer is not accepted, and all answers are shown.
  await visit('odd-question-out');
  await shot('question-setup');
  await press('start');
  const asked = await passAround(5, 'question', cardText, async (who) => {
    await press('saveHide', '.secret');
    assert.equal(await page.locator('.answer').count(), 1);
    await page.fill('#answer', `${who} says a rather long answer here`);
    await press('saveHide', '.secret');
  });
  assert.equal(new Set(asked.map(([, q]) => q)).size, 2);
  await shot('question-answers');
  assert.equal(await page.locator('.said').count(), 5);
  await press('voteNow');
  await press('tieVote');
  await shot('question-result');

  // Number on your head: the slider guess decides the points.
  await visit('number-on-your-head');
  await shot('number-setup');
  await press('start');
  await page.clock.runFor(3100);
  const secret = digits(await page.textContent('.word .big'));
  assert.ok(secret >= 1 && secret <= 1000);
  for (let i = 0; i < 12; i++) await press('iAsked', '.round');
  await page.click('.counter .small');
  assert.equal(digits(await page.textContent('.counter p')), 11);
  await shot('number-shown');
  await press('hideNumber');
  await page.locator('.slide input').fill(String(secret));
  await page.click('.slide .btn:first-child');
  await shot('number-guess');
  await press('thatsIt');
  assert.equal(digits(await page.textContent('.turn .big')), secret);
  assert.equal((await scores())[NAMES[0]], secret === 1 ? 3 : 2);
  assert.equal(digits(await page.textContent('.turn .lead:last-child')), 11);
  await shot('number-result');
  // Typing the number works too, in both kinds of digits, and it never goes past the end.
  await page.click('.go');
  await press('start');
  await page.clock.runFor(3100);
  await press('hideNumber');
  for (const [typed, is] of [['১২৩', 123], ['9999', 1000], ['', 1000], ['77', 77]]) {
    await page.fill('.typed', typed); await page.locator('.typed').blur();
    assert.equal(digits(await page.inputValue('.typed')), is);
    assert.equal(await page.inputValue('.slide input'), String(is));
  }
  await press('thatsIt');
  await page.click('.go');
  await press('toHundredWay');
  await press('start');
  await page.clock.runFor(3100);
  assert.ok(digits(await page.textContent('.word .big')) <= 100);
  await press('hideNumber');
  assert.equal(await page.locator('.steps').count(), 0);
  await shot('number-hundred');
  await press('thatsIt');

  // Secret mission: missions survive a reload, and a catch gives the point to the catcher.
  await visit('secret-mission');
  await press('dealMissions');
  const tasks = await passAround(5, 'mission', cardText);
  assert.equal(new Set(tasks.map(([, m]) => m)).size, 5);
  await visit('secret-mission');
  assert.equal(await page.locator('.board li').count(), 5);
  assert.ok(!(await page.textContent('.board')).includes(tasks[0][1]), 'open missions stay hidden');
  await page.click('.board button:has-text("Rafi")');
  await press('didMission');
  await page.click('.board button:has-text("Nila")');
  await shot('mission-sheet');
  await press('gotCaught');
  await page.click('.sheet .who-list button:has-text("Sami")');
  await shot('mission-board');
  assert.ok((await page.textContent('.board')).includes(tasks[0][1]));
  await press('endMissions');
  assert.deepEqual(await scores(), { Rafi: 1, Sami: 1, Nila: 0, Tania: 0, Jamil: 0 });

  // Wink murder: a wrong accusation puts you out, a right one scores.
  await visit('find-the-killer');
  await shot('killer-setup');
  await press('start');
  const roles = await passAround(5, 'wink', cardText);
  const killer = roles.find(([, r]) => r === say.killerRole)[0];
  const safe = NAMES.filter((n) => n !== killer);
  assert.equal(roles.filter(([, r]) => r === say.safeRole).length, 4);
  await page.click(`.board button:has-text("${safe[0]}")`);
  await press('yesOut');
  await press('accuse');
  await page.click(`.sheet .who-list button:has-text("${safe[1]}")`);
  await page.click(`.sheet .who-list button:has-text("${safe[2]}")`);
  assert.equal(await page.locator('.board .out').count(), 2);
  await shot('wink-board');
  await press('accuse');
  await page.click(`.sheet .who-list button:has-text("${safe[2]}")`);
  await page.click(`.sheet .who-list button:has-text("${killer}")`);
  assert.equal((await scores())[safe[2]], 2);
  await shot('wink-result');

  // The group can also agree to vote. A tie puts nobody out, and a wrong vote is bad luck for that player.
  await press('playAgain');
  await press('start');
  const again = await passAround(5, '', cardText);
  const secretOne = again.find(([, r]) => r === say.killerRole)[0];
  const wrong = NAMES.find((n) => n !== secretOne);
  await press('voteTogether');
  await shot('wink-vote');
  await press('tieVote');
  assert.equal(await page.locator('.board .out').count(), 0);
  await press('voteTogether');
  await page.click(`main .who-list button:has-text("${wrong}")`);
  assert.equal(await page.locator('.board .out').count(), 1);
  await press('voteTogether');
  await page.click(`main .who-list button:has-text("${secretOne}")`);
  const after = await scores();
  assert.equal(after[wrong], wrong === safe[2] ? 2 : 0);
  for (const n of NAMES.filter((name) => ![wrong, secretOne].includes(name))) assert.equal(after[n], (n === safe[2] ? 2 : 0) + 1);
  await shot('wink-voted');

  // Mafia with 12 players, to the end. The village votes out nobody, so the mafia must win.
  const crowd = Array.from({ length: 12 }, (_, i) => `Player ${String.fromCharCode(65 + i)}`);
  await load(crowd);
  await visit('find-the-killer');
  await press('mafiaWay');
  await shot('mafia-setup');
  await press('start');
  let inside = [...crowd];
  let known;
  for (let night = 1; night < 12 && !(await page.locator('.scores').count()); night++) {
    if (night > 1) await press('startNight');
    const jobs = await passAround(inside.length, night === 1 ? 'mafia' : '', cardText, async (who, role) => {
      const names = await page.locator('.secret .who-list .big').allTextContents();
      assert.equal(names.includes(who), role === say.doctorRole, `${who} (${role}) sees ${names}`);
      if (role === say.mafiaRole && known) assert.ok(!names.some((n) => known[n] === say.mafiaRole));
      // The doctor protects the first name and everybody else aims at the last, so somebody goes out every night.
      await page.click(`.secret .who-list button:${role === say.doctorRole ? 'first' : 'last'}-child`);
      await page.clock.runFor(600);
      await noOverflow('mafia choice');
      await press('hideIt', '.secret');
    });
    known ??= Object.fromEntries(jobs);
    if (await page.locator('.scores').count()) break;
    if (night === 1) await shot('mafia-day');
    const left = await page.locator('main .who-list .big').allTextContents();
    assert.equal(left.length, inside.length - 1);
    inside = left;
    await press('nobody');
    if (night === 1) await shot('mafia-night');
  }
  const mafia = crowd.filter((n) => known[n] === say.mafiaRole);
  assert.equal(mafia.length, 3);
  const final = await scores();
  for (const n of crowd) assert.equal(final[n], mafia.includes(n) ? 2 : 0, `${label}: ${n}`);
  await shot('mafia-result');
}
