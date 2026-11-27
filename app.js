"use strict";

const locales = {
  hr: {
    siteTitle: "Test slušanja gitare",
    metaDescription: "Usporedi tri snimke gitare s čistim ili distorziranim zvukom u svakom od deset krugova slijepog testa slušanja.",
    languageSelector: "Jezik",
    introTitle: "Kako funkcionira test",
    introOverview: "U ovom slijepom testu odabireš zvuk gitare koji ti se najviše sviđa. U svakom od 10 krugova poslušaj snimke A, B i C. Svaka je odsvirana u drugom štimu.",
    introVoting: "Odaberi jednu snimku ili dvije ako obje zvuče bolje od treće. Možeš odabrati i „Sve zvuči jednako” ili „Drugo” i dodati komentar.",
    introBlindLabels: "Oznake A, B i C dodjeljuju se za svaki krug zasebno, pa isto slovo u različitim krugovima može označavati različite štimove. Štimovi ostaju skriveni kako bi tvoj odabir ovisio samo o zvuku.",
    startTest: "Započni test",
    listeningRound: "Krug slušanja",
    audioTakes: "Snimke gitare",
    recordingType: "Obrađena gitara",
    guidance: "Odaberi jednu snimku ili dvije ako obje zvuče bolje od treće.",
    ballotPrompt: "Koje ti snimke zvuče najbolje?",
    allSame: "Sve zvuči jednako",
    other: "Drugo",
    otherPrompt: "Kako ti zvuče snimke?",
    otherPlaceholder: "Opiši što ti je privuklo pozornost",
    questionnaireNavigation: "Kretanje kroz pitanja",
    back: "Natrag",
    nextRound: "Sljedeći krug",
    continueRound: "Nastavi",
    finishTitle: "Spremno za slanje",
    finishGuidance: "Upiši svoje ime i pošalji svih deset odgovora.",
    nameLabel: "Tvoje ime",
    submissionNavigation: "Slanje odgovora",
    finishBack: "Natrag na 10. krug",
    submitAnswers: "Pošalji odgovore",
    thankYou: "HVALA!!!",
    thankYouImageAlt: "Strip. Šefe, jel mi možete dati sutra slobodan dan? Ne. Dobro, uzet ću ga sam.",
    noScript: "Uključi JavaScript za slušanje snimki i slanje odgovora.",
    volume: "Glasnoća",
    retryAudio: "Ponovno učitaj snimke",
    durationUnavailable: "Trajanje nije dostupno",
    noAudio: "Snimke još nisu dostupne.",
    formUnavailable: "Slanje odgovora još nije dostupno.",
    retryHelp: "Pošalji odgovore još jednom.",
    retrySubmission: "Pokušaj ponovno",
    sendingButton: "Slanje…",
    sendingMessage: "Šaljemo tvoje odgovore…",
    sendError: "Slanje odgovora nije uspjelo. Provjeri vezu i pokušaj ponovno.",
    upToTwo: "Možeš odabrati najviše dvije snimke.",
    chooseAnswer: "Odaberi odgovor za nastavak.",
    enterOther: "Upiši odgovor u tekstno polje.",
    enterName: "Upiši svoje ime prije slanja odgovora.",
    answerRound: "Odgovori na ovo pitanje prije slanja.",
    blink: "Blink – rastavljeni akordi",
    cleanChords: "Čisti akordi",
    mastodon: "Mastodon – prigušivanje dlanom",
    arcticMonkeys: "Arctic Monkeys – melodija",
    greenDay: "Green Day – power akordi",
    progress: (current, total) => `${current} od ${total}`,
    durationText: (current, total) => `${current} od ${total}`,
    playTake: letter => `Pusti snimku ${letter}`,
    pauseTake: letter => `Pauziraj snimku ${letter}`,
    replayTake: letter => `Pusti snimku ${letter} ispočetka`,
    seekTake: letter => `Položaj reprodukcije snimke ${letter}`,
    volumeForTake: letter => `Glasnoća snimke ${letter}`,
    playError: letter => `Snimka ${letter} ne može se reproducirati. Ponovno učitaj snimke.`,
  },
  en: {
    siteTitle: "Guitar Listening Test",
    metaDescription: "Compare three clean or distorted guitar takes in each of ten blind listening rounds.",
    languageSelector: "Language",
    introTitle: "How it works",
    introOverview: "This blind test is about which guitar sound you prefer. In each of the ten rounds, listen to takes A, B, and C. Each uses a different tuning.",
    introVoting: "Pick one favorite, or two if both sound better than the third. You can also choose “All sound the same” or choose “Other” and leave a comment.",
    introBlindLabels: "Take A in one round can use a different tuning from take A in another. The same goes for B and C. The tunings stay hidden so you can choose by sound.",
    startTest: "Start test",
    listeningRound: "Listening round",
    audioTakes: "Audio takes",
    recordingType: "Processed",
    guidance: "Pick one take, or two if both sound better than the third.",
    ballotPrompt: "Which takes sound best to you?",
    allSame: "All sound the same",
    other: "Other",
    otherPrompt: "What did you hear?",
    otherPlaceholder: "Tell me what stood out",
    questionnaireNavigation: "Questionnaire navigation",
    back: "Back",
    nextRound: "Next round",
    continueRound: "Continue",
    finishTitle: "Ready to submit",
    finishGuidance: "Add your name and send your ten answers.",
    nameLabel: "Your name",
    submissionNavigation: "Submission navigation",
    finishBack: "Back to round 10",
    submitAnswers: "Submit answers",
    thankYou: "THANK YOU!!!",
    thankYouImageAlt: "Comic. Boss, can I have tomorrow off? No. Okay, I’ll take it myself.",
    noScript: "Turn on JavaScript to play the recordings and submit your answers.",
    volume: "Volume",
    retryAudio: "Retry audio",
    durationUnavailable: "Duration unavailable",
    noAudio: "The recordings are not available yet.",
    formUnavailable: "Submission is not available yet.",
    retryHelp: "Send your answers again to retry the submission.",
    retrySubmission: "Retry submission",
    sendingButton: "Sending…",
    sendingMessage: "Sending your answers…",
    sendError: "The answers could not be sent. Check your connection and retry.",
    upToTwo: "Choose up to two takes.",
    chooseAnswer: "Choose an answer to continue.",
    enterOther: "Enter your answer in the text box.",
    enterName: "Enter your name to submit your answers.",
    answerRound: "Answer this round before submitting.",
    blink: "Blink arpeggios",
    cleanChords: "Clean chords",
    mastodon: "Mastodon palm muting",
    arcticMonkeys: "Arctic Monkeys melody",
    greenDay: "Green Day power chords",
    progress: (current, total) => `${current} of ${total}`,
    durationText: (current, total) => `${current} of ${total}`,
    playTake: letter => `Play take ${letter}`,
    pauseTake: letter => `Pause take ${letter}`,
    replayTake: letter => `Replay take ${letter} from start`,
    seekTake: letter => `Seek take ${letter}`,
    volumeForTake: letter => `Volume for take ${letter}`,
    playError: letter => `Take ${letter} could not play. Retry audio to reload the recordings.`,
  },
};

const rounds = [
  "blink", "cleanChords", "mastodon", "arcticMonkeys", "greenDay",
  "cleanChords", "blink", "mastodon", "greenDay", "arcticMonkeys",
];
const letters = ["A", "B", "C"];
const defaultVolume = 70;
const choices = [...letters, "A + B", "A + C", "B + C", "D", "E"];
const testVersion = "processed-v2";
const draftKey = "guitar-test-" + testVersion;
const languageKey = "guitar-test-language";
const byId = id => document.getElementById(id);

const introView = byId("intro-view");
const startButton = byId("start-test");
const roundView = byId("round-view");
const finishView = byId("finish-view");
const completeView = byId("complete-view");
const roundProgress = byId("round-progress");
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

const languageButtons = document.querySelectorAll("[data-language]");
const statusMessages = new Map();
let language = readLanguage();

const state = readDraft();
const players = letters.map(createPlayer);
const config = window.GUITAR_TEST_CONFIG || {};
const audioBase = readAudioBase(config.audioBase);
const form = readForm(config);
let sending = false;

function readLanguage() {
  try {
    if (localStorage.getItem(languageKey) === "en") return "en";
  } catch {
    // Croatian is also the default when storage is unavailable.
  }
  return "hr";
}

function translate(key, ...args) {
  const message = locales[language][key];
  return typeof message === "function" ? message(...args) : message;
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = translate("siteTitle");

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = translate(element.dataset.i18n);
  }
  for (const [source, target] of [
    ["data-i18n-label", "aria-label"],
    ["data-i18n-placeholder", "placeholder"],
    ["data-i18n-alt", "alt"],
    ["data-i18n-content", "content"],
  ]) {
    for (const element of document.querySelectorAll(`[${source}]`)) {
      element.setAttribute(target, translate(element.getAttribute(source)));
    }
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }

  updateProgress();
  updateRoundText();
  updateSubmitButtonText();
  for (const player of players) player.updateCopy();
  for (const [element, { key, args }] of statusMessages) {
    element.textContent = translate(key, ...args);
  }
}

function readDraft() {
  const empty = {
    stage: "intro",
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
      ["intro", "round", "finish"].includes(saved.stage) &&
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

function status(element, key = "", error = false, ...args) {
  if (key) statusMessages.set(element, { key, args });
  else statusMessages.delete(element);
  element.classList.toggle("error", error);
  element.textContent = key ? translate(key, ...args) : "";
  element.hidden = !key;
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
  const player = { letter, row, audio, play, replay, seek, time, restoreVolume, updateCopy, url: null };

  row.querySelector(".take-letter").textContent = letter;
  byId("players").append(row);

  function updatePlayButton() {
    const playing = !audio.paused && !audio.ended;
    row.classList.toggle("is-playing", playing);
    play.setAttribute("aria-label", translate(playing ? "pauseTake" : "playTake", letter));
  }

  function updatePosition() {
    const duration = audio.duration;
    if (!player.url || !Number.isFinite(duration) || duration <= 0) {
      seek.value = "0";
      seek.disabled = true;
      seek.setAttribute("aria-valuetext", translate("durationUnavailable"));
      seek.style.setProperty("--played", "0%");
      time.textContent = "–:––";
      return;
    }

    seek.disabled = false;
    seek.max = duration;
    seek.value = audio.currentTime;
    seek.style.setProperty("--played", ((audio.currentTime / duration) * 100) + "%");
    seek.setAttribute("aria-valuetext", translate("durationText", formatTime(audio.currentTime), formatTime(duration)));
    time.textContent = formatTime(audio.currentTime || duration);
  }

  function updateCopy() {
    replay.setAttribute("aria-label", translate("replayTake", letter));
    seek.setAttribute("aria-label", translate("seekTake", letter));
    volume?.setAttribute("aria-label", translate("volumeForTake", letter));
    updatePlayButton();
    updatePosition();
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
  status(clipStatus, "playError", true, player.letter);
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
    play.setAttribute("aria-label", translate("playTake", player.letter));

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
    status(clipStatus, "noAudio", true);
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
  const hidden = state.stage === "intro" || state.stage === "complete";
  progressLabel.textContent = translate("progress", round, rounds.length);
  progressLabel.hidden = hidden;
  progressTrack.hidden = hidden;
  roundProgress?.toggleAttribute("hidden", hidden);
  progressTrack.setAttribute("aria-valuenow", round);
  for (const [index, marker] of [...progressTrack.children].entries()) {
    marker.classList.toggle("is-past", index + 1 < round || state.stage === "finish");
    marker.classList.toggle("is-current", index + 1 === round && state.stage === "round");
  }
}

function updateRoundText() {
  byId("round-title").textContent = translate(rounds[state.round]);
  nextButton.textContent = translate(state.round === rounds.length - 1 ? "continueRound" : "nextRound");
}

function updateSubmitButtonText() {
  const key = sending ? "sendingButton" : state.pending ? "retrySubmission" : "submitAnswers";
  sendButton.textContent = translate(key);
}

function showStage(stage, moveFocus = true) {
  if (stage === "intro" && !introView) stage = "round";
  state.stage = stage;
  introView?.toggleAttribute("hidden", stage !== "intro");
  roundView.hidden = stage !== "round";
  finishView.hidden = stage !== "finish";
  completeView.hidden = stage !== "complete";
  updateProgress();

  let heading;
  if (stage === "intro") {
    releaseAudio();
    heading = byId("intro-title");
  } else if (stage === "round") {
    heading = byId("round-title");
    updateRoundText();
    previousButton.disabled = state.round === 0 && !introView;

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
      updateSubmitButtonText();
      if (!form) status(submitStatus, "formUnavailable", true);
      else status(submitStatus, state.pending ? "retryHelp" : "");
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
        status(voteError, "upToTwo", true);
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
    status(voteError, "chooseAnswer", true);
    voteOptions[0].focus();
    return;
  }
  if (answer.choice === "E" && !answer.other.trim()) {
    status(voteError, "enterOther", true);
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
  } else if (introView) {
    showStage("intro");
  }
});

startButton?.addEventListener("click", () => showStage("round"));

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
      status(submitStatus, "enterName", true);
      listenerName.focus();
      return;
    }

    const incomplete = state.answers.findIndex(answer =>
      !choices.includes(answer?.choice) || (answer.choice === "E" && !answer.other.trim())
    );
    if (incomplete !== -1) {
      state.round = incomplete;
      showStage("round");
      status(voteError, "answerRound", true);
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
  updateSubmitButtonText();
  status(submitStatus, "sendingMessage");

  try {
    await sendBallot(state.pending);
    showStage("complete");
  } catch {
    status(submitStatus, "sendError", true);
    sendButton.disabled = false;
  } finally {
    sending = false;
    updateSubmitButtonText();
  }
});

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    language = button.dataset.language;
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // The language choice still works for the current visit.
    }
    applyLanguage();
  });
}

showStage(state.stage, false);
applyLanguage();
