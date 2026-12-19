export function countCards(pile) {
  return Object.values(pile).reduce((sum, count) => sum + count, 0);
}
export function renderSideboard(panel, id, matchup, preview) {
  const { cardButton, linkify } = preview;
  panel.replaceChildren(
    document.querySelector("#matchup-template").content.cloneNode(true),
  );
  const find = (selector) => panel.querySelector(selector);
  find("small").textContent = matchup.archetype;
  find("h1").textContent = matchup.name;
  find(".strategy").append(linkify(matchup.strategy));
  const quantities = [];
  function updateProgress() {
    const checked = quantities.filter(
      (button) => button.ariaPressed === "true",
    ).length;
    find("#status").textContent =
      checked === quantities.length
        ? "✓ All swaps checked"
        : checked + " of " + quantities.length + " rows checked";
  }
  function renderPile(container, label, pile) {
    container.querySelector("h3").textContent =
      label + " · " + countCards(pile);
    for (const [name, count] of Object.entries(pile)) {
      const row = document.createElement("div");
      row.className = "row";
      const qty = document.createElement("button");
      qty.className = "qty";
      qty.ariaLabel = "Check " + count + " " + name;
      qty.ariaPressed = "false";
      const badge = document.createElement("b");
      badge.textContent = count;
      qty.append(badge);
      qty.onclick = () => {
        qty.ariaPressed = String(qty.ariaPressed !== "true");
        updateProgress();
      };
      quantities.push(qty);
      row.append(qty, cardButton(name, name, "card"));
      container.append(row);
    }
  }
  renderPile(find(".incoming"), "↑ In", matchup.sideboard.in);
  renderPile(find(".outgoing"), "↓ Out", matchup.sideboard.out);
  find("#reset").onclick = () => {
    quantities.forEach((q) => (q.ariaPressed = "false"));
    find("#status").textContent =
      "Tap a name for details or a number to check off copies";
  };
  find(".mirror").hidden = id !== "stiflenought-mirror";
  for (const note of matchup.notes) {
    const paragraph = document.createElement("div");
    const label = document.createElement("strong");
    label.textContent = (note.source === "ai" ? "* " : "") + (note.category ?? "Plan");
    paragraph.style.marginTop = "0.65rem";
    paragraph.append(label, " · ", linkify(note.text));
    find(".plan").append(paragraph);
  }
  if (matchup.threatSource === "ai") find(".threats h3").append(" *");
  for (const { card, condition } of matchup.watchOutFor) {
    const label = condition ? card + " (" + condition + ")" : card;
    find(".chips").append(cardButton(card, label, "chip"));
  }
  for (const name of panel.querySelectorAll("details b"))
    name.replaceChildren(linkify(name.textContent));
}
