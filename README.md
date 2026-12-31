# Aage Peeche Ludo

A Ludo game for Android where tokens can move **forward or backward**, for 2 to 10 players on one phone. It works fully offline and asks for no internet permission.

<img src="docs/board-10.png" width="420" alt="Round Ludo board for 10 players">

## What is different

- **Backward moves.** Use the die roll to go forward, or go back and cut a token behind you.
- **Up to 10 players.** Four or fewer play on the classic square board. Five or more play on a round board, and every arm has the same number of cells as the classic one.
- **Computer players** for any seat, and a quick mode with 2 tokens each.

## Rules

- A 6 brings a token out. With 5 or more players, a 1 does too.
- A cut token always goes straight home, on every board.
- Star cells, and two tokens of one player on the same cell, are safe.
- A 6, a cut or a token reaching the goal gives another turn. Three 6s in a row lose the turn.
- The goal needs an exact roll.
- With 5 or more players, each player gets 5 backward moves, and the game ends after 3 winners.

## Code

| File | What it does |
|---|---|
| `web/rules.js` | All the rules and the computer player, with no screen code |
| `web/game.js` | Board drawing, touch, animation, sound and turn order |
| `web/index.html` | Menu, buttons and styles |
| `app/` | The small Android app that opens `web/` in a WebView |
| `test.js` | Plays thousands of games and checks the rules after every move |
| `ui.py` | Plays the game in a phone-sized browser |

To try it, open `web/index.html` in a browser.

## Test and build

```bash
node test.js
```

```bash
sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk && bash build.sh
```

The build makes its own signing key on the first run. Keep `ludo.keystore` and `keypass.txt` private and backed up, because updates need the same key.

## Status

Playing with friends online is planned and not built yet.

Made by Kanak Prabhakar
