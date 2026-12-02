// Drawing Vowel Thief on the page: HUD, word tiles, screens and feedback.
// Render reads the state from thief.js and writes it into the DOM, nothing else.
import { currentWord, nextMissingVowel, SECONDS_PER_WORD } from "./thief.js";
import { isVowel, vowelPositions } from "./words.js";

const $ = (id) => document.getElementById(id);

function show(section) {
  for (const id of ["menu", "play", "end"]) $(id).hidden = id !== section;
  $("hud").hidden = section !== "play";
}

/** Paint the whole screen from the current state. */
export function render(state) {
  show(state.phase);
  if (state.phase === "play") renderPlay(state);
  if (state.phase === "end") renderEnd(state);
}

function renderPlay(state) {
  const word = currentWord(state);
  const spots = vowelPositions(word);
  $("score").textContent = String(state.score);
  $("streak").textContent = String(state.streak);
  $("word-count").textContent = `${state.wordIndex + 1} of ${state.words.length}`;
  const lives = $("lives");
  lives.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("span");
    dot.className = "life-dot" + (i < state.lives ? "" : " spent");
    dot.title = i < state.lives ? "A life" : "A life lost";
    lives.appendChild(dot);
  }
  $("timer-text").textContent = String(Math.max(0, Math.ceil(state.timeLeft)));
  const fill = $("timer-fill");
  const pct = Math.max(0, (state.timeLeft / SECONDS_PER_WORD) * 100);
  fill.style.width = `${pct}%`;
  fill.classList.toggle("low", state.timeLeft <= 5);

  const row = $("word-row");
  row.innerHTML = "";
  for (let i = 0; i < word.length; i++) {
    const tile = document.createElement("span");
    tile.className = "tile";
    if (isVowel(word[i])) {
      if (state.filled.includes(i)) {
        tile.classList.add("filled");
        tile.textContent = word[i];
      } else {
        tile.classList.add("blank");
        tile.textContent = "_";
      }
    } else {
      tile.textContent = word[i];
    }
    tile.setAttribute("aria-label", `Letter ${i + 1}: ${tile.textContent}`);
    row.appendChild(tile);
  }
  const feedback = $("feedback");
  feedback.textContent = state.message;
  feedback.classList.toggle("bad", state.messageBad);
  const wanted = nextMissingVowel(state);
  for (const btn of document.querySelectorAll(".vowel-btn")) {
    btn.disabled = state.wordDone;
  }
  $("hint-btn").disabled = state.wordDone || state.hintUsedThisWord;
  $("status").textContent = state.wordDone
    ? `Word complete: ${word}. Score ${state.score}.`
    : `Word ${state.wordIndex + 1}: ${word.split("").map((ch, i) => (isVowel(ch) && !state.filled.includes(i) ? "blank" : ch)).join("")}. Next vowel to type: ${wanted ?? "none"}. Time left ${Math.ceil(state.timeLeft)} seconds.`;
}

function renderEnd(state) {
  $("end-title").textContent = state.wordsSaved >= state.words.length
    ? "Every word rescued"
    : state.lives <= 0
      ? "The thief got away"
      : "Case closed";
  $("end-summary").textContent = state.wordsSaved >= state.words.length
    ? "You put every stolen vowel back. The library is whole again."
    : `You saved ${state.wordsSaved} of ${state.words.length} words before the round ended.`;
  $("end-words").textContent = String(state.wordsSaved);
  $("end-score").textContent = String(state.score);
  $("end-streak").textContent = String(state.bestStreak);
}

/** Pop the tile that was just filled, so the player sees the vowel land. */
export function popTile(state) {
  const spots = vowelPositions(currentWord(state));
  const last = state.filled[state.filled.length - 1];
  const row = $("word-row");
  const tile = row.children[spots.indexOf(last)] ?? row.children[last];
  if (tile) {
    tile.classList.remove("pop");
    void tile.offsetWidth;
    tile.classList.add("pop");
  }
}

/** Shake the word row after a wrong vowel, so the mistake is felt, not just read. */
export function shakeRow() {
  const row = $("word-row");
  row.classList.remove("shake");
  void row.offsetWidth;
  row.classList.add("shake");
}
