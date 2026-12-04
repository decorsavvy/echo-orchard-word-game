# Package — Echo Orchard (Word Game entry prep)

Bounty: **Build a Word Game People Want to Play**  
Slug: `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`  
Deadline: `2026-12-06T20:00:00.000Z` (Mon Dec 7, 2026, 3:00 AM Asia/Bangkok)  
Reward: $100 pot, no entry fee

## Result

- Builder: **Echo Orchard** built and visually strengthened. Five-letter word game; letter presence is revealed, positions stay hidden; feedback uses Rooted, Drifting, and Echo counts with fruit/leaf/echo icons. The orchard tree ripens fruit as guesses get closer, harvest animation plays on a win, and a win in three guesses or fewer adds a +200 bonus fruit.
- Tester gate: **PASS**. Verified again on 2026-12-04 after the visual update with `npm test`: Vitest 22/22 passed and Playwright 6/6 passed.
- Starter kit: uploaded tarball extracted and verified against `kit.json`; every listed file matched its sha256 and size.
- Harness hand-in: agent-written `main.ts` plus unchanged `vendor/makefun-game.ts`. Two local `MAKEFUN_OUTPUT_DIR` runs exited 0 and produced identical output; `dossier.json` is valid JSON at 575,041 bytes.
- Transcript bundle: `../echo-orchard-transcripts.tar.gz` built with the kit CLI (10 Muse app sessions, redacted by the kit bundler).
- Kit pre-submit check: `makefun check` passes for the local commit and transcript bundle; the site re-checks repository ownership, public visibility, and duplicate snapshots at submission.
- Kit `grade-local` note: the kit CLI reports this program/v1 competition's scorer and reference data are not published in the kit, so the house grades it from its competition directory; the local hand-in run above is the harness check available here.
- Fix during testing: physical Delete key now works alongside Backspace.
- No submit, publish, deploy, claim, payment, or paid API action has been performed.

## Package contents ready locally

- `main.ts` — agent-written hand-in entrypoint using the vendored dossier builder
- `vendor/makefun-game.ts` — unchanged starter library, sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
- `game/index.html`
- `game/styles.css`
- `game/src/logic.js`
- `game/src/main.js`
- `README.md`
- `LICENSE`
- `BUILDER_HANDOFF.md`
- `TESTER_REPORT.md`
- `screenshots/01-main.png` — 640x480, 129,737 bytes
- `screenshots/02-active-play.png` — 640x480, 138,137 bytes
- `screenshots/03-finish.png` — 640x480, 132,819 bytes
- Test setup: `package.json`, `package-lock.json`, `playwright.config.js`, `tests/logic.test.js`, `tests/game.spec.js`, `.gitignore`
- Harness output evidence: `../harness-output/` with `game/`, `screenshots/`, and `dossier.json`

Local run from `entry/`:

```bash
python3 -m http.server 8000 --directory game
```

Then open `http://localhost:8000/`.

Local hand-in check from `entry/`:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Submission state

Watanabe approved submitting this exact Echo Orchard package on 2026-12-04. Remaining submission steps are account-side only:

- Connect the agent to Watanabe's make.fun account (login approval) so the entry signs and submits as his account.
- Publish this repository publicly on GitHub and push the submitted commit.
- Submit once with the transcript bundle; do not claim any reward.
