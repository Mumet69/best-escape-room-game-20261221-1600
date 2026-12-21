# The Drowned Hour — Escape the Sunken Observatory

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Mumet69/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Mumet69/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

An original point-and-click escape room for the
[make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).
The tide sealed keeper E.V.'s observatory at 11:47. One room in a single frame,
three locks — a keypad, a padlock, and the tide dials — and every clue hidden
in plain sight.

## The chain

- A screwdriver buried in the plant pot opens the vent; the vent hides a drawer key.
- The desk drawer holds dry matches and a torn note; the matches light the lantern.
- Lantern light wakes coloured rings around numerals in the mural; the bookshelf's
  bright spines put the colours in order — that is the keypad code.
- The note sets the keeper's clock to the drowned hour; its belly gives up the iron
  door key for the padlock.
- Last, the mural's frieze turns the tide dials: moon, star, wave.

## Play

Static files, no build step, no network. Serve `game/` with any static server
and open `index.html` in a desktop browser:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Mouse or touch to inspect and use objects; Tab + Enter for keyboard play;
digits type on the keypad; arrows turn the clock and dials; H asks for a hint
(only after 45 seconds without progress), P pauses, M toggles the synthesised
rain-and-clunk soundscape, R restarts. Pick an 8, 10 or 14 minute tide.

## Layout

- `game/index.html` — the page shell
- `game/src/state.js` — the puzzle chain, inventory, objectives, hints
- `game/src/room.js` — paints the observatory in one frame
- `game/src/panels.js` — close-ups: mural, shelf, note, keypad, clock, dials
- `game/src/hud.js` — timer, score, locks, inventory, menus, debrief
- `game/src/audio.js` — every sound synthesised live, no audio files
- `game/src/art.js` — painting helpers and the hand-drawn icon set
- `game/src/main.js` — boot, input routing, and the escape itself
- `main.ts` — hands the game in: copies `game/` and `screenshots/`, writes `dossier.json`
- `screenshots/` — real renders of the game in Chromium

MIT licensed. All art, names, clues and sounds are original to this entry.
