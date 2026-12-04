// Tester Agent (code-test) unit tests for Echo Orchard logic.
// These tests live outside game/ and are never loaded by the game.

import { describe, expect, it } from "vitest";
import {
  applyGuess,
  calculateOrchardProgress,
  calculateScore,
  createGame,
  hasBonusFruit,
  isValidGuess,
  normalizeGuess,
  pickTarget,
  scoreGuess,
  useHint,
  vowelSkeleton,
} from "../game/src/logic.js";

describe("normalizeGuess", () => {
  it("uppercases and strips non-letters", () => {
    expect(normalizeGuess("ap-ple!")).toBe("APPLE");
    expect(normalizeGuess(" crane ")).toBe("CRANE");
  });

  it("truncates to five letters and tolerates empty input", () => {
    expect(normalizeGuess("APPLES")).toBe("APPLE");
    expect(normalizeGuess("")).toBe("");
    expect(normalizeGuess(null)).toBe("");
    expect(normalizeGuess(undefined)).toBe("");
  });
});

describe("isValidGuess", () => {
  it("accepts built-in words case-insensitively", () => {
    expect(isValidGuess("APPLE")).toBe(true);
    expect(isValidGuess("crane")).toBe(true);
  });

  it("rejects unknown and short guesses", () => {
    expect(isValidGuess("ZZZZZ")).toBe(false);
    expect(isValidGuess("APP")).toBe(false);
    expect(isValidGuess("")).toBe(false);
  });

  it("honours a custom word list", () => {
    expect(isValidGuess("MANGO", ["MANGO"])).toBe(true);
    expect(isValidGuess("APPLE", ["MANGO"])).toBe(false);
  });
});

describe("vowelSkeleton", () => {
  it("marks vowels as V and consonants as C", () => {
    expect(vowelSkeleton("APPLE")).toBe("VCCCV");
    expect(vowelSkeleton("CRANE")).toBe("CCVCV");
  });
});

describe("scoreGuess", () => {
  it("scores an exact win", () => {
    const result = scoreGuess("APPLE", "APPLE");
    expect(result.isWin).toBe(true);
    expect(result.exactCount).toBe(5);
    expect(result.presentElsewhereCount).toBe(0);
    expect(result.echoMatches).toBe(5);
    expect(result.absentLetters).toEqual([]);
  });

  it("is duplicate-aware: extra copies do not double-count", () => {
    // Target APPLE vs PAPAL: only the middle P is exact; P, A, L drift.
    const result = scoreGuess("APPLE", "PAPAL");
    expect(result.exactCount).toBe(1);
    expect(result.presentElsewhereCount).toBe(3);
    expect(result.presentLetters.sort()).toEqual(["A", "L", "P"]);
    expect(result.absentLetters).toEqual([]);
  });

  it("is duplicate-aware with repeated target letters", () => {
    // Target SEEDS vs ESSES: final S exact; E, S, E drift; third S has no copy left.
    const result = scoreGuess("SEEDS", "ESSES");
    expect(result.exactCount).toBe(1);
    expect(result.presentElsewhereCount).toBe(3);
    expect(result.presentLetters.sort()).toEqual(["E", "S"]);
  });

  it("reports absent letters and echo matches", () => {
    const result = scoreGuess("APPLE", "CRANE");
    expect(result.exactCount).toBe(1); // final E
    expect(result.presentElsewhereCount).toBe(1); // A
    expect(result.presentLetters.sort()).toEqual(["A", "E"]);
    expect(result.absentLetters.sort()).toEqual(["C", "N", "R"]);
    expect(result.echoMatches).toBe(3);
  });

  it("scores a guess with no shared letters", () => {
    const result = scoreGuess("APPLE", "CRUMB");
    expect(result.exactCount).toBe(0);
    expect(result.presentElsewhereCount).toBe(0);
    expect(result.presentLetters).toEqual([]);
    expect(result.absentLetters.sort()).toEqual(["B", "C", "M", "R", "U"]);
    expect(result.echoMatches).toBe(2);
  });
});

describe("applyGuess", () => {
  it("does not consume a guess for invalid words", () => {
    const state = createGame({ target: "APPLE" });
    const invalid = applyGuess(state, "ZZZZZ");
    expect(invalid.ok).toBe(false);
    expect(invalid.state.guesses).toHaveLength(0);
    expect(invalid.state.status).toBe("playing");

    const short = applyGuess(state, "APP");
    expect(short.ok).toBe(false);
    expect(short.state.guesses).toHaveLength(0);
  });

  it("consumes a valid guess and updates keyboard state", () => {
    const state = createGame({ target: "APPLE" });
    const result = applyGuess(state, "CRANE");
    expect(result.ok).toBe(true);
    expect(result.state.guesses).toHaveLength(1);
    expect(result.state.keyboard.A).toBe("present");
    expect(result.state.keyboard.E).toBe("present");
    expect(result.state.keyboard.C).toBe("absent");
    expect(result.state.keyboard.R).toBe("absent");
    expect(result.state.keyboard.N).toBe("absent");
    expect(result.message).toContain("Rooted 1");
  });

  it("keeps a present letter present across later guesses", () => {
    let state = createGame({ target: "APPLE" });
    state = applyGuess(state, "CRANE").state;
    state = applyGuess(state, "MANGO").state;
    expect(state.keyboard.A).toBe("present");
    expect(state.keyboard.M).toBe("absent");
  });

  it("transitions to won on the exact word", () => {
    const state = createGame({ target: "APPLE" });
    const result = applyGuess(state, "APPLE");
    expect(result.state.status).toBe("won");
    expect(calculateScore(result.state)).toBe(1200);
  });

  it("counts a win on the final guess as a win, not a loss", () => {
    let state = createGame({ target: "APPLE", maxGuesses: 2 });
    state = applyGuess(state, "CRANE").state;
    state = applyGuess(state, "APPLE").state;
    expect(state.status).toBe("won");
  });

  it("transitions to lost when guesses run out and then refuses guesses", () => {
    let state = createGame({ target: "APPLE", maxGuesses: 2 });
    state = applyGuess(state, "CRANE").state;
    state = applyGuess(state, "BERRY").state;
    expect(state.status).toBe("lost");
    expect(calculateScore(state)).toBe(0);

    const after = applyGuess(state, "APPLE");
    expect(after.ok).toBe(false);
    expect(after.state.guesses).toHaveLength(2);
  });
});

describe("useHint", () => {
  it("is gated until two guesses are made", () => {
    let state = createGame({ target: "APPLE" });
    expect(useHint(state).ok).toBe(false);

    state = applyGuess(state, "CRANE").state;
    expect(useHint(state).ok).toBe(false);

    state = applyGuess(state, "BERRY").state;
    const hinted = useHint(state);
    expect(hinted.ok).toBe(true);
    expect(hinted.hint).toBe("VCCCV");
    expect(hinted.state.hintUsed).toBe(true);

    const again = useHint(hinted.state);
    expect(again.ok).toBe(false);
    expect(again.hint).toBe("VCCCV");
  });
});

describe("calculateScore", () => {
  it("rewards fewer guesses, charges for the hint, and adds the bonus fruit", () => {
    let state = createGame({ target: "APPLE" });
    state = applyGuess(state, "CRANE").state;
    state = applyGuess(state, "BERRY").state;
    state = applyGuess(state, "APPLE").state;
    expect(hasBonusFruit(state)).toBe(true);
    expect(calculateScore(state)).toBe(1000);

    let hinted = createGame({ target: "APPLE" });
    hinted = applyGuess(hinted, "CRANE").state;
    hinted = applyGuess(hinted, "BERRY").state;
    hinted = useHint(hinted).state;
    hinted = applyGuess(hinted, "APPLE").state;
    expect(calculateScore(hinted)).toBe(850);

    let fourthGuessWin = createGame({ target: "APPLE" });
    fourthGuessWin = applyGuess(fourthGuessWin, "CRANE").state;
    fourthGuessWin = applyGuess(fourthGuessWin, "BERRY").state;
    fourthGuessWin = applyGuess(fourthGuessWin, "PEACH").state;
    fourthGuessWin = applyGuess(fourthGuessWin, "APPLE").state;
    expect(hasBonusFruit(fourthGuessWin)).toBe(false);
    expect(calculateScore(fourthGuessWin)).toBe(700);
  });

  it("returns null while playing", () => {
    expect(calculateScore(createGame({ target: "APPLE" }))).toBeNull();
  });
});

describe("calculateOrchardProgress", () => {
  it("ripens fruit as guesses get closer and fills on a win", () => {
    let state = createGame({ target: "APPLE" });
    expect(calculateOrchardProgress(state)).toBe(0);

    state = applyGuess(state, "CRANE").state;
    expect(calculateOrchardProgress(state)).toBe(2);

    state = applyGuess(state, "APPLE").state;
    expect(calculateOrchardProgress(state)).toBe(5);
  });
});

describe("pickTarget", () => {
  it("maps random values into the target list bounds", () => {
    expect(pickTarget(() => 0)).toBe("APPLE");
    expect(pickTarget(() => 0.999)).toBe("FERNS");
    expect(pickTarget(() => 1)).toBe("FERNS");
  });
});
