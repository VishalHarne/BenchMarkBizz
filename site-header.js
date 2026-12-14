(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const menuButton = header.querySelector(".menu-toggle");
  const searchButton = header.querySelector(".search-toggle");
  const navigation = header.querySelector(".primary-navigation");
  const searchPanel = header.querySelector(".header-search");
  const searchInput = header.querySelector("#site-search");

  const closeMenu = () => {
    navigation.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  };

  const closeSearch = () => {
    searchPanel.hidden = true;
    searchButton.setAttribute("aria-expanded", "false");
    searchButton.setAttribute("aria-label", "Open site search");
  };

  menuButton.addEventListener("click", () => {
    const opening = menuButton.getAttribute("aria-expanded") !== "true";
    closeSearch();
    navigation.hidden = !opening;
    menuButton.setAttribute("aria-expanded", String(opening));
    menuButton.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
  });

  searchButton.addEventListener("click", () => {
    const opening = searchButton.getAttribute("aria-expanded") !== "true";
    closeMenu();
    searchPanel.hidden = !opening;
    searchButton.setAttribute("aria-expanded", String(opening));
    searchButton.setAttribute("aria-label", opening ? "Close site search" : "Open site search");
    if (opening) searchInput.focus();
  });

  navigation.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("click", event => {
    if (!header.contains(event.target)) {
      closeMenu();
      closeSearch();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const menuWasOpen = !navigation.hidden;
    const searchWasOpen = !searchPanel.hidden;
    closeMenu();
    closeSearch();
    if (menuWasOpen) menuButton.focus();
    else if (searchWasOpen) searchButton.focus();
  });

  searchPanel.addEventListener("submit", event => {
    event.preventDefault();
    const query = searchInput.value.trim().toLocaleLowerCase();
    const status = searchPanel.querySelector(".search-status");
    if (!query) {
      status.textContent = "Enter a topic or service to search.";
      return;
    }

    const sections = [...document.querySelectorAll("main section[id], body > section[id]")]
      .filter(section => section.textContent.toLocaleLowerCase().includes(query));
    const relevance = section => {
      const headings = [...section.querySelectorAll("h1, h2, h3, h4")]
        .map(heading => heading.textContent.toLocaleLowerCase());
      return headings.some(heading => heading.includes(query)) ? 2 : 1;
    };
    const match = sections.sort((first, second) => relevance(second) - relevance(first))[0];
    if (!match) {
      status.textContent = "No matching section found on this page.";
      return;
    }

    document.querySelectorAll(".search-target").forEach(section => section.classList.remove("search-target"));
    const matchingCard = [...match.querySelectorAll(".gallery-card")]
      .find(card => !card.hidden && card.textContent.toLocaleLowerCase().includes(query));
    const target = matchingCard || match;
    target.classList.add("search-target");
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
    const heading = matchingCard
      ? matchingCard.querySelector(".person-name")
      : match.querySelector("h1, h2, h3");
    status.textContent = `Jumped to ${heading ? heading.textContent.trim() : "the matching section"}.`;
  });
})();
