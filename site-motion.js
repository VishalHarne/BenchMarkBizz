(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) return;

  const revealTargets = document.querySelectorAll(
    ".hero-content, .hero-philosophy-panel, .hero-products > *, .market-quote, " +
    ".equibulls-heading, .founders-heading, .founder-card, .equibulls-value, " +
    ".journey-block, .equibulls-tagline, .section-title, .card, .combined-form, " +
    ".contact-info, .company-banner, .intro, .brand-strip, .gallery-card"
  );

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal-on-scroll");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 85}ms`);
  });

  document.body.classList.add("motion-ready");

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -36px 0px"
  });

  revealTargets.forEach(element => {
    if (element.getBoundingClientRect().top < 0) {
      element.classList.add("is-visible");
      return;
    }

    observer.observe(element);
  });
})();
