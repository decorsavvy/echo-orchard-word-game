// Echo Orchard browser UI.
// The DOM layer stays thin: all scoring rules live in logic.js.

import {
  BONUS_FRUIT_POINTS,
  WORD_LENGTH,
  applyGuess,
  calculateOrchardProgress,
  calculateScore,
  createGame,
  hasBonusFruit,
  normalizeGuess,
  useHint,
  vowelSkeleton,
} from "./logic.js";

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

let state = createGame();
let currentGuess = "";
let message = "Find the hidden orchard word in seven guesses.";

const currentTiles = document.querySelector("#currentTiles");
const historyList = document.querySelector("#historyList");
const messageBox = document.querySelector("#messageBox");
const statusLine = document.querySelector("#statusLine");
const keyboard = document.querySelector("#keyboard");
const finishPanel = document.querySelector("#finishPanel");
const finishTitle = document.querySelector("#finishTitle");
const finishText = document.querySelector("#finishText");
const hintText = document.querySelector("#hintText");
const orchardVisual = document.querySelector("#orchardVisual");
const orchardText = document.querySelector("#orchardText");

function renderCurrentTiles() {
  currentTiles.innerHTML = "";
  for (let index = 0; index < WORD_LENGTH; index += 1) {
    const tile = document.createElement("div");
    tile.className = "tile current";
    tile.textContent = currentGuess[index] ?? "";
    tile.setAttribute("aria-label", currentGuess[index] ? `Letter ${currentGuess[index]}` : "Empty letter slot");
    currentTiles.appendChild(tile);
  }
}

function renderHistory() {
  historyList.innerHTML = "";
  if (state.guesses.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-history";
    empty.textContent = "No guesses yet. Type a word or tap the keyboard.";
    historyList.appendChild(empty);
    return;
  }

  for (const feedback of state.guesses) {
    const row = document.createElement("div");
    row.className = "history-row";

    const letters = document.createElement("div");
    letters.className = "history-letters";
    for (const letter of feedback.guess) {
      const tile = document.createElement("span");
      tile.className = "mini-tile";
      if (feedback.presentLetters.includes(letter)) tile.classList.add("present");
      if (feedback.absentLetters.includes(letter)) tile.classList.add("absent");
      tile.textContent = letter;
      letters.appendChild(tile);
    }

    const chips = document.createElement("div");
    chips.className = "chips";
    chips.innerHTML = `
      <span><i class="feedback-icon icon-rooted" aria-hidden="true"></i>Rooted ${feedback.exactCount}</span>
      <span><i class="feedback-icon icon-drifting" aria-hidden="true"></i>Drifting ${feedback.presentElsewhereCount}</span>
      <span><i class="feedback-icon icon-echo" aria-hidden="true"></i>Echo ${feedback.echoMatches}/5</span>
    `;

    row.append(letters, chips);
    historyList.appendChild(row);
  }
}

function renderKeyboard() {
  keyboard.innerHTML = "";
  for (const rowText of KEY_ROWS) {
    const row = document.createElement("div");
    row.className = "key-row";
    for (const letter of rowText) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "key";
      button.textContent = letter;
      button.dataset.letter = letter;
      const keyState = state.keyboard[letter];
      if (keyState) button.classList.add(keyState);
      button.disabled = state.status !== "playing";
      button.addEventListener("click", () => addLetter(letter));
      row.appendChild(button);
    }
    keyboard.appendChild(row);
  }
}

function renderOrchard() {
  const stage = calculateOrchardProgress(state);
  orchardVisual.dataset.stage = String(stage);
  orchardVisual.classList.toggle("harvested", state.status === "won");
  orchardVisual.querySelectorAll(".fruit").forEach((fruit, index) => {
    fruit.classList.toggle("ripe", index < stage);
  });

  orchardText.textContent =
    state.status === "won"
      ? hasBonusFruit(state)
        ? `Harvest complete: bonus fruit +${BONUS_FRUIT_POINTS}.`
        : "Harvest complete: the orchard is ripe."
      : stage === 0
        ? "Orchard: buds are waiting for a closer guess."
        : `Orchard: ${stage}/5 fruit ripening as your guesses get closer.`;
}

function renderFinish() {
  if (state.status === "playing") {
    finishPanel.hidden = true;
    return;
  }

  const score = calculateScore(state);
  const bonusText = hasBonusFruit(state) ? ` Bonus fruit +${BONUS_FRUIT_POINTS}.` : "";
  finishPanel.hidden = false;
  finishTitle.textContent = state.status === "won" ? "Orchard solved" : "The echo fades";
  finishText.textContent =
    state.status === "won"
      ? `The word was ${state.target}. You solved it in ${state.guesses.length} guess${state.guesses.length === 1 ? "" : "es"}. Score: ${score}.${bonusText}`
      : `The word was ${state.target}. Score: ${score}. Try a new orchard word.`;
}

function render() {
  renderCurrentTiles();
  renderHistory();
  renderKeyboard();
  renderOrchard();
  renderFinish();

  const guessesLeft = state.maxGuesses - state.guesses.length;
  statusLine.textContent =
    state.status === "playing"
      ? `${guessesLeft} guess${guessesLeft === 1 ? "" : "es"} left · ${state.guesses.length}/${state.maxGuesses} used`
      : state.status === "won"
        ? "Round complete: solved"
        : "Round complete: out of guesses";

  messageBox.textContent = message;
  hintText.textContent = state.hintUsed
    ? `Echo hint revealed: ${vowelSkeleton(state.target)} (V = vowel, C = consonant).`
    : "Echo hint unlocks after two guesses.";
}

function addLetter(letter) {
  if (state.status !== "playing") return;
  if (currentGuess.length >= WORD_LENGTH) return;
  currentGuess = normalizeGuess(`${currentGuess}${letter}`);
  renderCurrentTiles();
}

function removeLetter() {
  if (state.status !== "playing") return;
  currentGuess = currentGuess.slice(0, -1);
  renderCurrentTiles();
}

function submitGuess() {
  const result = applyGuess(state, currentGuess);
  state = result.state;
  message = result.message;
  if (result.ok) currentGuess = "";
  render();
}

function requestHint() {
  const result = useHint(state);
  state = result.state;
  message = result.message;
  render();
}

function newGame() {
  state = createGame();
  currentGuess = "";
  message = "New orchard word planted. Find it in seven guesses.";
  render();
}

document.querySelector("#enterButton").addEventListener("click", submitGuess);
document.querySelector("#deleteButton").addEventListener("click", removeLetter);
document.querySelector("#hintButton").addEventListener("click", requestHint);
document.querySelector("#newGameButton").addEventListener("click", newGame);
document.querySelector("#playAgainButton").addEventListener("click", newGame);

window.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === "Enter") {
    submitGuess();
  } else if (event.key === "Backspace" || event.key === "Delete") {
    removeLetter();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    addLetter(event.key.toUpperCase());
  }
});

render();
