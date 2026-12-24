import { store } from './store.js';

const TEXT = {
  en: {
    other: 'বাংলা', back: 'Back to games', players: 'Players', addPlayers: 'Add players',
    finger: 'Finger picker', fingerHow: 'Everyone holds a finger down. One gets the dare.',
    truth: 'Truth or dare', truthHow: 'Take turns. Pick a card and do what it says.',
    spin: 'Spin it', spinHow: 'Spin a bottle, or a wheel you write yourself.',
    soon: 'These are the first 3 games. 14 more are on the way.',
    whoPlays: 'Who is playing?', name: 'Player name', add: 'Add', remove: 'Remove', done: 'Done',
    empty: 'Type a name first.', full: 'That is the limit of 12 players.', same: 'That name is already in. Add a letter to tell them apart.',
    needTwo: 'Add at least 2 players to play.',
    hold: 'Put your fingers down', holdHow: 'Two or more people, one finger each. Hold still until one is picked.',
    more: 'One more finger', whoGets: 'Who gets it?', itsYou: 'It’s you!', itsYouNamed: '{name}, it’s you!', useNames: 'Pick by name', useFingers: 'Pick by finger', pick: 'Pick someone',
    dareNamed: '{name}, your dare', did: 'Did it', newDare: 'New dare',
    turn: 'Your turn', T: 'Truth', D: 'Dare', another: 'Another one', next: 'Next player',
    bottle: 'Bottle', wheel: 'Wheel', spinNow: 'Spin', giveDare: 'Give them a dare', editWheel: 'Write your own wheel',
    slice: 'Wheel choice {n}', addSlice: 'Add a choice', reset: 'Use the starter wheel',
  },
  bn: {
    other: 'English', back: 'গেমের তালিকায় ফিরে যাও', players: 'খেলোয়াড়', addPlayers: 'খেলোয়াড় যোগ করো',
    finger: 'আঙুল বাছাই', fingerHow: 'সবাই একটা করে আঙুল রাখো। একজন পাবে ডেয়ার।',
    truth: 'ট্রুথ অর ডেয়ার', truthHow: 'পালা করে খেলো। কার্ড বেছে নাও, যা লেখা আছে করো।',
    spin: 'ঘোরাও', spinHow: 'বোতল ঘোরাও, নয়তো নিজের বানানো চাকা।',
    soon: 'এই হলো প্রথম ৩টা গেম। আরও ১৪টা আসছে।',
    whoPlays: 'কে কে খেলছে?', name: 'খেলোয়াড়ের নাম', add: 'যোগ করো', remove: 'বাদ দাও', done: 'হয়ে গেছে',
    empty: 'আগে একটা নাম লেখো।', full: 'সর্বোচ্চ ১২ জন খেলতে পারবে।', same: 'এই নামটা আগেই আছে। আলাদা করতে একটা অক্ষর যোগ করো।',
    needTwo: 'খেলতে অন্তত ২ জনের নাম দাও।',
    hold: 'আঙুল রাখো', holdHow: 'দুজন বা তার বেশি, প্রত্যেকে একটা আঙুল। একজন বাছাই না হওয়া পর্যন্ত ধরে রাখো।',
    more: 'আরেকটা আঙুল', whoGets: 'কে পাবে?', itsYou: 'এবার তুমি!', itsYouNamed: '{name}, এবার তুমি!', useNames: 'নাম দিয়ে বাছাই', useFingers: 'আঙুল দিয়ে বাছাই', pick: 'একজনকে বাছো',
    dareNamed: '{name}, তোমার ডেয়ার', did: 'করেছি', newDare: 'নতুন ডেয়ার',
    turn: 'তোমার পালা', T: 'ট্রুথ', D: 'ডেয়ার', another: 'আরেকটা দাও', next: 'পরের জন',
    bottle: 'বোতল', wheel: 'চাকা', spinNow: 'ঘোরাও', giveDare: 'একটা ডেয়ার দাও', editWheel: 'নিজের চাকা বানাও',
    slice: 'চাকার ঘর {n}', addSlice: 'ঘর যোগ করো', reset: 'শুরুর চাকায় ফেরো',
  },
};

export function t(key, vars = {}) {
  return TEXT[store.lang][key].replace(/\{(\w+)\}/g, (_, name) => vars[name]);
}
export const num = (n) => n.toLocaleString(store.lang === 'bn' ? 'bn-BD' : 'en');
export const allText = TEXT;
