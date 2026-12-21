# The real pages, drawn with no browser

`page.mjs` opens a built page (one land, or the whole game) in node: jsdom for the page, headless WebGL2 (the npm package `gl`, 10.0.0-rc) for the drawing. The game runs its own code, frame by frame, and hands back real pictures. It is not a browser: touch, sound, and how fast it runs on a real phone or laptop are not tested by it.

Set up in an empty folder outside the repo: `npm i gl@next jsdom@26 @napi-rs/canvas`, copy these files in, and run each with `xvfb-run -a node --max-old-space-size=3500`.

- `rite.mjs <land.html> laptop|phone <out> [w h]`: she walks up to the great altar from four sides, lights it with the game's own button, and sets her altar there; pictures of each step.
- `altar.mjs <land.html> laptop|phone <out> [w h] [views]`: the great altar from far, near, behind, dark, and as the menu sees it.
- `journey.mjs <game.html> laptop|phone <state.json> <outdir>`: the whole game, one land to a run, carrying the saves on.
- `black.mjs <land.html>`: when a picture is black, finds the model that does it.
