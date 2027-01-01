# PartyInDoor

Party games for a group sharing one screen, in English and Bangla. Browser version first. Android and iPhone come later. The name is a working title.

All 17 games are in, and each one works on one shared phone or in a room where everybody uses their own phone. The players choose how many points win (`js/goal.js`).

- One player at a time, the others wait: truth or dare, charades, reverse charades, forbidden words, spin
- One player starts, then everybody answers: guess the spectrum, two truths and a lie
- Everybody at once: imposter, odd question out, number on your head, secret mission, find the killer, guess the movie, guess the sound, never have I ever, finger picker, random word

## Run it

There is no build step. Start a local server and open http://localhost:8080

    npm start

## Test it

    npm install
    npm test
    CHROME=/path/to/chrome npm run test:browser

`npm run test:browser` plays every game at phone, tablet and laptop size, in both languages, and saves pictures to `test/shots/`.

## Rooms

The phones in a room find each other through a Firebase Realtime Database, so they need the internet, not the same Wi-Fi.

- `js/room/engine.js`: the core and the first six games' rules. `rules-turns.js` and `rules-all.js` have the other eleven. They run on the host's phone
- `js/room/link.js`: everything that talks to Firebase. `js/room/config.js` holds the project's web config, and rooms are hidden while it is `null`
- `js/room/room.js`: making and joining a room, the lobby, and a new host when the old one drops out
- `js/room/views.js`, `views-turns.js` and `views-all.js`: what each phone shows
- `database.rules.json`: who may read and write what. Paste it into the Rules tab of the database after every change

To test rooms, start the emulators in one terminal and point the browser test at a copy of the `firebase` package:

    npx firebase-tools emulators:start --project demo-party --only auth,database
    FIREBASE=node_modules/firebase ONLY=roomGames CHROME=/path/to/chrome npm run test:browser

## Where things are

- `js/app.js`: the list of games, the home screen and the player list
- `js/games/`: one file per game. `round.js` runs the three timed word games
- `js/content/words.js`, `more-words.js`, `new-packs.js` (Bangla memes, online stars, sayings and more), `forbidden.js`, `movies.js`: the word packs, banned words and emoji film clues
- `js/packs.js`: choosing packs and dealing from them
- `js/secret.js`: passing one phone around so each player sees a private card. `js/games/odd.js` runs imposter and odd question out
- `js/ways.js`: choosing between two ways to play a game
- `js/scores.js`: points and the winner screen
- `js/tilt.js`: nodding for got it or pass when charades is played with the phone on a forehead. Browsers block this inside another site's frame, so the buttons always work too
- `js/content/prompts.js`, `bold.js`: truths, dares and the starter wheel, in both languages. Cards marked bold only come up in truth or dare
- `js/i18n.js`: all button and label texts
- `js/emoji.js`: the emojis, and each player's colour and emoji
- `css/app.css`: the card deck style

## New content

- Saved content is in `js/content/`, one list per game, each line in English and Bangla. To add something, add a line. There are no Bangla films anywhere, also not in the live content. `npm test` finds repeats and missing translations. Seasonal and trending words go in the `trending` pack of `words.js`.
- Nothing repeats until the rest of its list was used: `js/seen.js` remembers on the phone what was dealt, games that use the same words share that memory, and in a room it moves along when another phone takes over.
- In a room a vote starts when everybody taps "I'm ready to vote". The host can only go on without somebody once more than half are ready.
- Live content comes from `functions/api/fresh.js`, which runs on Cloudflare. Every six hours it reads what is popular on Wikipedia (names from Wikidata, CC0) and asks a free AI (Gemma 4 on Workers AI) for new truths, dares, missions and never have I ever lines. `js/fresh.js` mixes them into the games. It sends nothing about the players.
- AI lines pass a word filter for unsafe topics, but nobody reads them first.
- On the free plan the AI stops at 10,000 neurons a day and costs nothing. The games then use the saved content.

## Rules for the look

Emojis stand for people only. Objects such as cards, the bottle and the wheel have none. The film clues are the one exception, because the emojis are the puzzle.

## Rules for prompts

Fine for teens. Nothing sexual, nothing harmful, no alcohol, and nothing that needs an item people may not have.

The font is Anek Bangla, under the SIL Open Font License (`fonts/OFL.txt`).
