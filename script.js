// The PHP page provides an ISO 8601 timestamp with the Asia/Manila offset.
const premiereValue = document.querySelector(".hero")?.dataset.premiere;
const DEMO_MODE = new URLSearchParams(window.location.search).has("demo");
const TARGET_DATE = DEMO_MODE
  ? new Date(Date.now() + 4_000)
  : new Date(premiereValue);

const elements = {
  months: document.querySelector("#months"),
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
  clock: document.querySelector(".clock"),
  title: document.querySelector("#countdown-title"),
  hero: document.querySelector(".hero"),
  tickAudio: document.querySelector("#clock-tick"),
  finaleAudio: document.querySelector("#doomsday-finale"),
  soundToggle: document.querySelector(".sound-toggle"),
  volumeControl: document.querySelector(".volume-control"),
};

let soundEnabled = true;
let lastRenderedSecond = null;
let finaleStarted = false;
let finaleFinished = false;

const backgrounds = [
  { src: "assets/doomsday-throne-hall.jpg", position: "50% 62%" },
  { src: "assets/doomsday-collage.webp", position: "50% 16%" },
  { src: "assets/doomsday-battlefield.webp", position: "50% 18%" },
  { src: "assets/doomsday-green-hq.png", position: "50% 20%" },
];

const finaleBackground = {
  src: "assets/doomsday-green-hq.png",
  position: "50% 20%",
};

const backgroundLayers = [
  document.querySelector(".hero__image--a"),
  document.querySelector(".hero__image--b"),
];

let visibleBackgroundLayer = 0;
let currentBackgroundIndex = -1;

function halfHourImageIndex() {
  return Math.floor(Date.now() / 1_800_000) % backgrounds.length;
}

function showScheduledBackground(instant = false) {
  const nextIndex = halfHourImageIndex();
  if (nextIndex === currentBackgroundIndex) return;

  const incomingLayer = backgroundLayers[instant ? visibleBackgroundLayer : 1 - visibleBackgroundLayer];
  const outgoingLayer = backgroundLayers[visibleBackgroundLayer];
  const background = backgrounds[nextIndex];

  incomingLayer.style.backgroundImage = `url("${background.src}")`;
  incomingLayer.style.backgroundPosition = background.position;

  const reveal = () => {
    incomingLayer.classList.add("is-visible");
    if (!instant) outgoingLayer.classList.remove("is-visible");
    visibleBackgroundLayer = backgroundLayers.indexOf(incomingLayer);
    currentBackgroundIndex = nextIndex;

    const following = backgrounds[(nextIndex + 1) % backgrounds.length];
    const preload = new Image();
    preload.src = following.src;
  };

  if (instant) reveal();
  else window.setTimeout(reveal, 60);
}

function showFinaleBackground(instant = false) {
  if (currentBackgroundIndex === "finale") return;

  const incomingLayer = backgroundLayers[instant ? visibleBackgroundLayer : 1 - visibleBackgroundLayer];
  const outgoingLayer = backgroundLayers[visibleBackgroundLayer];

  incomingLayer.style.backgroundImage = `url("${finaleBackground.src}")`;
  incomingLayer.style.backgroundPosition = finaleBackground.position;

  const reveal = () => {
    incomingLayer.classList.add("is-visible");
    if (!instant) outgoingLayer.classList.remove("is-visible");
    visibleBackgroundLayer = backgroundLayers.indexOf(incomingLayer);
    currentBackgroundIndex = "finale";
  };

  if (instant) reveal();
  else window.setTimeout(reveal, 60);
}

function scheduleBackgroundChange() {
  const interval = 1_800_000;
  const delay = interval - (Date.now() % interval) + 80;
  window.setTimeout(() => {
    if (new Date() >= TARGET_DATE) showFinaleBackground();
    else showScheduledBackground();
    scheduleBackgroundChange();
  }, delay);
}

function createParticles() {
  const container = document.querySelector(".particles");
  if (!container) return;

  const particleCount = window.innerWidth < 700 ? 38 : 72;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("span");
    const size = 0.8 + Math.random() * 2.2;
    const driftX = -55 + Math.random() * 110;
    const driftY = -90 - Math.random() * 150;

    particle.className = "particle";
    particle.style.setProperty("--x", `${Math.random() * 100}%`);
    particle.style.setProperty("--y", `${Math.random() * 110}%`);
    particle.style.setProperty("--size", `${size.toFixed(2)}px`);
    particle.style.setProperty("--opacity", (0.18 + Math.random() * 0.55).toFixed(2));
    particle.style.setProperty("--drift-x", `${driftX.toFixed(1)}px`);
    particle.style.setProperty("--drift-y", `${driftY.toFixed(1)}px`);
    particle.style.setProperty("--duration", `${8 + Math.random() * 16}s`);
    particle.style.setProperty("--delay", `${-Math.random() * 20}s`);
    fragment.appendChild(particle);
  }

  container.replaceChildren(fragment);
}

const pad = (value) => String(value).padStart(2, "0");

function addUtcMonths(date, amount) {
  const copy = new Date(date);
  const day = copy.getUTCDate();
  copy.setUTCDate(1);
  copy.setUTCMonth(copy.getUTCMonth() + amount);
  const lastDay = new Date(Date.UTC(copy.getUTCFullYear(), copy.getUTCMonth() + 1, 0)).getUTCDate();
  copy.setUTCDate(Math.min(day, lastDay));
  return copy;
}

function getTimeParts(now, target) {
  let months = (target.getUTCFullYear() - now.getUTCFullYear()) * 12
    + target.getUTCMonth() - now.getUTCMonth();

  let monthAnchor = addUtcMonths(now, months);
  if (monthAnchor > target) {
    months -= 1;
    monthAnchor = addUtcMonths(now, months);
  }

  let remaining = target - monthAnchor;
  const days = Math.floor(remaining / 86_400_000);
  remaining %= 86_400_000;
  const hours = Math.floor(remaining / 3_600_000);
  remaining %= 3_600_000;
  const minutes = Math.floor(remaining / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);

  return { months, days, hours, minutes, seconds };
}

function getElapsedParts(now, target) {
  let elapsed = now - target;
  const days = Math.floor(elapsed / 86_400_000);
  elapsed %= 86_400_000;
  const hours = Math.floor(elapsed / 3_600_000);
  elapsed %= 3_600_000;
  const minutes = Math.floor(elapsed / 60_000);
  const seconds = Math.floor((elapsed % 60_000) / 1_000);

  return { months: 0, days, hours, minutes, seconds };
}

function renderCountdown() {
  const now = new Date();

  if (now >= TARGET_DATE) {
    const elapsedParts = getElapsedParts(now, TARGET_DATE);
    for (const [unit, value] of Object.entries(elapsedParts)) {
      elements[unit].textContent = pad(value);
    }
    elements.clock.hidden = false;
    elements.hero.classList.add("is-finale");
    elements.title.textContent = "Doomsday Is Here";
    document.title = "Doomsday Is Here";
    startFinale();

    const currentSecond = Math.floor(now.getTime() / 1_000);
    if (soundEnabled && finaleFinished && lastRenderedSecond !== null && currentSecond !== lastRenderedSecond) {
      elements.tickAudio.currentTime = 0;
      elements.tickAudio.play().catch(() => {});
    }
    lastRenderedSecond = currentSecond;
    return;
  }

  const parts = getTimeParts(now, TARGET_DATE);

  const currentSecond = Math.floor(now.getTime() / 1_000);
  if (soundEnabled && lastRenderedSecond !== null && currentSecond !== lastRenderedSecond) {
    elements.tickAudio.currentTime = 0;
    elements.tickAudio.play().catch(() => {});
  }
  lastRenderedSecond = currentSecond;

  for (const [unit, value] of Object.entries(parts)) {
    elements[unit].textContent = pad(value);
  }

  document.title = `${pad(parts.days)}d ${pad(parts.hours)}h ${pad(parts.minutes)}m — Doomsday`;
}

function setAudioVolume() {
  const volume = Number(elements.volumeControl.value) / 100;
  elements.tickAudio.volume = volume;
  elements.finaleAudio.volume = volume;
}

function startFinale() {
  if (finaleStarted) return;
  finaleStarted = true;
  showFinaleBackground();
  elements.tickAudio.pause();
  elements.tickAudio.currentTime = 0;

  if (soundEnabled && !finaleFinished) elements.finaleAudio.play().catch(() => {});
}

function playCurrentSound() {
  if (new Date() >= TARGET_DATE) {
    if (!finaleFinished) {
      elements.finaleAudio.play().catch(() => {});
    } else {
      elements.tickAudio.currentTime = 0;
      elements.tickAudio.play().catch(() => {});
    }
    return;
  }

  elements.tickAudio.currentTime = 0;
  elements.tickAudio.play().catch(() => {});
}

elements.finaleAudio.addEventListener("ended", () => {
  finaleFinished = true;
});

setAudioVolume();
elements.volumeControl.setAttribute("aria-valuetext", `${elements.volumeControl.value}%`);
elements.volumeControl.addEventListener("input", () => {
  setAudioVolume();
  elements.volumeControl.setAttribute("aria-valuetext", `${elements.volumeControl.value}%`);
});

elements.soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  elements.soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  elements.soundToggle.setAttribute(
    "aria-label",
    soundEnabled ? "Turn sound off" : "Turn sound on",
  );

  if (soundEnabled) {
    playCurrentSound();
  } else {
    elements.tickAudio.pause();
    elements.tickAudio.currentTime = 0;
    elements.finaleAudio.pause();
  }
});

function unlockTickingAudio() {
  if (!soundEnabled) return;
  playCurrentSound();
}

document.addEventListener("pointerdown", unlockTickingAudio, { once: true });
document.addEventListener("keydown", unlockTickingAudio, { once: true });

function scheduleCountdownUpdate() {
  renderCountdown();
  const delayToNextSecond = 1_000 - (Date.now() % 1_000) + 8;
  window.setTimeout(scheduleCountdownUpdate, delayToNextSecond);
}

createParticles();
if (new Date() >= TARGET_DATE) showFinaleBackground(true);
else showScheduledBackground(true);
scheduleBackgroundChange();
scheduleCountdownUpdate();
