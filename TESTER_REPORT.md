# Tester Report — Echo Orchard (Word Game drill)

Gate result: **PASS** (game test gate only — see remaining package gaps below)

- Tester Agent, `code-test` only. No submit, publish, deploy, claim, or payment was performed.
- Bounty: Build a Word Game People Want to Play (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`)
- Build under test: `game/` (Echo Orchard), served locally as static files.
- Test date: 2026-12-03.

## Test setup

No Vitest/Playwright setup existed, so the minimal free test setup was added under `entry/` for the gate:

- `package.json` + `package-lock.json` — scripts `test:unit`, `test:e2e`, `test`, `serve`; devDependencies `vitest` ^5.1.2 and `@playwright/test` ^1.65.2.
- `tests/logic.test.js` — Vitest unit tests for `game/src/logic.js`.
- `tests/game.spec.js` — Playwright UI tests.
- `playwright.config.js` — serves `game/` via `python3 -m http.server 4173 --directory game`; viewport 1280×960 at 0.5 scale so screenshots are 640×480.
- `.gitignore` — excludes `node_modules/`, `test-results/`, `playwright-report/`.
- Chromium headless shell installed via Playwright (free tooling only; no new repos added).

`game/` remains static and dependency-free: no test code or packages are loaded by the game. An external-reference scan of `game/` (remote URLs, `fetch`, XHR, WebSocket, CSS imports, `node_modules`) found no matches.

For deterministic win/loss UI tests, the test page pins `Math.random` to 0 via Playwright `addInitScript`, so `pickTarget` returns `APPLE`. No test or cheat hooks were added to `game/`.

## Commands run

```bash
npm install -D vitest @playwright/test
npx playwright install chromium
npm run test:unit
npm run test:e2e
npm test            # final full rerun after fixes
```

## Test evidence

### Vitest — 21 passed

`tests/logic.test.js` covers:

- Normalization: uppercasing, stripping non-letters, five-letter truncation, empty/null input.
- Valid-word checks: built-in list, case-insensitivity, unknown/short rejection, custom list.
- Vowel skeleton: `APPLE → VCCCV`, `CRANE → CCVCV`.
- Duplicate-aware scoring: `APPLE/PAPAL` → Rooted 1, Drifting 3; `SEEDS/ESSES` → Rooted 1, Drifting 3 (extra copies do not double-count); absent-letter and Echo counts verified.
- Invalid guesses do not consume a guess; valid guesses update keyboard present/absent state; a present letter stays present across later guesses.
- Win transition (including win on the final guess), loss transition, and refusal of guesses after the round ends.
- Hint gating: blocked before two guesses, reveals `VCCCV` after two, second use refused.
- Score: 1000 for a first-guess win, 800 for three guesses, 650 with hint, 0 on loss, null while playing.
- `pickTarget` bounds for random values 0, 0.999, and 1.

### Playwright — 6 passed

`tests/game.spec.js` covers:

1. Main screen: title, Rules, Controls, and The twist panels visible; fresh board shows "7 guesses left · 0/7 used", empty history, hidden finish panel.
2. Physical typing fills tiles; Backspace and Delete remove letters; Enter submits CRANE and shows "Rooted 1 · Drifting 1" feedback and "6 guesses left · 1/7 used"; invalid word ZZZZZ shows "not in the orchard word list" without consuming a guess; on-screen Delete button clears it.
3. On-screen keyboard clicks enter CRANE; keyboard marks A/E present and C/R/N absent; Hint is refused before two guesses and reveals `VCCCV` after two; New Game resets board, history, and hint text.
4. Win state: entering APPLE shows "Orchard solved", "The word was APPLE", "Score: 1000", and Play again restarts to a fresh board.
5. Loss state: seven wrong guesses show "The echo fades", "The word was APPLE", "Score: 0", "Round complete: out of guesses", and disabled letter keys.
6. Network: every request during load and play went to the local static server (`http://127.0.0.1:4173/`); no external requests.

## Screenshots

All screenshots are 640×480 PNG, within the 1280×480 and 256 KiB limits.

| File | Size | What it shows |
| --- | ---: | --- |
| `screenshots/01-main.png` | 121,280 bytes | Fresh main screen: Echo Orchard title, Rules/Controls/The twist panel, five empty guess tiles, "7 guesses left · 0/7 used", empty guess history, full on-screen keyboard with Enter/Delete/Hint/New Game, and "Echo hint unlocks after two guesses." |
| `screenshots/02-active-play.png` | 126,170 bytes | Active play after two guesses and Hint: history rows CRANE (A and E lit green; C, R, N grey; chips Rooted 1 · Drifting 1 · Echo 3/5) and BERRY (E lit; B, R, Y grey; Rooted 0 · Drifting 1 · Echo 2/5), keyboard letters A/E green and B/C/N/R/Y grey, status "5 guesses left · 2/7 used", and the revealed hint "VCCCV (V = vowel, C = consonant)". |
| `screenshots/03-finish.png` | 125,766 bytes | Finish state after winning: APPLE row fully lit green with Rooted 5 · Drifting 0 · Echo 5/5, message "You found APPLE. The orchard echoes back.", status "Round complete: solved", finish panel "Orchard solved — The word was APPLE. You solved it in 1 guess. Score: 1000." with a Play again button, and keyboard A/P/L/E lit green. |

What changed after clicks: typing and keyboard clicks filled the current tiles; Enter moved each guess into history with Rooted/Drifting/Echo chips and updated keyboard colors and the guesses-left counter; Delete/Backspace removed letters; Hint changed the message and hint line to the revealed pattern; the winning Enter opened the finish panel; Play again and New Game each returned the board to the fresh 01-main state.

## Fixes made during testing

1. **Test setup scoping (test tooling):** the first `npm run test:unit` let Vitest collect the Playwright spec file, which failed to load under Vitest. Fixed by scoping the script to `vitest run tests/logic.test.js`. All 21 logic tests passed before and after.
2. **Game bug — physical Delete key ignored:** the UI test showed pressing Delete left the guess unchanged (`CRANX` stayed `CRANX`), although the README promises "Press Backspace or Delete". Fixed `game/src/main.js` keydown handling to accept both `Backspace` and `Delete`. The failed test and the full suite (Vitest + Playwright) were rerun and passed.

No other game errors were found. No fix required changes outside the test scope.

## Acceptance criteria check

- Small complete original word game playable start to finish in desktop Chrome (Chromium headless): **verified** — win and loss flows complete.
- Static `game/index.html` from a local server: **verified**.
- Keyboard and mouse: **verified** — physical typing, Enter, Backspace, Delete, on-screen keys, and buttons.
- No network during play: **verified** — local-only request test plus external-reference scan.
- Rules/controls/twist visible: **verified** on the main screen and in `01-main.png`.
- Readable feedback: **verified** — Rooted/Drifting/Echo chips, message box, keyboard colors, invalid-word message.
- Win/loss states: **verified**.
- Hint after two guesses: **verified** — gated before two guesses, reveals pattern after.
- New Game / Play again: **verified** — both reset to a fresh round.

## Remaining gaps (package completeness, not the game test gate)

The game test gate is PASS, but the submission package is not complete:

- Redacted transcript bundle — pending package step.
- Public GitHub repo publication and submitted commit SHA — approval-gated; not done.
- Demo link — none; creating one needs publish/deploy approval.
- Approved make.fun submit route/account setup — not verified.

PASS here means the game passed the `code-test` gate. It does not by itself make the entry submission-ready: submission still requires the completed package and Watanabe's explicit YES to the exact package.

## Harness hand-in update — 2026-12-04

- Uploaded kit tarball extracted under `../kit/`; every file listed in `kit.json` matched its sha256 and size.
- `starter/vendor/makefun-game.ts` copied unchanged to `vendor/makefun-game.ts` (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`).
- `starter/main.ts` installed at entry root as `main.ts` (sha256 `a49a31dd51632fd11417659de17355afb52473c166ec58c2e3d4ce955aadf14e`).
- Two local hand-in runs with `MAKEFUN_OUTPUT_DIR` exited 0 within the 10-second check and produced identical output trees.
- `dossier.json` parsed as valid JSON and is 531,044 bytes.
- Full local suite rerun after hand-in install: Vitest 21/21 passed and Playwright 6/6 passed.
- Kit `grade-local` could not grade this kit locally: the CLI reports the program/v1 scorer and reference data are not published in the kit, so the house grades it from its competition directory.

## Visual strengthening update — 2026-12-04

- Added an orchard tree visual whose fruit ripens from 0/5 to 5/5 as guesses get closer, with a harvest basket and harvest animation on a win.
- Rooted, Drifting, and Echo feedback now uses fruit, leaf, and echo-ring icons in the guide and history chips.
- Added a bonus-fruit twist: winning in three guesses or fewer adds +200 points.
- Retest after the update: Vitest 22/22 passed and Playwright 6/6 passed.
- Harness hand-in rerun: two local runs exited 0 with identical output; `dossier.json` is valid JSON at 575,041 bytes.
- Screenshots refreshed by Playwright: `01-main.png` 129,737 bytes, `02-active-play.png` 138,137 bytes, `03-finish.png` 132,819 bytes, all 640×480 PNG.
