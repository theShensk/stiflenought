import { makeSearchIndex, searchMatchups } from "./search.js";
import { setupPreview } from "./card-preview.js";
import { renderSideboard } from "./sideboard.js";

const panel = document.querySelector("#panel");
const query = document.querySelector("#q");
const picker = document.querySelector("#pick");
const list = document.querySelector("#list");

// Ratings are from the Dreadnought player's perspective.
function ratingIcon(rating) {
  switch (rating) {
    case "Favourable":
    case "Slightly favourable":
      return "🟢";
    case "Even":
    case "Fairly even":
    case "Even to slightly favourable":
    case "Depends on build":
      return "🟡";
    case "Unfavourable":
    case "Slightly unfavourable":
      return "🔴";
    default:
      return "⚪";
  }
}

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
  const storageKey = "stiflenought.lastMatchup";
  let current = "sligh";
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved && Object.hasOwn(matchups, saved)) current = saved;
  } catch {
    // Storage can be unavailable in private browsing.
  }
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
      const rating = matchups[id].favourability ?? "Unrated";
      const suffix = matchups[id].experimental ? " · Experimental" : "";
      const label = ratingIcon(rating) + " " + name + suffix;
      picker.add(new Option(label, id, false, id === current));
      const button = document.createElement("button");
      const arrow = document.createElement("span");
      arrow.textContent = "›";
      button.title = rating;
      button.ariaLabel = name + ", " + rating + suffix;
      button.append(label, arrow);
      button.classList.toggle("active", id === current);
      button.onclick = () => choose(id);
      list.append(button);
    }
    if (!current) {
      preview.preload(panel);
      panel.textContent = "No matches. Try a shorter card name.";
      return;
    }
    const matchup = matchups[current];
    // A single search result is also a selection on mobile.
    if (!query.value || results.length === 1) {
      try {
        localStorage.setItem(storageKey, current);
      } catch {
        // Keep the guide usable if persistence is blocked.
      }
    }
    renderSideboard(panel, current, matchup, preview);
    preview.preload(panel);
    const rating = matchup.favourability ?? "Unrated";
    const verdict = document.createElement("div");
    const badge = document.createElement("strong");
    badge.textContent = ratingIcon(rating) + " " + rating;
    verdict.append(badge);
    if (matchup.experimental) {
      const notice = document.createElement("p");
      const tag = document.createElement("strong");
      tag.textContent = "Experimental *";
      tag.style.color = "#ffcf78";
      const source = document.createElement("a");
      source.href = "https://medium.com/@diliz13/stiflenought-sideboard-guide-by-diliz-2026-spanish-nationals-b30fa9e228c4";
      source.textContent = "Diliz’s 2026 guide ↗";
      source.target = "_blank";
      source.rel = "noopener";
      notice.append(tag, " · AI-generated swaps and notes for Mario’s 75, inspired by ",
        source, ". These plans haven’t been playtested.");
      verdict.append(notice);
    }
    if (matchup.ratingNote) verdict.append(" · " + matchup.ratingNote);
    panel.querySelector("h1").after(verdict);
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
