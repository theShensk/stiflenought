function normalize(text) {
  return text.trim().toLowerCase().replace(/['’]/g, "");
}

export function makeSearchIndex(matchups, aliases) {
  return Object.entries(matchups)
    .map(([id, m]) => {
      const terms = [
        m.name,
        m.experimental ? "Experimental Diliz" : "",
        ...m.aliases,
        m.archetype,
        m.strategy,
        ...m.notes.map((n) => n.text),
        ...m.watchOutFor.map((t) => t.card),
        ...Object.keys(m.sideboard.in),
        ...Object.keys(m.sideboard.out),
      ];
      const words = new Set(terms.join(" ").split(/[^a-zA-Z0-9]+/));
      for (const [short, full] of Object.entries(aliases)) {
        if (words.has(short)) terms.push(full);
      }
      return { id, name: m.name, text: normalize(terms.join(" ")) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function searchMatchups(index, query) {
  const needle = normalize(query);
  return index.filter((entry) => entry.text.includes(needle));
}
