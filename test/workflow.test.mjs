import test from "node:test";
import assert from "node:assert/strict";
import { fixtureCases } from "../src/fixtures.mjs";
import { advance, missingRequirements, nextStage, stages } from "../src/workflow.mjs";
import { FixtureStore } from "../src/store.mjs";

test("workflow follows the declared stage order", () => {
  assert.equal(nextStage("inspection"), "proposal");
  assert.equal(nextStage("accounts-receivable"), "complete");
  assert.deepEqual(stages.slice(0, 3), ["intake", "inspection", "proposal"]);
});

test("blocked fixture reports its missing supported recommendation", () => {
  assert.deepEqual(missingRequirements(fixtureCases[1]), ["Supported recommendation"]);
});

test("transition requires a named human reviewer", () => {
  const result = advance(fixtureCases[0], "");
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test("ready case advances and records an audit event", () => {
  const when = () => new Date("2026-01-20T12:00:00.000Z");
  const result = advance(fixtureCases[0], "Portfolio Reviewer", when);
  assert.equal(result.ok, true);
  assert.equal(result.record.stage, "scheduling");
  assert.deepEqual(result.record.events.at(-1), {
    action: "stage-approved",
    stage: "scheduling",
    from: "proposal",
    actor: "Portfolio Reviewer",
    at: "2026-01-20T12:00:00.000Z"
  });
});

test("fixture store does not mutate source fixtures and resets state", () => {
  const original = structuredClone(fixtureCases);
  const store = new FixtureStore();
  store.advance("harbor-cafe", "Portfolio Reviewer");
  assert.equal(store.get("harbor-cafe").stage, "scheduling");
  store.reset();
  assert.equal(store.get("harbor-cafe").stage, "proposal");
  assert.deepEqual(fixtureCases, original);
});
