// Runs on Cloudflare, not in the browser. Gives the games new words, dares and questions a few times a day:
// what people look up on Wikipedia now (names from Wikidata, CC0), and prompts from a free AI on Cloudflare.
// It gets nothing about the players. When anything here fails, the app plays on with its saved content.
const HOURS = 6;
const HEADERS = { 'user-agent': 'party-game-trends/1.0' };
const MODEL = '@cf/google/gemma-4-26b-a4b-it';
export const KINDS = { DARE: 'dares', TRUTH: 'truths', NEVER: 'never', MISSION: 'missions' };

export async function onRequestGet({ request, env, waitUntil }) {
  // One answer for everybody near the same data centre, whatever is typed after the address. A new `v` drops the saved answers.
  const key = new Request(new URL(`/api/fresh?v=4&part=${Math.floor(Date.now() / (HOURS * 36e5))}`, request.url));
  const saved = await caches.default.match(key);
  if (saved) return saved;
  // Anybody who asks while the first answer is being made gets an empty one, so the free allowance is spent once.
  await caches.default.put(key, answer({ busy: true }, 90));
  const job = make(env).then(async (found) => {
    const whole = found.words.length && found.dares.length;
    const response = answer(found, whole ? HOURS * 3600 : 1800);
    await caches.default.put(key, response.clone());
    return response;
  });
  waitUntil(job);
  return job;
}

const answer = (data, seconds) => new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': `public, max-age=${seconds}` } });

async function make(env) {
  const errors = [];
  const attempt = (name, work, otherwise) => work.catch((e) => { errors.push(`${name}: ${String(e?.message ?? e).slice(0, 200)}`); return otherwise; });
  const words = await attempt('trends', trends(), []);
  const prompts = await attempt('prompts', write(env, words), {});
  return { made: new Date().toISOString(), words: words.map(({ en, bn }) => ({ en, bn })), dares: [], truths: [], never: [], missions: [], ...prompts, errors };
}

// ---- What is popular now ----

const PAGES = 'https://wikimedia.org/api/rest_v1/metrics/pageviews/';
async function popular(path, lang) {
  const response = await fetch(PAGES + path, { headers: HEADERS });
  if (!response.ok) return [];
  const { items: [{ articles }] } = await response.json();
  return articles.filter((a) => !a.project || a.project === `${lang}.wikipedia`).slice(0, 130).map((a) => ({ lang, title: a.article }));
}

async function trends() {
  // The counts for a day come out about a day later.
  const day = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10).replaceAll('-', '/');
  const lists = await Promise.all([popular(`top/bn.wikipedia/all-access/${day}`, 'bn'), popular(`top-per-country/IN/all-access/${day}`, 'en'), popular(`top/en.wikipedia/all-access/${day}`, 'en')]);
  const found = await Promise.all(lists.filter((list) => list.length).map(async (list) => (await lookUp(list)).filter((row) => known(row, list[0].lang))));
  const rows = found.flat();
  const people = tidyWords(rows.filter((row) => row.kind === 'person')).slice(0, 20);
  return [...tidyWords(rows.filter((row) => row.kind !== 'person')), ...people];
}

// How many languages have a page about it says how famous it is. Whoever Bangla readers look up is known here anyway.
const known = ({ kind, pages }, lang) => lang === 'bn' || pages >= (kind === 'person' ? 45 : 8);

const FILM = 'film';
// The owner of the app does not want Bangla films: nothing in Bangla (Q9610), and nothing from Bangladesh (Q902).
const NO_BANGLA_FILMS = 'MINUS { ?i wdt:P364 wd:Q9610 } MINUS { ?i wdt:P407 wd:Q9610 } MINUS { ?i wdt:P495 wd:Q902 }';
const KIND_QUERY = [[FILM, 'Q11424'], ['tv', 'Q5398426'], ['game', 'Q7889']].map(([kind, id]) => `{ ?i wdt:P31/wdt:P279* wd:${id} BIND("${kind}" AS ?k) ${kind === FILM ? NO_BANGLA_FILMS : ''} }`).join(' UNION ');
// Living actors, singers, sports players and YouTubers. No politicians and no adult performers.
const PEOPLE = '{ ?i wdt:P31 wd:Q5 ; wdt:P106 ?o . VALUES ?o { wd:Q33999 wd:Q10800557 wd:Q10798782 wd:Q177220 wd:Q937857 wd:Q12299841 wd:Q17125263 wd:Q10833314 } BIND("person" AS ?k) '
  + 'MINUS { ?i wdt:P570 ?d } MINUS { ?i wdt:P106 wd:Q82955 } MINUS { ?i wdt:P106 wd:Q488111 } }';

// Wikidata writes these signs as they are, and an address has to match letter for letter.
const address = (title) => encodeURIComponent(title).replace(/%(3A|2C|3B|40|24|2F)/g, decodeURIComponent);

async function lookUp(list) {
  const links = list.filter(({ title }) => !/["<>\\{}|^`\s]/.test(title)).map(({ lang, title }) => `<https://${lang}.wikipedia.org/wiki/${address(title)}>`);
  // Only things with a Bangla name too, which also leaves out what few people know.
  const query = `SELECT DISTINCT ?en ?bn ?k ?n WHERE { VALUES ?a { ${links.join(' ')} } ?a schema:about ?i . ?i wikibase:sitelinks ?n . ${KIND_QUERY} UNION ${PEOPLE} ?i rdfs:label ?en, ?bn FILTER(LANG(?en) = "en" && LANG(?bn) = "bn") }`;
  const response = await fetch('https://query.wikidata.org/sparql', { method: 'POST', body: new URLSearchParams({ query }), headers: { ...HEADERS, accept: 'application/sparql-results+json' } });
  if (!response.ok) throw new Error(`Wikidata said ${response.status}`);
  return (await response.json()).results.bindings.map((row) => ({ en: row.en.value, bn: row.bn.value, kind: row.k.value, pages: Number(row.n?.value) }));
}

const NOT_FOR_US = /xxx|blue film|bulu film|sex|porn|erotic|nude|ramayan|hanuman|mahabharat|quran|prophet|যৌন|সেক্স|পর্ন/i;
// "Jailer 3" with a Bangla "2" is a mistake in the source.
const digits = (text) => text.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '');
const wrongNumber = (en, bn) => Boolean(digits(en) && digits(bn)) && digits(en) !== digits(bn);
export function tidyWords(rows) {
  const out = new Map();
  for (const row of rows) {
    const [en, bn] = [row.en, row.bn].map((name) => name.replace(/\s*\(.*?\)\s*/g, ' ').trim());
    if (!en || !/[\u0980-\u09ff]/.test(bn) || en.length > 40 || bn.length > 45 || NOT_FOR_US.test(en + bn)) continue;
    if (wrongNumber(en, bn)) continue;
    if (!out.has(en.toLowerCase())) out.set(en.toLowerCase(), { en, bn, kind: row.kind });
  }
  return [...out.values()].slice(0, 60);
}

// ---- New prompts ----

const SYSTEM = `You write short prompts for a party game played by teenagers and adults in Bangladesh, in one room.
Write each prompt in simple English and in natural, everyday Bangladeshi Bangla (say it the way friends talk, with "তুমি", not a word-for-word translation).
Be funny, specific and fresh. Never write anything about sex, kissing, romance dares, alcohol, smoking, drugs, religion, politics, death, body shape, money bets, or anything that could hurt, scare or shame someone. Never mention Bangla films or their actors. Bangla memes and everyday life are welcome.
Dares must be safe to do in a living room with no objects, no eating or drinking, no running, no climbing, no phone calls and no touching other people or their things.`;
const ASK = `Write 12 DARE, 12 TRUTH, 12 NEVER and 8 MISSION lines. One prompt per line, exactly like these examples:
DARE | Do cricket commentary on whatever the group is doing now | সবাই এখন যা করছে, তার ক্রিকেট ধারাভাষ্য দাও
TRUTH | What is the last lie you told? | শেষ কোন মিথ্যাটা বলেছ?
NEVER | burnt instant noodles | ইনস্ট্যান্ট নুডলস পুড়িয়ে ফেলিনি
MISSION | Make someone yawn | কাউকে দিয়ে হাই তোলাও
MISSION | Get someone to teach you a dance move | কাউকে দিয়ে একটা নাচের স্টেপ শেখাও
A NEVER line finishes "Never have I ever" in English, and the Bangla finishes "আমি কখনো" and ends in a negative verb such as করিনি or যাইনি.
A MISSION is a small secret task about getting someone else to say or do something harmless.
Do not repeat the examples. Under 90 characters each. No numbering, no headings, nothing else.`;

// A few of these go into every request, so that each batch is about something else.
const THEMES = ['cousins', 'exams', 'a wedding feast', 'group chats', 'power cuts', 'cricket', 'football fans', 'fuchka', 'winter mornings', 'Eid shopping', 'rickshaw rides', 'traffic jams', 'teachers', 'neighbours', 'pets', 'cooking disasters', 'video games',
  'selfies', 'horror films', 'K-dramas', 'anime', 'old cartoons', 'superheroes', 'aliens', 'robots and AI', 'time travel', 'village visits', 'rainy days', 'mothers’ sayings', 'lost things', 'bad haircuts', 'sleeping late', 'long journeys', 'dreams', 'songs', 'memes', 'online shopping', 'food vloggers', 'landlords', 'tea stalls', 'village fairs', 'football in the rain', 'school picnics', 'old phones', 'family WhatsApp groups', 'street food', 'funny proverbs', 'mosquitoes', 'bus helpers', 'group photos', 'birthdays', 'lost chargers'];

async function write(env, words) {
  if (!env.AI) throw new Error('no AI is set up');
  const themes = [...THEMES].sort(() => Math.random() - 0.5).slice(0, 6).join(', ');
  const now = words.filter((w) => w.kind === FILM || w.kind === 'tv').slice(0, 10).map((w) => w.en).join(', ');
  const result = await env.AI.run(MODEL, {
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: `${ASK}\nMake about half of them about: ${themes}.${now ? `\nPeople are talking about these films and shows today. Use one or two of them at most: ${now}.` : ''}` }],
    max_completion_tokens: 5000, temperature: 1, chat_template_kwargs: { enable_thinking: false },
  });
  const text = result?.choices?.[0]?.message?.content ?? result?.response;
  if (typeof text !== 'string') throw new Error('the AI sent no text');
  const found = tidyPrompts(text);
  if (!found.dares.length) throw new Error('the AI text had no usable lines');
  return found;
}

// Dares and missions are done, so they get the strict list. Questions only have to stay off the worst topics.
const WORST = /\b(sex|kiss|nud(e|ity)|naked|porn|strip|undress|underwear|alcohol|drunk|beer|wine|vodka|whisk(e)?y|vape|cigar|drug|weed|suicid|kill|murder|rape|slur|allah|god\b|pray|politic|minister)|যৌন|সেক্স|চুমু|নগ্ন|উলঙ্গ|মদ |মাতাল|সিগারেট|গাঁজা|নেশা|আত্মহত্যা|খুন|আল্লাহ|নামাজ|রাজনীতি/i;
const UNSAFE = /\b(smok|pills?\b|die\b|dead|death|blood|kni(fe|ves)|guns?\b|weapon|punch|slap|hits?\b|hitting|hurt|chok|breath|swallow|drink|eat(s|ing)?\b|lick|bit(e|ing)\b|jump|climb|roof|balcon|window|street|roads?\b|fire\b|burn|candle|stove|electric|blindfold|stranger|password|bank\b|bets?\b|gambl|fat\b|ugly|touch|hug|run(ning)?\b)|বিষ|ছুরি|রক্ত|আঘাত|থাপ্পড়|আগুন|ছাদ|জুয়া|বাজি ধর|লাফ|দৌড়|কাপড় খো/i;

export function tidyPrompts(text) {
  const out = Object.fromEntries(Object.values(KINDS).map((kind) => [kind, []]));
  for (const line of text.split('\n')) {
    const [kind, en, bn, more] = line.split('|').map((part) => part.trim());
    const list = out[KINDS[kind?.replace(/[^A-Z]/g, '')]];
    if (!list || !en || !bn || more || en.length > 120 || bn.length > 130) continue;
    if (/[\u0980-\u09ff]/.test(en) || !/[\u0980-\u09ff]/.test(bn) || /[<>{}]|https?:/.test(line)) continue;
    if (/আপনি|আপনার|হতেন/.test(bn) || wrongNumber(en, bn)) continue;
    const said = `${en} ${bn} `;
    if (WORST.test(said) || ((list === out.dares || list === out.missions) && UNSAFE.test(said))) continue;
    if (list === out.never && !/নি[।.!]?$/.test(bn)) continue;
    list.push(list === out.never ? { en: en.replace(/^never have i ever\s+/i, '').replace(/\.$/, ''), bn: bn.replace(/^আমি কখনো\s+/, '').replace(/[।.]$/, '') } : { en, bn });
  }
  return out;
}
