"use strict";

// Keep the paths relative so the downloaded folder also works over file://.
const songs = {
  1: "assets/audio/song1.mp4",
  2: "assets/audio/song2.mp4",
  3: "assets/audio/song3.mp4"
};

// Replace these three placeholders with the titles for the matching MP4s.
const songTitles = {
  1: "All I Want for Christmas Is You",
  2: "Silent Night",
  3: "Jingle Bells"
};

const stage = document.getElementById("stage");
const board = document.getElementById("board");
const slides = [...board.querySelectorAll(".slide")];
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const slideAnnouncement = document.getElementById("slide-announcement");
const cardAnnouncement = document.getElementById("card-announcement");
const songStatus = document.getElementById("song-status");
const songButtons = [...document.querySelectorAll("[data-song]")];
const revealButton = document.getElementById("reveal-song");
const cards = [...document.querySelectorAll("[data-word]")];
const resetButton = document.getElementById("reset-cards");

let slideIndex = 0;
let currentAudio = null;
let selectedSong = null;
let revealedCard = null;

for (const layer of document.querySelectorAll("[data-art]")) {
  const template = document.getElementById(layer.dataset.art);
  layer.append(template.content.cloneNode(true));
}

function fitBoard() {
  board.style.setProperty("--scale", stage.getBoundingClientRect().width / 1440);
}
fitBoard();
new ResizeObserver(fitBoard).observe(stage);

function stopSong() {
  const audio = currentAudio;
  currentAudio = null;
  if (audio) {
    audio.pause();
    // Release the old media, including pending loads on slow devices.
    audio.removeAttribute("src");
    audio.load();
  }
  songStatus.textContent = "";
}

function selectSong(button) {
  if (selectedSong) {
    selectedSong.classList.remove("is-revealed");
    selectedSong.setAttribute("aria-pressed", "false");
    selectedSong.setAttribute("aria-label", "Play song " + selectedSong.dataset.song);
  }
  selectedSong = button;
  revealButton.hidden = !button;
  if (button) {
    button.setAttribute("aria-pressed", "true");
    revealButton.setAttribute("aria-label", "Reveal title for song " + button.dataset.song);
  }
}

function revealSongTitle() {
  if (!selectedSong || revealButton.hidden) return;
  const number = selectedSong.dataset.song;
  selectedSong.classList.add("is-revealed");
  selectedSong.setAttribute("aria-label", "Replay song " + number + ". " + songTitles[number]);
  revealButton.hidden = true;
  selectedSong.focus({ preventScroll: true });
}
revealButton.addEventListener("click", revealSongTitle);

function playSong(button) {
  stopSong();
  selectSong(button);
  const number = button.dataset.song;
  const audio = new Audio();
  currentAudio = audio;
  songStatus.textContent = "Loading song " + number + "…";

  function playbackFailed(error) {
    // Events and play() promises from an earlier selection can arrive late.
    if (currentAudio !== audio) return;
    stopSong();
    songStatus.textContent = error?.name === "NotAllowedError"
      ? "Playback was blocked. Tap the number to try again."
      : "Song " + number + " could not play. Check " + songs[number] + " and its audio track.";
  }

  audio.addEventListener("playing", () => {
    if (currentAudio === audio) songStatus.textContent = "Playing song " + number;
  });
  audio.addEventListener("ended", () => {
    if (currentAudio !== audio) return;
    stopSong();
    songStatus.textContent = "Song " + number + " finished. Select a number to play again.";
  }, { once: true });
  audio.addEventListener("error", () => playbackFailed(audio.error), { once: true });
  audio.src = songs[number];
  audio.play().catch(playbackFailed);
}

for (const button of songButtons) {
  button.querySelector(".song-title").textContent = songTitles[button.dataset.song];
  button.addEventListener("click", () => playSong(button));
}

function resetCards(returnFocus = false) {
  if (!revealedCard) return;
  const lastCard = revealedCard;
  revealedCard = null;
  cards.forEach((card, index) => {
    card.removeAttribute("aria-disabled");
    card.setAttribute("aria-expanded", "false");
    card.setAttribute("aria-label", "Reveal card " + (index + 1));
  });
  resetButton.hidden = true;
  cardAnnouncement.textContent = returnFocus ? "All three cards are face down." : "";
  if (returnFocus) lastCard.focus({ preventScroll: true });
}

cards.forEach((card, index) => {
  card.addEventListener("click", () => {
    if (revealedCard) return;
    revealedCard = card;
    for (const choice of cards) choice.setAttribute("aria-disabled", "true");
    card.setAttribute("aria-expanded", "true");
    card.setAttribute("aria-label", "Card " + (index + 1) + ". " + card.dataset.word);
    cardAnnouncement.textContent = card.dataset.word + ". Reset cards for the next round.";
    resetButton.hidden = false;
  });
});
resetButton.addEventListener("click", () => resetCards(true));

function goToSlide(target) {
  if (target < 0 || target >= slides.length || target === slideIndex) return;
  const outgoing = slides[slideIndex];
  if (outgoing.contains(danceButton)) {
    danceAudio.pause();
    danceAudio.currentTime = 0;
    songStatus.textContent = "";
  }
  const restoreFocus = outgoing.contains(document.activeElement) ||
    document.activeElement === resetButton || document.activeElement === revealButton;
  if (outgoing.contains(songButtons[0])) {
    stopSong();
    selectSong(null);
  }
  if (outgoing.contains(cards[0])) resetCards();

  outgoing.inert = true;
  outgoing.setAttribute("aria-hidden", "true");
  outgoing.classList.remove("current");
  slideIndex = target;
  const incoming = slides[slideIndex];
  incoming.inert = false;
  incoming.removeAttribute("aria-hidden");
  incoming.classList.add("current");
  previous.disabled = slideIndex === 0;
  next.disabled = slideIndex === slides.length - 1;
  slideAnnouncement.textContent = incoming.getAttribute("aria-label");

  if (restoreFocus || document.activeElement === document.body ||
      (document.activeElement === next && next.disabled) ||
      (document.activeElement === previous && previous.disabled)) {
    (next.disabled ? previous : next).focus({ preventScroll: true });
  }
}

previous.addEventListener("click", () => goToSlide(slideIndex - 1));
next.addEventListener("click", () => goToSlide(slideIndex + 1));
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  goToSlide(slideIndex + (event.key === "ArrowRight" ? 1 : -1));
});
window.addEventListener("pagehide", stopSong);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentAudio) stopSong();
});

const danceButton = document.getElementById("dance-play");
const danceAudio = document.getElementById("dance-audio");

function updateDanceButton() {
  danceButton.textContent = danceAudio.paused ? "Play music" : "Pause music";
}

danceButton.addEventListener("click", async () => {
  if (!danceAudio.paused) {
    danceAudio.pause();
    return;
  }

  songStatus.textContent = "";
  try {
    if (danceAudio.error) danceAudio.load();
    await danceAudio.play();
  } catch (error) {
    if (error.name !== "AbortError" && !danceButton.closest(".slide").inert) {
      songStatus.textContent =
        "Could not play the music. Check assets/audio/dance.mp4 and try again.";
    }
  }
});

for (const event of ["play", "pause", "ended"]) {
  danceAudio.addEventListener(event, updateDanceButton);
}