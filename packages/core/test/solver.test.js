import test from "node:test";
import assert from "node:assert/strict";
import { solveLP, Simplex, Duality, Geom, CNF } from "symplex-core";

const model = (hours = 5) => ({
  objective: "max",
  c: [2, 3],
  constraints: [
    { a: [1, 0], op: "<=", b: 4 },
    { a: [0, 1], op: "<=", b: 3 },
    { a: [1, 1], op: "<=", b: hours },
  ],
});

for (const rule of ["dantzig", "bland"]) {
  for (const [hours, x, value] of [[5, [2, 3], 13], [6, [3, 3], 15], [7, [4, 3], 17], [8, [4, 3], 17]]) {
    test(`${rule} with ${hours} available hours`, () => {
      const lp = model(hours);
      const result = solveLP(lp, { rule });
      assert.equal(result.status, "optimal");
      assert.deepEqual(result.x, x);
      assert.equal(result.value, value);
      assert.deepEqual(lp, model(hours));
      if (hours === 5) {
        const points = result.history.filter(s => s.note === "pivot").map(Simplex.decisionPoint);
        assert.deepEqual(points, rule === "bland" ? [[4, 0], [4, 1], [2, 3]] : [[0, 3], [2, 3]]);
      }
    });
  }
}

test("phase I, signed dual variables and a fractional optimum", () => {
  const result = solveLP({ objective: "max", c: [2, 3], constraints: [
    { a: [3, 4], op: "<=", b: 25 }, { a: [1, -1], op: ">=", b: 1 },
  ] });
  assert.equal(result.history[0].phase, 1);
  assert.equal(result.history.at(-1).phase, 2);
  const values = [result.value, ...result.x, ...Simplex.dualValues(result.history.at(-1))];
  [124, 29, 22, 5, -1].forEach((v, i) => assert.ok(Math.abs(values[i] - v / 7) < 1e-8));
});

test("minimization handles sign reversal and equality", () => {
  const r = solveLP({ objective: "min", c: [1, 2], constraints: [
    { a: [-1, -1], op: "=", b: -3 }, { a: [0, 1], op: ">=", b: 1 },
  ] });
  assert.deepEqual(r.x, [2, 1]);
  assert.equal(r.value, 4);
});

test("finite upper bounds work without explicit constraints", () => {
  assert.equal(solveLP({ objective: "max", c: [1], constraints: [], varBounds: [{ ub: 2 }] }).value, 2);
});

for (const [status, rows] of [["infeasible", [["<=", 1], [">=", 2]]], ["unbounded", [[">=", 1]]]]) {
  test(status + " is never reported as a solution", () => {
    const r = solveLP({ objective: "max", c: [1], constraints: rows.map(([op, b]) => ({ a: [1], op, b })) });
    assert.equal(r.status, status);
    assert.equal(r.value, null);
    assert.equal(r.x, null);
  });
}

test("sensitivity and complementary slackness agree", () => {
  const lp = model();
  const { x, history } = solveLP(lp);
  const s = history.at(-1);
  const { rhsRanges } = Simplex.sensitivity(s);
  assert.deepEqual(rhsRanges[2], { low: -2, high: 2 });
  const result = Duality.solveDualFromPrimal(lp, Simplex.buildDual(lp), x);
  assert.equal(result.ok, true);
  assert.deepEqual(result.y.map(v => v + 0), [0, 1, 2]);
});

for (const kind of ["gomory", "cover"]) {
  test(kind + " cut reoptimizes the relaxation", () => {
    const lp = Simplex.expandBounds({
      objective: "max", type: "ilp", c: [1, 1],
      constraints: [{ a: [2, 2], op: "<=", b: 3 }],
      varBounds: [{ kind: "binary" }, { kind: "binary" }],
    });
    const s = Simplex.solve(lp).at(-1);
    assert.equal(Simplex.objectiveValue(s), 1.5);
    assert.equal(Simplex.cutsAvailability(s, lp)[kind], true);
    const final = Simplex.applyCut(s, lp, kind).at(-1);
    assert.equal(final.status, "optimal");
    assert.equal(Simplex.objectiveValue(final), 1);
    assert.equal(Simplex.isIntegerOptimal(final, lp), true);
  });
}

test("both pivot rules match independent 2D vertex enumeration on 60 bounded models", () => {
  for (let i = 1; i <= 60; i++) {
    const lp = model(1 + i % 8);
    lp.c = [i % 7 - 2, i % 5 + 1];
    lp.constraints.push({ a: [i % 3 + 1, i % 4 + 1], op: "<=", b: 1 + i % 11 });
    const best = Math.max(...Geom.vertices(lp).map(p => p.x * lp.c[0] + p.y * lp.c[1]));
    for (const rule of ["dantzig", "bland"]) {
      const r = solveLP(lp, { rule });
      assert.equal(r.status, "optimal");
      assert.ok(Math.abs(r.value - best) < 1e-7, `case ${i} / ${rule}`);
      assert.ok(Geom.isFeasible({ x: r.x[0], y: r.x[1] }, lp));
    }
  }
});

test("a logical implication becomes a binary constraint", () => {
  const result = CNF.analyze("A1 => A2");
  assert.deepEqual(result.constraints.map(c => c.linearForm), ["−x1 + x2 ≥ 0"]);
});

test("malformed models and unsupported integer requests fail explicitly", () => {
  for (const invalid of [
    { c: [] }, { c: [NaN, 1] }, { objective: "up" }, { constraints: [{ a: [1], op: "<=", b: 4 }] },
    { constraints: [{ a: [1, 1], op: "<", b: 4 }] }, { constraints: [{ a: [1, 1], op: "=", b: Infinity }] },
    { varBounds: [{ kind: "binary" }] }, { type: "ilp" }, { varSigns: ["free", ">= 0"] },
    { varBounds: [{ ub: -1 }] }, { varNames: ["x"] }, { c: new Array(2) },
  ]) assert.throws(() => solveLP({ ...model(), ...invalid }), TypeError);
  assert.throws(() => solveLP(model(), { rule: "random" }), TypeError);
});
