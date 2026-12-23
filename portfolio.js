const searchDialog = document.querySelector(".search-dialog");
const searchInput = document.querySelector("#portfolio-search");
const searchResults = document.querySelector(".search-results");
const searchStatus = document.querySelector(".search-status");
const openSearch = document.querySelector("[data-open-search]");
const searchEntries = Array.from(document.querySelectorAll("[data-search]"), (target) => ({
  target,
  label: target.dataset.search,
  terms: (target.dataset.search + " " + (target.dataset.keywords || "")).toLocaleLowerCase("id")
}));

const themeToggle = document.querySelector("[data-theme-toggle]");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const themeColor = document.querySelector('meta[name="theme-color"]');
let savedTheme;
try {
  const stored = localStorage.getItem("portfolio-theme");
  if (stored === "dark" || stored === "light") savedTheme = stored;
} catch {}

function applyTheme() {
  const theme = savedTheme || (systemTheme.matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeColor.content = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
}

themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
  savedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("portfolio-theme", savedTheme); } catch {}
  applyTheme();
});
systemTheme.addEventListener("change", applyTheme);
applyTheme();

document.querySelectorAll(".project-card").forEach((card) => {
  const detail = card.querySelector(".project-title");
  card.dataset.cardClick = "";
  card.addEventListener("click", (event) => {
    if (event.target.closest("a, button, summary") || window.getSelection()?.toString()) return;
    if (event.ctrlKey || event.metaKey) {
      window.open(detail.href, "_blank", "noopener");
    } else {
      location.assign(detail.href);
    }
  });
});

function renderSearch() {
  const terms = searchInput.value.trim().toLocaleLowerCase("id").split(/\s+/);
  const matches = searchEntries.filter((entry) => terms.every((term) => entry.terms.includes(term)));
  const results = document.createDocumentFragment();

  for (const { target, label } of matches) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + target.id;
    link.textContent = label;
    link.addEventListener("click", () => {
      searchDialog.close();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    });
    row.append(link);
    results.append(row);
  }

  searchResults.replaceChildren(results);
  searchStatus.textContent = matches.length ? matches.length + " hasil" : "Tidak ada hasil.";
}

function showSearch() {
  if (searchDialog.open) {
    searchInput.focus();
    return;
  }
  searchInput.value = "";
  renderSearch();
  searchDialog.showModal();
  searchInput.focus();
}

if (typeof searchDialog.showModal === "function") {
  openSearch.hidden = false;
  openSearch.addEventListener("click", showSearch);
  searchInput.addEventListener("input", renderSearch);
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      showSearch();
    }
  });
  searchDialog.addEventListener("keydown", (event) => {
    const links = Array.from(searchResults.querySelectorAll("a"));
    const focused = links.indexOf(document.activeElement);
    if (event.key === "Enter" && document.activeElement === searchInput && links.length) {
      event.preventDefault();
      links[0].click();
      return;
    }
    if (!links.length || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "ArrowDown") {
      (links[focused + 1] || searchInput).focus();
    } else {
      (focused === -1 ? links.at(-1) : links[focused - 1] || searchInput).focus();
    }
  });
}

const timelineToggle = document.querySelector("[data-toggle-timeline]");
const timelineItems = Array.from(document.querySelectorAll(".timeline details"));

function updateTimelineButton() {
  const fullyOpen = timelineItems.every((item) => item.open);
  timelineToggle.textContent = fullyOpen ? "Tutup semua" : "Buka semua";
}

timelineToggle.hidden = false;
timelineToggle.addEventListener("click", () => {
  const fullyOpen = timelineItems.every((item) => item.open);
  timelineItems.forEach((item) => { item.open = !fullyOpen; });
  updateTimelineButton();
});
timelineItems.forEach((item) => item.addEventListener("toggle", updateTimelineButton));

const copyButton = document.querySelector("[data-copy-email]");
const copyStatus = document.querySelector("[data-copy-status]");
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      const email = document.querySelector("#email-link").getAttribute("href").slice("mailto:".length);
      await navigator.clipboard.writeText(email);
      copyButton.textContent = "Email tersalin";
      copyStatus.textContent = "Alamat email berhasil disalin.";
    } catch {
      copyButton.textContent = "Coba salin lagi";
      copyStatus.textContent = "Alamat email belum bisa disalin. Gunakan tautan Kirim email.";
    }
  });
}

const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const navSections = navLinks.map((link) => document.getElementById(link.hash.slice(1)));
function highlightSection() {
  const boundary = document.querySelector(".site-header").offsetHeight + 40;
  const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
  const current = atBottom ? navSections.length - 1 : navSections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= boundary
  );
  navLinks.forEach((link, index) => {
    if (current === index) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    highlightSection();
    scrollFrame = 0;
  });
}, { passive: true });
window.addEventListener("resize", highlightSection);
highlightSection();

const gameDialog = document.querySelector(".game-dialog");
const gameBody = gameDialog.querySelector(".player-body");
const gameControls = gameDialog.querySelector(".player-controls");
const gameHelp = gameDialog.querySelector(".player-help");
const gameTitle = gameDialog.querySelector("#player-title");
const gameOriginal = gameDialog.querySelector(".player-original");
const directions = {
  ArrowLeft: "ArrowLeft", ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowRight: "ArrowRight",
  KeyA: "ArrowLeft", KeyW: "ArrowUp", KeyS: "ArrowDown", KeyD: "ArrowRight"
};
let pacmanDocument = null;

function movePacman(direction) {
  pacmanDocument?.dispatchEvent(new KeyboardEvent("keyup", {
    key: direction, code: direction, bubbles: true
  }));
}

function connectPacman(frame) {
  const embeddedDocument = frame.contentDocument;
  if (!embeddedDocument?.querySelector("#papan")) return;

  pacmanDocument = embeddedDocument;
  const styles = embeddedDocument.createElement("style");
  styles.textContent = `
    body { margin: 5px; }
    .container { max-inline-size: 100%; }
    #papan { display: block; max-inline-size: 100%; max-block-size: calc(100dvh - 66px); }
    .bar-player { align-items: center; font-size: clamp(13px, 4vw, 20px); }
  `;
  embeddedDocument.head.append(styles);
  embeddedDocument.addEventListener("keydown", (event) => {
    if (event.key === "Escape") gameDialog.close();
    if (directions[event.code]) event.preventDefault();
  });
  gameControls.hidden = false;
  gameHelp.hidden = false;
}

if (typeof gameDialog.showModal === "function") {
  document.querySelectorAll("[data-play-game]").forEach((launcher) => {
    launcher.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      const frame = document.createElement("iframe");
      frame.title = "Permainan " + launcher.dataset.playGame;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      if (launcher.hasAttribute("data-pacman")) {
        frame.addEventListener("load", () => connectPacman(frame), { once: true });
      }
      frame.src = launcher.href;
      gameTitle.textContent = launcher.dataset.playGame;
      gameOriginal.href = launcher.href;
      gameBody.replaceChildren(frame);
      gameDialog.showModal();
    });
  });

  gameControls.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => movePacman(button.dataset.direction));
  });
  gameDialog.addEventListener("keydown", (event) => {
    if (!pacmanDocument || !directions[event.code] || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
  });
  gameDialog.addEventListener("keyup", (event) => {
    if (!pacmanDocument || !directions[event.code] || event.ctrlKey || event.metaKey || event.altKey) return;
    movePacman(directions[event.code]);
  });
  gameDialog.addEventListener("close", () => {
    gameBody.replaceChildren();
    pacmanDocument = null;
    gameControls.hidden = true;
    gameHelp.hidden = true;
  });
}

