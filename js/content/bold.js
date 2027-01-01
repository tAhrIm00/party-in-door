// The bold half of truth or dare: more awkward, more personal, and still fine for teens. Nothing sexual, nothing harmful,
// nothing that is sent to other people, and no touching. Each line is English | Bangla. Anybody can skip a card.
const read = (text) => text.trim().split('\n').map((line) => { const [en, bn] = line.split(' | '); return { en, bn, bold: true }; });

export const BOLD_DARES = read(`
Show everyone the last photo in your gallery | গ্যালারির শেষ ছবিটা সবাইকে দেখাও
Read out your last three searches | তোমার শেষ তিনটা সার্চ পড়ে শোনাও
Let the group pick any emoji you have to use in every message today | সবাই একটা ইমোজি ঠিক করবে, আজ প্রতিটা মেসেজে সেটা দিতে হবে
Show the oldest selfie on your phone | ফোনের সবচেয়ে পুরোনো সেলফিটা দেখাও
Sing a love song to the person on your right, with full feeling | ডান পাশের জনের দিকে তাকিয়ে পুরো আবেগে একটা প্রেমের গান গাও
Dance alone in the middle of the room for one full song chorus | ঘরের মাঝখানে একা একটা গানের পুরো কোরাস নাচো
Act out your most embarrassing moment | তোমার সবচেয়ে লজ্জার মুহূর্তটা অভিনয় করে দেখাও
Imitate everyone here, one by one, until they agree it is them | একে একে সবার নকল করো, যতক্ষণ না তারা মেনে নেয়
Read your last message to your mother in a love song voice | মাকে পাঠানো শেষ মেসেজটা প্রেমের গানের সুরে পড়ো
Show your screen time for today | আজকের স্ক্রিন টাইম সবাইকে দেখাও
Let the group ask you three quick questions, and answer without thinking | সবাই তিনটা প্রশ্ন করবে, না ভেবে সঙ্গে সঙ্গে উত্তর দাও
Tell everyone here one thing they do that annoys you, kindly | এখানকার সবার একটা করে বিরক্তিকর অভ্যাস বলো, ভদ্রভাবে
Propose to a chair as if your whole family were watching | পুরো পরিবারের সামনে একটা চেয়ারকে বিয়ের প্রস্তাব দাও
Do your morning mirror face in front of everyone | সকালে আয়নার সামনে যেমন মুখ করো, সবার সামনে করো
Perform your shower song like it is a stadium concert | গোসলের সময় যে গান গাও, সেটা স্টেডিয়াম কনসার্টের মতো গাও
Act out your first day at school with all the crying | স্কুলের প্রথম দিনটা কান্নাকাটিসহ অভিনয় করো
Read the last thing you typed but never sent, or make one up convincingly | শেষ যে মেসেজ লিখে পাঠাওনি সেটা পড়ো, না থাকলে বিশ্বাসযোগ্য করে বানাও
Let the group choose how you wear your hair for the next three turns | পরের তিন পালা তোমার চুল কেমন থাকবে, সবাই ঠিক করুক
Make a serious confession, then make it obvious it was fake | খুব সিরিয়াস একটা স্বীকারোক্তি দাও, তারপর ধরা পড়ো যে সেটা বানানো
Show the group your best pick-up line on a cushion | একটা কুশনকে পটানোর জন্য তোমার সেরা লাইনটা বলো
Say what you really thought of the last gift you got | শেষ যে উপহার পেয়েছ, সেটা নিয়ে সত্যিকারের মতামত দাও
Act like your crush just walked into the room | ধরো তোমার পছন্দের মানুষ এইমাত্র ঘরে ঢুকল, অভিনয় করো
Do a full dance with the group choosing the song and the style | সবাই গান আর নাচের ধরন ঠিক করবে, তুমি পুরোটা নাচো
Sing the chorus of a song you hate, and mean it | যে গান তোমার অসহ্য লাগে, সেটার কোরাস মন দিয়ে গাও
Rate your own fashion today out of ten, and defend it | আজকের সাজে নিজেকে দশে নম্বর দাও, আর যুক্তি দেখাও
Let the group give you a new walk, and use it until your next turn | সবাই তোমার হাঁটার ধরন ঠিক করবে, পরের পালা পর্যন্ত সেভাবেই হাঁটো
Show the silliest photo of yourself you can find in one minute | এক মিনিটের মধ্যে নিজের সবচেয়ে হাস্যকর ছবিটা খুঁজে দেখাও
Speak only in compliments to the person opposite you until your next turn | পরের পালা পর্যন্ত সামনের জনকে শুধু প্রশংসা করে কথা বলো
Act out an argument with yourself, and lose | নিজের সঙ্গে ঝগড়ার অভিনয় করো, আর হেরে যাও
Read out the five apps you use the most, and explain number three | সবচেয়ে বেশি চালাও এমন পাঁচটা অ্যাপের নাম বলো, তিন নম্বরটার ব্যাখ্যা দাও
Give a one-minute speech on why you deserve an award for laziness | অলসতার জন্য তুমি কেন পুরস্কার পাবে, এক মিনিট বক্তৃতা দাও
Look the person on your left in the eye and tell a story with no smiling | বাঁ পাশের জনের চোখে চোখ রেখে একটা গল্প বলো, হাসা যাবে না
Let the group ask your opinion on anything, and you must be honest | সবাই একটা বিষয়ে তোমার মতামত চাইবে, একদম সত্যি বলতে হবে
Recreate the pose of your worst school photo | স্কুলের সবচেয়ে বাজে ছবিটার ভঙ্গি আবার করে দেখাও
Do a dramatic break-up scene with your phone | তোমার ফোনের সঙ্গে নাটকীয় ব্রেকআপের দৃশ্য করো
Show everyone your most used emojis and explain the last one | সবচেয়ে বেশি ব্যবহার করা ইমোজিগুলো দেখাও, শেষটার ব্যাখ্যা দাও
Play the first song in your list out loud, no matter what it is | তোমার লিস্টের প্রথম গানটা জোরে বাজাও, যা-ই হোক
Say three things you would never say in front of your parents, nicely | মা-বাবার সামনে বলবে না এমন তিনটা কথা বলো, ভদ্রভাবে
Act out how you behave when somebody you like says hello | পছন্দের কেউ হ্যালো বললে তুমি কেমন করো, অভিনয় করো
Be roasted by the group for thirty seconds, and only say thank you | ত্রিশ সেকেন্ড সবাই তোমাকে নিয়ে মজা করবে, তুমি শুধু ধন্যবাদ বলবে
Roast yourself for thirty seconds | ত্রিশ সেকেন্ড নিজেকে নিয়েই মজা করো
Do your best impression of your parents scolding you | মা-বাবা তোমাকে কীভাবে বকে, নকল করে দেখাও
Tell the group a secret talent, and prove it now | তোমার একটা গোপন প্রতিভার কথা বলো, আর এখনই প্রমাণ দাও
Let the group make up a slogan about you, and shout it once | সবাই তোমাকে নিয়ে একটা স্লোগান বানাবে, তুমি একবার জোরে বলো
Sing your reply to everything for the next three turns | পরের তিন পালা সব কথার উত্তর গান গেয়ে দাও
Describe your perfect wedding entrance, and walk it | তোমার বিয়েতে স্বপ্নের এন্ট্রি কেমন হবে বলো, আর হেঁটে দেখাও
Show how you dance when you are home alone | বাসায় একা থাকলে যেভাবে নাচো, সেটা দেখাও
Name who here would win and who would lose a cooking contest | রান্নার প্রতিযোগিতায় এখানে কে জিতবে আর কে হারবে, বলো
Say your full childhood nickname, and how you got it | ছোটবেলার ডাকনাম আর সেটা কীভাবে পেলে, বলো
Act out the last time you were angry, in slow motion | শেষ কবে রেগেছিলে, স্লো মোশনে অভিনয় করো
Read a random note from your phone out loud | ফোনের যেকোনো একটা নোট জোরে পড়ো
Hold a serious face while everyone tries to make you laugh for one minute | এক মিনিট সবাই হাসানোর চেষ্টা করবে, তুমি মুখ গম্ভীর রাখো
Give everyone here a school report, with marks | এখানকার সবাইকে নম্বরসহ একটা রিপোর্ট কার্ড দাও
Tell the group about your worst date, or invent a terrible one | তোমার সবচেয়ে বাজে ডেটের গল্প বলো, না থাকলে একটা বানাও
Act like the villain of your own life story | নিজের জীবনের গল্পের ভিলেন হয়ে অভিনয় করো
Make up a love letter to your favourite food and read it on your knees | প্রিয় খাবারকে হাঁটু গেড়ে একটা প্রেমপত্র শোনাও
Answer every question with the truth until your next turn | পরের পালা পর্যন্ত সব প্রশ্নের সত্যি উত্তর দাও
Let the person on your right choose an accent, and keep it until your next turn | ডান পাশের জন একটা কথা বলার ঢং ঠিক করবে, পরের পালা পর্যন্ত সেভাবে বলো
Show the last video you watched | শেষ যে ভিডিওটা দেখেছ, সেটা দেখাও
Stand up and give a speech titled “I was wrong” | দাঁড়িয়ে “আমার ভুল হয়েছিল” নামে একটা বক্তৃতা দাও
`);

export const BOLD_TRUTHS = read(`
Have you ever had a crush on someone in this room? | এই ঘরের কাউকে কি কখনও ভালো লেগেছে?
What is the biggest lie you told and never got caught for? | সবচেয়ে বড় কোন মিথ্যাটা বলে কখনও ধরা পড়োনি?
Who here is the worst at keeping a secret? | এখানে কার পেটে কথা একদম থাকে না?
What is the most embarrassing thing your parents caught you doing? | কী করতে গিয়ে মা-বাবার কাছে সবচেয়ে লজ্জায় পড়েছ?
Which person here would you not lend money to? | এখানকার কাকে তুমি টাকা ধার দেবে না?
What is something about you that nobody here knows? | তোমার এমন কী আছে, যা এখানকার কেউ জানে না?
Have you ever read someone else’s messages? | কখনও কি অন্য কারও মেসেজ পড়ে ফেলেছ?
What did you last lie to a friend about? | বন্ধুকে শেষ কী নিয়ে মিথ্যা বলেছ?
Whose profile do you check more than you should? | কার প্রোফাইল তুমি একটু বেশিই দেখো?
What is the meanest thing you ever did and regret? | সবচেয়ে খারাপ কোন কাজটার জন্য এখনও আফসোস হয়?
What is the most embarrassing thing you did to impress someone? | কাউকে খুশি করতে গিয়ে সবচেয়ে লজ্জার কী করেছ?
Who here talks the most and says the least? | এখানে কে সবচেয়ে বেশি কথা বলে, কিন্তু কাজের কথা কম?
What is the worst thing you ever said behind a friend’s back? | বন্ধুর আড়ালে সবচেয়ে খারাপ কী বলেছ?
Have you ever blamed someone here for something you did? | নিজের দোষ কি কখনও এখানকার কারও ঘাড়ে চাপিয়েছ?
What is the longest you have ignored a message on purpose? | ইচ্ছা করে সবচেয়ে বেশি কত দিন কারও মেসেজের উত্তর দাওনি?
What would you change about yourself if you could? | পারলে নিজের কোন জিনিসটা বদলাতে?
Which friend would you call first with a big secret, and who last? | বড় একটা গোপন কথা আগে কোন বন্ধুকে বলবে, আর সবার শেষে কাকে?
What is the most jealous you have ever been, and of whom? | সবচেয়ে বেশি হিংসা হয়েছে কাকে দেখে, আর কেন?
What is the worst mark you ever got, and did you hide it? | পরীক্ষায় সবচেয়ে কম কত পেয়েছ, আর সেটা কি লুকিয়েছিলে?
Have you ever pretended to be ill to avoid someone? | কাউকে এড়াতে কি কখনও অসুখের ভান করেছ?
What is something you did that you still cannot explain? | এমন কী করেছ, যার ব্যাখ্যা আজও দিতে পারো না?
Who was your first crush? | তোমার প্রথম ভালো লাগার মানুষ কে ছিল?
What is the most awkward date or meeting you ever had? | তোমার সবচেয়ে অস্বস্তিকর ডেট বা দেখা করার গল্প কী?
Which person here would you swap phones with for a day, and who never? | এখানকার কার সঙ্গে এক দিন ফোন বদলাবে, আর কার সঙ্গে কখনোই না?
What did you do that you hope nobody filmed? | এমন কী করেছ, যা কেউ ভিডিও করেনি বলে আশা করো?
What is the worst thing you did and someone else was punished for? | তোমার কোন দোষের শাস্তি অন্য কেউ পেয়েছে?
What is the pettiest revenge you ever took? | সবচেয়ে ছোটখাটো কোন প্রতিশোধটা নিয়েছ?
What do you think people here get wrong about you? | এখানকার মানুষ তোমাকে নিয়ে কোন জিনিসটা ভুল ভাবে?
When did you last feel really left out? | শেষ কবে মনে হয়েছে সবাই তোমাকে বাদ দিয়েছে?
Have you ever liked two people at the same time? | কখনও কি একসঙ্গে দুজনকে ভালো লেগেছে?
Which rule do you think everyone should break once? | কোন নিয়মটা সবার একবার ভাঙা উচিত বলে মনে করো?
Who in this room knows you the least? | এই ঘরে তোমাকে সবচেয়ে কম চেনে কে?
What is the most expensive mistake you ever made? | তোমার সবচেয়ে দামি ভুল কোনটা?
What is the boldest thing you have ever done? | জীবনে সবচেয়ে সাহসী কোন কাজটা করেছ?
What is something you said yes to but wanted to say no? | মনে মনে না ছিল, তবু হ্যাঁ বলেছ কীসে?
Have you ever laughed at the worst possible moment? | কখনও কি একদম ভুল সময়ে হেসে ফেলেছ?
Who here would you take the blame for? | এখানকার কার দোষ তুমি নিজের ঘাড়ে নেবে?
What is the hardest thing you ever had to admit? | কোন কথাটা স্বীকার করা তোমার জন্য সবচেয়ে কঠিন ছিল?
What would you never forgive a friend for? | বন্ধুর কোন কাজটা কখনও মাফ করবে না?
What did you post and delete right away? | কী পোস্ট করে সঙ্গে সঙ্গে ডিলিট করেছ?
Who here would you least like to share a room with, and why? | এখানকার কার সঙ্গে এক ঘরে থাকতে চাও না, আর কেন?
What is the worst thing you did at someone else’s house? | অন্যের বাসায় গিয়ে সবচেয়ে খারাপ কী করেছ?
What is the biggest promise you broke? | সবচেয়ে বড় কোন কথা দিয়ে রাখোনি?
If everyone here read your mind today, what would surprise them? | আজ সবাই তোমার মনের কথা পড়তে পারলে কী দেখে অবাক হতো?
What is a compliment you gave but did not mean? | মন থেকে না হয়েও কার কী প্রশংসা করেছ?
`);
