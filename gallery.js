(() => {
  const gallery = document.querySelector(".gallery-container");
  if (!gallery) return;

  const cards = [...gallery.querySelectorAll(".gallery-card")];
  const searchInput = document.querySelector("#gallery-search");
  const personFilter = document.querySelector("#person-filter");
  const indexBar = document.querySelector("#index-bar");
  const count = document.querySelector("#gallery-result-count");
  const emptyMessage = document.querySelector("#gallery-empty");
  const clearButton = document.querySelector("#clear-filters");
  const lightbox = document.querySelector("#gallery-lightbox");
  const lightboxImage = document.querySelector("#lightbox-image");
  const lightboxName = document.querySelector("#lightbox-name");
  const lightboxPosition = document.querySelector("#lightbox-position");
  const closeButton = document.querySelector(".lightbox-close");
  let activeLetter = "";
  let lastTrigger = null;

  const nameFor = card => card.querySelector(".person-name").textContent.trim();
  const normalizedName = name => name.replace(/^(?:hon(?:ourable)?\.?\s*|shri\s+)/i, "").trim();
  const initialFor = name => normalizedName(name).charAt(0).toLocaleUpperCase();
  const people = [...new Set(cards.map(nameFor))]
    .sort((first, second) => normalizedName(first).localeCompare(normalizedName(second)));
  const letters = [...new Set(people.map(initialFor))].sort();

  people.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    personFilter.append(option);
  });

  const addIndexButton = (label, letter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.letter = letter;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", letter ? `Show names beginning with ${letter}` : "Show all names");
    indexBar.append(button);
  };

  addIndexButton("All", "");
  letters.forEach(letter => addIndexButton(letter, letter));

  const updateGallery = () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    const selectedPerson = personFilter.value;
    let visibleCount = 0;

    cards.forEach(card => {
      const name = nameFor(card);
      const searchableText = `${name} ${[...card.querySelectorAll(".person-position")]
        .map(position => position.textContent.trim()).join(" ")}`.toLocaleLowerCase();
      const matchesQuery = !query || searchableText.includes(query);
      const matchesPerson = !selectedPerson || name === selectedPerson;
      const matchesLetter = !activeLetter || initialFor(name) === activeLetter;
      card.hidden = !(matchesQuery && matchesPerson && matchesLetter);
      if (!card.hidden) visibleCount++;
    });

    emptyMessage.hidden = visibleCount > 0;
    count.textContent = visibleCount === cards.length && !query && !selectedPerson && !activeLetter
      ? `Showing all ${cards.length} moments`
      : `Showing ${visibleCount} of ${cards.length} moments`;

    indexBar.querySelectorAll("button").forEach(button => {
      const selected = button.dataset.letter === activeLetter;
      button.setAttribute("aria-pressed", String(selected));
    });
  };

  searchInput.addEventListener("input", updateGallery);
  personFilter.addEventListener("change", () => {
    activeLetter = "";
    updateGallery();
  });
  indexBar.addEventListener("click", event => {
    const button = event.target.closest("button[data-letter]");
    if (!button) return;
    activeLetter = button.dataset.letter;
    personFilter.value = "";
    updateGallery();
  });
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    personFilter.value = "";
    activeLetter = "";
    updateGallery();
    searchInput.focus();
  });

  cards.forEach(card => {
    const name = nameFor(card);
    const image = card.querySelector(".image-frame img");
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "image-open";
    trigger.setAttribute("aria-label", `View photo with ${name}`);
    image.alt = `Photo with ${name}`;
    image.loading = "lazy";
    image.decoding = "async";
    image.replaceWith(trigger);
    trigger.append(image);

    trigger.addEventListener("click", () => {
      lastTrigger = trigger;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightboxName.textContent = name;
      lightboxPosition.textContent = [...card.querySelectorAll(".person-position")]
        .map(position => position.textContent.trim()).filter(Boolean).join(" · ");
      lightbox.showModal();
    });
  });

  closeButton.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && lightbox.open) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    if (lastTrigger) lastTrigger.focus();
    lastTrigger = null;
  });

  updateGallery();
})();
