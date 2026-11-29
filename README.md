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

## LessWrong post widget

Both versions are self-contained HTML files that run offline and inside an `allow-scripts` sandbox.

To embed it, use **Copy LessWrong widget** on the hosted page. In a LessWrong post draft, type `/widget` on a new line, choose **Custom Widget**, paste the HTML in code view, and switch to preview. You can also copy the file directly from this repository. A pasted widget keeps the version you copied.

### Separate starting contributions

This version compares talks that present the same evidence and opportunities with different levels of moral pressure. Responders are the fraction `r` of listeners disposed to pivot after hearing a serious case. Both groups can already be doing useful work at zero pressure. [Open this widget](https://nik-s17.github.io/ai-safety-communication-model/baselines.html) or [edit the self-contained source](dist/baselines.html).

The five-year expected impact per ten audience members is `I(d) = r R M [1 + a g(d)] + (1 − r) S [1 − b d]`. After the calm talk, ten responders finish `R` projects and ten non-responders contribute `S` ordinary projects’ worth of support, including civic or professional action. One responder project is worth `M` ordinary projects at every pressure. At full pressure, `a` is the fraction of extra responder projects and `b` is the fraction of non-responder support lost. Adding two projects per ten gives `a = 0.2`. Keeping eight support units per ten gives `b = 0.2`.

The graph reports `100 × [I(d) − I(0)] / I(0)`. The curve `g(d) = d + (4h − 2)d(1 − d)` passes through zero, the chosen halfway share `h`, and one. The halfway slider runs from 25% to 75% so this single quadratic stays monotone. The optional shaded band shows sensitivity to the responder rate. A zero baseline has an undefined percentage change.

Both starting amounts default to ten for comparison with the previous widget. With all other defaults, full pressure gives −4%. Changing only non-responders’ starting support from ten to five gives +2.86%. Both are illustrative scenarios.

### Previous version with equal starting contributions

The previous version assumes equal initial project counts per person. [Open the previous widget](https://nik-s17.github.io/ai-safety-communication-model/post.html) or [edit its self-contained source](dist/post.html).

The post version starts from projects each group would actually finish over five years after the same talk with zero moral pressure. For every ten such projects, readers set how many extra projects responders complete (E) and how many other listeners’ projects still happen (K) at full pressure. The model gives both groups the same average initial number of completions per person. Each responder project has impact M relative to another listener’s project under either talk. The multiplier slider uses two logarithmic decades from 1× to 100×, with 10× at its midpoint.

Pressure d changes the number of completions. Each responder project has the same value M at every pressure. Let g(d) be the share of the extra responder projects induced at pressure d. The two groups' project counts per ten baseline projects are `10 + E × g(d)` and `10 − (10 − K) × d`. Their weighted total is `I(d) = r × M × [10 + E × g(d)] + (1 − r) × [10 − (10 − K) × d]`. The chart reports `100 × [I(d) − I(0)] / I(0)`, with optional shading for uncertainty about r.

The halfway slider sets h = g(0.5). For h between 25% and 75%, the unique quadratic through (0, 0), (0.5, h) and (1, 1) is `g(d) = d + (4h − 2)d(1 − d)`. At 50% this gives the proportional model. For h above 75%, gains build to saturation at `b = 0.5 / (1 − √(1 − h))`, with `g(d) = 1 − max(0, 1 − d/b)²`. For h below 25%, the curve is the reflection `1 − g(1 − d)` of the early-gains curve calibrated at `1 − h`. These extensions keep the full 0–100% halfway control monotone and bounded.

The illustrative default is 70% of extra projects by half pressure. With 25% responders, two extra per ten, eight of ten kept and 2× project impact, the percent change simplifies to `2.4d − 6.4d²`. It peaks at 18.75% pressure in the continuous model (19% on the slider) and reaches −4% at full pressure. The chart compares all 101 selectable levels and reports ties when present.

## Hosting

The GitHub Pages workflow publishes `dist/` on pushes to main and can also be run manually. Select GitHub Actions in repository Settings → Pages. No runtime dependency on ChatGPT hosting.

## Offline copies and exports

Run `node scripts/bundle.mjs` to generate `communication-lab.html` and `communication-lab-advanced.html`. Keep them together for navigation. The hosted app can copy scenario links and export SVG figures and JSON assumptions.
