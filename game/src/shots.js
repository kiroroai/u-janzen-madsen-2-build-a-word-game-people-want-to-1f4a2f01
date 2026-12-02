// Screenshot states for Vowel Thief: ?shot=start|play|saved|end&seed=N.
// These are real renders of the game code in a chosen state, so the judge
// sees the menu, a round in progress, a saved word and the end screen.
// The timer is frozen in shot mode, so the picture never changes mid-shot.
import { newRound, startRound, currentWord } from "./thief.js";
import { vowelPositions } from "./words.js";

export function applyShot(state, params) {
  const shot = params.get("shot");
  if (!shot) return false;
  const seed = Number(params.get("seed") ?? 7) || 7;

  if (shot === "start") {
    state.phase = "menu";
    return true;
  }
  if (shot === "play" || shot === "saved" || shot === "end") {
    startRound(state);
    state.frozen = true;
    if (shot === "play") {
      // Third word, two vowels already back, a streak running, time to spare.
      state.wordIndex = 2;
      state.score = 240;
      state.streak = 4;
      state.bestStreak = 4;
      state.timeLeft = 14;
      const word = currentWord(state);
      const spots = vowelPositions(word);
      state.filled = spots.slice(0, Math.min(2, spots.length - 1));
      state.message = "";
      state.messageBad = false;
    }
    if (shot === "saved") {
      // Second word, every vowel restored, the save message showing.
      state.wordIndex = 1;
      state.score = 310;
      state.streak = 5;
      state.bestStreak = 5;
      state.timeLeft = 16;
      const word = currentWord(state);
      state.filled = [...vowelPositions(word)];
      state.wordDone = true;
      state.wordsSaved = 2;
      state.message = `Saved! ${word} is whole again. +50 points.`;
      state.messageBad = false;
    }
    if (shot === "end") {
      state.phase = "end";
      state.wordsSaved = 7;
      state.score = 480;
      state.bestStreak = 6;
      state.lives = 1;
    }
    return true;
  }
  return false;
}

/** Build the state a screenshot wants, from the page URL. */
export function stateForShot() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get("seed") ?? 7) || 7;
  const state = newRound(seed);
  applyShot(state, params);
  return state;
}
