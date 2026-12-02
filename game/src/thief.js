// The rules of Vowel Thief: rounds, words, timer, score, lives and hints.
// Pure state, no DOM here, so the rules can be read and tested on their own.
import { WORDS, vowelPositions } from "./words.js";

export const WORDS_PER_ROUND = 10;
export const STARTING_LIVES = 3;
export const SECONDS_PER_WORD = 20;
export const POINTS_PER_VOWEL = 10;
export const POINTS_PER_WORD = 50;
export const HINT_COST = 15;
export const STREAK_BONUS_AT = 3;
export const STREAK_BONUS_POINTS = 5;

/** Words the thief can actually steal from: at least 4 letters, at least 2 vowels. */
export function playableWords() {
  return WORDS.filter((w) => w.length >= 4 && vowelPositions(w).length >= 2);
}

/** A small seeded shuffle (mulberry32), so a screenshot seed replays the same round. */
export function seededShuffle(list, seed) {
  const out = [...list];
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A fresh round: ten words in shuffled order, full lives, zero score. */
export function newRound(seed) {
  const words = seededShuffle(playableWords(), seed).slice(0, WORDS_PER_ROUND);
  return {
    phase: "menu",
    words,
    wordIndex: 0,
    filled: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    lives: STARTING_LIVES,
    timeLeft: SECONDS_PER_WORD,
    wordsSaved: 0,
    hintUsedThisWord: false,
    message: "",
    messageBad: false,
    wordDone: false,
    frozen: false,
  };
}

/** The word being played now. */
export function currentWord(state) {
  return state.words[state.wordIndex];
}

/** The vowel the player must type next, or null when the word is complete. */
export function nextMissingVowel(state) {
  const word = currentWord(state);
  const spots = vowelPositions(word);
  for (const spot of spots) {
    if (!state.filled.includes(spot)) return word[spot];
  }
  return null;
}

/** Start a round: menu gives way to the first word. */
export function startRound(state) {
  state.phase = "play";
  state.wordIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.lives = STARTING_LIVES;
  state.wordsSaved = 0;
  beginWord(state);
}

/** Set up the current word: blanks empty, timer full, hint fresh. */
export function beginWord(state) {
  state.filled = [];
  state.timeLeft = SECONDS_PER_WORD;
  state.hintUsedThisWord = false;
  state.message = "";
  state.messageBad = false;
  state.wordDone = false;
}

/** Type one vowel. Returns what happened: "correct", "wrong", "done" or "ignored". */
export function typeVowel(state, letter) {
  if (state.phase !== "play" || state.wordDone) return "ignored";
  const wanted = nextMissingVowel(state);
  if (wanted === null) return "ignored";
  if (letter !== wanted) {
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.message = `Not ${letter}. The next stolen vowel is not ${letter}.`;
    state.messageBad = true;
    if (state.timeLeft <= 0) loseWord(state, "The candle burned down.");
    return "wrong";
  }
  const word = currentWord(state);
  state.filled.push(vowelPositions(word)[state.filled.length]);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  let gained = POINTS_PER_VOWEL;
  if (state.streak >= STREAK_BONUS_AT) gained += STREAK_BONUS_POINTS;
  state.score += gained;
  state.message = "";
  state.messageBad = false;
  if (nextMissingVowel(state) === null) {
    state.wordDone = true;
    state.score += POINTS_PER_WORD;
    state.wordsSaved += 1;
    state.message = `Saved! ${word} is whole again. +${POINTS_PER_WORD} points.`;
    state.messageBad = false;
    return "done";
  }
  return "correct";
}

/** Spend points to reveal the next missing vowel. One hint per word. */
export function useHint(state) {
  if (state.phase !== "play" || state.wordDone || state.hintUsedThisWord) return "ignored";
  const wanted = nextMissingVowel(state);
  if (wanted === null) return "ignored";
  state.hintUsedThisWord = true;
  state.score = Math.max(0, state.score - HINT_COST);
  const result = typeVowel(state, wanted);
  if (result === "done") state.message = `Hint revealed ${wanted}. ${currentWord(state)} is whole again.`;
  else state.message = `Hint revealed ${wanted}.`;
  state.messageBad = false;
  return "hint";
}

/** One second of the candle burns. A timeout costs a life. */
export function tickSecond(state) {
  if (state.phase !== "play" || state.wordDone || state.frozen) return;
  state.timeLeft -= 1;
  if (state.timeLeft <= 0) loseWord(state, "The candle burned down. The word slipped away.");
}

/** The current word is lost: a life goes, the streak breaks, next word or end. */
export function loseWord(state, reason) {
  state.lives -= 1;
  state.streak = 0;
  state.message = reason;
  state.messageBad = true;
  state.wordDone = true;
  state.filled = [];
  if (state.lives <= 0) {
    state.phase = "end";
  }
}

/** Move on after a word is saved or lost. Ends the round after the tenth word. */
export function advanceWord(state) {
  if (state.wordIndex + 1 >= WORDS_PER_ROUND) {
    state.phase = "end";
    return;
  }
  state.wordIndex += 1;
  beginWord(state);
}

/** The round is over when the phase says so. */
export function isRoundOver(state) {
  return state.phase === "end";
}
