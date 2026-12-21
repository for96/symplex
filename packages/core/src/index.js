import * as Simplex from "./simplex.js";

export { Simplex };
export * as Duality from "./duality.js";
export * as Geom from "./geometry.js";
export { CNF, analyzeCNF, evaluate } from "./cnf.js";

function vector(v, n, predicate) {
  return Array.isArray(v) && v.length === n && Array.from(v).every(predicate);
}

function checkModel(lp) {
  const n = lp?.c?.length;
  if (!n || !vector(lp.c, n, Number.isFinite)) throw new TypeError("Expected a non-empty finite cost vector c");
  if (!["max", "min"].includes(lp.objective)) throw new TypeError("objective must be max or min");
  if (!Array.isArray(lp.constraints)) throw new TypeError("Expected an array of constraints");
  for (const [i, row] of lp.constraints.entries()) {
    if (!vector(row?.a, n, Number.isFinite) || !["<=", ">=", "="].includes(row.op) || !Number.isFinite(row.b)) {
      throw new TypeError(`Invalid constraint ${i}: expected ${n} coefficients, op (<=, >=, =) and finite b`);
    }
  }
  if (lp.varNames !== undefined && !vector(lp.varNames, n, name => typeof name === "string" && name.length)) {
    throw new TypeError("Expected one name per variable");
  }
  if (lp.varSigns !== undefined && !vector(lp.varSigns, n, sign => sign === ">= 0")) {
    throw new TypeError("solveLP assumes nonnegative variables");
  }
  if (lp.type !== undefined && lp.type !== "lp") throw new TypeError("solveLP accepts continuous LPs only");
  if (lp.varBounds !== undefined && !vector(lp.varBounds, n, b =>
    b && typeof b === "object" && (b.kind === undefined || b.kind === "continuous") &&
    (b.ub === undefined || b.ub === Infinity || (Number.isFinite(b.ub) && b.ub >= 0)) &&
    Object.keys(b).every(key => key === "kind" || key === "ub")
  )) throw new TypeError("Expected one continuous bound per variable, with optional nonnegative ub");
}

/** Solve a continuous LP, retaining the tableau history for inspection. */
export function solveLP(lp, { rule = "dantzig" } = {}) {
  checkModel(lp);
  if (!["bland", "dantzig"].includes(rule)) throw new TypeError("rule must be dantzig or bland");
  const history = Simplex.solve(Simplex.expandBounds(lp), { rule });
  const last = history.at(-1);
  const optimal = last.status === "optimal";
  return {
    status: last.status,
    x: optimal ? Simplex.decisionPoint(last) : null,
    value: optimal ? Simplex.objectiveValue(last) : null,
    history,
  };
}
