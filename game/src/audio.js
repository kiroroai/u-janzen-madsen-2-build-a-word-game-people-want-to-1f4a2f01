// Sound for Vowel Thief, made with WebAudio only: no audio files, no network.
// A short blip for a right vowel, a low buzz for a wrong one, a little
// rising arpeggio when a word is saved. The player can mute it any time.
let context = null;
let muted = false;

/** True while sound is turned off. */
export function isMuted() {
  return muted;
}

/** Flip the sound on or off. Returns the new muted state. */
export function toggleMuted() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === "suspended") void context.resume();
  return context;
}

function tone(frequency, durationSeconds, type, gainValue, delaySeconds = 0) {
  if (muted) return;
  try {
    const ctx = audioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime + delaySeconds);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delaySeconds + durationSeconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + delaySeconds);
    oscillator.stop(ctx.currentTime + delaySeconds + durationSeconds);
  } catch {
    // Sound is garnish: a browser that refuses audio never breaks the game.
  }
}

/** A bright blip when a vowel lands in its slot. */
export function playCorrect() {
  tone(660, 0.12, "sine", 0.12);
}

/** A low buzz when the typed vowel is not the next one. */
export function playWrong() {
  tone(140, 0.22, "sawtooth", 0.08);
}

/** A short rising run when a word is whole again. */
export function playWordSaved() {
  tone(523, 0.12, "sine", 0.12, 0);
  tone(659, 0.12, "sine", 0.12, 0.1);
  tone(784, 0.2, "sine", 0.12, 0.2);
}
