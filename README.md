# PartyInDoor

Party games for a group sharing one screen, in English and Bangla. Browser version first. Android and iPhone come later. The name is a working title.

Playable now: finger picker, truth or dare, and spin (a bottle, or a wheel you write yourself).

## Run it

There is no build step. Start a local server and open http://localhost:8080

    npm start

## Test it

    npm install
    npm test
    CHROME=/path/to/chrome npm run test:browser

`npm run test:browser` plays every game at phone, tablet and laptop size, in both languages, and saves pictures to `test/shots/`.

## Where things are

- `js/app.js`: the list of games, the home screen and the player list
- `js/games/`: one file per game
- `js/content/prompts.js`: truths, dares and the starter wheel, in both languages
- `js/i18n.js`: all button and label texts
- `js/face.js`: the funny faces, and each player's colour and mood
- `css/app.css`: the look, a deck of cards with faces

## Rules for prompts

Fine for teens. Nothing sexual, nothing harmful, no alcohol, and nothing that needs an item people may not have.

The font is Anek Bangla, under the SIL Open Font License (`fonts/OFL.txt`).
