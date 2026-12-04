// Tester Agent (code-test) UI tests for Echo Orchard.
// Math.random is pinned to 0 in the test page only, so pickTarget returns
// TARGET_WORDS[0] ("APPLE") and win/loss flows are deterministic.
// No test hooks were added to game/.

import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/");
});

async function currentTilesText(page) {
  const tiles = page.locator("#currentTiles .tile");
  const letters = await tiles.allTextContents();
  return letters.join("");
}

test("main screen shows rules, controls, twist, and a fresh board", async ({ page }) => {
  await expect(page).toHaveTitle("Echo Orchard");
  await expect(page.getByRole("heading", { name: "Echo Orchard" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rules" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Controls" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The twist" })).toBeVisible();
  await expect(page.locator("#statusLine")).toHaveText("7 guesses left · 0/7 used");
  await expect(page.locator("#orchardVisual")).toHaveAttribute("data-stage", "0");
  await expect(page.locator("#orchardText")).toContainText("buds are waiting");
  await expect(page.locator("#historyList")).toContainText("No guesses yet");
  await expect(page.locator("#finishPanel")).toBeHidden();

  await page.screenshot({ path: "screenshots/01-main.png" });
});

test("physical typing, Backspace, Delete, Enter feedback, and invalid words", async ({ page }) => {
  await page.keyboard.type("CRANX");
  expect(await currentTilesText(page)).toBe("CRANX");

  await page.keyboard.press("Backspace");
  expect(await currentTilesText(page)).toBe("CRAN");

  await page.keyboard.type("X");
  await page.keyboard.press("Delete");
  expect(await currentTilesText(page)).toBe("CRAN");

  await page.keyboard.type("E");
  await page.keyboard.press("Enter");

  await expect(page.locator("#historyList .history-row")).toHaveCount(1);
  await expect(page.locator("#historyList")).toContainText("CRANE");
  await expect(page.locator("#messageBox")).toContainText("Rooted 1");
  await expect(page.locator("#messageBox")).toContainText("Drifting 1");
  await expect(page.locator("#historyList .icon-rooted")).toHaveCount(1);
  await expect(page.locator("#historyList .icon-drifting")).toHaveCount(1);
  await expect(page.locator("#historyList .icon-echo")).toHaveCount(1);
  await expect(page.locator("#orchardVisual")).toHaveAttribute("data-stage", "2");
  await expect(page.locator("#orchardVisual .fruit.ripe")).toHaveCount(2);
  await expect(page.locator("#statusLine")).toHaveText("6 guesses left · 1/7 used");
  expect(await currentTilesText(page)).toBe("");

  // Invalid words show feedback and do not consume a guess.
  await page.keyboard.type("ZZZZZ");
  await page.keyboard.press("Enter");
  await expect(page.locator("#messageBox")).toContainText("not in the orchard word list");
  await expect(page.locator("#statusLine")).toHaveText("6 guesses left · 1/7 used");
  await expect(page.locator("#historyList .history-row")).toHaveCount(1);

  // On-screen Delete button clears the rejected guess.
  for (let i = 0; i < 5; i += 1) {
    await page.getByRole("button", { name: "Delete" }).click();
  }
  expect(await currentTilesText(page)).toBe("");
});

test("on-screen keyboard, hint gating, and New Game", async ({ page }) => {
  // Hint is locked before two guesses.
  await page.getByRole("button", { name: "Hint" }).click();
  await expect(page.locator("#messageBox")).toContainText("Make two guesses before using the echo hint");

  for (const letter of "CRANE") {
    await page.locator(`.key[data-letter="${letter}"]`).click();
  }
  await page.getByRole("button", { name: "Enter" }).click();
  await expect(page.locator("#historyList")).toContainText("CRANE");

  // Keyboard state: A and E are in APPLE; C, R, N are not.
  await expect(page.locator('.key[data-letter="A"]')).toHaveClass(/present/);
  await expect(page.locator('.key[data-letter="E"]')).toHaveClass(/present/);
  await expect(page.locator('.key[data-letter="C"]')).toHaveClass(/absent/);
  await expect(page.locator('.key[data-letter="R"]')).toHaveClass(/absent/);
  await expect(page.locator('.key[data-letter="N"]')).toHaveClass(/absent/);

  await page.keyboard.type("BERRY");
  await page.keyboard.press("Enter");
  await expect(page.locator("#statusLine")).toHaveText("5 guesses left · 2/7 used");

  // Hint unlocks after two guesses and reveals the vowel pattern of APPLE.
  await page.getByRole("button", { name: "Hint" }).click();
  await expect(page.locator("#hintText")).toContainText("VCCCV");
  await expect(page.locator("#messageBox")).toContainText("Echo hint");

  await page.screenshot({ path: "screenshots/02-active-play.png" });

  await page.getByRole("button", { name: "New Game" }).click();
  await expect(page.locator("#statusLine")).toHaveText("7 guesses left · 0/7 used");
  await expect(page.locator("#historyList")).toContainText("No guesses yet");
  await expect(page.locator("#hintText")).toContainText("Echo hint unlocks after two guesses");
});

test("win state shows score and Play again restarts", async ({ page }) => {
  await page.keyboard.type("APPLE");
  await page.keyboard.press("Enter");

  await expect(page.locator("#finishPanel")).toBeVisible();
  await expect(page.locator("#finishTitle")).toHaveText("Orchard solved");
  await expect(page.locator("#finishText")).toContainText("The word was APPLE");
  await expect(page.locator("#finishText")).toContainText("Score: 1200");
  await expect(page.locator("#finishText")).toContainText("Bonus fruit +200");
  await expect(page.locator("#orchardVisual")).toHaveClass(/harvested/);
  await expect(page.locator("#orchardVisual .fruit.ripe")).toHaveCount(5);
  await expect(page.locator("#statusLine")).toHaveText("Round complete: solved");

  await page.screenshot({ path: "screenshots/03-finish.png" });

  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.locator("#finishPanel")).toBeHidden();
  await expect(page.locator("#statusLine")).toHaveText("7 guesses left · 0/7 used");
});

test("loss state after seven wrong guesses", async ({ page }) => {
  for (const word of ["CRANE", "BERRY", "PEACH", "MANGO", "LEMON", "GRAPE", "MELON"]) {
    await page.keyboard.type(word);
    await page.keyboard.press("Enter");
  }

  await expect(page.locator("#historyList .history-row")).toHaveCount(7);
  await expect(page.locator("#finishPanel")).toBeVisible();
  await expect(page.locator("#finishTitle")).toHaveText("The echo fades");
  await expect(page.locator("#finishText")).toContainText("The word was APPLE");
  await expect(page.locator("#finishText")).toContainText("Score: 0");
  await expect(page.locator("#statusLine")).toHaveText("Round complete: out of guesses");
  await expect(page.locator('.key[data-letter="A"]')).toBeDisabled();
});

test("play makes no requests beyond the local static server", async ({ page }) => {
  const requests = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/");
  await page.keyboard.type("CRANE");
  await page.keyboard.press("Enter");
  await expect(page.locator("#historyList")).toContainText("CRANE");

  expect(requests.length).toBeGreaterThan(0);
  for (const url of requests) {
    expect(url.startsWith("http://127.0.0.1:4173/")).toBe(true);
  }
});
