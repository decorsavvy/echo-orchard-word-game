# Builder Handoff — Word Game

Bounty: **Build a Word Game People Want to Play**  
Slug: `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`  
Deadline: `2026-12-06T20:00:00.000Z`  
Reward: $100 pot, no entry fee  
Builder status: minimal working game built; not submission-ready until Tester PASS and Watanabe approval.

## Game concept

**Echo Orchard** is an original five-letter word game. The twist is that the game reveals which letters are in the hidden word, but never reveals their positions. Each valid guess returns:

- **Rooted**: letters in the exact position.
- **Drifting**: letters in the word but in the wrong position.
- **Echo**: vowel/consonant pattern matches out of five.

The player wins by finding the exact word within seven guesses. The main screen shows the rules, controls, twist, current guess, guess history, keyboard state, hint state, and finish panel.

## Files created

- `game/index.html`
- `game/styles.css`
- `game/src/logic.js`
- `game/src/main.js`
- `README.md`
- `LICENSE`
- `BUILDER_HANDOFF.md`

## Run instructions

From this `entry/` directory:

```bash
python3 -m http.server 8000 --directory game
```

Open:

```text
http://localhost:8000/
```

## Acceptance criteria checklist

- [x] One small, complete, original word game playable start to finish in desktop Chrome.
- [x] Static files under `game/` with no build step.
- [x] `game/index.html` opens from a static HTTP server.
- [x] Keyboard and mouse play.
- [x] No network requests during play; scripts/styles are local under `game/`.
- [x] Game screen shows rules, controls, and wordplay twist.
- [x] Fresh twist: positions stay hidden; feedback uses Rooted / Drifting / Echo.
- [x] Readable feedback after every valid guess and clear invalid-word feedback.
- [x] Original idea, name, words, layout, and CSS art.
- [x] `LICENSE` at root.
- [ ] `main.ts` at root — pending starter verification/download.
- [ ] `vendor/makefun-game.ts` unchanged starter library — pending starter download.
- [ ] `screenshots/` — Tester/package step to capture.
- [ ] Public GitHub repo publication — later approval-gated step; Builder did not publish.
- [ ] Redacted transcript bundle — package pending; Builder did not create transcripts.

## Build smoke result

Builder ran only a basic syntax/build smoke check, not the Tester gate:

- `node --check game/src/logic.js` — passed.
- `node --check game/src/main.js` — passed.
- External reference scan of `game/` for remote URLs, CSS imports, fetch/XHR/WebSocket patterns — no matches.

Build failures: **0**

This is not a test PASS. Tester must still run the `code-test` gate.

## Starter hand-in status

The public kit manifest was readable through the approved read tool:

- Manifest: `https://make.fun/api/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kit`
- Tarball: `https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kit`

Manifest entries observed:

- `starter/main.ts` — sha256 `a49a31dd51632fd11417659de17355afb52473c166ec58c2e3d4ce955aadf14e`, size 9972.
- `starter/vendor/makefun-game.ts` — sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`, size 56282.

The tarball source was not accessible as extractable text through the approved read tool, so Builder did **not** fabricate `vendor/makefun-game.ts` or `main.ts`. Package step must download/verify the starter unchanged, adapt `starter/main.ts`, and confirm the grader contract:

- Grader runs `node /bot/main.ts` with repo read-only at `/bot`.
- Writable output is `/output`; `MAKEFUN_OUTPUT_DIR` stands in outside the grader.
- No network, 10-second limit, deterministic exit 0.
- `main.ts` copies `game/` and `screenshots/` to output and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Pending for Tester/package

- Tester: run Vitest logic tests for `game/src/logic.js` and Playwright UI tests for typing/clicking, Enter, Delete/Backspace, Hint, New Game, Play again, win state, and loss state.
- Tester/package: capture 3–4 screenshots at most 256 KiB and 1280x480 if required by the final gate: main screen, rules/controls/twist, active play, and finish state.
- Package: add verified starter `vendor/makefun-game.ts` unchanged and adapted root `main.ts`.
- Package: prepare redacted transcript bundle later.
- Package: publish public GitHub repo only after Watanabe approval.
- Submitter: do not submit unless Tester reports PASS and Watanabe explicitly says YES to the exact package.
