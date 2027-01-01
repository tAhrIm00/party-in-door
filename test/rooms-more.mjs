// The room games added later: turns, answers from everybody at once, and the points that win. Called by rooms.mjs.
import assert from 'node:assert/strict';

const digits = (text) => Number(text.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''));

// `now` is the host's phone.
export async function moreRooms({ now, phones, each, shot, label }) {
  const { page, say } = now;
  // Pictures come from the first phone, which has the language that is being tested.
  const choose = async (game, way) => {
    await page.click(`.chips button:text-is("${say[game]}")`);
    await page.waitForSelector(`h1:text("${say.gameRoom.replace('{game}', say[game])}")`);
    if (way) { await page.click(`.ways button:text-is("${say[`${way}Way`]}")`); await page.waitForSelector(`.ways button[aria-pressed=true]:text-is("${say[`${way}Way`]}")`); }
  };
  const goal = async (n) => { await page.fill('.own', String(n)); await page.locator('.own').blur(); await each((one) => one.page.waitForSelector(one === now ? '.own' : 'main .strong')); };
  const start = () => now.press('startGame');
  const other = async (sure = true) => { await now.press('otherGame'); if (sure) await now.press('endRoundAll', '.sheet'); await page.waitForSelector('.people'); };
  // The phones that show a button, once at least one does.
  const having = async (key) => {
    await Promise.any(phones.map((one) => one.page.waitForSelector(`main button:text-is("${one.say[key]}"):not([disabled])`, { timeout: 9000 })));
    const counts = await Promise.all(phones.map((one) => one.page.locator(`main button:text-is("${one.say[key]}"):not([disabled])`).count()));
    return phones.filter((_, i) => counts[i]);
  };
  const fits = async (name) => { for (const one of phones) assert.ok(await one.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label} ${name}: ${one.name} is too wide`); };

  // Charades: one phone has the word. The others see who is acting.
  await choose('charades');
  await shot('room-charades-lobby');
  await start();
  const actor = await having('start');
  assert.equal(actor.length, 1, label);
  await actor[0].press('start');
  assert.deepEqual(await having('got'), actor, `${label}: only the actor has the word`);
  for (let i = 0; i < 2; i++) {
    const before = await actor[0].page.textContent('.card .big');
    await actor[0].press('got');
    await actor[0].page.waitForFunction((old) => { const text = document.querySelector('.card .big')?.textContent; return text && text !== old; }, before);
  }
  await each((one) => one.page.waitForSelector(one === actor[0] ? '.card .big' : '.tally:text-matches("[2২]")'));
  await phones.find((one) => one !== actor[0]).page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-charades-watch.png` });
  await actor[0].page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-charades-act.png` });
  await fits('charades');
  await actor[0].press('endRound');
  await each((one) => one.page.waitForSelector('.scores'));
  assert.equal(digits(await page.textContent('.scores li:first-child > .big:last-child')), 2);
  const second = await having('start');
  assert.notEqual(second[0], actor[0], 'the next player is up');
  await shot('room-charades-next');
  await other();

  // Reverse charades: everybody has the word except the one who guesses.
  await choose('reverse');
  await start();
  const [guesser] = await having('start');
  await guesser.press('start');
  await each((one) => one.page.waitForSelector(`main button:text-is("${one.say.got}"):not([disabled])`), phones.filter((p) => p !== guesser));
  assert.equal(await guesser.page.locator('.card.random').count(), 0, `${label}: the guesser cannot see the word`);
  await guesser.page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-reverse-guess.png` });
  await other();

  await choose('forbidden');
  await start();
  const [talker] = await having('start');
  await talker.press('start');
  await talker.page.waitForSelector('.banned li:nth-child(4)');
  await talker.page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-forbidden.png` });
  await fits('forbidden');
  for (let i = 0; i < 3; i++) {
    const before = await talker.page.textContent('.card .big');
    await talker.press('got');
    await talker.page.waitForFunction((old) => { const text = document.querySelector('.card .big')?.textContent; return text && text !== old; }, before);
  }
  await talker.press('endRound');
  // Everybody else checks the words. All of them call out the first one, and only one the second.
  const judges = phones.filter((p) => p !== talker);
  await each(async (one, i) => { await one.page.click('.calls li:nth-child(1) .btn'); if (!i) await one.page.click('.calls li:nth-child(2) .btn'); }, judges);
  await judges[0].page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-forbidden-check.png` });
  await talker.see('theyCheck');
  await fits('forbidden check');
  await each((one) => one.press('checked'), judges);
  await each((one) => one.page.waitForSelector('.answers .called small'));
  assert.equal(await page.locator('.answers .got').count(), 2);
  assert.equal(digits(await page.textContent('.scores li:first-child > .big:last-child')), 1);
  await shot('room-forbidden-told');
  await other();

  // Guess the movie: everybody answers at once, and the first one to the goal wins for everybody to see.
  await choose('movie');
  await goal(3);
  await start();
  for (let round = 0; round < 12; round++) {
    await each((one) => one.page.waitForSelector('.options .btn'));
    if (!round) { await shot('room-movie'); await fits('movie'); }
    await each((one, i) => one.page.click(`.options .btn:nth-child(${i % 4 + 1})`));
    await each((one) => one.page.waitForSelector('.tiny'));
    if (!round) await shot('room-movie-answer');
    if (await page.locator('.winner.block').count()) break;
    await now.press('nextMovie');
  }
  await each((one) => one.page.waitForSelector('.winner.block'));
  await shot('room-winner');
  assert.ok(digits(await page.textContent('.scores li:first-child > .big:last-child')) >= 3);
  await now.press('newGame');
  await each((one) => one.page.waitForSelector('.options .btn'));
  await page.click('.trophy');
  assert.equal(digits(await page.textContent('.sheet .scores li:first-child > .big:last-child')), 0, 'a new game starts at zero');
  await now.press('keepPlaying', '.sheet');
  await other();

  // Guess the sound: every phone can play it, and the file is there.
  await choose('sound', 'hear');
  await start();
  await each((one) => one.page.waitForSelector('.big-play'));
  const [file] = await Promise.all([page.waitForResponse((r) => r.url().includes('/sounds/')), page.click('.big-play')]);
  assert.ok([200, 206].includes(file.status()), `${label}: ${file.url()}`);
  await shot('room-sound');
  await other();

  // Never have I ever: the answers show together, and the last one with a finger up wins.
  await choose('never');
  await page.click(`.chips button:text-is("${say.other === 'English' ? '৩' : '3'}")`);
  await start();
  await now.press('iHave');
  await shot('room-never');
  for (let round = 0; round < 3; round++) {
    if (round) { await now.press('nextOne'); await each((one) => one.press('iHave'), [now]); }
    await each((one, i) => one.press(i === phones.length - 2 ? 'iHavent' : 'iHave'), phones.filter((p) => p !== now));
    await page.waitForFunction(() => /\S/.test(document.querySelector('.scores .said span')?.textContent ?? ''));
    if (!round) await shot('room-never-told');
  }
  await each((one) => one.page.waitForSelector('.winner.block'));
  await other(false);

  // The talk timer: nobody taps, and the vote still starts on every phone.
  await choose('imposter');
  await shot('room-timer-lobby');
  await page.evaluate(async () => { (await import('/js/store.js')).store.talk = 5; });
  await choose('imposter', 'noWord');
  await start();
  await each((one) => one.page.waitForSelector('.talk'));
  await shot('room-timer');
  await each((one) => one.see('tapVote'));
  await page.evaluate(async () => { (await import('/js/store.js')).store.talk = 0; });
  await other();

  // Two truths and a lie.
  await choose('lie');
  await start();
  await Promise.any(phones.map((one) => one.page.waitForSelector('#line-0')));
  const teller = (await Promise.all(phones.map(async (one) => (await one.page.locator('#line-0').count() ? one : null)))).find(Boolean);
  await teller.page.fill('#line-0', 'I can juggle four oranges at once');
  await teller.press('sendThem');
  await teller.page.waitForSelector(`.note:text("${teller.say.needThree}")`);
  await teller.page.fill('#line-1', 'I have met an astronaut');
  await teller.page.fill('#line-2', 'I broke my arm twice');
  await teller.page.click('.lines > div:nth-child(2) .btn');
  await teller.page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-lie-write.png` });
  await fits('lie');
  await teller.press('sendThem');
  await each((one, i) => one.page.click(`.options .btn:nth-child(${i ? 2 : 1})`), phones.filter((p) => p !== teller));
  await each((one) => one.page.waitForSelector('.options .mark:has-text("astronaut")'));
  await shot('room-lie-told');
  await other();
  await choose('lie', 'oneTruth');
  await start();
  await Promise.any(phones.map((one) => one.page.waitForSelector(`main :text-is("${one.say.lieRoomTrue}")`)));
  await shot('room-truth-among-lies');
  await other();

  // Guess the spectrum.
  await choose('spectrum');
  await start();
  await Promise.any(phones.map((one) => one.page.waitForSelector('#clue')));
  const giver = (await Promise.all(phones.map(async (one) => (await one.page.locator('#clue').count() ? one : null)))).find(Boolean);
  await giver.page.fill('#clue', 'Tea');
  await giver.page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-spectrum-clue.png` });
  await giver.press('sendClue');
  await each((one) => one.page.waitForSelector('.scale input'), phones.filter((p) => p !== giver));
  const watcher = phones.find((p) => p !== giver);
  await watcher.page.screenshot({ path: `test/shots/${label.replace(' ', '-')}-room-spectrum-guess.png` });
  await each((one) => one.press('thatsIt'), phones.filter((p) => p !== giver));
  await each((one) => one.page.waitForSelector('.marks span:nth-child(4)'));
  await shot('room-spectrum-told');
  await fits('spectrum');
  await other();

  // Spin: one phone spins, every phone lands on the same player.
  await choose('spin', 'bottle');
  await start();
  const [spinner] = await having('spinNow');
  await spinner.press('spinNow');
  await each((one) => one.page.waitForSelector('.later .result', { state: 'visible' }));
  const names = await Promise.all(phones.map((one) => one.page.textContent('.seat.win span')));
  assert.equal(new Set(names).size, 1, `${label}: ${names}`);
  await shot('room-spin');
  await fits('spin');
  const picked = phones.find((p) => p.name === names[0]);
  await picked.press('did');
  await picked.page.waitForSelector(`main button:text-is("${picked.say.spinNow}")`);
  await other();
  await choose('spin', 'wheel');
  await start();
  const [turner] = await having('spinNow');
  await turner.press('spinNow');
  await each((one) => one.page.waitForSelector('.later .result', { state: 'visible' }));
  await shot('room-wheel');
  await other();

  // Finger picker: nobody is picked before all are in.
  await choose('finger');
  await start();
  await each((one) => one.press('imIn'), phones.slice(1));
  await phones[0].page.waitForSelector('.inside >> nth=3');
  await shot('room-finger');
  await phones[0].press('imIn');
  await each((one) => one.page.waitForSelector('.later .card', { state: 'visible' }));
  const chosen = await having('did');
  assert.equal(chosen.length, 1);
  await shot('room-finger-picked');
  await chosen[0].press('did');
  await each((one) => one.page.waitForSelector('.touch'));
  await other();

  // Random word, for one player at a time.
  await choose('word', 'oneSees');
  await start();
  const [holder] = await having('passWord');
  assert.equal((await Promise.all(phones.map((one) => one.page.locator('.card.random').count()))).reduce((a, b) => a + b), 1);
  await holder.press('passWord');
  await holder.page.waitForSelector(`main :text("${holder.say.guessWord}")`);
  await shot('room-word');
  await other();
}
