// The recorded sounds in sounds/<id>.mp3. All are CC0, see sounds/CREDITS.md. Wrong answers come from the same group.
const GROUPS = {
  animals: [['dog', 'Dog', 'কুকুর'], ['cat', 'Cat', 'বিড়াল'], ['rooster', 'Rooster', 'মোরগ'], ['crow', 'Crows', 'কাক'], ['frog', 'Frogs', 'ব্যাঙ'], ['cricket', 'Crickets', 'ঝিঁঝি পোকা'], ['cow', 'Cow', 'গরু'], ['sheep', 'Sheep', 'ভেড়া'], ['pig', 'Pig', 'শূকর']],
  people: [['sneeze', 'Sneeze', 'হাঁচি'], ['cough', 'Cough', 'কাশি'], ['burp', 'Burp', 'ঢেকুর'], ['fart', 'Fart', 'পাদ'], ['chew', 'Chewing', 'চিবানো'], ['snap', 'Finger snap', 'তুড়ি'], ['snore', 'Snoring', 'নাক ডাকা'], ['baby', 'Crying baby', 'বাচ্চার কান্না']],
  home: [['knock', 'Knock on a door', 'দরজায় টোকা'], ['keyboard', 'Computer keyboard', 'কিবোর্ডে টাইপ করা'], ['glass', 'Breaking glass', 'কাচ ভাঙা'], ['clock', 'Ticking clock', 'ঘড়ির টিকটিক'], ['tap', 'Running tap', 'কল থেকে পানি পড়া'], ['camera', 'Camera', 'ক্যামেরা'], ['phone', 'Dialling a phone', 'ফোনে নম্বর চাপা'], ['fry', 'Frying food', 'ভাজাভাজি'], ['tear', 'Tearing paper', 'কাগজ ছেঁড়া']],
  outside: [['thunder', 'Thunder', 'বজ্রপাত'], ['waves', 'Sea waves', 'সমুদ্রের ঢেউ'], ['churchbell', 'Church bells', 'গির্জার ঘণ্টা'], ['siren', 'Ambulance siren', 'অ্যাম্বুলেন্সের সাইরেন'], ['train', 'Train', 'ট্রেন'], ['plane', 'Plane', 'প্লেন'], ['fireworks', 'Fireworks', 'আতশবাজি'], ['bikebell', 'Bicycle bell', 'সাইকেলের বেল']],
  music: [['piano', 'Piano', 'পিয়ানো'], ['guitar', 'Guitar', 'গিটার'], ['harmonica', 'Harmonica', 'মাউথ অর্গান'], ['accordion', 'Accordion', 'অ্যাকর্ডিয়ন'], ['drums', 'Drums', 'ড্রামস'], ['xylophone', 'Xylophone', 'জাইলোফোন']],
};
export const SOUNDS = Object.fromEntries(Object.entries(GROUPS).map(([pack, list]) => [pack, list.map(([id, en, bn]) => ({ id, pack, en, bn }))]));
export const SOUND_LIST = Object.values(SOUNDS).flat();
