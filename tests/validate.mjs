import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { countCards } from "../js/sideboard.js";
import { makeSearchIndex, searchMatchups } from "../js/search.js";
const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../data/" + name + ".json", import.meta.url), "utf8"),
  );
const cards = read("cards"),
  deck = read("decklist"),
  matchups = read("matchups"),
  aliases = read("aliases");
function checkPile(pile, available, context) {
  for (const [card, n] of Object.entries(pile)) {
    assert(Object.hasOwn(cards, card), context + " unknown card " + card);
    assert(
      Number.isInteger(n) && n > 0 && n <= (available[card] ?? 0),
      context + " invalid quantity for " + card,
    );
  }
}
for (const [name, card] of Object.entries(cards)) {
  const image = readFileSync(new URL("../" + card.image, import.meta.url));
  assert.equal(image.readUInt16BE(), 0xffd8, name);
  assert.equal(image.readUInt16BE(image.length - 2), 0xffd9, name);
}
for (const name of Object.values(aliases))
  assert(Object.hasOwn(cards, name), name);
assert.equal(countCards(deck.main), 60);
assert.equal(countCards(deck.sideboard), 15);
for (const pile of Object.values(deck)) checkPile(pile, pile, "decklist");
for (const [id, match] of Object.entries(matchups)) {
  const swaps = match.sideboard;
  checkPile(swaps.in, deck.sideboard, id);
  checkPile(swaps.out, deck.main, id);
  assert.equal(
    60 + countCards(swaps.in) - countCards(swaps.out),
    id === "stiflenought-mirror" ? 61 : 60,
    id,
  );
  for (const threat of match.watchOutFor)
    assert(Object.hasOwn(cards, threat.card), id + " " + threat.card);
}
const index = makeSearchIndex(matchups, aliases);
for (const query of [
  "Wild Mongrel",
  "Gaea’s Blessing",
  "Stiflenaught",
  "FEB",
  "Blue Elemental Blast",
])
  assert(searchMatchups(index, query).length > 0, query);
assert.equal(searchMatchups(index, "Wild Mongrel").length, 2);
console.log(
  "Validated",
  index.length,
  "matchups and",
  Object.keys(cards).length,
  "cards.",
);
