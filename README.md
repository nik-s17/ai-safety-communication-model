# AI Safety Communication Model — WIP

An interactive toy model of how obligation framing changes useful contributions to AI safety. Five adjustable assumptions and one central graph, with a linked advanced model.

All values are illustrative; this is not an empirical forecast.

## Run

Run `npm start` and open http://localhost:4173. No installation or build is required. Run `npm test` for mathematical checks.

## Edit

- `dist/simple-model.js`: simplified equations and defaults
- `dist/simple.js`, `dist/simple.css`, `dist/index.html`: main interface
- `dist/model.js`: advanced model
- `dist/app.js`, `dist/style.css`, `dist/advanced.html`: advanced interface

Simplified model: ΔI(d) = r*C*[A*(1-exp(-3*d))-H*d²] - (1-r)*B*d.

Controls: r (responder fraction), A (responder benefit), B (nonresponder loss), C (relative contribution potential), H (high-pressure penalty). Click the graph to inspect d. Output is arbitrary contribution units per person, not percentages or risk reduction. Full assumptions are explained on the page.

The advanced model distinguishes participation through an existing career from career redirection. It adds role fit, retraining time, retention and uncertainty. Settings do not translate directly between the two models.

## Hosting

The GitHub Pages workflow publishes `dist/` on pushes to main and can also be run manually. Select GitHub Actions in repository Settings → Pages. No runtime dependency on ChatGPT hosting.

## Offline copies and exports

Run `node scripts/bundle.mjs` to generate `communication-lab.html` and `communication-lab-advanced.html`. Keep them together for navigation. The hosted app can copy scenario links and export SVG figures and JSON assumptions.
