# Premodern Shrimp Guide (aka Stiflenought)

**[Open the matchup guide](https://theshensk.github.io/stiflenought/)**

A mobile-friendly sideboard guide for Mono-Blue Phyrexian Dreadnought in [Premodern](https://premodernmagic.com/). The Shrimp is a 12/12 trampler for one mana. Stifle counters its sacrifice trigger, while Vision Charm can phase it out before the trigger resolves. Some matchups call for a different finish entirely, milling the opponent with Brain Freeze.

The guide puts **36 matchup plans** in one place so you can look up a deck, review the key plays and check off your swaps between games.

## Using the guide

1. Pick a matchup or search by deck name, nickname or card. Try `Wild Mongrel` to find both Madness and ZIMS. Search covers the guide’s notes, threats and sideboard plans. It doesn’t contain every opponent’s full decklist.
2. Tap a **quantity** to check off all copies of that card. Changing the matchup or search resets the checklist.
3. Tap a **card name** to see its old-border printing, mana cost and Oracle text. All 137 previews use English printings from Premodern-era sets.
4. Check **Your game plan** and **Watch after boarding** for timing tips and possible answers. Opposing lists vary, and some threats may already be in the main deck.

The swaps assume the primer’s 75 cards. The mirror intentionally goes to 61 cards after boarding. An asterisk (*) marks AI-added advice or estimates of opposing sideboard cards.

## Technology

GitHub Pages serves static HTML, responsive CSS and vanilla JavaScript modules. The app uses relative paths so it also works under the repository’s Pages subdirectory. It fetches local JSON files and loads each card image when you open its preview. There’s no backend, framework, live card API or build step.

### Run locally

From the repository root, run `python -m http.server 8080 --bind 127.0.0.1` and open [localhost:8080](http://localhost:8080/). Opening the HTML directly may block JavaScript modules and JSON requests.

For a self-contained offline copy, download the [original v3 index.html](https://raw.githubusercontent.com/theShensk/stiflenought/9f96008bbc410226b63d09ed3566cd1a3bd67146/index.html) and open the saved file in your browser. That snapshot won’t include later updates.

### Editing the guide

| Path | Contents |
| --- | --- |
| `index.html` | Page layout, matchup template and card dialog |
| `css/` | Base styles and mobile overrides |
| `js/` | Application startup, search, checklist and preview modules |
| `data/matchups.json` | One object per deck with its strategy, swaps, threats and attributed notes |
| `data/decklist.json` | Main deck and sideboard quantities used by the validator |
| `data/cards.json` and `assets/cards/` | Card metadata and old-border JPEGs |
| `data/aliases.json` | Shorthand used to link card names in the guide |

Use exact card names for swaps and threats. Mark supplemental notes with `"source": "ai"` and inferred threat lists with `"threatSource": "ai"` to display the asterisk.

Run `node tests/validate.mjs` with Node 22.12+ to check deck size, available copies, post-board totals, card references, image files and common searches. No package installation is required.

## Experimental matchups

Search for **Experimental** or **Diliz** to see the 11 additional matchups. The original 25 entries are unchanged. The new plans use the same 75 and have no assigned favourability. Each shows a default swap, with conditional adjustments in the post-board notes.

The matchup choices and sideboarding ideas draw on [Diliz’s 2026 Spanish Nationals guide](https://medium.com/@diliz13/stiflenought-sideboard-guide-by-diliz-2026-spanish-nationals-b30fa9e228c4). The starred plans, swaps and threat estimates are AI-generated adaptations for Mario’s list. They have not been playtested or endorsed by either author.

## Credits and sources

Special thanks to **Mario Longobardi**, creator of the original [Mono-Blue Dreadnought primer](https://mlongob.github.io/dreadnought-primer/). His decklist, sideboard map and matchup analysis are the foundation of this guide. Read the primer for the reasoning behind the swaps, mulligans and sequencing.

- [Scryfall](https://scryfall.com/) supplied card images, printing metadata and links to individual cards through its [bulk data](https://scryfall.com/docs/api/bulk-data).
- Scryfall bulk data also supplied the rules and card details for the 21 previews added with the experimental matchups.
- [MTGJSON](https://mtgjson.com/) supplied mana costs, card types, Oracle text and power/toughness through its AtomicCards dataset. Card data reflects the version bundled with this release.
- Additional decklists and sideboard examples came from [Premodern](https://premodernmagic.com/decks)
- Additional gameplay and decklist references include Fluorescent Fungus’s [Stiflenought vs. Pit Rack](https://www.youtube.com/watch?v=UASlkjPVHu0)

This is an unofficial fan project. Magic: The Gathering, card images and rules text are © Wizards of the Coast LLC. Artwork is credited to the artists named on the cards. This project is not affiliated with or endorsed by Wizards of the Coast.
