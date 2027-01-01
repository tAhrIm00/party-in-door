// Plays the timed word games, guess the movie and the random word at one screen size.
import assert from 'node:assert/strict';

const NAMES = ['Rafi', 'Nila', 'Sami'];
const digits = (text) => Number(text.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''));

export async function wordGames({ page, shot, size, lang }) {
  const label = `${size} ${lang}`;
  await page.addInitScript(([players, l]) => {
    if (!localStorage.getItem('partyindoor.v1')) localStorage.setItem('partyindoor.v1', JSON.stringify({ players, lang: l }));
  }, [NAMES, lang]);
  await page.clock.install();

  const visit = async (id) => { await page.goto(`./#${id}`); await page.reload(); await page.evaluate(() => document.fonts.ready); };
  const wordFits = () => page.evaluate(() => {
    const word = document.querySelector('.word .big').getBoundingClientRect();
    const box = document.querySelector('.word').getBoundingClientRect();
    const buttons = [...document.querySelectorAll('.round .row .btn')].map((b) => b.getBoundingClientRect());
    return word.left >= box.left - 1 && word.right <= box.right + 1 && word.top >= box.top - 1 && word.bottom <= box.bottom + 1 && buttons.every((b) => b.bottom <= innerHeight && b.top >= box.bottom);
  });
  const start = async () => { await page.click('.go'); await page.clock.runFor(3100); };
  const answer = async (nth) => { await page.click(`.round .row .btn:nth-child(${nth})`); await page.clock.runFor(700); };

  // Charades with one actor: only the actor scores, and the note names nobody else.
  await visit('charades');
  await shot('charades-act-setup');
  assert.ok(await page.evaluate(() => document.querySelector('.go').getBoundingClientRect().bottom <= innerHeight), `${label}: Start is on screen`);
  await start();
  await shot('charades-act-word');
  assert.equal(await page.locator('.round .note .emoji').count(), 0);
  await answer(2); await answer(2); await answer(1);
  await page.click('.round-top .btn');
  assert.deepEqual((await page.locator('.scores li').allTextContents()).map(digits), [2, 0, 0]);
  await page.click('.trophy');
  await page.click('.sheet .btn.solid');
  await page.click('.sheet .btn.solid');

  // Phone on a forehead: a right word is worth a point to the guesser and to the friend who acted it.
  // The choice is still there after a reload.
  await visit('charades');
  await page.click('.ways .btn:nth-child(2)');
  await visit('charades');
  await shot('charades-setup');
  assert.ok(await page.evaluate(() => document.querySelector('.go').getBoundingClientRect().bottom <= innerHeight), `${label}: Start is on screen`);
  await start();
  await shot('charades-word');
  if (size === 'phone') {
    const upright = page.viewportSize();
    await page.setViewportSize({ width: upright.height, height: upright.width });
    await page.clock.runFor(100);
    assert.ok(await wordFits(), `${label}: the word fits with the phone held sideways`);
    await shot('charades-sideways');
    await page.setViewportSize(upright);
    await page.clock.runFor(100);
  }
  const seen = [];
  for (let i = 0; i < 12; i++) {
    seen.push(await page.textContent('.word .big'));
    assert.ok(await wordFits(), `${label}: "${seen.at(-1)}" does not fit`);
    await answer(i % 3 === 2 ? 1 : 2);
  }
  assert.equal(new Set(seen).size, 12, 'no word repeats');
  await page.clock.runFor(61000);
  await page.waitForSelector('.answers');
  assert.equal(digits(await page.textContent('.turn .big')), 8);
  assert.equal(await page.locator('.answers li').count(), 12);
  const points = await page.locator('.scores li').allTextContents();
  assert.deepEqual(points.map(digits).sort(), [4, 4, 8], `${label}: ${points}`);
  await shot('charades-results');
  await page.click('.go');
  assert.equal(await page.textContent('.turn .big'), NAMES[1], 'the next player is up');

  // Every pack: the longest titles still fit.
  await page.click('.chips[aria-label] >> nth=1 >> .btn >> nth=0');
  assert.equal(await page.locator('.chips .btn[aria-pressed=true]').count(), 24);
  await start();
  for (let i = 0; i < 40; i++) {
    const text = await page.textContent('.word .big');
    assert.ok(await wordFits(), `${label}: "${text}" does not fit`);
    if (await page.locator('.round .btn:not([disabled])').count() < 3) break;
    await answer(1);
  }
  await page.click('.round-top .btn').catch(() => {});

  // Leaving in the middle of a round stops it.
  await visit('reverse-charades');
  await start();
  await shot('reverse-word');
  await page.evaluate(() => { location.hash = 'games'; });
  await page.waitForSelector('.deck');
  await page.clock.runFor(130000);
  assert.equal(await page.locator('dialog').count(), 0);

  // Forbidden words: a slip takes a point away.
  await visit('forbidden-words');
  await shot('forbidden-setup');
  await start();
  assert.equal(await page.locator('.banned li').count(), 4);
  assert.ok(await wordFits(), `${label}: forbidden word fits`);
  await shot('forbidden-word');
  for (const n of [3, 3, 3, 3, 2]) await answer(n);
  await page.click('.round-top .btn');
  // The group checks the words together, and calls one out.
  assert.equal(await page.locator('.calls li').count(), 4);
  for (const n of [1, 2, 2]) await page.click(`.calls li:nth-child(${n}) .btn`);
  await shot('forbidden-check');
  await page.click('.go');
  assert.deepEqual((await page.locator('.scores li').allTextContents()).map(digits), [1, 0, 0]);
  assert.equal(await page.locator('.answers small').count(), 5);
  assert.equal(await page.locator('.answers .called').count(), 1);
  await shot('forbidden-results');

  // Guess the movie: the point goes to the player the group taps.
  await visit('guess-the-movie');
  await shot('movie-clue');
  const clue = await page.textContent('.emojis');
  await page.click('main .btn.solid');
  await shot('movie-answer');
  await page.click('.who-list button:nth-child(2)');
  assert.notEqual(await page.textContent('.emojis'), clue);
  await page.click('.trophy');
  assert.equal(await page.textContent('.scores li:first-child .who'), NAMES[1]);
  await page.click('.sheet .btn:last-child');

  // Random word
  await visit('random-word');
  const word = await page.textContent('.card .big');
  await page.click('main .btn.solid');
  assert.notEqual(await page.textContent('.card .big'), word);
  await shot('random-word');

  // Without players the games still work, just without points.
  await page.evaluate(() => localStorage.setItem('partyindoor.v1', JSON.stringify({ players: [], packs: ['no-such-pack'] })));
  await visit('charades');
  await start();
  await answer(2);
  await page.click('.round-top .btn');
  assert.equal(await page.locator('.scores').count(), 0);
  assert.equal(await page.locator('.answers li').count(), 1);
}
