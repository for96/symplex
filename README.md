# Symplex

[Open the simulator](https://symplex-ecru.vercel.app/) · [Italiano](README.it.md) · [JavaScript API](packages/core/README.md) · [Contribute](CONTRIBUTING.md)

Explore linear programming one pivot at a time. Symplex puts the model, feasible region and simplex tableau side by side so you can see which constraint stops a move and how the basis changes. The browser does the calculations. No account is required.

![Symplex in English showing the optimum at (2, 3), the final tableau and sensitivity ranges](docs/images/symplex-en.png)

## Try a two-minute experiment

Open **Simplex**, choose **Text**, paste the model below and select **Apply**. Use two nonnegative continuous variables with no extra upper bounds.

```text
max z = 2x1 + 3x2
subject to
x1 <= 4
x2 <= 3
x1 + x2 <= 5
```

Step forward with **→**. Compare **Gradient** (Dantzig) with **Bland** from the initial tableau.

| Rule | Vertices after the origin | Pivots | Maximum |
| --- | --- | ---: | ---: |
| Dantzig | (0, 3) → (2, 3) | 2 | 13 |
| Bland | (4, 0) → (4, 1) → (2, 3) | 3 | 13 |

Why is 13 the best possible result? Rewrite the objective as `2(x1 + x2) + x2`. The last two constraints give an upper bound of `2 × 5 + 3`, reached at (2, 3). Change 5 to 6 and compare the new result with the sensitivity table.

## Three workspaces

- **Simplex** — enter a model as text or coefficients, inspect two-phase pivots and compare cost and RHS ranges. For two variables, follow the path on the graph. For suitable integer models, apply Gomory or cover cuts and inspect dual-simplex steps.
- **Duality** — enter a candidate primal or dual solution and follow complementary slackness, feasibility checks and objective values.
- **CNF** — try `A1 => (A2 xor A3)` in **Formula** mode. Follow the logical rewrites and the conversion of each clause into a binary linear constraint. Phrase mode accepts controlled sentence patterns.

Use small teaching examples. Numerical tolerances can affect ill-conditioned inputs. An LP relaxation can have a fractional optimum. The cut controls do not implement a general mixed-integer solver.

## Run locally

Use Node.js 18+ and npm 8+ from the repository root.

```sh
npm ci
npm test
npm run build
```

Open `index.html` in a browser. React and the fonts are loaded from CDNs on first use. `npm run dev` rebuilds the bundle when files change. Refresh the browser to see the result. For service-worker testing, serve the repository on localhost, for example with `python -m http.server 8000 --bind 127.0.0.1`. The service worker requires HTTP on localhost or HTTPS.

Saved models and settings use local browser storage. Clearing site data removes them. Browser storage for a local file can differ from storage on the hosted site.

## Use the engine separately

```sh
node packages/core/examples/pivots.mjs
npm run pack:core
```

The [package guide](packages/core/README.md) covers local installation, `solveLP`, tableau history, bounds and individual cuts. The app uses that same package through an npm workspace. See the [Italian classroom exercise](docs/laboratorio.md) and [development guide](CONTRIBUTING.md).

## Project background

Symplex began as a study tool for an Operations Research course. This independent student project was developed with AI assistance.

## Distribution

This repository currently has no open-source license. The engine is packaged for local use and has not been published to npm.
