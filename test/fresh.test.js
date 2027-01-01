import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDeck } from '../js/random.js';
import { addFresh } from '../js/fresh.js';
import { WORDS } from '../js/content/words.js';
import { DARES } from '../js/content/prompts.js';
import { onRequestGet, tidyPrompts, tidyWords } from '../functions/api/fresh.js';

const TEXT = `DARE | Do cricket commentary for a sleeping cat | ঘুমন্ত বিড়াল নিয়ে ক্রিকেটের ধারাভাষ্য দাও
**DARE** | Give a great speech to the alphabet | বর্ণমালার সামনে দারুণ একটা বক্তৃতা দাও
DARE | Talk like you are from the year 3000 | ২০০০ সালের মানুষের মতো কথা বলো
DARE | Jump off the sofa | সোফা থেকে লাফ দাও
DARE | Hold your breath for a minute | এক মিনিট দম বন্ধ রাখো
DARE | <b>Dance</b> | নাচো
DARE | No Bangla here | No Bangla here
TRUTH | What is the best excuse you ever made? | তোমার বানানো সেরা অজুহাত কোনটা?
TRUTH | Who did you last kiss? | শেষ কাকে চুমু দিয়েছ?
NEVER | Never have I ever lost a sock. | আমি কখনো মোজা হারাইনি।
TRUTH | What would you be? | আপনি কী হতেন?
NEVER | lost a shoe | জুতা হারিয়েছি
MISSION | Make someone say “wow” twice | কাউকে দিয়ে দুবার “ওয়াও” বলাও
Here are your prompts!`;

test('AI lines are kept only when they are complete, bilingual and safe', () => {
  const found = tidyPrompts(TEXT);
  assert.deepEqual(found.dares.map((x) => x.en), ['Do cricket commentary for a sleeping cat', 'Give a great speech to the alphabet']);
  assert.deepEqual(found.truths.map((x) => x.en), ['What is the best excuse you ever made?']);
  assert.deepEqual(found.never, [{ en: 'lost a sock', bn: 'মোজা হারাইনি' }]);
  assert.equal(found.missions.length, 1);
});

test('popular names lose their brackets, repeats and adult titles', () => {
  const rows = [['Dune', 'ডিউন (চলচ্চিত্র)'], ['Dune (film)', 'ডিউন'], ['xXx', 'এক্স এক্স এক্স'], ['Blue Film', 'ব্লু ফিল্ম'], ['Only English', 'Only English'], ['Jailer 3', 'জেলার ২']];
  assert.deepEqual(tidyWords(rows.map(([en, bn]) => ({ en, bn, kind: 'film' }))), [{ en: 'Dune', bn: 'ডিউন', kind: 'film' }]);
});

test('new items join the games once, and bad ones do not', () => {
  const [words, dares] = [WORDS.trending.length, DARES.length];
  const found = { words: [{ en: 'A Brand New Film', bn: 'একদম নতুন সিনেমা' }, { en: 'elephant', bn: 'হাতি' }, { en: 5, bn: 'ভুল' }, null], dares: 'nonsense' };
  addFresh(found); addFresh(found); addFresh(undefined);
  assert.equal(WORDS.trending.length, words + 1);
  assert.equal(DARES.length, dares);
});

test('a deck deals fresh items early, also when they arrive in the middle, and nothing twice', () => {
  const items = Array.from({ length: 100 }, (_, i) => ({ i }));
  const deal = createDeck(items);
  const seen = [deal(), deal()];
  for (let i = 0; i < 5; i++) items.push({ i: 100 + i, fresh: true });
  while (seen.length < 105) seen.push(deal());
  assert.equal(new Set(seen).size, 105);
  assert.ok(seen.findLastIndex((x) => x.fresh) <= 60, 'the last new one comes too late');
});

// Plays the part of Cloudflare, Wikipedia and Wikidata.
function world({ ai, online = true }) {
  const cache = new Map();
  let calls = 0;
  globalThis.caches = { default: { match: async (r) => cache.get(r.url)?.clone(), put: async (r, response) => { cache.set(r.url, response); } } };
  globalThis.fetch = async (url, init) => {
    if (!online) throw new Error('offline');
    calls++;
    if (String(url).includes('top/bn.')) return Response.json({ items: [{ articles: [] }] });
    if (String(url).includes('pageviews')) return Response.json({ items: [{ articles: [{ article: 'Dune:_Part_Three', project: 'en.wikipedia' }, { article: 'Dune' }] }] });
    assert.match(init.body.get('query'), /wiki\/(Dune|Dune:_Part_Three)>/);
    return Response.json({ results: { bindings: [{ en: { value: 'Dune: Part Three' }, bn: { value: 'ডিউন: পার্ট থ্রি' }, k: { value: 'film' }, n: { value: '40' } }, { en: { value: 'Little Known' }, bn: { value: 'অচেনা' }, k: { value: 'person' }, n: { value: '3' } }] } });
  };
  const ask = async () => { const jobs = []; const r = await onRequestGet({ request: new Request('https://x.test/api/fresh?anything'), env: ai ? { AI: { run: ai } } : {}, waitUntil: (p) => jobs.push(p) }); await Promise.all(jobs); return r.json(); };
  return { ask, calls: () => calls };
}

test('the server answers once and then from its cache', async () => {
  let runs = 0;
  const { ask, calls } = world({ ai: async (model, input) => { runs++; assert.match(input.messages[1].content, /Dune: Part Three/); return { choices: [{ message: { content: TEXT } }] }; } });
  const first = ask();
  await new Promise(setImmediate);
  await ask();
  const full = await first;
  assert.equal(full.words[0].en, 'Dune: Part Three');
  assert.equal(full.words.length, 1, 'nobody would know the other one');
  assert.equal(full.dares.length, 2);
  const before = calls();
  assert.deepEqual(await ask(), full);
  assert.equal(calls(), before);
  assert.equal(runs, 1);
});

test('the server still answers when the AI or Wikipedia is down', async () => {
  const noAi = await world({ ai: async () => { throw new Error('daily allowance used up'); } }).ask();
  assert.equal(noAi.words.length, 1);
  assert.deepEqual(noAi.dares, []);
  const nothing = await world({ online: false }).ask();
  assert.deepEqual([nothing.words, nothing.dares, nothing.errors.length], [[], [], 2]);
});
