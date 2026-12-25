const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const motionHeader = document.querySelector(".portfolio-home .site-header");
const motionHero = document.querySelector(".portfolio-home .hero");
let progressFrame = 0;

function paintReadingProgress() {
  progressFrame = 0;
  if (!motionHeader || motionPreference.matches) return;
  const page = document.documentElement;
  const scrollRange = Math.max(1, page.scrollHeight - page.clientHeight);
  const progress = Math.max(0, Math.min(1, window.scrollY / scrollRange));
  motionHeader.style.setProperty("--page-progress", progress);
  const heroLift = Math.max(0, Math.min(32, window.scrollY / 9));
  motionHero?.style.setProperty("--hero-lift", -heroLift + "px");
}

function queueReadingProgress() {
  if (!progressFrame && !motionPreference.matches) {
    progressFrame = requestAnimationFrame(paintReadingProgress);
  }
}

if (motionHeader) {
  window.addEventListener("scroll", queueReadingProgress, { passive: true });
  window.addEventListener("resize", queueReadingProgress);
  motionPreference.addEventListener("change", queueReadingProgress);
  paintReadingProgress();
}

if (typeof IntersectionObserver === "function" && Element.prototype.animate) {
  const targets = document.querySelectorAll(
    ".section-heading h2, .profile > h2, .profile-intro, .profile-facts, .experience-entry, " +
    ".project-card, .contact-inner > *, .project-detail-grid > *, .experience-narrative"
  );
  const animations = new WeakMap();
  const visibleTargets = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    let delay = 0;
    for (const entry of entries) {
      const { target, isIntersecting } = entry;
      if (!isIntersecting) {
        visibleTargets.delete(target);
        if (animations.get(target)?.playState !== "running") animations.delete(target);
        continue;
      }
      visibleTargets.add(target);
      if (animations.has(target) || motionPreference.matches || target.contains(document.activeElement)) continue;

      const distance = target.matches("h2") ? 42 : 30;
      const animation = target.animate(
        [{ opacity: .22, translate: "0 " + distance + "px" }, { opacity: 1, translate: "0 0" }],
        { duration: 640, delay, easing: "cubic-bezier(.22, .7, .25, 1)", fill: "backwards" }
      );
      animations.set(target, animation);
      animation.addEventListener("finish", () => {
        if (!visibleTargets.has(target)) animations.delete(target);
      }, { once: true });
      delay = Math.min(delay + 65, 195);
    }
  });

  function syncScrollMotion() {
    observer.disconnect();
    for (const target of targets) {
      animations.get(target)?.cancel();
      animations.delete(target);
      visibleTargets.delete(target);
      if (!motionPreference.matches) observer.observe(target);
    }
  }

  document.addEventListener("focusin", (event) => {
    for (const target of targets) {
      if (target.contains(event.target)) animations.get(target)?.cancel();
    }
  });
  motionPreference.addEventListener("change", syncScrollMotion);
  syncScrollMotion();
}
