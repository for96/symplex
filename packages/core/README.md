# symplex-core

Solve small linear programs and inspect every tableau. This is the JavaScript engine behind [Symplex](https://github.com/for96/symplex). It uses ES modules, has no runtime dependencies and runs without React, a DOM or a network connection.

The package is marked `UNLICENSED`. The instructions below use a local archive built from the repository.

## Use a local archive

With Node.js 18+ and npm, run `npm run pack:core` from the repository root. In a separate project, install the resulting archive using its actual path.

```sh
npm install ../symplex/symplex-core-0.1.0.tgz
```

Save the following as `example.mjs` and run `node example.mjs`.

```js
import { solveLP, Simplex } from "symplex-core";

const lp = {
  objective: "max",
  c: [2, 3],
  constraints: [
    { a: [1, 0], op: "<=", b: 4 },
    { a: [0, 1], op: "<=", b: 3 },
    { a: [1, 1], op: "<=", b: 5 },
  ],
};

const result = solveLP(lp, { rule: "bland" });
if (result.status === "optimal") {
  console.log(result.x, result.value); // [2, 3] 13
  const final = result.history.at(-1);
  console.log(Simplex.dualValues(final)); // [0, 1, 2]
  console.log(Simplex.sensitivity(final).rhsRanges[2]); // { low: -2, high: 2 }
}
```

The third constraint can move from 5 to any value between 3 and 7 while keeping the same basis feasible. The library reports **changes** to the right-hand side. The web app shows the corresponding absolute interval.

## Continuous linear programs

`solveLP(model, options)` assumes all variables are continuous and nonnegative. It leaves the input unchanged. The optional pivot rule is `"dantzig"` (default) or `"bland"`.

| Field | Contract |
| --- | --- |
| `objective` | `"min"` or `"max"` |
| `c` | Nonempty array of finite costs, one per variable |
| `constraints` | Array of rows in the form `{ a, op, b }`. The length of `a` matches `c`. Coefficients and `b` must be finite. Operators are `"<="`, `">="` and `"="`. |
| `varNames` | Optional array of names in variable order |
| `varBounds` | Optional array of one object per variable. Use `{}` for no upper bound, `{ ub: 4 }` for an upper bound of 4. |
| `varSigns`, `type` | Omit for ordinary LPs. Only `">= 0"` signs and type `"lp"` are supported by this entry point. |

The result contains `status`, `x`, `value` and `history`. Only `optimal` returns an optimal vector and value. For `infeasible`, `unbounded` or `iteration-limit` both are `null`. Invalid model dimensions, nonfinite coefficients and unsupported rules raise `TypeError`.

Each history entry includes `phase`, `basis` (zero-based column indices), `T` (the tableau), `note` and `status`. The objective row comes first and the RHS comes last. Use `Simplex.objectiveValue(state)` for the objective in the original sign convention. Count entries with `note === "pivot"` for primal pivots. A phase transition or optimality check can add a state without moving the point. Treat histories as read-only.

## Lower-level modules

These helpers expect a well-formed model. Use `solveLP` for input validation.

| Module | Examples |
| --- | --- |
| `Simplex` | `solve(lp, { rule })` returns the history alone. Call `expandBounds(lp)` once before solving if bounds are present. `buildDual(lp)` constructs a dual model. `decisionPoint(state)` reads a point. |
| `Duality` | `solveDualFromPrimal(lp, dual, x)` and `solvePrimalFromDual(lp, dual, y)` explain complementary slackness. Check `ok` and inspect `steps`. A family of solutions may be returned instead of a single vector. |
| `Geom` | `vertices(lp)` enumerates feasible intersections in two dimensions. `isFeasible({ x, y }, lp)` checks a point. Vertices alone cannot certify boundedness. |
| `CNF` | `analyze("A1 => A2")` yields clauses, intermediate steps and binary inequalities. Use `"phrase"` as the second argument for supported sentence patterns. `analyzeCNF` and `evaluate` are also named exports. |

### One binary cover cut

```js
import { Simplex } from "symplex-core";

const relaxation = Simplex.expandBounds({
  type: "ilp", objective: "max", c: [1, 1],
  varBounds: [{ kind: "binary" }, { kind: "binary" }],
  constraints: [{ a: [2, 2], op: "<=", b: 3 }],
});
const state = Simplex.solve(relaxation).at(-1);
if (state.status === "optimal" && Simplex.cutsAvailability(state, relaxation).cover) {
  const steps = Simplex.applyCut(state, relaxation, "cover");
  if (steps?.at(-1).status === "optimal") {
    console.log(Simplex.objectiveValue(steps.at(-1))); // 1, down from 1.5
  }
}
```

`Simplex.solve` solves the LP relaxation. Individual `"gomory"` and `"cover"` cuts are teaching operations. `applyCut` can return `null` when the cut is unavailable. Use Gomory fractional cuts only when the required integrality assumptions hold. No automatic mixed-integer search is included.

## Numerical limits

JavaScript floating-point arithmetic and a pivot tolerance of 1e-9 can affect poorly scaled models. Each simplex run stops after 200 steps. Full histories consume memory. Exact cover enumeration and CNF distribution can grow exponentially. Use small classroom examples and independently verify sensitive results. For a runnable comparison of both rules, see [pivots.mjs](examples/pivots.mjs).
