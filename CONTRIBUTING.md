# Working on Symplex

## Reproduce the baseline

Use Node.js 18+ with npm 8+ at the project root. Run `npm ci`, `npm test` and `npm run build`. Open `index.html` after building. To inspect an HTTP deployment locally, serve this directory on localhost and make sure previously cached resources are current.

| Path | Responsibility |
| --- | --- |
| `packages/core/src/index.js` | Public exports and validation of continuous LPs |
| `packages/core/src/simplex.js` | Two-phase simplex, tableau snapshots, dual values, sensitivity and cuts |
| `packages/core/src/duality.js` | Linear systems and complementary slackness |
| `packages/core/src/geometry.js` | Feasibility and intersections for two-variable models |
| `packages/core/src/cnf.js` | Controlled phrases, formula parsing, clause simplification and binary encoding |
| `src/engine.js` | Single bridge exposing the engine to the existing JSX views |
| `src/main.jsx`, `src/app.jsx`, `src/i18n.js` | Bundle entry, application state and translations |
| `scripts/test-cnf.mjs` | Formula truth tables, precedence and controlled-language examples |
| `packages/core/test` | Engine API, objective values, pivot paths, cuts and invalid input |

The engine must import without accessing the DOM, React or storage. Keep persistence and display formatting specific to the UI in the app. Avoid maintaining a second copy of the algorithms in `src/`.

## Test a change

1. Reproduce the smallest failing model. For an LP include the objective, coefficients, operators, RHS values, bounds and pivot rule. For CNF include the exact formula or a synthetic sentence and the selected mode.
2. Add a failing assertion. Use an independently derived optimum or truth table. Check feasibility as well as objective value, since several bases may be optimal.
3. Run `npm test -w symplex-core` for math changes and `npm run test:cnf` for the full parser suite. Run `npm test` and `npm run build` before sharing.
4. For UI changes, run the example in the [README](README.md) with both pivot rules. Check the maximum is 13, switch languages, open Duality and convert `A1 => (A2 xor A3)` in CNF. The result should contain two binary constraints.
5. For package changes, run `npm run pack:core`. In a separate empty directory run `npm init -y` and `npm install /path/to/symplex-core-0.1.0.tgz`. Copy [pivots.mjs](packages/core/examples/pivots.mjs) there and run `node pivots.mjs`. The paths should differ, with the same final point and value.

## Report a problem

[Open an issue](https://github.com/for96/symplex/issues/new) with a minimal input, expected result, observed result and first unexpected step. Include the browser or Node version if relevant. Use original examples and remove student identifiers, private links and restricted exam material.

## Build and deployment

The root package is the private web app. npm workspaces link `symplex-core` locally. Keep the dependency version in the root manifest consistent with the package version and refresh the root lockfile after changes. Never install a similarly named public package as a workaround for a missing workspace.

Vercel builds from the root with `npm run build` and serves `.`. Generated `dist/` files stay out of Git. Keep private documents, credentials and unpublished archives outside the deployed directory. Check both the page and the service worker after a deployment. The interface loads React 18 from a CDN, so a first visit needs connectivity.
