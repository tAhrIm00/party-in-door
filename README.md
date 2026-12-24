# PartyInDoor

Party games for a group sharing one screen, in English and Bangla. Browser version first. Android and iPhone come later. The name is a working title.

Playable now: finger picker, truth or dare, charades, reverse charades, forbidden words, guess the movie, random word, spin (a bottle, or a wheel you write yourself), imposter, odd question out, number on your head, secret mission, and find the killer (wink murder or mafia). Each game keeps its own points, except random word.

## Run it

There is no build step. Start a local server and open http://localhost:8080

    npm start

## Test it

    npm install
    npm test
    CHROME=/path/to/chrome npm run test:browser

`npm run test:browser` plays every game at phone, tablet and laptop size, in both languages, and saves pictures to `test/shots/`.

## Rooms

Truth or dare, imposter, odd question out, number on your head, secret mission and find the killer can also be played with everybody on their own phone. The phones find each other through a Firebase Realtime Database, so they need the internet, not the same Wi-Fi.

- `js/room/engine.js`: the rules of each room game. They run on the host's phone
- `js/room/link.js`: everything that talks to Firebase. `js/room/config.js` holds the project's web config, and rooms are hidden while it is `null`
- `js/room/room.js`: making and joining a room, the lobby, and a new host when the old one drops out
- `js/room/views.js`: what each phone shows
- `database.rules.json`: who may read and write what. Paste it into the Rules tab of the database after every change

To test rooms, start the emulators in one terminal and point the browser test at a copy of the `firebase` package:

    npx firebase-tools emulators:start --project demo-party --only auth,database
    FIREBASE=node_modules/firebase ONLY=roomGames CHROME=/path/to/chrome npm run test:browser

## Where things are

- `js/app.js`: the list of games, the home screen and the player list
- `js/games/`: one file per game. `round.js` runs the three timed word games
- `js/content/words.js`, `forbidden.js`, `movies.js`: the word packs, banned words and emoji film clues
- `js/packs.js`: choosing packs and dealing from them
- `js/secret.js`: passing one phone around so each player sees a private card. `js/games/odd.js` runs imposter and odd question out
- `js/ways.js`: choosing between two ways to play a game
- `js/scores.js`: points and the winner screen
- `js/tilt.js`: nodding for got it or pass when charades is played with the phone on a forehead. Browsers block this inside another site's frame, so the buttons always work too
- `js/content/prompts.js`: truths, dares and the starter wheel, in both languages
- `js/i18n.js`: all button and label texts
- `js/emoji.js`: the emojis, and each player's colour and emoji
- `css/app.css`: the card deck style

## Rules for the look

Emojis stand for people only. Objects such as cards, the bottle and the wheel have none. The film clues are the one exception, because the emojis are the puzzle.

## Rules for prompts

Fine for teens. Nothing sexual, nothing harmful, no alcohol, and nothing that needs an item people may not have.

The font is Anek Bangla, under the SIL Open Font License (`fonts/OFL.txt`).
