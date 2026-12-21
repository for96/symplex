import { solveLP, Simplex } from "symplex-core";

const model = {
  objective: "max",
  c: [2, 3],
  constraints: [
    { a: [1, 0], op: "<=", b: 4 },
    { a: [0, 1], op: "<=", b: 3 },
    { a: [1, 1], op: "<=", b: 5 },
  ],
};

for (const rule of ["dantzig", "bland"]) {
  const { status, history, x, value } = solveLP(model, { rule });
  const path = history.filter(s => s.note === "pivot").map(Simplex.decisionPoint);
  console.log({ rule, path, status, x, value });
}
