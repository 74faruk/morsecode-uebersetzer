const MORSE_MAP = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.",
  G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..",
  M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.",
  S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-",
  5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--",
  "-": "-....-", "/": "-..-.", "@": ".--.-.",
};

const REVERSE_MAP = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

const textInput = document.getElementById("textInput");
const morseInput = document.getElementById("morseInput");
const swapBtn = document.getElementById("swapBtn");
const playBtn = document.getElementById("playBtn");
const hint = document.getElementById("hint");

function textToMorse(text) {
  return text
    .toUpperCase()
    .split(" ")
    .map((word) =>
      [...word]
        .map((char) => MORSE_MAP[char] || "")
        .filter(Boolean)
        .join(" ")
    )
    .join(" / ");
}

function morseToText(morse) {
  return morse
    .trim()
    .split("/")
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MAP[code] || "")
        .join("")
    )
    .join(" ");
}

function syncFromText() {
  morseInput.value = textToMorse(textInput.value);
}

function syncFromMorse() {
  textInput.value = morseToText(morseInput.value);
}

textInput.addEventListener("input", syncFromText);
morseInput.addEventListener("input", syncFromMorse);

swapBtn.addEventListener("click", () => {
  const tmp = textInput.value;
  textInput.value = morseInput.value;
  morseInput.value = tmp;
});

// ---------- Ton-Wiedergabe ----------
const UNIT_MS = 90;

function playMorse() {
  const morse = morseInput.value.trim();
  if (!morse) return;

  playBtn.disabled = true;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  let time = ctx.currentTime + 0.1;

  for (const symbol of morse) {
    if (symbol === ".") {
      time = beep(ctx, time, UNIT_MS);
      time += UNIT_MS / 1000;
    } else if (symbol === "-") {
      time = beep(ctx, time, UNIT_MS * 3);
      time += UNIT_MS / 1000;
    } else if (symbol === " ") {
      time += (UNIT_MS * 2) / 1000;
    } else if (symbol === "/") {
      time += (UNIT_MS * 4) / 1000;
    }
  }

  setTimeout(() => {
    playBtn.disabled = false;
  }, (time - ctx.currentTime) * 1000);
}

function beep(ctx, startTime, durationMs) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 600;
  osc.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.2, startTime);
  osc.start(startTime);
  osc.stop(startTime + durationMs / 1000);
  return startTime + durationMs / 1000;
}

playBtn.addEventListener("click", () => {
  try {
    playMorse();
  } catch (err) {
    hint.textContent = "Ton konnte nicht abgespielt werden.";
  }
});

syncFromText();
