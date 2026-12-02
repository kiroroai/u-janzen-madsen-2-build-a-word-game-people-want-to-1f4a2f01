// Boot Vowel Thief: build the state, paint it, wire input and sound,
// and burn one second of candle per tick while a word is being played.
import { newRound, tickSecond, advanceWord } from "./thief.js";
import { render, popTile, shakeRow } from "./render.js";
import { bindInput } from "./input.js";
import { playCorrect, playWrong, playWordSaved, toggleMuted, isMuted } from "./audio.js";
import { stateForShot } from "./shots.js";

const state = stateForShot();
const soundBtn = document.getElementById("sound-btn");

function repaint() {
  render(state);
}

bindInput(state, {
  onChange: repaint,
  onCorrect: () => {
    popTile(state);
    playCorrect();
  },
  onWrong: () => {
    shakeRow();
    playWrong();
  },
  onDone: (result) => {
    if (result === "done") playWordSaved();
  },
});

soundBtn.addEventListener("click", () => {
  const muted = toggleMuted();
  soundBtn.textContent = muted ? "Sound: off" : "Sound: on";
  soundBtn.setAttribute("aria-pressed", String(!muted));
});

window.setInterval(() => {
  if (state.phase !== "play" || state.frozen) return;
  const before = state.lives;
  tickSecond(state);
  if (state.wordDone && state.lives < before) {
    window.setTimeout(() => {
      if (state.phase !== "play") return;
      advanceWord(state);
      repaint();
    }, 1200);
  }
  repaint();
}, 1000);

repaint();
