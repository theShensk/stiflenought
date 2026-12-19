export function setupPreview(cards, aliases) {
  const drawer = document.querySelector("#drawer");
  const image = drawer.querySelector("img");
  const link = drawer.querySelector("a");

  // Reserve the same box before and after the JPEG decodes. The stylesheet
  // caps its height on short screens and uses object-fit: contain.
  image.hidden = false;
  image.style.display = "block";
  image.style.aspectRatio = "488 / 680";
  image.style.visibility = "hidden";
  image.fetchPriority = "high";

  let timer;
  let queue = [];
  let active = 0;
  const requests = new Map();

  function pump() {
    while (active < 3 && queue.length) {
      const src = queue.shift();
      if (requests.has(src)) continue;
      const img = new Image();
      requests.set(src, img);
      active++;
      img.fetchPriority = "low";
      img.onload = img.onerror = () => {
        img.onload = img.onerror = null;
        active--;
        if (!img.naturalWidth) requests.delete(src);
        pump();
      };
      img.src = src;
    }
  }

  // Reuse the actual card links, including aliases in the strategy notes.
  // Drop queued work when the user switches decks or keeps typing.
  function preload(panel) {
    clearTimeout(timer);
    queue = [];
    for (const [src, img] of requests) {
      if (img.complete) requests.delete(src);
    }
    if (navigator.connection?.saveData) return;
    timer = setTimeout(() => {
      const links = panel.querySelectorAll("[data-art]");
      queue = [...new Set(Array.from(links, (button) => button.dataset.art))];
      pump();
    }, 300);
  }

  function showCard(name) {
    const card = cards[name];
    drawer.querySelector("#title").textContent = name;
    drawer.querySelector("#cost").textContent = card.manaCost;
    drawer.querySelector("#type").textContent = card.type;
    drawer.querySelector("#rules").textContent = card.oracleText;
    drawer.querySelector("#pt").textContent = card.power
      ? card.power + "/" + card.toughness
      : "";
    link.href = card.scryfall;
    image.style.visibility = "hidden";
    queue = queue.filter((src) => src !== card.image);
    image.alt = name;
    image.src = card.image;
    if (image.complete && image.naturalWidth) image.style.visibility = "visible";
    drawer.showModal();
    drawer.scrollTop = 0;
  }
  image.onload = () => (image.style.visibility = "visible");
  image.onerror = () => (image.style.visibility = "hidden");
  drawer.querySelector("#close").onclick = () => drawer.close();
  drawer.onclick = (e) => {
    if (e.clientX < drawer.getBoundingClientRect().left) drawer.close();
  };
  function cardButton(name, label = name, style = "ref") {
    const button = document.createElement("button");
    button.className = style;
    button.dataset.art = cards[name].image;
    button.textContent = label;
    button.onclick = () => showCard(name);
    return button;
  }
  // Prefer a complete name like Vision Charm over its shorthand Charm.
  const names = [...Object.keys(cards), ...Object.keys(aliases)].sort(
    (a, b) => b.length - a.length,
  );
  const pattern = new RegExp(
    "\\b(" +
      names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")\\b",
    "g",
  );
  function linkify(text) {
    const fragment = document.createDocumentFragment();
    text
      .split(pattern)
      .forEach((part, i) =>
        fragment.append(i % 2 ? cardButton(aliases[part] ?? part, part) : part),
      );
    return fragment;
  }
  return { cardButton, linkify, preload };
}
