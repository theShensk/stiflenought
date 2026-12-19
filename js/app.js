import { makeSearchIndex, searchMatchups } from "./search.js";
import { setupPreview } from "./card-preview.js";
import { renderSideboard } from "./sideboard.js";

const panel = document.querySelector("#panel");
const query = document.querySelector("#q");
const picker = document.querySelector("#pick");
const list = document.querySelector("#list");

async function loadData(name) {
  const response = await fetch("./data/" + name + ".json");
  if (!response.ok) throw new Error("Could not load " + name);
  return response.json();
}
async function start() {
  const [matchups, cards, aliases] = await Promise.all(
    ["matchups", "cards", "aliases"].map(loadData),
  );
  const index = makeSearchIndex(matchups, aliases);
  const preview = setupPreview(cards, aliases);
  let current = "sligh";
  function choose(id) {
    current = id;
    query.value = "";
    render();
  }
  function render() {
    const results = searchMatchups(index, query.value);
    if (!results.some((entry) => entry.id === current))
      current = results[0]?.id;
    picker.replaceChildren();
    list.replaceChildren();
    for (const { id, name } of results) {
      picker.add(new Option(name, id, false, id === current));
      const button = document.createElement("button");
      const arrow = document.createElement("span");
      arrow.textContent = "›";
      button.append(name, arrow);
      button.classList.toggle("active", id === current);
      button.onclick = () => choose(id);
      list.append(button);
    }
    if (!current) {
      panel.textContent = "No matches. Try a shorter card name.";
      return;
    }
    renderSideboard(panel, current, matchups[current], preview);
  }
  query.oninput = render;
  picker.onchange = () => choose(picker.value);
  render();
}
start().catch((error) => {
  console.error(error);
  panel.textContent =
    "Unable to load the guide. Check your connection and reload the page.";
});
