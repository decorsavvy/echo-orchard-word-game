# Echo Orchard

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/decorsavvy/echo-orchard-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/decorsavvy/echo-orchard-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Echo Orchard is a small original word game built for the make.fun bounty **Build a Word Game People Want to Play** (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

Deadline: `2026-12-06T20:00:00.000Z`  
Reward: $100 pot, no entry fee

## The wordplay twist

Most word-guessing games reveal letter positions. Echo Orchard does not.

The game lights letters that are in the hidden word, but it never tells you where they belong. Each guess returns three counts:

- **Rooted**: letters already in the exact position.
- **Drifting**: letters in the word but in the wrong position.
- **Echo**: how many vowel/consonant pattern positions match the hidden word.

You first find the letters, then arrange them by deduction: rooted counts tell you how many placements are already right, drifting counts tell you how many known letters still need moving, and the echo pattern gives a sound-shape clue. The orchard tree ripens fruit as guesses get closer, and a win in three guesses or fewer harvests a bonus fruit.

## Rules

- Guess the hidden five-letter orchard word in seven tries.
- Every guess must be in the built-in word list.
- Invalid words do not consume a guess.
- The keyboard marks letters as **in word** or **not in word**.
- The game never reveals letter positions directly.
- Win by entering the exact hidden word before guesses run out.
- After two guesses, the Hint button reveals the hidden word's vowel pattern (`V` = vowel, `C` = consonant). Using the hint costs 150 points.
- Win in three guesses or fewer to harvest a bonus fruit worth +200 points.

## Controls

- Type letters on a physical keyboard, or click the on-screen keyboard.
- Press **Enter** to submit a guess.
- Press **Backspace** or **Delete** to remove a letter.
- Click **Hint** after two guesses to reveal the echo pattern.
- Click **New Game** or **Play again** to start a new round.

## Run instructions

From this `entry/` directory:

```bash
python3 -m http.server 8000 --directory game
```

Then open:

```text
http://localhost:8000/
```

The game is static HTML/CSS/JS with no build step. It makes no network requests during play; all scripts and styles are local files under `game/`.

## Files

- `game/index.html` — game page and visible rules/controls/twist.
- `game/styles.css` — original CSS art and layout.
- `game/src/logic.js` — unit-testable game logic and word lists.
- `game/src/main.js` — browser UI wiring.
- `LICENSE` — MIT license.
- `BUILDER_HANDOFF.md` — Builder Agent handoff for Tester/package.

## Acceptance criteria checklist

- [x] One small, complete, original word game playable start to finish in desktop Chrome.
- [x] Static files under `game/` with no build step; `game/index.html` opens from a static HTTP server.
- [x] Keyboard and mouse play.
- [x] No network requests during play; loaded scripts/styles are local under `game/`.
- [x] The game screen shows rules, controls, and the wordplay twist.
- [x] Fresh twist: letter presence is revealed, positions are hidden, and feedback uses Rooted / Drifting / Echo counts.
- [x] Clear rules and readable feedback after every valid guess.
- [x] Original name, words, layout, and CSS art; no copied commercial game names, art, music, or levels.
- [x] `LICENSE` at repository root.
- [x] `main.ts` at repository root — starter hand-in installed and verified.
- [x] `vendor/makefun-game.ts` unchanged starter library — hash verified against the kit manifest.
- [x] `screenshots/` — three game screenshots captured for the package.
- [ ] Redacted transcript bundle — package step pending; do not create transcripts in Builder scope.

## Handoff notes for Tester

- Unit-test `game/src/logic.js`: normalization, valid-word checks, duplicate-aware scoring, keyboard state updates, hint gating, win/loss transitions, and score calculation.
- UI-test the main controls: type letters, click on-screen letters, Enter, Delete/Backspace, Hint, New Game, and Play again.
- Screenshot states to capture later: main screen with rules/controls/twist, active play after a guess, and finish state after win or loss.
- Do not treat this build as submission-ready until `code-test` reports PASS and Watanabe gives explicit submission approval.
