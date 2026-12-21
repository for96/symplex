import test from "node:test";
import assert from "node:assert/strict";

test("the public package imports without a browser or global side effects", async () => {
  const before = Reflect.ownKeys(globalThis);
  const api = await import("symplex-core");
  assert.equal(typeof api.solveLP, "function", "missing public LP solver");
  for (const name of ["Simplex", "Geom", "Duality", "CNF"]) assert.ok(api[name]);
  assert.deepEqual(Reflect.ownKeys(globalThis), before);
});
