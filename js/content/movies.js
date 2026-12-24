// Emoji clues for films. Keep to emojis from 2020 or earlier, and no flags, so they show on older phones and on Windows.
const CLUES = {
  hollywood: [
    ['🚢🧊💔', 'Titanic', 'টাইটানিক'], ['🧙⚡🦉', 'Harry Potter', 'হ্যারি পটার'], ['🦖🏝️😱', 'Jurassic Park', 'জুরাসিক পার্ক'], ['🏠👦😱🎄', 'Home Alone', 'হোম অ্যালোন'],
    ['💊🕶️💻', 'The Matrix', 'দ্য ম্যাট্রিক্স'], ['🦍🏙️✈️', 'King Kong', 'কিং কং'], ['👽🚲🌕', 'E.T.', 'ই.টি.'], ['🕷️🧑🏙️', 'Spider-Man', 'স্পাইডার-ম্যান'],
    ['🧑‍🚀🥔🔴', 'The Martian', 'দ্য মার্শিয়ান'], ['🏝️🏐🧔', 'Cast Away', 'কাস্ট অ্যাওয়ে'], ['👱‍♀️👛💗', 'Barbie', 'বার্বি'], ['🦈🏊🎵', 'Jaws', 'জস'],
    ['⛵🐴🌊🏠', 'The Odyssey', 'দ্য ওডিসি'], ['👨‍🏫🚀👽🤝', 'Project Hail Mary', 'প্রজেক্ট হেইল মেরি'], ['😈👗👠', 'The Devil Wears Prada', 'দ্য ডেভিল ওয়্যারস প্রাডা'], ['🔵👽🌳', 'Avatar', 'অ্যাভাটার'],
    ['😴🌀🏙️', 'Inception', 'ইনসেপশন'], ['👨‍👧🚀🕳️', 'Interstellar', 'ইন্টারস্টেলার'], ['🕶️🤵👽', 'Men in Black', 'মেন ইন ব্ল্যাক'], ['🦜⚓🏝️💰', 'Pirates of the Caribbean', 'পাইরেটস অব দ্য ক্যারিবিয়ান'],
    ['⚫🐆👑', 'Black Panther', 'ব্ল্যাক প্যান্থার'], ['🥊🥚🏃‍♂️', 'Rocky', 'রকি'], ['🏃‍♂️🍫🦐', 'Forrest Gump', 'ফরেস্ট গাম্প'], ['👻🚫🚗', 'Ghostbusters', 'গোস্টবাস্টার্স'],
    ['👦🍫🏭🎫', 'Charlie and the Chocolate Factory', 'চার্লি অ্যান্ড দ্য চকলেট ফ্যাক্টরি'], ['🌃🏛️🦖', 'Night at the Museum', 'নাইট অ্যাট দ্য মিউজিয়াম'], ['🐯🚣🌊', 'Life of Pi', 'লাইফ অব পাই'], ['⚔️🏟️🦁', 'Gladiator', 'গ্ল্যাডিয়েটর'],
    ['🥋👦🧹', 'The Karate Kid', 'দ্য কারাতে কিড'], ['🎲🌴🦏', 'Jumanji', 'জুমানজি'], ['🦇🌃🤵', 'Batman', 'ব্যাটম্যান'], ['🤫👂👹', 'A Quiet Place', 'আ কোয়ায়েট প্লেস'],
    ['🏹🍞🔥', 'The Hunger Games', 'দ্য হাঙ্গার গেমস'], ['👨‍🔬⚛️💥', 'Oppenheimer', 'ওপেনহাইমার'],
  ],
  bollywood: [
    ['3️⃣🤪🎓', '3 Idiots', 'থ্রি ইডিয়টস'], ['🤼‍♀️👨‍👧‍👧🥇', 'Dangal', 'দঙ্গল'], ['👽📻🙏', 'PK', 'পিকে'], ['🏃‍♂️💨🥇', 'Bhaag Milkha Bhaag', 'ভাগ মিলখা ভাগ'],
    ['🏏🌾👑', 'Lagaan', 'লগান'], ['🏑👩👨‍🏫', 'Chak De! India', 'চাক দে! ইন্ডিয়া'], ['🔥🎬👻', 'Om Shanti Om', 'ওম শান্তি ওম'], ['👧🤐🧔🚶‍♂️', 'Bajrangi Bhaijaan', 'বজরঙ্গি ভাইজান'],
    ['🚂🌴🥥', 'Chennai Express', 'চেন্নাই এক্সপ্রেস'], ['👻👰🌃', 'Stree', 'স্ত্রী'],
    ['🐎🌵🔥👬', 'Sholay', 'শোলে'], ['🚂🤝💛🌾', 'Dilwale Dulhania Le Jayenge', 'দিলওয়ালে দুলহানিয়া লে জায়েঙ্গে'], ['🦸‍♂️🎭🌧️', 'Krrish', 'কৃষ'], ['🏍️💨💰', 'Dhoom', 'ধুম'],
    ['👨‍🦲🚇✊', 'Jawan', 'জওয়ান'], ['👽🔵💻👦', 'Koi Mil Gaya', 'কোই মিল গ্যায়া'], ['⭐👦🎨', 'Taare Zameen Par', 'তারে জমিন পর'], ['👻💃🏰', 'Bhool Bhulaiyaa', 'ভুল ভুলাইয়া'],
    ['👨👨👨🚗🤿🐂', 'Zindagi Na Milegi Dobara', 'জিন্দেগি না মিলেগি দোবারা'], ['🏏🚁🚉', 'M.S. Dhoni: The Untold Story', 'এম এস ধোনি: দ্য আনটোল্ড স্টোরি'], ['👑👰✈️', 'Queen', 'কুইন'], ['🤗👨‍⚕️😎', 'Munna Bhai M.B.B.S.', 'মুন্না ভাই এমবিবিএস'],
    ['☎️💰🤣👨👨👨', 'Hera Pheri', 'হেরা ফেরি'], ['📽️👮‍♀️🤐🏠', 'Drishyam', 'দৃশ্যম'], ['🏀💌👧💛', 'Kuch Kuch Hota Hai', 'কুছ কুছ হোতা হ্যায়'], ['🎤💔🧠', 'Saiyaara', 'সাইয়ারা'],
    ['🤐🚲💛', 'Barfi!', 'বরফি!'], ['🎓🏆😅', 'Chhichhore', 'ছিছোরে'],
  ],
  bangla: [
    ['🌪️😎👑', 'Toofan', 'তুফান'], ['🎭🔄🔒', 'Aynabaji', 'আয়নাবাজি'], ['🌊🎣💨', 'Hawa', 'হাওয়া'], ['🏙️💣👮', 'Dhaka Attack', 'ঢাকা অ্যাটাক'],
    ['🔔🏫🔒👦', 'Chhutir Ghonta', 'ছুটির ঘণ্টা'], ['👻🎤🥁', 'Goopy Gyne Bagha Byne', 'গুপী গাইন বাঘা বাইন'], ['💎👑🏰', 'Hirak Rajar Deshe', 'হীরক রাজার দেশে'], ['👧👦🌾🚂', 'Pather Panchali', 'পথের পাঁচালী'],
    ['🏝️🚣💔', 'Monpura', 'মনপুরা'], ['👩👁️🔮', 'Debi', 'দেবী'], ['🌸🚂📖', 'Bonolota Express', 'বনলতা এক্সপ্রেস'], ['🍲💨🔥', 'Pressure Cooker', 'প্রেশার কুকার'],
    ['🎸🎤🌟', 'Rockstar', 'রকস্টার'], ['🤴🌆💥', 'Prince', 'প্রিন্স'], ['🐍💃🌕', 'Beder Meye Josna', 'বেদের মেয়ে জোসনা'], ['⛏️🕳️💰', 'Surongo', 'সুড়ঙ্গ'],
    ['🏰✨🕵️‍♂️🐪', 'Shonar Kella', 'সোনার কেল্লা'], ['📺😎💥', 'Taandob', 'তাণ্ডব'], ['🌙⛰️🦁🧭', 'Chander Pahar', 'চাঁদের পাহাড়'], ['📺🚫👴🏡', 'Television', 'টেলিভিশন'],
    ['😲🌧️', 'Hothat Brishti', 'হঠাৎ বৃষ্টি'],
  ],
  animated: [
    ['🦁👑', 'The Lion King', 'দ্য লায়ন কিং'], ['🔍🐠', 'Finding Nemo', 'ফাইন্ডিং নিমো'], ['❄️👭⛄', 'Frozen', 'ফ্রোজেন'], ['🏠🎈👴', 'Up', 'আপ'],
    ['🐀👨‍🍳🍲', 'Ratatouille', 'রাটাটুই'], ['🧸🤠🚀', 'Toy Story', 'টয় স্টোরি'], ['🐼🥋🍜', 'Kung Fu Panda', 'কুং ফু পান্ডা'], ['💀🎸👦', 'Coco', 'কোকো'],
    ['👧🐉🛁', 'Spirited Away', 'স্পিরিটেড অ্যাওয়ে'], ['👦🔄👧☄️', 'Your Name', 'ইয়োর নেম'], ['👹⚔️🚂', 'Demon Slayer: Mugen Train', 'ডেমন স্লেয়ার: মুগেন ট্রেন'], ['😀😢😡🧠', 'Inside Out', 'ইনসাইড আউট'],
    ['👹🐴🧅', 'Shrek', 'শ্রেক'], ['🌊🌺⛵', 'Moana', 'মোয়ানা'], ['🐰👮‍♀️🦊', 'Zootopia', 'জুটোপিয়া'], ['🍄👨‍🔧🐢👑', 'The Super Mario Bros. Movie', 'দ্য সুপার মারিও ব্রোস. মুভি'],
    ['👩‍🎤🎤👹⚔️', 'KPop Demon Hunters', 'কেপপ ডেমন হান্টার্স'], ['🍌👓💛', 'Minions', 'মিনিয়নস'], ['👦🐉🛡️', 'How to Train Your Dragon', 'হাউ টু ট্রেইন ইয়োর ড্রাগন'], ['👁️👹🚪👧', 'Monsters, Inc.', 'মনস্টারস, ইনক.'],
    ['🚗⚡🏁', 'Cars', 'কারস'], ['🧞‍♂️🐒👸', 'Aladdin', 'আলাদিন'], ['👸🌹👹', 'Beauty and the Beast', 'বিউটি অ্যান্ড দ্য বিস্ট'], ['🦸‍♂️👨‍👩‍👧‍👦🔴', 'The Incredibles', 'দ্য ইনক্রেডিবলস'],
    ['👧🌳☔🐱', 'My Neighbor Totoro', 'মাই নেইবার তোতোরো'], ['🧹👧🐈', 'Kiki’s Delivery Service', 'কিকিস ডেলিভারি সার্ভিস'], ['🐟👧🌊', 'Ponyo', 'পোনিও'], ['🤖🎈👦', 'Big Hero 6', 'বিগ হিরো ৬'],
    ['👦🐻🐯🌴', 'The Jungle Book', 'দ্য জঙ্গল বুক'], ['🦁🦓🦒🦛🏝️', 'Madagascar', 'মাদাগাস্কার'], ['🤖🌱🚀', 'WALL-E', 'ওয়াল-ই'], ['🐿️🌰🧊', 'Ice Age', 'আইস এজ'],
    ['🤥👦👴', 'Pinocchio', 'পিনোকিও'], ['👩⚔️🐉', 'Mulan', 'মুলান'],
  ],
};

export const MOVIES = Object.fromEntries(Object.entries(CLUES).map(([pack, list]) => [pack, list.map(([clue, en, bn]) => ({ pack, clue, en, bn }))]));
