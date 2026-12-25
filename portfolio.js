const searchDialog = document.querySelector(".search-dialog");
const searchInput = document.querySelector("#portfolio-search");
const searchResults = document.querySelector(".search-results");
const searchStatus = document.querySelector(".search-status");
const openSearch = document.querySelector("[data-open-search]");
const searchViewport = window.visualViewport;
const searchEntries = Array.from(document.querySelectorAll("[data-search]"), (target) => ({
  target,
  label: target.dataset.search,
  terms: (target.dataset.search + " " + (target.dataset.keywords || "")).toLocaleLowerCase("id")
}));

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
  searchResults.scrollTop = 0;
  searchStatus.textContent = matches.length ? matches.length + " hasil" : "Tidak ada hasil.";
}

function fitSearchToViewport() {
  if (!searchDialog.open || !searchViewport) return;
  searchDialog.style.setProperty("--search-visible-top", searchViewport.offsetTop + "px");
  searchDialog.style.setProperty("--search-visible-height", searchViewport.height + "px");
}

function showSearch() {
  if (searchDialog.open) {
    searchInput.focus();
    return;
  }
  searchInput.value = "";
  renderSearch();
  searchDialog.showModal();
  fitSearchToViewport();
  searchInput.focus();
}

if (typeof searchDialog.showModal === "function") {
  openSearch.hidden = false;
  openSearch.addEventListener("click", showSearch);
  searchInput.addEventListener("input", renderSearch);
  searchViewport?.addEventListener("resize", fitSearchToViewport);
  searchViewport?.addEventListener("scroll", fitSearchToViewport);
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
const emailAddress = document.querySelector("#email-link").pathname;
const emailFallback = document.querySelector("[data-email-fallback]");
const emailField = document.querySelector("#contact-email-address");

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(emailAddress);
      emailFallback.hidden = true;
      copyButton.textContent = "Email tersalin";
      copyStatus.textContent = "Alamat email berhasil disalin.";
      return;
    } catch {}
  }

  copyButton.textContent = "Salin email";
  emailField.value = emailAddress;
  emailFallback.hidden = false;
  emailField.focus();
  emailField.select();
  copyStatus.textContent = "Alamat email siap disalin secara manual.";
});

const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const navSections = navLinks.map((link) => document.getElementById(link.hash.slice(1)));
const siteHeader = document.querySelector(".site-header");
let navigationOffset = 0;

function highlightSection() {
  const boundary = navigationOffset + (window.visualViewport?.offsetTop ?? 0) + 2;
  const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
  let current = navSections.findLastIndex((section) => section.getBoundingClientRect().top <= boundary);
  if (atBottom) {
    const destination = navLinks.findIndex((link) => link.hash === location.hash);
    const targetTop = navSections[destination]?.getBoundingClientRect().top;
    current = targetTop >= boundary - 2 && targetTop < window.innerHeight
      ? destination
      : navSections.length - 1;
  }
  navLinks.forEach((link, index) => {
    if (current === index) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function syncNavigationOffset() {
  const nextOffset = Math.ceil(siteHeader.getBoundingClientRect().height) + 12;
  if (nextOffset !== navigationOffset) {
    navigationOffset = nextOffset;
    document.documentElement.style.setProperty("--navigation-offset", navigationOffset + "px");
  }
  highlightSection();
}

let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    highlightSection();
    scrollFrame = 0;
  });
}, { passive: true });
window.addEventListener("hashchange", highlightSection);
window.addEventListener("resize", syncNavigationOffset);
if (typeof ResizeObserver === "function") new ResizeObserver(syncNavigationOffset).observe(siteHeader);
syncNavigationOffset();

if (!CSS.supports("animation-timeline: view()") && typeof IntersectionObserver === "function" && Element.prototype.animate) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches || target.contains(document.activeElement)) continue;
      target.animate(
        [{ opacity: .84, translate: "0 10px" }, { opacity: 1, translate: "0 0" }],
        { duration: 330, easing: "ease-out" }
      );
    }
  }, { threshold: .12 });

  document.querySelectorAll(".section-heading, .profile-intro, .profile-facts, .experience-entry, .project-card, .contact-inner > *")
    .forEach((target) => revealObserver.observe(target));
}
