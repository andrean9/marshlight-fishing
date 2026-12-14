# Marshlight: Wild Catch

A dawn swamp fishing game in one canvas. Charge your cast to choose a spot —
Reed Bay, Deep Channel, or Open Water — watch the bobber, strike on the dip,
then fight the fish on line tension, keeping the needle in the middle sweet
spot: too slack and the hook works loose, too hard and the line snaps. Twelve
swamp species with English names fill the logbook. A daily fish market moves
every species' coin price up or down (BEFORE → AFTER on the market board), so
a catch sells at today's price — sell high. Coins buy better rods, reels,
line, and bait at the jetty shop.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

    node serve.ts

Controls: hold and release SPACE (or mouse) to cast, SPACE to strike and to
reel, L for the logbook, B for the shop, M for sound. Progress saves locally.

## Layout

- `game/src/marshlightGame.js` — game state, input, HUD, panels
- `game/src/sceneRenderer.js` — dawn marsh, jetty, angler
- `game/src/fishRenderer.js` — species silhouettes
- `game/src/speciesCatalog.js` — species, spots, rarity
- `game/src/fishMarket.js` — daily market prices, BEFORE → AFTER board
- `main.ts` — deterministic hand-in builder (game + screenshots + dossier)

Zero network, zero dependencies. MIT licensed.
