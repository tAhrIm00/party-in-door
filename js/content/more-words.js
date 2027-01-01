// The second half of the packs in words.js, so that even one pack lasts for many rounds. One word a line: English | Bangla.
const TEXT = {
  actions: `
Combing your hair | চুল আঁচড়ানো
Ironing a shirt | শার্ট ইস্ত্রি করা
Sweeping the floor | ঘর ঝাড়ু দেওয়া
Chopping onions | পেঁয়াজ কাটা
Tying your shoelaces | জুতার ফিতা বাঁধা
Milking a cow | গরুর দুধ দোয়ানো
Painting a wall | দেয়াল রং করা
Blowing your nose | নাক ঝাড়া
Skipping rope | দড়ি লাফ খেলা
Bowling in cricket | ক্রিকেটে বল করা
Taking a penalty kick | পেনাল্টি কিক নেওয়া
Lifting heavy weights | ভারী ওজন তোলা
Swimming | সাঁতার কাটা
Riding a horse | ঘোড়ায় চড়া
Driving a bus | বাস চালানো
Putting on make-up | মেকআপ করা
Watching a horror film | ভূতের সিনেমা দেখা
Crying at a wedding | বিয়েবাড়িতে কাঁদা
Singing in the shower | গোসল করতে করতে গান গাওয়া
Cutting a birthday cake | জন্মদিনের কেক কাটা
Opening a present | উপহার খোলা
Walking on a tightrope | দড়ির ওপর হাঁটা
Walking barefoot on hot sand | গরম বালিতে খালি পায়ে হাঁটা
Stepping on a toy in the dark | অন্ধকারে খেলনায় পা পড়া
Being chased by a dog | কুকুরের তাড়া খাওয়া
Feeding pigeons | কবুতরকে খাওয়ানো
Planting a tree | গাছ লাগানো
Digging a hole | গর্ত খোঁড়া
Playing hide and seek | লুকোচুরি খেলা
Playing carrom | ক্যারম খেলা
Playing chess | দাবা খেলা
Playing a video game | ভিডিও গেম খেলা
Typing very fast | খুব দ্রুত টাইপ করা
Copying in an exam | পরীক্ষায় নকল করা
Giving a speech | বক্তৃতা দেওয়া
Ringing a doorbell and running away | বেল টিপে দৌড়ে পালানো
Waking up to an alarm | অ্যালার্মে ঘুম ভাঙা
Looking for your glasses | চশমা খোঁজা
Getting a haircut | চুল কাটানো
Getting an injection | ইনজেকশন নেওয়া
Brushing a cat | বিড়ালের লোম আঁচড়ানো
Carrying too many shopping bags | অনেকগুলো বাজারের ব্যাগ টানা
Eating with chopsticks | চপস্টিক দিয়ে খাওয়া
Drinking from a coconut | ডাব খাওয়া
Tasting something very sour | খুব টক কিছু চাখা
Sneezing again and again | বারবার হাঁচি দেওয়া
Hiccupping | হেঁচকি তোলা
Snoring loudly | জোরে নাক ডাকা
Stretching in the morning | সকালে আড়মোড়া ভাঙা
Dancing at a wedding | বিয়েবাড়িতে নাচা
Conducting an orchestra | অর্কেস্ট্রা পরিচালনা করা
Directing traffic | ট্রাফিক সামলানো
Sewing a button | বোতাম সেলাই করা
Building a sandcastle | বালির ঘর বানানো
Skating on ice | বরফে স্কেটিং করা
Falling off a bicycle | সাইকেল থেকে পড়ে যাওয়া
Filming a dance video | নাচের ভিডিও করা
Queuing for a ticket | টিকিটের লাইনে দাঁড়ানো
Sharing one umbrella | এক ছাতায় দুজন
Writing a love letter | প্রেমপত্র লেখা`,
  animals: `
Cat | বিড়াল
Dog | কুকুর
Buffalo | মহিষ
Sheep | ভেড়া
Donkey | গাধা
Pig | শূকর
Mouse | ইঁদুর
Porcupine | সজারু
Mongoose | বেজি
Wolf | নেকড়ে
Leopard | চিতাবাঘ
Cheetah | চিতা
Hyena | হায়েনা
Gorilla | গরিলা
Chimpanzee | শিম্পাঞ্জি
Koala | কোয়ালা
Polar bear | মেরু ভালুক
Deer | হরিণ
Hippopotamus | জলহস্তী
Walrus | সিন্ধুঘোটক
Seal | সিল
Blue whale | নীল তিমি
Starfish | তারামাছ
Seahorse | সিন্ধুঘোড়া
Lobster | গলদা চিংড়ি
Shrimp | চিংড়ি
Catfish | মাগুর মাছ
Goldfish | গোল্ডফিশ
Pufferfish | পটকা মাছ
Eel | বাইন মাছ
Crow | কাক
Pigeon | কবুতর
Sparrow | চড়ুই
Kingfisher | মাছরাঙা
Magpie-robin | দোয়েল
Cuckoo | কোকিল
Woodpecker | কাঠঠোকরা
Vulture | শকুন
Swan | রাজহাঁস
Flamingo | ফ্লেমিঙ্গো
Ostrich | উটপাখি
Turkey | টার্কি
Hummingbird | হামিংবার্ড
Ant | পিঁপড়া
Bee | মৌমাছি
Mosquito | মশা
Housefly | মাছি
Firefly | জোনাকি
Grasshopper | ঘাসফড়িং
Dragonfly | ফড়িং
Ladybird | লেডিবাগ
Scorpion | বিচ্ছু
Earthworm | কেঁচো
Leech | জোঁক
Chameleon | গিরগিটি
Monitor lizard | গুইসাপ
Cobra | গোখরা সাপ
Python | অজগর
Dinosaur | ডাইনোসর
Llama | লামা`,
  food: `
Rice and lentils | ডাল-ভাত
Beef bhuna | গরুর মাংস ভুনা
Panta bhat | পান্তা ভাত
Fish fry | মাছ ভাজা
Mashed potato | আলু ভর্তা
Roast chicken | মুরগির রোস্ট
Tehari | তেহারি
Nihari | নিহারি
Naan | নান রুটি
Chapati | আটার রুটি
Kebab | কাবাব
Chotpoti | চটপটি
Singara | সিঙ্গারা
Piyaju | পেঁয়াজু
Beguni | বেগুনি
Chola | ছোলা ভুনা
Vermicelli | সেমাই
Rice pudding | পায়েস
Chomchom | চমচম
Sandesh | সন্দেশ
Laddu | লাড্ডু
Gulab jamun | গোলাপজাম
Faluda | ফালুদা
Lassi | লাচ্ছি
Borhani | বোরহানি
Lemonade | লেবুর শরবত
Coffee | কফি
Hot chocolate | হট চকলেট
Milkshake | মিল্কশেক
Orange juice | কমলার রস
Chitoi pitha | চিতই পিঠা
Patishapta | পাটিসাপটা
Puffed rice | মুড়ি
Popadom | পাঁপড়
Papaya | পেঁপে
Pineapple | আনারস
Guava | পেয়ারা
Litchi | লিচু
Grapes | আঙুর
Apple | আপেল
Pomegranate | ডালিম
Dates | খেজুর
Strawberry | স্ট্রবেরি
Tamarind | তেঁতুল
Carrot | গাজর
Cucumber | শসা
Cauliflower | ফুলকপি
Pumpkin | মিষ্টি কুমড়া
Bitter gourd | করলা
Eggplant | বেগুন
Garlic | রসুন
Honey | মধু
Cheese | পনির
Sandwich | স্যান্ডউইচ
Hot dog | হট ডগ
Tacos | টাকো
Lasagne | লাজানিয়া
Ramen | রামেন
Waffle | ওয়াফেল
Instant noodles | প্যাকেটের নুডলস`,
  jobs: `
Carpenter | কাঠমিস্ত্রি
Blacksmith | কামার
Potter | কুমার
Goldsmith | স্বর্ণকার
Weaver | তাঁতি
Cobbler | মুচি
Electrician | ইলেকট্রিক মিস্ত্রি
Mechanic | গাড়ির মিস্ত্রি
Mason | রাজমিস্ত্রি
Gardener | মালি
Butcher | কসাই
Baker | বেকারির কারিগর
Waiter | ওয়েটার
Tea seller | চাওয়ালা
Fuchka seller | ফুচকাওয়ালা
Milkman | দুধওয়ালা
Newspaper seller | পত্রিকার হকার
Cleaner | পরিচ্ছন্নতাকর্মী
Bus driver | বাসচালক
Truck driver | ট্রাকচালক
Train driver | ট্রেনচালক
Boatman | মাঝি
Ship captain | জাহাজের ক্যাপ্টেন
Flight attendant | বিমানবালা
Lawyer | উকিল
Accountant | হিসাবরক্ষক
Banker | ব্যাংকার
Scientist | বিজ্ঞানী
Engineer | ইঞ্জিনিয়ার
Architect | স্থপতি
Programmer | প্রোগ্রামার
Graphic designer | গ্রাফিক ডিজাইনার
Journalist | সাংবাদিক
Writer | লেখক
Poet | কবি
Actor | অভিনেতা
Stuntman | স্টান্টম্যান
Comedian | কৌতুক অভিনেতা
Radio jockey | রেডিও জকি
DJ | ডিজে
Drummer | ড্রামার
Model | মডেল
Make-up artist | মেকআপ আর্টিস্ট
Fashion designer | ফ্যাশন ডিজাইনার
Football coach | ফুটবল কোচ
Boxer | বক্সার
Cricketer | ক্রিকেটার
Lifeguard | লাইফগার্ড
Zookeeper | চিড়িয়াখানার কর্মী
Vet | পশুর ডাক্তার
Eye doctor | চোখের ডাক্তার
Pharmacist | ওষুধের দোকানদার
Librarian | লাইব্রেরিয়ান
Head teacher | হেডমাস্টার
House tutor | গৃহশিক্ষক
Fortune teller | জ্যোতিষী
Spy | গুপ্তচর
Bodyguard | দেহরক্ষী
Diver | ডুবুরি
Influencer | ইনফ্লুয়েন্সার`,
  places: `
School | স্কুল
Playground | খেলার মাঠ
Mosque | মসজিদ
Temple | মন্দির
Church | গির্জা
Museum | জাদুঘর
Lalbagh Fort | লালবাগ কেল্লা
Ahsan Manzil | আহসান মঞ্জিল
National Parliament | জাতীয় সংসদ ভবন
Shaheed Minar | শহীদ মিনার
National Martyrs’ Memorial | জাতীয় স্মৃতিসৌধ
Hatirjheel | হাতিরঝিল
Dhaka University | ঢাকা বিশ্ববিদ্যালয়
Sadarghat | সদরঘাট
Old Dhaka | পুরান ঢাকা
Sajek Valley | সাজেক ভ্যালি
Bandarban | বান্দরবান
Kuakata | কুয়াকাটা
Jaflong | জাফলং
Ratargul Swamp Forest | রাতারগুল
Paharpur | পাহাড়পুর
Chittagong port | চট্টগ্রাম বন্দর
Kolkata | কলকাতা
Mumbai | মুম্বাই
Mount Everest | মাউন্ট এভারেস্ট
New York | নিউ ইয়র্ক
London | লন্ডন
Dubai | দুবাই
Paris | প্যারিস
Tokyo | টোকিও
Singapore | সিঙ্গাপুর
Maldives | মালদ্বীপ
Statue of Liberty | স্ট্যাচু অব লিবার্টি
Big Ben | বিগ বেন
Burj Khalifa | বুর্জ খলিফা
Pyramids of Egypt | মিশরের পিরামিড
Niagara Falls | নায়াগ্রা জলপ্রপাত
Amazon rainforest | আমাজন বন
Sahara | সাহারা
Mars | মঙ্গল গ্রহ
Space station | মহাকাশ স্টেশন
Volcano | আগ্নেয়গিরি
Cave | গুহা
Waterfall | ঝরনা
Lighthouse | বাতিঘর
Castle | দুর্গ
Circus | সার্কাস
Petrol pump | পেট্রোল পাম্প
Bus stop | বাস স্টপ
Launch | লঞ্চ
Court | আদালত
Prison | জেলখানা
Post office | পোস্ট অফিস
Pharmacy | ফার্মেসি
Bakery | বেকারি
Restaurant kitchen | রেস্টুরেন্টের রান্নাঘর
Tailor’s shop | দর্জির দোকান
Tea stall | চায়ের দোকান
Village pond | গ্রামের পুকুর
Paddy field | ধানখেত`,
  hollywood: `
E.T. | ই.টি.
Jaws | জস
The Terminator | দ্য টার্মিনেটর
Back to the Future | ব্যাক টু দ্য ফিউচার
Indiana Jones | ইন্ডিয়ানা জোন্স
James Bond | জেমস বন্ড
The Godfather | দ্য গডফাদার
Ghostbusters | ঘোস্টবাস্টার্স
Jumanji | জুমানজি
The Mask | দ্য মাস্ক
The Mummy | দ্য মামি
The Hunger Games | দ্য হাঙ্গার গেমস
Twilight | টোয়াইলাইট
Divergent | ডাইভারজেন্ট
The Maze Runner | দ্য মেজ রানার
John Wick | জন উইক
Mad Max | ম্যাড ম্যাক্স
Die Hard | ডাই হার্ড
The Karate Kid | দ্য কারাতে কিড
Rush Hour | রাশ আওয়ার
Cast Away | কাস্ট অ্যাওয়ে
The Martian | দ্য মার্শিয়ান
Gravity | গ্র্যাভিটি
Life of Pi | লাইফ অব পাই
Slumdog Millionaire | স্লামডগ মিলিয়নিয়ার
The Shawshank Redemption | দ্য শশাঙ্ক রিডেম্পশন
Fight Club | ফাইট ক্লাব
Pulp Fiction | পাল্প ফিকশন
The Dark Knight | দ্য ডার্ক নাইট
Aquaman | অ্যাকুয়াম্যান
Ant-Man | অ্যান্ট-ম্যান
Thor | থর
Captain America | ক্যাপ্টেন আমেরিকা
Hulk | হাল্ক
Guardians of the Galaxy | গার্ডিয়ানস অব দ্য গ্যালাক্সি
Venom | ভেনম
X-Men | এক্স-মেন
Fantastic Four | ফ্যান্টাস্টিক ফোর
Shazam! | শ্যাজাম!
The Flash | দ্য ফ্ল্যাশ
It | ইট
Annabelle | অ্যানাবেল
The Nun | দ্য নান
A Quiet Place | আ কোয়ায়েট প্লেস
Scream | স্ক্রিম
Final Destination | ফাইনাল ডেস্টিনেশন
Wicked | উইকেড
The Greatest Showman | দ্য গ্রেটেস্ট শোম্যান
Mary Poppins | মেরি পপিন্স
The Sound of Music | দ্য সাউন্ড অব মিউজিক
Mean Girls | মিন গার্লস
Legally Blonde | লিগ্যালি ব্লন্ড
The Princess Diaries | দ্য প্রিন্সেস ডায়েরিজ
Night at the Museum | নাইট অ্যাট দ্য মিউজিয়াম
Paddington | প্যাডিংটন
Stuart Little | স্টুয়ার্ট লিটল
Free Guy | ফ্রি গাই
Now You See Me | নাউ ইউ সি মি
Knives Out | নাইভস আউট
Wonka | ওয়ংকা`,
  bollywood: `
Mughal-e-Azam | মুঘল-ই-আজম
Mother India | মাদার ইন্ডিয়া
Don | ডন
Deewaar | দিওয়ার
Mr. India | মিস্টার ইন্ডিয়া
Baazigar | বাজিগর
Darr | ডর
Hum Aapke Hain Koun..! | হাম আপকে হ্যায় কৌন
Karan Arjun | করণ অর্জুন
Dil To Pagal Hai | দিল তো পাগল হ্যায়
Border | বর্ডার
Kaho Naa... Pyaar Hai | কহো না পেয়ার হ্যায়
Mohabbatein | মহব্বতে
Gadar | গদর
Dil Chahta Hai | দিল চাহতা হ্যায়
Kal Ho Naa Ho | কাল হো না হো
Main Hoon Na | ম্যায় হুঁ না
Veer-Zaara | বীর-জারা
Swades | স্বদেশ
Black | ব্ল্যাক
Bunty Aur Babli | বান্টি অউর বাবলি
Rang De Basanti | রং দে বাসন্তী
Jab We Met | জব উই মেট
Ghajini | গজনি
Jodhaa Akbar | জোধা আকবর
Rab Ne Bana Di Jodi | রব নে বনা দি জোড়ি
Wanted | ওয়ান্টেড
My Name Is Khan | মাই নেম ইজ খান
Ready | রেডি
Ek Tha Tiger | এক থা টাইগার
Tiger Zinda Hai | টাইগার জিন্দা হ্যায়
Kick | কিক
Happy New Year | হ্যাপি নিউ ইয়ার
Aashiqui 2 | আশিকি টু
Bhaag Milkha Bhaag | ভাগ মিলখা ভাগ
Mary Kom | মেরি কম
M.S. Dhoni: The Untold Story | এম এস ধোনি: দ্য আনটোল্ড স্টোরি
Bajirao Mastani | বাজিরাও মস্তানি
Padmaavat | পদ্মাবত
Ae Dil Hai Mushkil | অ্যায় দিল হ্যায় মুশকিল
Sultan | সুলতান
Raees | রইস
Secret Superstar | সিক্রেট সুপারস্টার
Andhadhun | অন্ধাধুন
Gully Boy | গাল্লি বয়
Uri: The Surgical Strike | উরি: দ্য সার্জিক্যাল স্ট্রাইক
War | ওয়ার
Kabir Singh | কবীর সিং
Shershaah | শেরশাহ
Gangubai Kathiawadi | গাঙ্গুবাই কাঠিয়াওয়াড়ি
Brahmastra | ব্রহ্মাস্ত্র
Rocky Aur Rani Kii Prem Kahaani | রকি অউর রানি কি প্রেম কাহানি
12th Fail | টুয়েলভথ ফেল
Dunki | ডাঙ্কি
Fighter | ফাইটার
Laapataa Ladies | লাপাতা লেডিজ
Housefull | হাউসফুল
Dhamaal | ধামাল
Student of the Year | স্টুডেন্ট অব দ্য ইয়ার
OMG: Oh My God! | ও মাই গড`,
  bangla: `
Apur Sansar | অপুর সংসার
Aparajito | অপরাজিত
Charulata | চারুলতা
Jalsaghar | জলসাঘর
Joi Baba Felunath | জয় বাবা ফেলুনাথ
Nayak | নায়ক
Meghe Dhaka Tara | মেঘে ঢাকা তারা
Saptapadi | সপ্তপদী
Harano Sur | হারানো সুর
Agantuk | আগন্তুক
Ghare Baire | ঘরে বাইরে
Chokher Bali | চোখের বালি
Autograph | অটোগ্রাফ
Baishe Srabon | বাইশে শ্রাবণ
Chotushkone | চতুষ্কোণ
Bhooter Bhabishyat | ভূতের ভবিষ্যৎ
Jaatishwar | জাতিস্মর
Praktan | প্রাক্তন
Belaseshe | বেলাশেষে
Posto | পোস্ত
Paglu | পাগলু
Challenge | চ্যালেঞ্জ
Khokababu | খোকাবাবু
Amazon Obhijaan | আমাজন অভিযান
Mukh O Mukhosh | মুখ ও মুখোশ
Ora Egaro Jon | ওরা ১১ জন
Golapi Ekhon Traine | গোলাপী এখন ট্রেনে
Sareng Bou | সারেং বউ
Surja Dighal Bari | সূর্য দীঘল বাড়ী
Dipu Number Two | দীপু নাম্বার টু
Padma Nadir Majhi | পদ্মা নদীর মাঝি
Shonkhonil Karagar | শঙ্খনীল কারাগার
Amar Bondhu Rashed | আমার বন্ধু রাশেদ
Guerrilla | গেরিলা
Joyjatra | জয়যাত্রা
Shyamol Chhaya | শ্যামল ছায়া
Ghetuputra Komola | ঘেটুপুত্র কমলা
Chandrokotha | চন্দ্রকথা
Hajar Bochhor Dhore | হাজার বছর ধরে
Third Person Singular Number | থার্ড পারসন সিঙ্গুলার নাম্বার
Chorabali | চোরাবালি
Piprabidya | পিঁপড়াবিদ্যা
Doob | ডুব
Bapjaner Bioscope | বাপজানের বায়োস্কোপ
Krishnopokkho | কৃষ্ণপক্ষ
Oggatonama | অজ্ঞাতনামা
Swapnajaal | স্বপ্নজাল
Poramon | পোড়ামন
Poramon 2 | পোড়ামন ২
Shikari | শিকারি
Nabab | নবাব
Password | পাসওয়ার্ড
Bir | বীর
No Dorai | ন ডরাই
Kathbirali | কাঠবিড়ালী
Rehana Maryam Noor | রেহানা মরিয়ম নূর
Din: The Day | দিন: দ্য ডে
Operation Sundarbans | অপারেশন সুন্দরবন
Nolok | নোলক
Rajkumar | রাজকুমার`,
  tv: `
Doctor Who | ডক্টর হু
House | হাউস
Lost | লস্ট
Suits | স্যুটস
Peaky Blinders | পিকি ব্লাইন্ডার্স
Vikings | ভাইকিংস
The Witcher | দ্য উইচার
The Boys | দ্য বয়েজ
Lucifer | লুসিফার
Riverdale | রিভারডেল
Gossip Girl | গসিপ গার্ল
The Vampire Diaries | দ্য ভ্যাম্পায়ার ডায়েরিজ
Brooklyn Nine-Nine | ব্রুকলিন নাইন-নাইন
Modern Family | মডার্ন ফ্যামিলি
How I Met Your Mother | হাউ আই মেট ইয়োর মাদার
Two and a Half Men | টু অ্যান্ড আ হাফ মেন
Young Sheldon | ইয়াং শেলডন
The Good Doctor | দ্য গুড ডক্টর
Grey’s Anatomy | গ্রেস অ্যানাটমি
Black Mirror | ব্ল্যাক মিরর
Narcos | নার্কোস
Emily in Paris | এমিলি ইন প্যারিস
Ginny & Georgia | জিনি অ্যান্ড জর্জিয়া
Outer Banks | আউটার ব্যাংকস
Cobra Kai | কোবরা কাই
The Last of Us | দ্য লাস্ট অব আস
House of the Dragon | হাউস অব দ্য ড্রাগন
Loki | লোকি
WandaVision | ওয়ান্ডাভিশন
Adolescence | অ্যাডোলেসেন্স
Hannah Montana | হানা মন্টানা
The Crown | দ্য ক্রাউন
Alice in Borderland | অ্যালিস ইন বর্ডারল্যান্ড
Vincenzo | ভিনচেনজো
Goblin | গবলিন
Descendants of the Sun | ডিসেন্ড্যান্টস অব দ্য সান
Boys Over Flowers | বয়েজ ওভার ফ্লাওয়ার্স
True Beauty | ট্রু বিউটি
Business Proposal | বিজনেস প্রপোজাল
Queen of Tears | কুইন অব টিয়ার্স
Extraordinary Attorney Woo | এক্সট্রাঅর্ডিনারি অ্যাটর্নি উ
When Life Gives You Tangerines | হোয়েন লাইফ গিভস ইউ ট্যানজারিনস
Ertugrul | আরতুগ্রুল
Kurulus Osman | কুরুলুস উসমান
Sultan Suleiman | সুলতান সুলেমান
Sacred Games | সেক্রেড গেমস
Scam 1992 | স্ক্যাম ১৯৯২
Aspirants | অ্যাসপিরেন্টস
Kota Factory | কোটা ফ্যাক্টরি
Farzi | ফরজি
Heeramandi | হীরামন্ডি
Bigg Boss | বিগ বস
Jhalak Dikhhla Jaa | ঝলক দিখলা যা
Dance India Dance | ডান্স ইন্ডিয়া ডান্স
Sa Re Ga Ma Pa | সা রে গা মা পা
Didi No. 1 | দিদি নাম্বার ওয়ান
Dadagiri | দাদাগিরি
Ayomoy | অয়োময়
Closeup 1 | ক্লোজআপ ওয়ান
Who Wants to Be a Millionaire? | হু ওয়ান্টস টু বি আ মিলিয়নিয়ার`,
  cartoons: `
Bugs Bunny | বাগস বানি
Donald Duck | ডোনাল্ড ডাক
Winnie the Pooh | উইনি দ্য পু
Snow White | স্নো হোয়াইট
Sleeping Beauty | স্লিপিং বিউটি
Beauty and the Beast | বিউটি অ্যান্ড দ্য বিস্ট
The Little Mermaid | দ্য লিটল মারমেইড
Pinocchio | পিনোকিও
Peter Pan | পিটার প্যান
Dumbo | ডাম্বো
Bambi | বাম্বি
The Jungle Book | দ্য জঙ্গল বুক
Mulan | মুলান
Tangled | ট্যাঙ্গলড
Brave | ব্রেভ
Encanto | এনকান্তো
Coco | কোকো
Up | আপ
WALL-E | ওয়াল-ই
Cars | কার্স
Monsters, Inc. | মনস্টার্স ইনক.
The Incredibles | দ্য ইনক্রেডিবলস
Inside Out | ইনসাইড আউট
Luca | লুকা
Turning Red | টার্নিং রেড
Elemental | এলিমেন্টাল
Big Hero 6 | বিগ হিরো সিক্স
Despicable Me | ডেসপিকেবল মি
Puss in Boots | পুস ইন বুটস
Megamind | মেগামাইন্ড
Rio | রিও
Happy Feet | হ্যাপি ফিট
Trolls | ট্রলস
The Boss Baby | দ্য বস বেবি
Hotel Transylvania | হোটেল ট্রানসিলভানিয়া
Cloudy with a Chance of Meatballs | ক্লাউডি উইথ আ চান্স অব মিটবলস
Sing | সিং
The Smurfs | দ্য স্মার্ফস
Garfield | গারফিল্ড
Snoopy | স্নুপি
Tintin | টিনটিন
Asterix | অ্যাসটেরিক্স
Chacha Chaudhary | চাচা চৌধুরী
Batul the Great | বাঁটুল দি গ্রেট
Handa Bhonda | হাঁদা ভোঁদা
Gopal Bhar | গোপাল ভাঁড়
Thakumar Jhuli | ঠাকুরমার ঝুলি
Mighty Raju | মাইটি রাজু
Shaun the Sheep | শন দ্য শিপ
Pingu | পিঙ্গু
Bob the Builder | বব দ্য বিল্ডার
Thomas the Tank Engine | টমাস দ্য ট্যাংক ইঞ্জিন
PAW Patrol | প পেট্রোল
Bluey | ব্লুয়ি
Masha and the Bear | মাশা অ্যান্ড দ্য বেয়ার
Phineas and Ferb | ফিনিয়াস অ্যান্ড ফার্ব
Adventure Time | অ্যাডভেঞ্চার টাইম
Gravity Falls | গ্র্যাভিটি ফলস
Johnny Bravo | জনি ব্রাভো
Dexter’s Laboratory | ডেক্সটারস ল্যাবরেটরি`,
  anime: `
Fairy Tail | ফেয়ারি টেইল
Sword Art Online | সোর্ড আর্ট অনলাইন
Code Geass | কোড গিয়াস
Steins;Gate | স্টাইনস গেট
Re:Zero | রি জিরো
Konosuba | কনোসুবা
Overlord | ওভারলর্ড
That Time I Got Reincarnated as a Slime | দ্যাট টাইম আই গট রিইনকারনেটেড অ্যাজ আ স্লাইম
Fire Force | ফায়ার ফোর্স
Soul Eater | সোল ইটার
Noragami | নোরাগামি
Black Butler | ব্ল্যাক বাটলার
Parasyte | প্যারাসাইট: দ্য ম্যাক্সিম
Assassination Classroom | অ্যাসাসিনেশন ক্লাসরুম
The Promised Neverland | দ্য প্রমিসড নেভারল্যান্ড
Seven Deadly Sins | সেভেন ডেডলি সিনস
Kuroko’s Basketball | কুরোকোস বাস্কেটবল
Slam Dunk | স্ল্যাম ডাঙ্ক
Hajime no Ippo | হাজিমে নো ইপ্পো
Food Wars! | ফুড ওয়ার্স
Your Lie in April | ইয়োর লাই ইন এপ্রিল
Toradora! | তোরাডোরা
Clannad | ক্ল্যানাড
Fruits Basket | ফ্রুটস বাস্কেট
Horimiya | হোরিমিয়া
Kaguya-sama: Love Is War | কাগুয়া-সামা: লাভ ইজ ওয়ার
Komi Can’t Communicate | কোমি ক্যান্ট কমিউনিকেট
My Dress-Up Darling | মাই ড্রেস-আপ ডার্লিং
Bocchi the Rock! | বোচ্চি দ্য রক
K-On! | কে-অন
Violet Evergarden | ভায়োলেট এভারগার্ডেন
Weathering with You | ওয়েদারিং উইথ ইউ
Suzume | সুজুমে
5 Centimeters per Second | ফাইভ সেন্টিমিটার্স পার সেকেন্ড
Princess Mononoke | প্রিন্সেস মোনোনোকে
Kiki’s Delivery Service | কিকিস ডেলিভারি সার্ভিস
Castle in the Sky | ক্যাসল ইন দ্য স্কাই
Grave of the Fireflies | গ্রেভ অব দ্য ফায়ারফ্লাইস
The Wind Rises | দ্য উইন্ড রাইজেস
The Boy and the Heron | দ্য বয় অ্যান্ড দ্য হেরন
Akira | আকিরা
Ghost in the Shell | ঘোস্ট ইন দ্য শেল
Neon Genesis Evangelion | নিয়ন জেনেসিস ইভানজেলিয়ন
Gundam | গানডাম
Astro Boy | অ্যাস্ট্রো বয়
Cardcaptor Sakura | কার্ডক্যাপ্টর সাকুরা
Inuyasha | ইনুইয়াশা
Yu Yu Hakusho | ইউ ইউ হাকুশো
Rurouni Kenshin | রুরোনি কেনশিন
Samurai Champloo | সামুরাই চ্যাম্পলু
Trigun | ট্রাইগান
Berserk | বার্সার্ক
Monster | মনস্টার
Gintama | গিনতামা
Boruto | বোরুতো
Kaiju No. 8 | কাইজু নম্বর এইট
Sakamoto Days | সাকামোতো ডেজ
Hell’s Paradise | হেলস প্যারাডাইস
Mashle | ম্যাশল
The Apothecary Diaries | দ্য অ্যাপোথেক্যারি ডায়েরিজ`,
  celebrities: `
Mashrafe Mortaza | মাশরাফি বিন মর্তুজা
Mushfiqur Rahim | মুশফিকুর রহিম
Mustafizur Rahman | মোস্তাফিজুর রহমান
Mahmudullah | মাহমুদউল্লাহ
Jamal Bhuyan | জামাল ভূঁইয়া
Hamza Choudhury | হামজা চৌধুরী
Sachin Tendulkar | শচীন টেন্ডুলকার
Rohit Sharma | রোহিত শর্মা
Babar Azam | বাবর আজম
Shahid Afridi | শহীদ আফ্রিদি
Chris Gayle | ক্রিস গেইল
Diego Maradona | দিয়েগো ম্যারাডোনা
Pelé | পেলে
Zinedine Zidane | জিনেদিন জিদান
Ronaldinho | রোনালদিনহো
Luka Modrić | লুকা মদরিচ
Vinícius Júnior | ভিনিসিয়ুস জুনিয়র
Muhammad Ali | মোহাম্মদ আলী
Mike Tyson | মাইক টাইসন
LeBron James | লেব্রন জেমস
Roger Federer | রজার ফেদেরার
Serena Williams | সেরেনা উইলিয়ামস
John Cena | জন সিনা
The Undertaker | দ্য আন্ডারটেকার
Aamir Khan | আমির খান
Akshay Kumar | অক্ষয় কুমার
Hrithik Roshan | হৃতিক রোশন
Ranbir Kapoor | রণবীর কাপুর
Kareena Kapoor | কারিনা কাপুর
Katrina Kaif | ক্যাটরিনা কাইফ
Kajol | কাজল
Madhuri Dixit | মাধুরী দীক্ষিত
Aishwarya Rai | ঐশ্বরিয়া রাই
Allu Arjun | আল্লু অর্জুন
Prabhas | প্রভাস
Rajinikanth | রজনীকান্ত
Dev | দেব
Uttam Kumar | উত্তম কুমার
Suchitra Sen | সুচিত্রা সেন
Salman Shah | সালমান শাহ
Razzak | নায়করাজ রাজ্জাক
Shabana | শাবানা
Moushumi | মৌসুমী
Pori Moni | পরীমনি
Siam Ahmed | সিয়াম আহমেদ
Afran Nisho | আফরান নিশো
Ziaul Faruq Apurba | জিয়াউল ফারুক অপূর্ব
Mehazabien Chowdhury | মেহজাবীন চৌধুরী
Hanif Sanket | হানিফ সংকেত
James | জেমস
Habib Wahid | হাবিব ওয়াহিদ
Rabindranath Tagore | রবীন্দ্রনাথ ঠাকুর
Kazi Nazrul Islam | কাজী নজরুল ইসলাম
Satyajit Ray | সত্যজিৎ রায়
Will Smith | উইল স্মিথ
Leonardo DiCaprio | লিওনার্দো ডিক্যাপ্রিও
Ariana Grande | আরিয়ানা গ্র্যান্ডে
Ed Sheeran | এড শিরান
Shakira | শাকিরা
Beyoncé | বিয়ন্সে`,
  songs: `
Bohemian Rhapsody | বোহেমিয়ান র‍্যাপসোডি
Hotel California | হোটেল ক্যালিফোর্নিয়া
My Heart Will Go On | মাই হার্ট উইল গো অন
Beat It | বিট ইট
Hello | হ্যালো
Someone Like You | সামওয়ান লাইক ইউ
Rolling in the Deep | রোলিং ইন দ্য ডিপ
Firework | ফায়ারওয়ার্ক
Roar | রোর
Baby | বেবি
Sorry | সরি
Shake It Off | শেক ইট অফ
Blank Space | ব্ল্যাংক স্পেস
Love Story | লাভ স্টোরি
Faded | ফেডেড
Closer | ক্লোজার
Counting Stars | কাউন্টিং স্টারস
Happy | হ্যাপি
Uptown Funk | আপটাউন ফাঙ্ক
See You Again | সি ইউ অ্যাগেইন
Let Me Love You | লেট মি লাভ ইউ
Havana | হাভানা
Flowers | ফ্লাওয়ার্স
As It Was | অ্যাজ ইট ওয়াজ
Espresso | এসপ্রেসো
Golden | গোল্ডেন
Butter | বাটার
How You Like That | হাউ ইউ লাইক দ্যাট
Macarena | মাকারেনা
Who Let the Dogs Out | হু লেট দ্য ডগস আউট
Happy Birthday to You | হ্যাপি বার্থডে টু ইউ
Jingle Bells | জিঙ্গেল বেলস
Twinkle Twinkle Little Star | টুইঙ্কেল টুইঙ্কেল লিটল স্টার
Tujhe Dekha To | তুঝে দেখা তো
Dola Re Dola | ডোলা রে ডোলা
Kajra Re | কাজরা রে
Sheila Ki Jawani | শীলা কি জওয়ানি
Munni Badnaam Hui | মুন্নি বদনাম হুই
Badtameez Dil | বদতমিজ দিল
Balam Pichkari | বলম পিচকারি
London Thumakda | লন্ডন ঠুমকদা
Kala Chashma | কালা চশমা
Gerua | গেরুয়া
Apna Bana Le | আপনা বনা লে
Chaleya | চলেয়া
Jamal Kudu | জামাল কুদু
Purano Shei Diner Kotha | পুরানো সেই দিনের কথা
Dhono Dhanno Pushpe Bhora | ধনধান্য পুষ্প ভরা
Ekla Cholo Re | একলা চলো রে
Esho He Boishakh | এসো হে বৈশাখ
O Mon Romjaner Oi Rojar Sheshe | ও মন রমজানের ওই রোজার শেষে
Hashte Dekho Gaite Dekho | হাসতে দেখো গাইতে দেখো
Ma | মা
Melay Jai Re | মেলায় যাই রে
Nithua Pathare | নিথুয়া পাথারে
Jhoom | ঝুম
Bheegi Bheegi | ভিগি ভিগি
Sohag Chand | সোহাগ চাঁদ
Tomake Chai | তোমাকে চাই
Bela Bose | বেলা বোস`,
  internet: `
Meme | মিম
Hashtag | হ্যাশট্যাগ
Filter | ফিল্টার
Livestream | লাইভস্ট্রিম
Screenshot | স্ক্রিনশট
Screen recording | স্ক্রিন রেকর্ড
Group chat | গ্রুপ চ্যাট
Going offline | অফলাইন হওয়া
Typing… | টাইপিং…
Blue tick | ব্লু টিক
Friend request | ফ্রেন্ড রিকোয়েস্ট
Blocked | ব্লক খাওয়া
Unfollow | আনফলো
Fake account | ফেক আইডি
Spam | স্প্যাম
Password reset | পাসওয়ার্ড ভুলে রিসেট
Low battery | চার্জ শেষ
Buffering | বাফারিং
Wi-Fi password | ওয়াই-ফাই পাসওয়ার্ড
Incognito mode | ইনকগনিটো মোড
Captcha | ক্যাপচা
Voice message | ভয়েস মেসেজ
Video call | ভিডিও কল
Muted on a call | কলে মিউট থাকা
Online class | অনলাইন ক্লাস
Online shopping | অনলাইন কেনাকাটা
Flash sale | ফ্ল্যাশ সেল
Food vlog | ফুড ভ্লগ
Travel vlog | ট্রাভেল ভ্লগ
Podcast | পডকাস্ট
Gaming stream | গেম স্ট্রিমিং
Noob | নুব
Lag | ল্যাগ
Cringe | ক্রিঞ্জ
Slay | স্লে
Sus | সাস
Flex | ফ্লেক্স
Roast | রোস্ট করা
Troll | ট্রল
Simp | সিম্প
Sigma | সিগমা
The ick | ইক
Ohio | ওহাইও
Mewing | মিউইং
Looksmaxxing | লুকসম্যাক্সিং
Soft launch | সফট লঞ্চ
Red flag | রেড ফ্ল্যাগ
Green flag | গ্রিন ফ্ল্যাগ
Situationship | সিচুয়েশনশিপ
FOMO | ফোমো
Era | ইরা
Gaslighting | গ্যাসলাইটিং
Unpopular opinion | আনপপুলার ওপিনিয়ন
Spoiler | স্পয়লার
Expectation vs reality | এক্সপেক্টেশন বনাম রিয়েলিটি
Before and after | আগে আর পরে
Life hack | লাইফ হ্যাক
Cat video | বিড়ালের ভিডিও
AI photo | এআই দিয়ে বানানো ছবি
Chatbot | চ্যাটবট`,
  things: `
Toothpaste | টুথপেস্ট
Comb | চিরুনি
Soap | সাবান
Mug | মগ
Dustbin | ডাস্টবিন
Mosquito coil | মশার কয়েল
Blanket | কম্বল
Mattress | তোশক
Wardrobe | আলমারি
Chair | চেয়ার
Bookshelf | বইয়ের তাক
Ceiling fan blade | ফ্যানের পাখা
Rice cooker | রাইস কুকার
Oven | ওভেন
Frying pan | কড়াই
Fork | কাঁটাচামচ
Knife | ছুরি
Teapot | চায়ের কেটলি
Plate | থালা
Bottle | বোতল
Key | চাবি
Lock | তালা
Matchbox | ম্যাচের বাক্স
Lantern | হারিকেন
Generator | জেনারেটর
Battery | ব্যাটারি
Charger | চার্জার
Laptop | ল্যাপটপ
Calculator | ক্যালকুলেটর
Drone | ড্রোন
Camera | ক্যামেরা
Microphone | মাইক
Loudspeaker | স্পিকার
Radio | রেডিও
Harmonium | হারমোনিয়াম
Flute | বাঁশি
Tabla | তবলা
Football | ফুটবল
Cricket bat | ক্রিকেট ব্যাট
Spinning top | লাটিম
Marbles | মার্বেল
Kite reel | নাটাই
Doll | পুতুল
Jigsaw puzzle | জিগস পাজল
Pencil | পেন্সিল
Eraser | ইরেজার
Ruler | স্কেল
Glue | আঠা
Stapler | স্ট্যাপলার
Notebook | খাতা
Map | মানচিত্র
Calendar | ক্যালেন্ডার
Newspaper | খবরের কাগজ
Money | টাকা
Passport | পাসপোর্ট
Lungi | লুঙ্গি
Saree | শাড়ি
Sunglasses | সানগ্লাস
Wristwatch | হাতঘড়ি
Wheelbarrow | ঠেলাগাড়ি`,
};
export const MORE = Object.fromEntries(Object.entries(TEXT).map(([pack, text]) => [pack, text.trim().split('\n').map((line) => line.split(' | '))]));
