// Plays every game in a real browser at phone, tablet and laptop size.
// Run with: CHROME=/path/to/chrome npm run test:browser. Pictures go to test/shots/.
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { wordGames } from './words.mjs';
import { secretGames } from './secret.mjs';
import { moreGames } from './more.mjs';
import { roomGames } from './rooms.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const root = new URL('..', import.meta.url).pathname;
// The same headers as the live site, plus the practice database.
const headers = Object.fromEntries((await readFile(join(root, '_headers'), 'utf8')).split('\n').filter((line) => /^\s+\S/.test(line)).map((line) => line.trim().split(/:\s(.*)/s).slice(0, 2)));
headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:* ws://127.0.0.1:*")
  .replace('frame-src', 'frame-src http://127.0.0.1:*').replace("script-src 'self'", "script-src 'self' http://127.0.0.1:*");
const server = http.createServer(async (req, res) => {
  // What functions/api/fresh.js gives on Cloudflare.
  if (req.url === '/api/fresh') { res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ words: [{ en: 'A new film', bn: 'নতুন সিনেমা' }], dares: [], truths: [], never: [], missions: [] })); return; }
  const path = normalize(new URL(req.url, 'http://x').pathname).replace(/^\/$/, '/index.html');
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { ...headers, 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const shots = join(root, 'test/shots');
await mkdir(shots, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME });
const SIZES = { phone: [360, 740, true], tablet: [800, 1280, true], laptop: [1366, 700, false] };

// Firebase listens for a page event that Chrome has retired, and the room test cuts one phone's internet on purpose.
const EXPECTED = /unload is not allowed|ERR_INTERNET_DISCONNECTED/;

// Opens a fresh page at one size, plays `flow` on it, and fails on any page error.
async function run(flow, size, lang) {
  const [width, height, touch] = SIZES[size];
  const errors = [];
  const contexts = [];
  // A fresh phone, tablet or laptop with nothing saved on it.
  const newPhone = async () => {
    const context = await browser.newContext({ baseURL: base, viewport: { width, height }, hasTouch: touch, isMobile: touch });
    contexts.push(context);
    // The emulated screen reports a single touch point; real phones report 5 or more.
    if (touch) await context.addInitScript(() => Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 }));
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', (e) => errors.push(e.stack.split('\n').slice(0, 4).join(' ')));
    page.on('console', (m) => m.type() === 'error' && !EXPECTED.test(m.text()) && errors.push(m.text()));
    return page;
  };
  const page = await newPhone();
  const context = page.context();
  const shot = async (name) => {
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(wide <= 0, `${size} ${lang} ${name} is ${wide}px too wide`);
    await page.screenshot({ path: join(shots, `${size}-${lang}-${name}.png`) });
  };
  await flow({ context, page, newPhone, shot, size, lang, width, height, touch });
  assert.deepEqual(errors, [], `${size} ${lang}`);
  console.log(`ok ${flow.name} ${size} ${lang}`);
  await Promise.all(contexts.map((one) => one.close()));
}

async function firstGames({ context, page, shot, size, lang, width, height, touch }) {
    await page.goto('./');
    await page.evaluate(() => document.fonts.ready);
    if (lang === 'bn') await page.click('button[lang=bn]');
    const covered = await page.evaluate(() => {
      const box = (n) => n.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(document.querySelector('h1'));
      const h = range.getBoundingClientRect();
      const hits = [...document.querySelectorAll('.bar button')].some((b) => { const r = box(b); return r.left < h.right && r.right > h.left && r.top < h.bottom - 14 && r.bottom > h.top + 14; });
      const cards = [...document.querySelectorAll('.deck li')];
      const hidden = cards.some((c, i) => cards[i + 1] && innerWidth < 720 && box(c.querySelector('.how')).bottom > box(cards[i + 1]).top);
      const cut = cards.some((c) => { const card = c.querySelector('.game'); return [...card.children].some((n) => n.offsetTop < 0) || card.scrollHeight > card.clientHeight + 1 || box(card.querySelector('svg')).top < box(card).top; });
      return { hits, hidden, cut };
    });
    assert.deepEqual(covered, { hits: false, hidden: false, cut: false }, `${size} ${lang} home`);
    await shot('home');

    // Truth or dare asks for players first, then comes back to the game.
    await page.click('.deck li:nth-child(2) button');
    await page.click('.card .btn');
    for (const name of lang === 'en' ? ['Rafi', 'Nila', 'Sami', 'Tuli', 'Joy'] : ['রাফি', 'নীলা', 'সামি', 'তুলি', 'জয়']) {
      await page.fill('#player-name', name);
      await page.keyboard.press('Enter');
    }
    assert.equal(await page.locator('.players li').count(), 5);
    await shot('players');
    await page.click('main > .row .btn');
    const first = await page.textContent('.turn .big');
    await shot('truth-turn');
    await page.click('.pick:last-child');
    const prompt = await page.textContent('.card .big');
    await page.click('.card .btn:last-child');
    assert.notEqual(await page.textContent('.card .big'), prompt);
    await shot('truth-card');
    await page.click('.card .btn.solid');
    assert.notEqual(await page.textContent('.turn .big'), first);

    // A finished dare is worth a point, and the winner screen starts a new game.
    await page.click('.trophy');
    assert.match(await page.textContent('.scores li:first-child'), new RegExp(`^${first}[1১]$`));
    await shot('scores');
    await page.click('.sheet .btn.solid');
    assert.ok((await page.textContent('.winner h2')).includes(first));
    await shot('winner');
    await page.click('.sheet .btn.solid');
    await page.click('.trophy');
    assert.ok(await page.isDisabled('.sheet .btn.solid'), 'a new game starts at zero');
    await page.click('.sheet .btn:last-child');

    // Bottle and wheel
    await page.goto(`./#spin`);
    await page.click('main .btn.solid');
    await page.waitForFunction(() => document.querySelector('.result').textContent);
    assert.equal(await page.textContent('.result'), await page.textContent('.seat.win'));
    await shot('bottle');
    await page.click('main .row:last-child .btn');
    await page.waitForSelector('.card');
    await shot('bottle-dare');
    await page.click('.tabs .btn:last-child');
    await page.click('main .btn.solid');
    await page.waitForFunction(() => document.querySelector('.result').textContent);
    await shot('wheel');
    await page.click('summary');
    await page.fill('#slice-0', 'Custom <b>one</b>');
    await page.locator('#slice-0').blur();
    const lines = await page.locator('.turns text').allTextContents();
    assert.deepEqual(lines.slice(0, 2), ['Custom', '<b>one</b>'], 'typed text stays text');
    await page.reload();
    await page.click('.tabs .btn:last-child');
    assert.equal(await page.inputValue('#slice-0'), 'Custom <b>one</b>');

    // Finger picker
    await page.goto(`./#finger-picker`);
    if (touch) {
      const cdp = await context.newCDPSession(page);
      const at = (list) => list.map(([x, y], id) => ({ x: x * width, y: y * height, id }));
      await shot('finger-start');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at([[0.25, 0.3]]) });
      await page.waitForTimeout(3500);
      assert.equal(await page.locator('.disc.win').count(), 0, 'one finger alone is never picked');
      const all = [[0.25, 0.3], [0.75, 0.35], [0.3, 0.65], [0.72, 0.7]];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(all) });
      await page.waitForTimeout(500);
      assert.equal(await page.locator('.disc').count(), 4);
      await shot('finger-hold');
      // Lifting one finger restarts the count
      await page.waitForTimeout(2000);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: at(all).slice(3) });
      await page.waitForTimeout(1500);
      assert.equal(await page.locator('.disc.win').count(), 0);
      assert.equal(await page.locator('.disc').count(), 3);
      await page.waitForSelector('.disc.win');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await shot('finger-start');
      await page.click('.foot .btn');
    }
    await page.waitForSelector('.verdict');
    await page.waitForTimeout(700);
    assert.equal(await page.locator('.disc.center').count(), 1);
    const [stage, win, verdict] = await page.evaluate(() => ['.stage', '.disc.center', '.verdict'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.top, r.bottom]; }));
    assert.ok(win[0] >= stage[0] && win[1] <= verdict[0] + 4 && verdict[1] <= height + 1, `${size} ${lang}: face ${win} and dare ${verdict} do not fit`);
    await shot('finger-picked');
    // The dare gives a point. A finger has no name, so the group picks one.
    await page.click('.verdict .btn.solid');
    if (touch) {
      await shot('who-did-it');
      await page.click('.who-list button:nth-child(3)');
    }
    await page.waitForSelector('.toast');
    assert.equal(await page.locator('.verdict').count(), 0);
    await page.click('.trophy');
    assert.match(await page.textContent('.scores li:first-child'), /[1১]$/);
    await page.click('.sheet .btn:last-child');

    // The largest group: every player's emoji and name must be on screen, without overlaps.
    await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('partyindoor.v1'));
      saved.players = Array.from({ length: 12 }, (_, i) => `${saved.players[i % 5]} ${i + 1}`);
      localStorage.setItem('partyindoor.v1', JSON.stringify(saved));
    });
    const clashes = (selector) => page.evaluate((s) => {
      const boxes = [...document.querySelectorAll(s)].flatMap((n) => [...n.children]).map((n) => n.getBoundingClientRect());
      const hit = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
      return { count: boxes.length, flat: boxes.filter((b) => b.height < 12 || b.width < 12).length, hits: boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => hit(a, b))).length };
    }, selector);
    await page.reload();
    if (touch) await page.click('.foot .btn');
    assert.deepEqual(await clashes('.people li'), { count: 24, flat: 0, hits: 0 }, `${size} ${lang} names`);
    const spare = await page.evaluate(() => { const s = document.querySelector('.stage'); return s.scrollHeight - s.clientHeight; });
    assert.ok(spare <= 0, `${size} ${lang}: 12 names need ${spare}px of scrolling`);
    await shot('names-12');
    await page.goto(`./#spin`);
    await page.click('.tabs .btn:first-child');
    assert.deepEqual(await clashes('.seat'), { count: 24, flat: 0, hits: 0 }, `${size} ${lang} seats`);
    await shot('bottle-12');
}

// ONLY=secretGames runs just that part.
const jobs = Object.keys(SIZES).filter((size) => !process.env.SIZE || size === process.env.SIZE).flatMap((size) => ['en', 'bn'].flatMap((lang) => [firstGames, wordGames, secretGames, moreGames, ...(process.env.FIREBASE ? [roomGames] : [])].filter((flow) => !process.env.ONLY || flow.name === process.env.ONLY).map((flow) => run(flow, size, lang))));
await Promise.all(jobs);
await browser.close();
server.close();
