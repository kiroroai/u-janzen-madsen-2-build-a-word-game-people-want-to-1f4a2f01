// Keyboard and mouse input for Vowel Thief: vowels, hint, start and restart.
// Every control on screen has a keyboard twin, and every key has a button twin.
import { typeVowel, useHint, startRound, advanceWord } from "./thief.js";

const VOWEL_KEYS = new Set(["a", "e", "i", "o", "u"]);

/**
 * Wire the page controls to the state. `hooks` carries the callbacks the
 * game loop owns: onChange (repaint), onCorrect, onWrong, onDone.
 */
export function bindInput(state, hooks) {
  const after = (result) => {
    if (result === "correct" || result === "done" || result === "hint") hooks.onCorrect?.();
    if (result === "wrong") hooks.onWrong?.();
    if (result === "done" || result === "wrong") hooks.onDone?.(result);
    hooks.onChange();
    if (result === "done") {
      window.setTimeout(() => {
        if (state.phase !== "play") return;
        advanceWord(state);
        hooks.onChange();
      }, 900);
    }
    if (state.phase === "end") hooks.onChange();
  };

  document.getElementById("start-btn").addEventListener("click", () => {
    startRound(state);
    hooks.onChange();
  });
  document.getElementById("again-btn").addEventListener("click", () => {
    startRound(state);
    hooks.onChange();
  });
  document.getElementById("hint-btn").addEventListener("click", () => {
    after(useHint(state));
  });
  document.getElementById("quit-btn").addEventListener("click", () => {
    state.phase = "menu";
    hooks.onChange();
  });
  for (const btn of document.querySelectorAll(".vowel-btn")) {
    btn.addEventListener("click", () => {
      after(typeVowel(state, btn.dataset.vowel));
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (state.phase === "menu" && key === "enter") {
      startRound(state);
      hooks.onChange();
      return;
    }
    if (state.phase === "end" && key === "enter") {
      startRound(state);
      hooks.onChange();
      return;
    }
    if (state.phase !== "play") return;
    if (VOWEL_KEYS.has(key)) {
      event.preventDefault();
      after(typeVowel(state, key.toUpperCase()));
    } else if (key === "h") {
      after(useHint(state));
    }
  });
}
