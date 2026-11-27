"use strict";

// Target: November 30th of the current year at 00:00 (local time). Months are 0-based.
const TARGET = new Date(new Date().getFullYear(), 10, 30, 0, 0, 0);

// Fewer flag slices on phones to keep the animation smooth on weaker GPUs.
const SLICE_COUNT = window.matchMedia("(max-width: 700px)").matches ? 32 : 64;
// Keep the same wave shape regardless of slice count (64 slices × 0.07s).
const SLICE_DELAY_S = (64 * 0.07) / SLICE_COUNT;

const FADE_OUT_S = 0.8; // must match .quote transition duration
const STORY_FADE_S = 1.2; // must match .story transition duration
const SLIDE_FADE_S = 0.9; // must match .slide transition duration
const CHAPTER_HOLD_S = 2.4;

const STEPS = window.STORY;

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");

const els = {
  flag: $("flag"),
  quote: $("quote"),
  panel: $("panel"),
  hours: $("hours"),
  mins: $("mins"),
  secs: $("secs"),
  audio: $("anthem"),
  story: $("story"),
  progress: $("progress"),
  skip: $("skip"),
  mini: $("miniClock"),
  gate: $("gate"),
  miniTime: $("miniTime"),
};

// ---------- Skippable timing ----------

const skipper = new AbortController();

// Resolves after `s` seconds, or rejects immediately when the intro is skipped.
function sleep(s) {
  return new Promise((resolve, reject) => {
    if (skipper.signal.aborted) return reject(new Error("skipped"));
    const id = setTimeout(resolve, s * 1000);
    skipper.signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(new Error("skipped"));
      },
      { once: true }
    );
  });
}

// ---------- Flag ----------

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

// ---------- Typewriter sound (generated with Web Audio, no audio file needed) ----------

const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioCtx ? new AudioCtx() : null;
let noiseBuffer = null;

function getNoise() {
  if (!noiseBuffer) {
    const length = Math.floor(audioCtx.sampleRate * 0.05);
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

// One key strike: a filtered noise "clack" plus a short low "thud" of the type bar.
// `heavy` is used for the last key of a line, which sounds like the platen hit.
function keyClick(heavy = false) {
  if (!audioCtx || audioCtx.state !== "running") return;
  const t = audioCtx.currentTime;

  const noise = audioCtx.createBufferSource();
  noise.buffer = getNoise();
  noise.playbackRate.value = 0.85 + Math.random() * 0.3;
  const band = audioCtx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 1800 + Math.random() * 1600;
  band.Q.value = 1.2;
  const clack = audioCtx.createGain();
  clack.gain.setValueAtTime(heavy ? 0.5 : 0.32, t);
  clack.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
  noise.connect(band).connect(clack).connect(audioCtx.destination);
  noise.start(t);
  noise.stop(t + 0.05);

  const osc = audioCtx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(heavy ? 110 : 150 + Math.random() * 40, t);
  const thud = audioCtx.createGain();
  thud.gain.setValueAtTime(heavy ? 0.35 : 0.18, t);
  thud.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  osc.connect(thud).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.07);
}

// ---------- Typewriter text ----------

// Renders text as hidden per-letter spans (words kept together to avoid odd
// line breaks), so the layout is stable while letters are typed in.
function writeText(text, isLong) {
  els.quote.textContent = "";
  els.quote.classList.toggle("quote--long", Boolean(isLong));
  els.quote.setAttribute("aria-label", text);

  const chars = [];
  const words = text.split(/\s+/);
  words.forEach((word, w) => {
    const wordEl = document.createElement("span");
    wordEl.className = "quote__word";
    wordEl.setAttribute("aria-hidden", "true");
    for (const char of word) {
      const charEl = document.createElement("span");
      charEl.className = "quote__char";
      charEl.textContent = char;
      wordEl.append(charEl);
      chars.push(charEl);
    }
    els.quote.append(wordEl);
    if (w < words.length - 1) els.quote.append(" ");
  });
  return chars;
}

function revealAll(chars) {
  for (const c of chars) c.classList.add("is-typed");
  if (chars.length) chars[chars.length - 1].classList.add("is-current");
}

// Human-like rhythm: small random jitter, longer pauses after punctuation and spaces.
function keyDelay(char, step) {
  const jitter = step * (0.6 + Math.random() * 0.8);
  if (/[.…!?]/.test(char)) return jitter + 0.28;
  if (/[,;:]/.test(char)) return jitter + 0.16;
  return jitter;
}

async function typeText(text, step, isLong) {
  const chars = writeText(text, isLong);
  for (const [i, charEl] of chars.entries()) {
    chars[i - 1]?.classList.remove("is-current");
    charEl.classList.add("is-typed", "is-current");
    keyClick(i === chars.length - 1);
    const nextIsNewWord = charEl.parentElement !== chars[i + 1]?.parentElement;
    await sleep(keyDelay(charEl.textContent, step) + (nextIsNewWord ? step * 0.8 : 0));
  }
}

async function playText(step, isLast) {
  await typeText(step.text, step.step, step.long);
  if (isLast) return;
  await sleep(step.hold);
  els.quote.classList.add("is-leaving");
  await sleep(FADE_OUT_S);
  els.quote.classList.remove("is-leaving");
  els.quote.textContent = "";
}

// ---------- Documentary story (chapters + slides) ----------

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function buildChapter(step) {
  const card = el("section", "chapter");
  card.append(
    el("p", "chapter__num", `Capítulo ${step.num}`),
    el("span", "chapter__rule"),
    el("h2", "chapter__title", step.title),
    el("p", "chapter__date", step.date)
  );
  return card;
}

function buildSlide(step) {
  const slide = el("section", "slide");
  const bg = el("div", "slide__bg");
  if (step.image) {
    bg.style.backgroundImage = `url("${step.image}")`;
    // Optional focal point so faces are not cropped out (e.g. "center 15%").
    if (step.focus) bg.style.backgroundPosition = step.focus;
  } else {
    bg.classList.add("slide__bg--plain");
  }

  const content = el("div", "slide__content");
  content.append(
    el("p", "slide__kicker", step.kicker),
    el("h2", "slide__headline", step.headline),
    el("p", "slide__body", step.body)
  );

  if (step.stat) {
    const stat = el("div", "slide__stat");
    for (const [cls, item] of [["from", step.stat.from], ["to", step.stat.to]]) {
      const box = el("div", `stat stat--${cls}`);
      const value = el("span", "stat__value", "0");
      value.dataset.value = item.value;
      value.dataset.decimals = item.decimals ?? 0;
      value.dataset.suffix = item.suffix ?? "";
      box.append(el("span", "stat__label", item.label), value);
      stat.append(box);
    }
    content.append(stat);
  }

  slide.append(bg, el("div", "slide__shade"), content);
  const footer = el("footer", "slide__footer");
  footer.append(el("p", "slide__source", `Fuente: ${step.source}`));
  if (step.credit) footer.append(el("p", "slide__credit", step.credit));
  slide.append(footer);
  return slide;
}

const numberFormat = (decimals) =>
  new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

// Animates every stat number in a slide from 0 to its value.
function countUp(slide, durationS) {
  for (const node of slide.querySelectorAll(".stat__value")) {
    const target = Number(node.dataset.value);
    const fmt = numberFormat(Number(node.dataset.decimals));
    const suffix = node.dataset.suffix;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / (durationS * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = fmt.format(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// Reading time: enough to read the text calmly, without dragging.
function slideDuration(step) {
  const words = `${step.headline} ${step.body}`.split(/\s+/).length;
  return Math.min(9, 2.8 + words * 0.22 + (step.stat ? 1.6 : 0));
}

const builders = { chapter: buildChapter, slide: buildSlide };

function stepDuration(step) {
  if (step.type === "chapter") return CHAPTER_HOLD_S;
  return slideDuration(step);
}

async function playStoryStep(step) {
  const node = builders[step.type](step);
  const duration = stepDuration(step);
  node.style.setProperty("--duration", `${duration + SLIDE_FADE_S * 2}s`);
  els.story.append(node);

  // Force a frame so the entering transition runs.
  node.getBoundingClientRect();
  node.classList.add("is-active");
  if (step.stat) setTimeout(() => countUp(node, 1.8), 900);

  await sleep(SLIDE_FADE_S + duration);
  node.classList.remove("is-active");
  node.classList.add("is-leaving");
  await sleep(SLIDE_FADE_S);
  node.remove();
}

async function setStoryVisible(visible) {
  els.story.classList.toggle("is-visible", visible);
  await sleep(STORY_FADE_S);
}

// The page starts on black; the flag only waves once the story is over.
function showFlag() {
  document.body.classList.remove("is-dark");
}

// ---------- Timeline ----------

function setProgress(index) {
  els.progress.style.setProperty("--progress", (index / (STEPS.length - 1)).toFixed(4));
}

async function playIntro() {
  await sleep(0.6);
  let inStory = false;
  let storySeen = false;

  for (const [index, step] of STEPS.entries()) {
    setProgress(index);
    const isStoryStep = step.type !== "text";

    if (isStoryStep !== inStory) {
      // Leaving the story for the closing lines: bring the flag in underneath.
      if (!isStoryStep && storySeen) showFlag();
      await setStoryVisible(isStoryStep);
      inStory = isStoryStep;
      if (isStoryStep) storySeen = true;
    }

    if (isStoryStep) {
      await playStoryStep(step);
    } else {
      await playText(step, index === STEPS.length - 1);
    }
  }
  finishIntro();
}

function finishIntro() {
  els.skip.hidden = true;
  els.mini.classList.remove("is-visible");
  els.progress.classList.add("is-done");
  els.panel.classList.add("is-visible");
}

// Jumps straight to the final message and the countdown.
function skipIntro() {
  if (skipper.signal.aborted) return;
  skipper.abort();
  els.story.classList.remove("is-visible");
  els.story.replaceChildren();
  showFlag();
  els.quote.classList.remove("is-leaving");
  const last = STEPS[STEPS.length - 1];
  revealAll(writeText(last.text, last.long));
  setProgress(STEPS.length - 1);
  finishIntro();
}

// ---------- Anthem ----------

async function playAnthem() {
  audioCtx?.resume().catch(() => {});
  if (!els.audio.paused) return;
  try {
    await els.audio.play();
  } catch {
    // Browser blocked autoplay: it will start on the first interaction.
  }
}

// ---------- Countdown ----------

let finished = false;

function render() {
  const remaining = Math.max(0, TARGET - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);

  // Hours are cumulative (no days), so they can exceed 24.
  els.hours.textContent = pad(Math.floor(totalSeconds / 3600));
  els.mins.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  els.secs.textContent = pad(totalSeconds % 60);
  els.miniTime.textContent = `${els.hours.textContent}:${els.mins.textContent}:${els.secs.textContent}`;

  if (remaining === 0) {
    if (!finished) {
      finished = true;
      playAnthem();
    }
    return;
  }
  requestAnimationFrame(render);
}

// ---------- Boot ----------

buildFlag();
// Autoplay with sound is blocked on phones: start on the first tap/click/key anywhere.
// iOS Safari only counts "touchend"/"click" as a valid gesture for audio.
for (const type of ["pointerdown", "touchend", "click", "keydown"]) {
  document.addEventListener(type, playAnthem, { once: true });
}
els.skip.addEventListener("click", skipIntro);
render();
start();

function runIntro() {
  playIntro().catch(() => {
    // Rejected sleeps mean the intro was skipped; skipIntro already set the final state.
  });
}

// Tries to start the anthem. Resolves to true if it is playing, false if the
// browser blocked it. Gives up after a few seconds on slow connections.
function tryAutoplay() {
  const attempt = els.audio.play().then(
    () => true,
    () => false
  );
  const timeout = new Promise((resolve) => setTimeout(() => resolve(!els.audio.paused), 4000));
  return Promise.race([attempt, timeout]);
}

// Phones block sound until the first tap. When that happens, show a tap-to-start
// screen so the anthem, the typing sound and the intro all begin together.
async function start() {
  if (await tryAutoplay()) {
    audioCtx?.resume().catch(() => {});
    runIntro();
    return;
  }
  els.gate.hidden = false;
  els.gate.addEventListener(
    "click",
    () => {
      playAnthem();
      els.gate.classList.add("is-leaving");
      setTimeout(() => (els.gate.hidden = true), 800);
      runIntro();
    },
    { once: true }
  );
}
