export function setupPreview(cards, aliases) {
  const drawer = document.querySelector("#drawer");
  const image = drawer.querySelector("img");
  const link = drawer.querySelector("a");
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
    image.hidden = true;
    image.alt = name;
    image.src = card.image;
    drawer.showModal();
    drawer.scrollTop = 0;
  }
  image.onload = () => (image.hidden = false);
  image.onerror = () => (image.hidden = true);
  drawer.querySelector("#close").onclick = () => drawer.close();
  drawer.onclick = (e) => {
    if (e.clientX < drawer.getBoundingClientRect().left) drawer.close();
  };
  function cardButton(name, label = name, style = "ref") {
    const button = document.createElement("button");
    button.className = style;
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
  return { cardButton, linkify };
}
