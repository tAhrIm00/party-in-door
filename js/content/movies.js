// Emoji clues for films. Keep to emojis from 2020 or earlier, and no flags, so they show on older phones and on Windows.
const CLUES = {
  hollywood: [
    ['🚢🧊💔', 'Titanic', 'টাইটানিক'], ['🧙⚡🦉', 'Harry Potter', 'হ্যারি পটার'], ['🦖🏝️😱', 'Jurassic Park', 'জুরাসিক পার্ক'], ['🏠👦😱🎄', 'Home Alone', 'হোম অ্যালোন'],
    ['💊🕶️💻', 'The Matrix', 'দ্য ম্যাট্রিক্স'], ['🦍🏙️✈️', 'King Kong', 'কিং কং'], ['👽🚲🌕', 'E.T.', 'ই.টি.'], ['🕷️🧑🏙️', 'Spider-Man', 'স্পাইডার-ম্যান'],
    ['🧑‍🚀🥔🔴', 'The Martian', 'দ্য মার্শিয়ান'], ['🏝️🏐🧔', 'Cast Away', 'কাস্ট অ্যাওয়ে'], ['👱‍♀️👛💗', 'Barbie', 'বার্বি'], ['🦈🏊🎵', 'Jaws', 'জস'],
  ],
  bollywood: [
    ['3️⃣🤪🎓', '3 Idiots', 'থ্রি ইডিয়টস'], ['🤼‍♀️👨‍👧‍👧🥇', 'Dangal', 'দঙ্গল'], ['👽📻🙏', 'PK', 'পিকে'], ['🏃‍♂️💨🥇', 'Bhaag Milkha Bhaag', 'ভাগ মিলখা ভাগ'],
    ['🏏🌾👑', 'Lagaan', 'লগান'], ['🏑👩👨‍🏫', 'Chak De! India', 'চাক দে! ইন্ডিয়া'], ['🔥🎬👻', 'Om Shanti Om', 'ওম শান্তি ওম'], ['👧🤐🧔🚶‍♂️', 'Bajrangi Bhaijaan', 'বজরঙ্গি ভাইজান'],
    ['🚂🌴🥥', 'Chennai Express', 'চেন্নাই এক্সপ্রেস'], ['👻👰🌃', 'Stree', 'স্ত্রী'],
  ],
  bangla: [
    ['🌪️😎👑', 'Toofan', 'তুফান'], ['🎭🔄🔒', 'Aynabaji', 'আয়নাবাজি'], ['🌊🎣💨', 'Hawa', 'হাওয়া'], ['🏙️💣👮', 'Dhaka Attack', 'ঢাকা অ্যাটাক'],
    ['🔔🏫🔒👦', 'Chhutir Ghonta', 'ছুটির ঘণ্টা'], ['👻🎤🥁', 'Goopy Gyne Bagha Byne', 'গুপী গাইন বাঘা বাইন'], ['💎👑🏰', 'Hirak Rajar Deshe', 'হীরক রাজার দেশে'], ['👧👦🌾🚂', 'Pather Panchali', 'পথের পাঁচালী'],
  ],
  animated: [
    ['🦁👑', 'The Lion King', 'দ্য লায়ন কিং'], ['🔍🐠', 'Finding Nemo', 'ফাইন্ডিং নিমো'], ['❄️👭⛄', 'Frozen', 'ফ্রোজেন'], ['🏠🎈👴', 'Up', 'আপ'],
    ['🐀👨‍🍳🍲', 'Ratatouille', 'রাটাটুই'], ['🧸🤠🚀', 'Toy Story', 'টয় স্টোরি'], ['🐼🥋🍜', 'Kung Fu Panda', 'কুং ফু পান্ডা'], ['💀🎸👦', 'Coco', 'কোকো'],
    ['👧🐉🛁', 'Spirited Away', 'স্পিরিটেড অ্যাওয়ে'], ['👦🔄👧☄️', 'Your Name', 'ইয়োর নেম'], ['👹⚔️🚂', 'Demon Slayer: Mugen Train', 'ডেমন স্লেয়ার: মুগেন ট্রেন'], ['😀😢😡🧠', 'Inside Out', 'ইনসাইড আউট'],
  ],
};

export const MOVIES = Object.fromEntries(Object.entries(CLUES).map(([pack, list]) => [pack, list.map(([clue, en, bn]) => ({ pack, clue, en, bn }))]));
