import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "../src/server.mjs";

async function withServer(run) {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
    await once(server, "close");
  }
}

test("fixture API identifies synthetic mode", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/demo/cases`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.mode, "synthetic-fixtures");
    assert.equal(body.cases.length, 2);
  });
});

test("API rejects blocked transition and allows reviewed transition", async () => {
  await withServer(async (base) => {
    const blocked = await fetch(`${base}/api/demo/cases/summit-market/advance`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reviewer: "Portfolio Reviewer" })
    });
    assert.equal(blocked.status, 409);

    const ready = await fetch(`${base}/api/demo/cases/harbor-cafe/advance`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reviewer: "Portfolio Reviewer" })
    });
    const result = await ready.json();
    assert.equal(ready.status, 200);
    assert.equal(result.record.stage, "scheduling");
  });
});

test("reset restores fixtures and unknown routes are rejected", async () => {
  await withServer(async (base) => {
    const reset = await fetch(`${base}/api/demo/reset`, { method: "POST" });
    assert.equal(reset.status, 200);
    const missing = await fetch(`${base}/api/private/accounts`);
    assert.equal(missing.status, 404);
  });
});

test("oversized request bodies are rejected", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/demo/cases/harbor-cafe/advance`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reviewer: "x".repeat(9000) })
    });
    assert.equal(response.status, 413);
  });
});
