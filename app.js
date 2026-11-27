"use strict";

// Target: November 30th of the current year at 00:00 (local time). Months are 0-based.
const TARGET = new Date(new Date().getFullYear(), 10, 30, 0, 0, 0);
// Fewer flag slices on phones to keep the animation smooth on weaker GPUs.
const SLICE_COUNT = window.matchMedia("(max-width: 700px)").matches ? 32 : 64;
// Keep the same wave shape regardless of slice count (64 slices × 0.07s).
const SLICE_DELAY_S = (64 * 0.07) / SLICE_COUNT;
const LETTER_ANIM_S = 0.9; // must match .quote__char animation duration
const FADE_OUT_S = 0.8; // must match .quote transition duration

// Intro sequence: each scene types in letter by letter, holds, then fades out.
// The last scene stays on screen and the countdown appears below it.
const SCENES = [
  { text: "Ocho años...", step: 0.18, hold: 1.5 },
  {
    text: "Ocho años en los que la izquierda manipuló nuestro país para aferrarse al poder y quiso hacer pequeña a España.",
    step: 0.035,
    hold: 3,
    long: true,
  },
  { text: "Pero España nunca se rinde...", step: 0.11, hold: 1.8 },
  { text: "¡España, una, grande y libre!", step: 0.09, hold: 2.5 },
  {
    text: "Este domingo tenemos la oportunidad de un nuevo amanecer.",
    step: 0.05,
    hold: 2.5,
    long: true,
  },
  { text: "Por eso, más que nunca...", step: 0.1, hold: 1.5 },
  { text: "¡Arriba España!", step: 0.12 },
];

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const sleep = (s) => new Promise((resolve) => setTimeout(resolve, s * 1000));

const els = {
  flag: $("flag"),
  quote: $("quote"),
  panel: $("panel"),
  hours: $("hours"),
  mins: $("mins"),
  secs: $("secs"),
  audio: $("anthem"),
};

function buildFlag() {
  els.flag.style.setProperty("--slice-delay", `${-SLICE_DELAY_S}s`);
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < SLICE_COUNT; i++) {
    const slice = document.createElement("span");
    slice.className = "flag__slice";
    slice.style.setProperty("--i", i);
    fragment.append(slice);
  }
  els.flag.append(fragment);
}

// Renders text as per-letter spans (words kept together to avoid odd line breaks).
// Returns the number of letters so the caller can compute the typing duration.
function writeText(text, step, isLong) {
  const words = text.split(/\s+/);
  let index = 0;

  els.quote.textContent = "";
  els.quote.classList.toggle("quote--long", Boolean(isLong));
  els.quote.style.setProperty("--step", `${step}s`);
  els.quote.setAttribute("aria-label", text);

  words.forEach((word, w) => {
    const wordEl = document.createElement("span");
    wordEl.className = "quote__word";
    wordEl.setAttribute("aria-hidden", "true");
    for (const char of word) {
      const charEl = document.createElement("span");
      charEl.className = "quote__char";
      charEl.style.setProperty("--i", index++);
      charEl.textContent = char;
      wordEl.append(charEl);
    }
    els.quote.append(wordEl);
    if (w < words.length - 1) els.quote.append(" ");
  });

  return index;
}

async function playIntro() {
  await sleep(0.4);
  for (const [i, scene] of SCENES.entries()) {
    const isLast = i === SCENES.length - 1;
    const letters = writeText(scene.text, scene.step, scene.long);
    await sleep(letters * scene.step + LETTER_ANIM_S);

    if (isLast) break;

    await sleep(scene.hold);
    els.quote.classList.add("is-leaving");
    await sleep(FADE_OUT_S);
    els.quote.classList.remove("is-leaving");
  }
  await sleep(0.4);
  els.panel.classList.add("is-visible");
}

async function playAnthem() {
  if (!els.audio.paused) return;
  try {
    await els.audio.play();
  } catch {
    // Browser blocked autoplay: it will start on the first interaction.
  }
}

let finished = false;

function render() {
  const remaining = Math.max(0, TARGET - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);

  // Hours are cumulative (no days), so they can exceed 24.
  els.hours.textContent = pad(Math.floor(totalSeconds / 3600));
  els.mins.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  els.secs.textContent = pad(totalSeconds % 60);

  if (remaining === 0) {
    if (!finished) {
      finished = true;
      playAnthem();
    }
    return;
  }
  requestAnimationFrame(render);
}

buildFlag();
// Autoplay with sound is blocked on phones: start on the first tap/click/key anywhere.
// iOS Safari only counts "touchend"/"click" as a valid gesture for audio.
for (const type of ["pointerdown", "touchend", "click", "keydown"]) {
  document.addEventListener(type, playAnthem, { once: true });
}
render();
playAnthem();
playIntro();
