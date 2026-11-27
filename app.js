"use strict";

const riffs = [
  "Blink arpeggios",
  "Clean chords",
  "Mastodon palm muting",
  "Arctic Monkeys melody",
  "Green Day power chords",
];
const rounds = [...riffs, riffs[1], riffs[0], riffs[2], riffs[4], riffs[3]];
const letters = ["A", "B", "C"];
const defaultVolume = 70;
const choices = [...letters, "A + B", "A + C", "B + C", "D", "E"];
const testVersion = "processed-v2";
const draftKey = "guitar-test-" + testVersion;
const byId = id => document.getElementById(id);

const roundView = byId("round-view");
const finishView = byId("finish-view");
const completeView = byId("complete-view");
const progressLabel = byId("progress-label");
const progressTrack = byId("progress-track");
const voteForm = byId("vote-form");
const voteOptions = Array.from(voteForm.elements.vote);
const takeOptions = voteOptions.filter(option => letters.includes(option.value));
const finishForm = byId("finish-form");
const nextButton = byId("next");
const previousButton = byId("back");
const otherField = byId("other-field");
const otherText = byId("other-text");
const listenerName = byId("listener-name");
const finishBack = byId("finish-back");
const sendButton = byId("send");
const clipStatus = byId("clip-status");
const voteError = byId("vote-error");
const submitStatus = byId("submit-status");
const retryClips = byId("retry-clips");

const state = readDraft();
const players = letters.map(createPlayer);
const config = window.GUITAR_TEST_CONFIG || {};
const audioBase = readAudioBase(config.audioBase);
const form = readForm(config);
let sending = false;

function readDraft() {
  const empty = {
    stage: "round",
    round: 0,
    answers: Array(rounds.length).fill(null),
    name: "",
    pending: null,
  };

  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey));
    if (saved?.stage === "complete") return { ...empty, stage: "complete" };
    if (
      saved &&
      ["round", "finish"].includes(saved.stage) &&
      Number.isInteger(saved.round) &&
      rounds[saved.round] &&
      saved.answers?.length === rounds.length &&
      typeof saved.name === "string"
    ) {
      return { ...empty, ...saved };
    }
  } catch {
    // The test also works when session storage is unavailable.
  }

  return empty;
}

function saveDraft() {
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(
      state.stage === "complete" ? { stage: "complete" } : state
    ));
  } catch {
    // Keep the current ballot and retry ID in this page's memory.
  }
}

function readAudioBase(configured) {
  if (typeof configured !== "string" || !configured.trim()) return null;

  try {
    const base = new URL(configured, window.location.href);
    if (base.protocol !== "https:" && base.origin !== window.location.origin) return null;
    if (base.username || base.password || base.search || base.hash) return null;
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    return base;
  } catch {
    return null;
  }
}

function readForm({ formAction, fields }) {
  if (!Array.isArray(fields?.rounds)) return null;
  const entries = [fields.submissionId, fields.name, ...fields.rounds];
  if (
    typeof formAction !== "string" ||
    !/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/.test(formAction) ||
    entries.length !== rounds.length + 2 ||
    new Set(entries).size !== entries.length ||
    entries.some(entry => !/^entry\.\d+$/.test(entry))
  ) return null;

  return { action: formAction, fields };
}

async function sendBallot(ballot) {
  const { action, fields } = form;
  const body = new URLSearchParams([
    [fields.submissionId, ballot.submissionId],
    [fields.name, ballot.name],
  ]);
  for (const [index, answer] of ballot.answers.entries()) {
    const value = answer.choice === "E" ? "E — " + answer.other : answer.choice;
    body.set(fields.rounds[index], value);
  }

  const response = await fetch(action, {
    method: "POST",
    mode: "no-cors",
    credentials: "omit",
    body,
  });
  // A cross-origin Forms response is opaque to the listener page.
  if (response.type !== "opaque" && !response.ok) throw new Error("Submission failed.");
}

function status(element, message = "", error = false) {
  element.classList.toggle("error", error);
  element.textContent = message;
  element.hidden = !message;
}

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function createPlayer(letter) {
  const row = byId("player-template").content.firstElementChild.cloneNode(true);
  const audio = row.querySelector("audio");
  const play = row.querySelector(".play-control");
  const replay = row.querySelector(".replay-control");
  const seek = row.querySelector(".seek");
  const time = row.querySelector(".time");
  const volume = row.querySelector(".volume");
  const volumePercent = row.querySelector(".volume-percent");
  const volumeByRound = new Map();
  const player = { letter, row, audio, play, replay, seek, time, restoreVolume, url: null };

  row.querySelector(".take-letter").textContent = letter;
  play.setAttribute("aria-label", "Play take " + letter);
  replay.setAttribute("aria-label", "Replay take " + letter + " from start");
  seek.setAttribute("aria-label", "Seek take " + letter);
  volume?.setAttribute("aria-label", "Volume for take " + letter);
  byId("players").append(row);

  function updatePlayButton() {
    const playing = !audio.paused && !audio.ended;
    row.classList.toggle("is-playing", playing);
    play.setAttribute("aria-label", (playing ? "Pause" : "Play") + " take " + letter);
  }

  function updatePosition() {
    const duration = audio.duration;
    if (!player.url || !Number.isFinite(duration) || duration <= 0) {
      seek.value = "0";
      seek.disabled = true;
      seek.setAttribute("aria-valuetext", "Duration unavailable");
      seek.style.setProperty("--played", "0%");
      time.textContent = "–:––";
      return;
    }

    seek.disabled = false;
    seek.max = duration;
    seek.value = audio.currentTime;
    seek.style.setProperty("--played", ((audio.currentTime / duration) * 100) + "%");
    seek.setAttribute("aria-valuetext", formatTime(audio.currentTime) + " of " + formatTime(duration));
    time.textContent = formatTime(audio.currentTime || duration);
  }

  function setVolume(percent) {
    audio.volume = percent / 100;
    if (volume) {
      const label = percent + "%";
      volume.value = percent;
      volumePercent.textContent = label;
      volume.setAttribute("aria-valuetext", label);
    }
  }

  function restoreVolume() {
    setVolume(volumeByRound.get(state.round) ?? defaultVolume);
  }

  play.addEventListener("click", () => {
    if (!audio.paused && !audio.ended) {
      audio.pause();
    } else {
      startPlayback(player, audio.ended);
    }
  });
  replay.addEventListener("click", () => startPlayback(player, true));
  seek.addEventListener("input", () => {
    audio.currentTime = Number(seek.value);
    updatePosition();
  });
  volume?.addEventListener("input", () => {
    const percent = volume.valueAsNumber;
    volumeByRound.set(state.round, percent);
    setVolume(percent);
  });
  audio.addEventListener("play", updatePlayButton);
  audio.addEventListener("pause", updatePlayButton);
  audio.addEventListener("ended", updatePlayButton);
  audio.addEventListener("timeupdate", updatePosition);
  audio.addEventListener("loadedmetadata", updatePosition);
  audio.addEventListener("durationchange", updatePosition);
  audio.addEventListener("emptied", () => {
    updatePosition();
    updatePlayButton();
  });
  audio.addEventListener("error", () => {
    if (player.url && audio.error) playbackError(player);
  });

  return player;
}

function playbackError(player) {
  status(clipStatus, "Take " + player.letter + " could not play. Retry audio to reload the recordings.", true);
  retryClips.hidden = false;
  nextButton.disabled = true;
}

function startPlayback(player, restart) {
  for (const other of players) {
    if (other !== player) other.audio.pause();
  }
  if (restart && player.audio.currentTime !== 0) player.audio.currentTime = 0;

  const playingUrl = player.url;
  player.audio.play().catch(error => {
    if (error.name !== "AbortError" && player.url === playingUrl) playbackError(player);
  });
}

function releaseAudio() {
  for (const player of players) {
    const { audio, play, replay, seek, time, row, url } = player;
    player.url = null;
    play.disabled = true;
    replay.disabled = true;
    seek.disabled = true;
    seek.value = "0";
    seek.style.setProperty("--played", "0%");
    time.textContent = "–:––";
    row.classList.remove("is-playing");
    play.setAttribute("aria-label", "Play take " + player.letter);

    audio.pause();
    if (url) {
      audio.removeAttribute("src");
      audio.load();
    }
  }
}

function loadClips() {
  releaseAudio();
  nextButton.disabled = true;
  retryClips.hidden = true;

  if (!audioBase) {
    status(clipStatus, "The recordings are not available yet.", true);
    return;
  }

  const round = String(state.round + 1).padStart(2, "0");
  for (const player of players) {
    player.url = new URL("round-" + round + "-" + player.letter + ".mp3", audioBase).href;
    player.restoreVolume();
    player.audio.src = player.url;
    player.play.disabled = false;
    player.replay.disabled = false;
  }
  nextButton.disabled = false;
  status(clipStatus);
}

function updateProgress() {
  const round = state.stage === "round" ? state.round + 1 : rounds.length;
  progressLabel.textContent = round + " of " + rounds.length;
  progressLabel.hidden = state.stage === "complete";
  progressTrack.hidden = state.stage === "complete";
  progressTrack.setAttribute("aria-valuenow", round);
  for (const [index, marker] of [...progressTrack.children].entries()) {
    marker.classList.toggle("is-past", index + 1 < round || state.stage === "finish");
    marker.classList.toggle("is-current", index + 1 === round && state.stage === "round");
  }
}

function showStage(stage, moveFocus = true) {
  state.stage = stage;
  roundView.hidden = stage !== "round";
  finishView.hidden = stage !== "finish";
  completeView.hidden = stage !== "complete";
  updateProgress();

  let heading;
  if (stage === "round") {
    heading = byId("round-title");
    heading.textContent = rounds[state.round];
    previousButton.disabled = state.round === 0;
    nextButton.textContent = state.round === rounds.length - 1 ? "Continue" : "Next round";

    const answer = state.answers[state.round];
    const selected = answer?.choice?.split(" + ") ?? [];
    for (const option of voteOptions) option.checked = selected.includes(option.value);
    otherText.value = answer?.other || "";
    otherField.hidden = answer?.choice !== "E";
    status(voteError);
    loadClips();
  } else {
    releaseAudio();
    if (stage === "finish") {
      heading = byId("finish-title");
      listenerName.value = state.name;
      listenerName.readOnly = Boolean(state.pending);
      finishBack.disabled = Boolean(state.pending);
      sendButton.disabled = !form;
      sendButton.textContent = state.pending ? "Retry submission" : "Submit answers";
      if (!form) status(submitStatus, "Submission is not available yet.", true);
      else status(submitStatus, state.pending ? "Send your answers again to retry the submission." : "");
    } else {
      heading = byId("complete-title");
    }
  }

  saveDraft();
  if (moveFocus) {
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function recordAnswer() {
  const choice = voteOptions.filter(option => option.checked).map(option => option.value).join(" + ");
  state.answers[state.round] = choice ? { choice, other: choice === "E" ? otherText.value : "" } : null;
  otherField.hidden = choice !== "E";
  status(voteError);
  saveDraft();
}

voteForm.addEventListener("change", event => {
  const selected = event.target;
  if (!voteOptions.includes(selected)) return;

  if (selected.checked) {
    if (takeOptions.includes(selected)) {
      if (takeOptions.every(option => option.checked)) {
        selected.checked = false;
        status(voteError, "Choose up to two takes.", true);
        return;
      }
      for (const option of voteOptions) {
        if (!takeOptions.includes(option)) option.checked = false;
      }
    } else {
      for (const option of voteOptions) {
        if (option !== selected) option.checked = false;
      }
    }
  }
  recordAnswer();
});
otherText.addEventListener("input", recordAnswer);
retryClips.addEventListener("click", loadClips);

voteForm.addEventListener("submit", event => {
  event.preventDefault();
  if (nextButton.disabled) return;

  const answer = state.answers[state.round];
  if (!answer) {
    status(voteError, "Choose an answer to continue.", true);
    voteOptions[0].focus();
    return;
  }
  if (answer.choice === "E" && !answer.other.trim()) {
    status(voteError, "Enter your answer in the text box.", true);
    otherText.focus();
    return;
  }

  if (state.round + 1 === rounds.length) {
    showStage("finish");
  } else {
    state.round++;
    showStage("round");
  }
});

previousButton.addEventListener("click", () => {
  if (state.round > 0) {
    state.round--;
    showStage("round");
  }
});

finishBack.addEventListener("click", () => {
  if (!state.pending) showStage("round");
});

listenerName.addEventListener("input", () => {
  state.name = listenerName.value;
  if (form) status(submitStatus);
  saveDraft();
});

finishForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (sending || !form) return;

  if (!state.pending) {
    const name = listenerName.value.trim();
    if (!name) {
      status(submitStatus, "Enter your name to submit your answers.", true);
      listenerName.focus();
      return;
    }

    const incomplete = state.answers.findIndex(answer =>
      !choices.includes(answer?.choice) || (answer.choice === "E" && !answer.other.trim())
    );
    if (incomplete !== -1) {
      state.round = incomplete;
      showStage("round");
      status(voteError, "Answer this round before submitting.", true);
      return;
    }

    state.pending = {
      submissionId: testVersion + ":" + crypto.randomUUID(),
      name,
      answers: state.answers.map(answer => ({
        choice: answer.choice,
        other: answer.other.trim(),
      })),
    };
    saveDraft();
  }

  sending = true;
  listenerName.readOnly = true;
  finishBack.disabled = true;
  sendButton.disabled = true;
  sendButton.textContent = "Sending…";
  status(submitStatus, "Sending your answers…");

  try {
    await sendBallot(state.pending);
    showStage("complete");
  } catch {
    status(submitStatus, "The answers could not be sent. Check your connection and retry.", true);
    sendButton.textContent = "Retry submission";
    sendButton.disabled = false;
  } finally {
    sending = false;
  }
});

showStage(state.stage, false);
