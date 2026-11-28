"use strict";

const languageKey = "guitar-test-language";
const english = {
  pageTitle: "Guitar Listening Test Results",
  siteTitle: "Guitar Listening Test",
  languageSelector: "Language",
  results: "Test results",
  summary: "Mauro picked D 4ths most often, and Marko picked the E Standard family most often. The E Standard family leads the preliminary total from these two listeners (8.83/20). Choices matched on 5 of 10 repeated riff comparisons.",
  scrollHint: "Scroll the table sideways to see all columns.",
  resultsTable: "Results table",
  name: "Name",
  consistency: "Consistency",
  dFourths: "D 4ths",
  dStandard: "D Standard",
  eStandard: "E Standard family",
  allSame: "All sound the same",
  other: "Other",
  sum: "Sum",
  nameHelp: "The name the listener entered when submitting their answers.",
  consistencyHelp: "The number of riffs where the listener made the same choice both times. Each listener heard five riffs twice.",
  dFourthsHelp: "Weighted points for D 4ths. The number after the slash is the total number of rounds.",
  dStandardHelp: "Weighted points for D Standard. The number after the slash is the total number of rounds.",
  eStandardHelp: "Weighted points for the E Standard family, including Drop D, used for the Mastodon riff.",
  allSameHelp: "The number of rounds where the listener said all three takes sounded the same. Each such answer gives a third of a point to each tuning.",
  otherHelp: "The number of rounds where the listener selected Other and added a written reason.",
  scoring: "One pick gives a full point to that tuning, and two picks give half a point each. “All sound the same” gives each tuning a third of a point. “Other” awards no points. Scores are rounded to two decimal places.",
  otherResponses: "Other responses",
  noOtherResponses: "No written reasons were submitted in these two responses.",
  back: "Back to the test",
};

const localized = [...document.querySelectorAll("[data-i18n], [data-i18n-label]")].map(element => {
  const attribute = element.hasAttribute("data-i18n-label") ? "aria-label" : null;
  return {
    element,
    attribute,
    key: element.dataset.i18n ?? element.dataset.i18nLabel,
    croatian: attribute ? element.getAttribute(attribute) : element.textContent,
  };
});
const scoreCells = document.querySelectorAll("[data-score-sixths]");
const languageButtons = document.querySelectorAll("[data-language]");
const tableScroll = document.querySelector(".result-table-scroll");
const helpButtons = document.querySelectorAll(".result-column");
let openTip = null;
let dismissTimer;

function applyLanguage(language) {
  document.documentElement.lang = language;
  for (const { element, attribute, key, croatian } of localized) {
    const text = language === "en" ? english[key] : croatian;
    if (attribute) element.setAttribute(attribute, text);
    else element.textContent = text;
  }
  const scoreFormat = new Intl.NumberFormat(language === "hr" ? "hr-HR" : "en", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  for (const cell of scoreCells) {
    const score = scoreFormat.format(Number(cell.dataset.scoreSixths) / 6);
    cell.textContent = score + "/" + cell.dataset.maximum;
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", button.dataset.language === language);
  }
}

function positionTip() {
  if (!openTip) return;
  const { button, tip } = openTip;
  const anchor = button.getBoundingClientRect();
  const viewport = tableScroll.getBoundingClientRect();
  const leftEdge = button === helpButtons[0] ? viewport.left : helpButtons[0].getBoundingClientRect().right;
  if (anchor.right <= leftEdge || anchor.left >= viewport.right ||
      anchor.bottom <= 0 || anchor.top >= window.innerHeight) {
    closeTip();
    return;
  }

  const { width, height } = tip.getBoundingClientRect();
  const center = (Math.max(anchor.left, leftEdge) + Math.min(anchor.right, viewport.right)) / 2;
  const left = Math.max(12, Math.min(center - width / 2, window.innerWidth - width - 12));
  const top = anchor.bottom + 6 + height <= window.innerHeight - 12
    ? anchor.bottom + 6
    : Math.max(12, anchor.top - height - 6);
  tip.style.left = left + "px";
  tip.style.top = top + "px";
}

function openTooltip(button, pinned = false) {
  clearTimeout(dismissTimer);
  if (openTip?.button !== button) closeTip();
  const tip = document.getElementById(button.getAttribute("aria-describedby"));
  openTip = { button, tip, pinned };
  button.setAttribute("aria-expanded", "true");
  tip.hidden = false;
  positionTip();
}

function closeTip() {
  clearTimeout(dismissTimer);
  if (!openTip) return;
  openTip.button.setAttribute("aria-expanded", "false");
  openTip.tip.hidden = true;
  openTip = null;
}

function dismissUnpinned() {
  clearTimeout(dismissTimer);
  dismissTimer = setTimeout(() => {
    if (!openTip || openTip.pinned) return;
    const { button, tip } = openTip;
    if (document.activeElement !== button && !button.matches(":hover") && !tip.matches(":hover")) {
      closeTip();
    }
  }, 150);
}

for (const button of helpButtons) {
  const tip = document.getElementById(button.getAttribute("aria-describedby"));
  button.addEventListener("focus", () => openTooltip(button));
  button.addEventListener("blur", () => {
    if (openTip?.button === button) closeTip();
  });
  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && !openTip?.pinned) openTooltip(button);
  });
  button.addEventListener("pointerleave", dismissUnpinned);
  tip.addEventListener("pointerenter", () => clearTimeout(dismissTimer));
  tip.addEventListener("pointerleave", dismissUnpinned);
  button.addEventListener("click", () => {
    if (openTip?.button === button && openTip.pinned) closeTip();
    else openTooltip(button, true);
  });
}

document.addEventListener("pointerdown", event => {
  if (openTip && !openTip.button.contains(event.target) && !openTip.tip.contains(event.target)) {
    closeTip();
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && openTip) closeTip();
});
window.addEventListener("resize", positionTip);
window.addEventListener("scroll", positionTip, true);

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    const language = button.dataset.language;
    closeTip();
    applyLanguage(language);
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // The language still works for this visit.
    }
  });
}
try {
  if (localStorage.getItem(languageKey) === "en") applyLanguage("en");
} catch {
  // The HTML already displays Croatian.
}
