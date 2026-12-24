(() => {
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  let savedTheme;

  try {
    const stored = localStorage.getItem("portfolio-theme");
    if (stored === "dark" || stored === "light") savedTheme = stored;
  } catch {}

  function applyTheme() {
    const theme = savedTheme || (systemTheme.matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    const button = document.querySelector("[data-theme-toggle]");
    if (button) {
      button.setAttribute("aria-pressed", String(theme === "dark"));
      button.title = theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap";
    }
    return theme;
  }

  applyTheme();
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) return;

    const themeColor = document.querySelector('meta[name="theme-color"]');
    function syncControls() {
      applyTheme();
      themeColor.content = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
    }

    button.hidden = false;
    button.addEventListener("click", () => {
      savedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("portfolio-theme", savedTheme); } catch {}
      syncControls();
    });
    systemTheme.addEventListener("change", syncControls);
    syncControls();
  });
})();
