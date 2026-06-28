import { createServer as createHttpServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { FixtureStore } from "./store.mjs";

const publicDirectory = fileURLToPath(new URL("../public/", import.meta.url));
const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]]
]);

function send(response, status, body, type = "application/json; charset=utf-8") {
  response.writeHead(status, {
    "content-type": type,
    "cache-control": "no-store",
    "content-security-policy": "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer"
  });
  response.end(type.startsWith("application/json") ? JSON.stringify(body) : body);
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > 8192) {
      const error = new Error("Request body is too large.");
      error.status = 413;
      throw error;
    }
  }
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.status = 400;
    throw error;
  }
}

export function createServer({ store = new FixtureStore() } = {}) {
  return createHttpServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");

      if (request.method === "GET" && url.pathname === "/api/demo/cases") {
        return send(response, 200, { cases: store.list(), mode: "synthetic-fixtures" });
      }

      if (request.method === "POST" && url.pathname === "/api/demo/reset") {
        return send(response, 200, { cases: store.reset(), mode: "synthetic-fixtures" });
      }

      const advanceMatch = url.pathname.match(/^\/api\/demo\/cases\/([a-z0-9-]+)\/advance$/);
      if (request.method === "POST" && advanceMatch) {
        const body = await readJson(request);
        const result = store.advance(advanceMatch[1], body.reviewer);
        return send(response, result.ok ? 200 : result.status, result);
      }

      if (request.method === "GET" && assets.has(url.pathname)) {
        const [filename, type] = assets.get(url.pathname);
        const body = await readFile(`${publicDirectory}${filename}`, "utf8");
        return send(response, 200, body, type);
      }

      return send(response, 404, { error: "Route not found." });
    } catch (error) {
      return send(response, error.status ?? 500, { error: error.status ? error.message : "Unexpected server error." });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 5060);
  createServer().listen(port, "127.0.0.1", () => {
    console.log(`Synthetic workflow demo: http://localhost:${port}`);
  });
}
