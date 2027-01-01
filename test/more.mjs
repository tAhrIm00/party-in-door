// Plays the last four one-phone games and the points goal at one screen size.
import assert from 'node:assert/strict';

const NAMES = ['Rafi', 'Nila', 'Sami', 'Tania'];
const digits = (text) => Number(text.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''));

export async function moreGames({ page, shot, size, lang }) {
  const label = `${size} ${lang}`;
  await page.addInitScript(([players, l]) => {
    if (!localStorage.getItem('partyindoor.v1')) localStorage.setItem('partyindoor.v1', JSON.stringify({ players, lang: l }));
  }, [NAMES, lang]);
  const visit = async (id) => { await page.goto(`./#${id}`); await page.reload(); await page.evaluate(() => document.fonts.ready); };
  const points = async () => (await page.locator('main .scores li > .big:last-child').allTextContents()).map(digits);

  // The home page lists all 17 games.
  await visit('games');
  assert.equal(await page.locator('.deck li').count(), 17);
  await page.screenshot({ path: `test/shots/${size}-${lang}-home-all.png`, fullPage: true });

  // Truth or dare to 2 points: the first player to get there wins, and the scores start again.
  await visit('truth-or-dare');
  await page.click('.goal');
  await page.locator('.own').pressSequentially('2');
  await page.keyboard.press('Tab');
  await shot('goal');
  await page.click('.sheet .row .btn');
  await page.waitForFunction(() => /[2২]/.test(document.querySelector('.goal').textContent));
  for (let i = 0; i < NAMES.length + 1; i++) { await page.click('.pick'); await page.click('.card .btn.solid'); }
  await page.waitForSelector('.winner h2');
  assert.ok((await page.textContent('.winner h2')).includes(NAMES[0]));
  await shot('goal-winner');
  await page.click('.winner .btn.solid');
  await page.click('.trophy');
  assert.ok(await page.isDisabled('.sheet .btn.solid'), `${label}: a new game starts at zero`);

  // Never have I ever: three fingers each, the last one up wins.
  await visit('never-have-i-ever');
  await page.click('.goal');
  await page.click('.sheet .chips .btn:first-child');
  await page.click('.sheet .row .btn');
  await shot('never');
  for (let i = 0; i < 3; i++) {
    for (const name of NAMES.slice(0, 3)) await page.click(`.who-list button:has-text("${name}")`);
    if (!i) await shot('never-chosen');
    await page.click('.go');
  }
  assert.ok((await page.textContent('.winner h2')).includes(NAMES[3]));
  await page.click('.winner .btn.solid');
  await page.waitForFunction(() => document.querySelectorAll('.who-list button').length === 4);

  // Two truths and a lie: one player finds it, two are fooled.
  await visit('two-truths-and-a-lie');
  await shot('lie');
  await page.click('.go');
  await page.click('.who-list button:nth-child(1)');
  await shot('lie-found');
  await page.click('.go');
  assert.deepEqual(await points(), [2, 1, 0, 0], label);
  await shot('lie-points');
  await page.click('.go');
  await page.click('.ways button:nth-child(2)');
  await shot('lie-two-lies');
  await page.click('.go');
  await shot('lie-two-lies-found');

  // Guess the spectrum.
  await visit('guess-the-spectrum');
  await shot('spectrum');
  await page.click('.go');
  await page.click('.secret .btn:not([disabled])');
  await page.waitForSelector('.secret .zone');
  await shot('spectrum-point');
  await page.click('.secret .btn:not([disabled])');
  await page.waitForSelector('.scale input');
  await shot('spectrum-guess');
  await page.click('.go');
  await page.waitForSelector('.marks');
  const [a, b] = await points();
  assert.equal(a, b, `${label}: both get the same points`);
  await shot('spectrum-points');

  // Guess the sound: it plays, and the group says who got it. The other way uses the clock and secret words.
  await visit('guess-the-sound');
  const [file] = await Promise.all([page.waitForResponse((r) => r.url().includes('/sounds/')), page.click('.big-play')]);
  assert.ok([200, 206].includes(file.status()));
  await page.click('main .btn:not(.solid)');
  await shot('sound-answer');
  await page.click('.who-list button:nth-child(2)');
  await page.waitForSelector('.toast');
  await page.click('.ways .btn:nth-child(2)');
  await shot('sound-make');
  await page.click('.go');
  await page.waitForSelector('.round .row .btn:last-child:not([disabled])');
  await shot('sound-make-word');
}
