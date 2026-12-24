// Words for charades, reverse charades and the random word game. The rules for prompts in the README
// apply here too. Titles and names are used as plain text only, with no pictures.
// To add a pack: add its words here and its name to i18n.js as `pack_<id>`.
const PACKS = {
  actions: [
    ['Brushing your teeth', 'দাঁত মাজা'], ['Taking a selfie', 'সেলফি তোলা'], ['Riding a rickshaw', 'রিকশায় চড়া'], ['Making roti', 'রুটি বানানো'],
    ['Flying a kite', 'ঘুড়ি ওড়ানো'], ['Missing the bus', 'বাস মিস করা'], ['Walking a stubborn dog', 'জেদি কুকুরকে হাঁটানো'], ['Slipping on a banana peel', 'কলার খোসায় পিছলে পড়া'],
    ['Changing a light bulb', 'বাল্ব বদলানো'], ['Swatting a mosquito', 'মশা মারা'], ['Losing your phone', 'ফোন হারিয়ে ফেলা'], ['Eating very hot noodles', 'খুব গরম নুডলস খাওয়া'],
    ['Threading a needle', 'সুইয়ে সুতা পরানো'], ['Climbing a coconut tree', 'নারকেল গাছে ওঠা'], ['Sneaking in late', 'দেরি করে চুপিচুপি ঘরে ঢোকা'], ['Parallel parking', 'চাপা জায়গায় গাড়ি পার্ক করা'],
    ['Falling asleep in class', 'ক্লাসে ঘুমিয়ে পড়া'], ['Opening a jar that will not open', 'শক্ত বয়ামের ঢাকনা খোলা'], ['Bargaining at the market', 'বাজারে দরদাম করা'], ['Catching a fish', 'মাছ ধরা'],
  ],
  animals: [
    ['Elephant', 'হাতি'], ['Penguin', 'পেঙ্গুইন'], ['Monkey', 'বানর'], ['Bengal tiger', 'রয়েল বেঙ্গল টাইগার'], ['Crab', 'কাঁকড়া'], ['Giraffe', 'জিরাফ'], ['Peacock', 'ময়ূর'],
    ['Snake', 'সাপ'], ['Kangaroo', 'ক্যাঙ্গারু'], ['Owl', 'পেঁচা'], ['Frog', 'ব্যাঙ'], ['Crocodile', 'কুমির'], ['Rooster', 'মোরগ'], ['Goat', 'ছাগল'], ['Octopus', 'অক্টোপাস'],
    ['Tortoise', 'কচ্ছপ'], ['Bat', 'বাদুড়'], ['Camel', 'উট'], ['Dolphin', 'ডলফিন'], ['Sloth', 'স্লথ'],
  ],
  food: [
    ['Fuchka', 'ফুচকা'], ['Pizza', 'পিৎজা'], ['Biryani', 'বিরিয়ানি'], ['Ice cream', 'আইসক্রিম'], ['Watermelon', 'তরমুজ'], ['Hilsa fish', 'ইলিশ মাছ'], ['Burger', 'বার্গার'],
    ['Popcorn', 'পপকর্ন'], ['Jackfruit', 'কাঁঠাল'], ['Sushi', 'সুশি'], ['Rasgulla', 'রসগোল্লা'], ['Spaghetti', 'স্প্যাগেটি'], ['Boiled egg', 'সিদ্ধ ডিম'], ['Milk tea', 'দুধ চা'],
    ['Green chilli', 'কাঁচা মরিচ'], ['Khichuri', 'খিচুড়ি'], ['Chocolate cake', 'চকলেট কেক'], ['Mango pickle', 'আমের আচার'], ['Momo', 'মোমো'], ['Coconut water', 'ডাবের পানি'],
  ],
  jobs: [
    ['Dentist', 'দাঁতের ডাক্তার'], ['Traffic police', 'ট্রাফিক পুলিশ'], ['Chef', 'বাবুর্চি'], ['Rickshaw puller', 'রিকশাচালক'], ['Astronaut', 'নভোচারী'], ['Tailor', 'দর্জি'], ['Barber', 'নাপিত'],
    ['Pilot', 'পাইলট'], ['Magician', 'জাদুকর'], ['Cricket umpire', 'ক্রিকেট আম্পায়ার'], ['Firefighter', 'দমকলকর্মী'], ['Farmer', 'কৃষক'], ['News reader', 'সংবাদ পাঠক'], ['Photographer', 'আলোকচিত্রী'],
    ['Wedding planner', 'বিয়ের আয়োজক'], ['YouTuber', 'ইউটিউবার'], ['Security guard', 'দারোয়ান'], ['Teacher', 'শিক্ষক'], ['Detective', 'গোয়েন্দা'], ['Snake charmer', 'সাপুড়ে'],
  ],
  places: [
    ['Cox’s Bazar', 'কক্সবাজার'], ['Airport', 'বিমানবন্দর'], ['Hospital', 'হাসপাতাল'], ['Zoo', 'চিড়িয়াখানা'], ['Dhaka New Market', 'ঢাকা নিউ মার্কেট'], ['Gym', 'জিম'], ['Taj Mahal', 'তাজমহল'],
    ['Eiffel Tower', 'আইফেল টাওয়ার'], ['Sundarbans', 'সুন্দরবন'], ['Library', 'লাইব্রেরি'], ['Cinema hall', 'সিনেমা হল'], ['Village fair', 'গ্রামের মেলা'], ['Lift', 'লিফট'], ['Desert', 'মরুভূমি'],
    ['Cricket stadium', 'ক্রিকেট স্টেডিয়াম'], ['Beauty parlour', 'বিউটি পার্লার'], ['The Moon', 'চাঁদ'], ['Metro rail', 'মেট্রোরেল'], ['Haunted house', 'ভূতের বাড়ি'], ['Exam hall', 'পরীক্ষার হল'],
  ],
  hollywood: [
    ['Titanic', 'টাইটানিক'], ['Spider-Man', 'স্পাইডার-ম্যান'], ['Harry Potter', 'হ্যারি পটার'], ['Jurassic Park', 'জুরাসিক পার্ক'], ['Barbie', 'বার্বি'], ['Avatar', 'অ্যাভাটার'], ['The Matrix', 'দ্য ম্যাট্রিক্স'],
    ['Home Alone', 'হোম অ্যালোন'], ['Inception', 'ইনসেপশন'], ['King Kong', 'কিং কং'], ['Batman', 'ব্যাটম্যান'], ['Pirates of the Caribbean', 'পাইরেটস অব দ্য ক্যারিবিয়ান'], ['Fast & Furious', 'ফাস্ট অ্যান্ড ফিউরিয়াস'], ['Mission: Impossible', 'মিশন: ইম্পসিবল'],
    ['Interstellar', 'ইন্টারস্টেলার'], ['Black Panther', 'ব্ল্যাক প্যান্থার'], ['Oppenheimer', 'ওপেনহাইমার'], ['The Avengers', 'দ্য অ্যাভেঞ্জার্স'], ['Rocky', 'রকি'], ['Men in Black', 'মেন ইন ব্ল্যাক'],
  ],
  bollywood: [
    ['3 Idiots', 'থ্রি ইডিয়টস'], ['Sholay', 'শোলে'], ['Dilwale Dulhania Le Jayenge', 'দিলওয়ালে দুলহানিয়া লে জায়েঙ্গে'], ['Dangal', 'দঙ্গল'], ['PK', 'পিকে'], ['Jawan', 'জওয়ান'], ['Pathaan', 'পাঠান'],
    ['Om Shanti Om', 'ওম শান্তি ওম'], ['Chak De! India', 'চাক দে! ইন্ডিয়া'], ['Lagaan', 'লগান'], ['Krrish', 'কৃষ'], ['Dhoom', 'ধুম'], ['Bajrangi Bhaijaan', 'বজরঙ্গি ভাইজান'], ['Chennai Express', 'চেন্নাই এক্সপ্রেস'],
    ['Kabhi Khushi Kabhie Gham', 'কাভি খুশি কাভি গাম'], ['Stree', 'স্ত্রী'], ['Golmaal', 'গোলমাল'], ['Animal', 'অ্যানিমেল'], ['Dhurandhar', 'ধুরন্ধর'], ['Saiyaara', 'সাইয়ারা'],
  ],
  bangla: [
    ['Hawa', 'হাওয়া'], ['Aynabaji', 'আয়নাবাজি'], ['Toofan', 'তুফান'], ['Borbaad', 'বরবাদ'], ['Priyotoma', 'প্রিয়তমা'], ['Taandob', 'তাণ্ডব'], ['Beder Meye Josna', 'বেদের মেয়ে জোসনা'],
    ['Surongo', 'সুড়ঙ্গ'], ['Poran', 'পরাণ'], ['Utshob', 'উৎসব'], ['Dhaka Attack', 'ঢাকা অ্যাটাক'], ['Monpura', 'মনপুরা'], ['Debi', 'দেবী'], ['Keyamat Theke Keyamat', 'কেয়ামত থেকে কেয়ামত'],
    ['Bonolota Express', 'বনলতা এক্সপ্রেস'], ['Daagi', 'দাগি'], ['Pather Panchali', 'পথের পাঁচালী'], ['Hirak Rajar Deshe', 'হীরক রাজার দেশে'], ['Goopy Gyne Bagha Byne', 'গুপী গাইন বাঘা বাইন'], ['Chhutir Ghonta', 'ছুটির ঘণ্টা'],
  ],
  tv: [
    ['Squid Game', 'স্কুইড গেম'], ['Stranger Things', 'স্ট্রেঞ্জার থিংস'], ['Wednesday', 'ওয়েনসডে'], ['Friends', 'ফ্রেন্ডস'], ['Mr. Bean', 'মিস্টার বিন'], ['Money Heist', 'মানি হাইস্ট'], ['Sherlock', 'শার্লক'],
    ['Game of Thrones', 'গেম অব থ্রোনস'], ['The Office', 'দ্য অফিস'], ['CID', 'সিআইডি'], ['Kaun Banega Crorepati', 'কৌন বনেগা ক্রোড়পতি'], ['MasterChef', 'মাস্টারশেফ'], ['Ittyadi', 'ইত্যাদি'], ['Bachelor Point', 'ব্যাচেলর পয়েন্ট'],
    ['Kothao Keu Nei', 'কোথাও কেউ নেই'], ['Taarak Mehta Ka Ooltah Chashmah', 'তারক মেহতা কা উল্টা চশমা'], ['The Walking Dead', 'দ্য ওয়াকিং ডেড'], ['Prison Break', 'প্রিজন ব্রেক'], ['Panchayat', 'পঞ্চায়েত'], ['Mirakkel', 'মীরাক্কেল'],
  ],
  cartoons: [
    ['Tom and Jerry', 'টম অ্যান্ড জেরি'], ['Meena', 'মীনা'], ['SpongeBob SquarePants', 'স্পঞ্জবব স্কয়ারপ্যান্টস'], ['Doraemon', 'ডোরেমন'], ['Shrek', 'শ্রেক'], ['Frozen', 'ফ্রোজেন'], ['The Lion King', 'দ্য লায়ন কিং'],
    ['Finding Nemo', 'ফাইন্ডিং নিমো'], ['Kung Fu Panda', 'কুং ফু পান্ডা'], ['Minions', 'মিনিয়নস'], ['Scooby-Doo', 'স্কুবি-ডু'], ['Toy Story', 'টয় স্টোরি'], ['Chhota Bheem', 'ছোটা ভীম'], ['Ben 10', 'বেন টেন'],
    ['Motu Patlu', 'মোটু পাতলু'], ['Ratatouille', 'রাটাটুই'], ['Peppa Pig', 'পেপা পিগ'], ['Mickey Mouse', 'মিকি মাউস'], ['Popeye', 'পপাই'], ['Shin-chan', 'শিনচ্যান'],
  ],
  anime: [
    ['Naruto', 'নারুতো'], ['One Piece', 'ওয়ান পিস'], ['Dragon Ball', 'ড্রাগন বল'], ['Attack on Titan', 'অ্যাটাক অন টাইটান'], ['Demon Slayer', 'ডেমন স্লেয়ার'], ['Death Note', 'ডেথ নোট'], ['Pokémon', 'পোকেমন'],
    ['Jujutsu Kaisen', 'জুজুৎসু কাইসেন'], ['Spy x Family', 'স্পাই ফ্যামিলি'], ['One-Punch Man', 'ওয়ান-পাঞ্চ ম্যান'], ['Your Name', 'ইয়োর নেম'], ['Spirited Away', 'স্পিরিটেড অ্যাওয়ে'], ['Haikyu!!', 'হাইকিউ'], ['Sailor Moon', 'সেইলর মুন'],
    ['My Hero Academia', 'মাই হিরো একাডেমিয়া'], ['Bleach', 'ব্লিচ'], ['Fullmetal Alchemist', 'ফুলমেটাল অ্যালকেমিস্ট'], ['Chainsaw Man', 'চেইনস ম্যান'], ['Blue Lock', 'ব্লু লক'], ['My Neighbor Totoro', 'মাই নেইবর টোটোরো'],
  ],
  celebrities: [
    ['Shakib Al Hasan', 'সাকিব আল হাসান'], ['Shah Rukh Khan', 'শাহরুখ খান'], ['Lionel Messi', 'লিওনেল মেসি'], ['Taylor Swift', 'টেইলর সুইফট'], ['Shakib Khan', 'শাকিব খান'], ['Cristiano Ronaldo', 'ক্রিস্টিয়ানো রোনালদো'], ['Michael Jackson', 'মাইকেল জ্যাকসন'],
    ['Jaya Ahsan', 'জয়া আহসান'], ['Virat Kohli', 'বিরাট কোহলি'], ['MrBeast', 'মিস্টার বিস্ট'], ['Charlie Chaplin', 'চার্লি চ্যাপলিন'], ['Salman Khan', 'সালমান খান'], ['BTS', 'বিটিএস'], ['Dwayne Johnson', 'ডোয়াইন জনসন'],
    ['Alia Bhatt', 'আলিয়া ভাট'], ['Billie Eilish', 'বিলি আইলিশ'], ['Ayub Bachchu', 'আইয়ুব বাচ্চু'], ['Neymar', 'নেইমার'], ['Albert Einstein', 'আলবার্ট আইনস্টাইন'], ['Arijit Singh', 'অরিজিৎ সিং'],
  ],
  songs: [
    ['Despacito', 'দেসপাসিতো'], ['Baby Shark', 'বেবি শার্ক'], ['Gangnam Style', 'গ্যাংনাম স্টাইল'], ['Shape of You', 'শেপ অব ইউ'], ['Let It Go', 'লেট ইট গো'], ['We Will Rock You', 'উই উইল রক ইউ'], ['Thriller', 'থ্রিলার'],
    ['Chaiyya Chaiyya', 'ছাইয়া ছাইয়া'], ['Kesariya', 'কেসারিয়া'], ['Kolaveri Di', 'কোলাভেরি ডি'], ['Tum Hi Ho', 'তুম হি হো'], ['Jhoome Jo Pathaan', 'ঝুমে জো পাঠান'], ['Shada Shada Kala Kala', 'সাদা সাদা কালা কালা'], ['Deora', 'দেওরা'],
    ['Laage Ura Dhura', 'লাগে উরা ধুরা'], ['Nasek Nasek', 'নাসেক নাসেক'], ['Coffee Houser Shei Adda', 'কফি হাউসের সেই আড্ডা'], ['Shei Tumi', 'সেই তুমি'], ['Amar Shonar Moyna Pakhi', 'আমার সোনার ময়না পাখি'], ['Dushtu Kokil', 'দুষ্টু কোকিল'],
  ],
  internet: [
    ['Rizz', 'রিজ'], ['Six seven', 'সিক্স সেভেন'], ['Brain rot', 'ব্রেইন রট'], ['Aura farming', 'অরা ফার্মিং'], ['Delulu', 'ডিলুলু'], ['Skibidi', 'স্কিবিডি'], ['Main character', 'মেইন ক্যারেক্টার'],
    ['Side eye', 'সাইড আই'], ['Touch grass', 'টাচ গ্রাস'], ['Ghosting', 'ঘোস্টিং'], ['Unboxing', 'আনবক্সিং'], ['Get ready with me', 'গেট রেডি উইথ মি'], ['Labubu', 'লাবুবু'], ['NPC', 'এনপিসি'],
    ['Mukbang', 'মুকব্যাং'], ['Dubai chocolate', 'দুবাই চকলেট'], ['Photobomb', 'ফটোবোম্ব'], ['No cap', 'নো ক্যাপ'], ['Doomscrolling', 'ডুমস্ক্রলিং'], ['Unc', 'আঙ্ক'],
  ],
};

export const WORDS = Object.fromEntries(Object.entries(PACKS).map(([pack, list]) => [pack, list.map(([en, bn]) => ({ pack, en, bn }))]));
