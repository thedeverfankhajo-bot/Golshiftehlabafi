import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../workers/turnstile/worker.js", import.meta.url), "utf8");
const { default: worker } = await import(
  "data:text/javascript;base64," + Buffer.from(source).toString("base64")
);

const ORIGIN = "https://thedeverfankhajo-bot.github.io";
const HOSTNAME = "thedeverfankhajo-bot.github.io";
const env = {
  SITE_ORIGIN: ORIGIN,
  SITE_HOSTNAME: HOSTNAME,
  TURNSTILE_SECRET_KEY: "test-secret"
};

function request({ path = "/verify", method = "POST", origin = ORIGIN, contentType = "application/json", body = "{}" } = {}) {
  const headers = new Headers();
  if (origin !== null) headers.set("Origin", origin);
  if (contentType !== null) headers.set("Content-Type", contentType);
  return new Request("https://worker.example" + path, {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : body
  });
}

async function jsonResponse(response) {
  return response.json();
}

test("rejects paths outside the verification endpoint", async () => {
  const response = await worker.fetch(request({ path: "/other" }), env);
  assert.equal(response.status, 404);
  assert.equal((await jsonResponse(response)).error, "not_found");
});

test("fails closed when the Worker is not configured", async () => {
  const response = await worker.fetch(request(), {});
  assert.equal(response.status, 503);
  assert.equal((await jsonResponse(response)).error, "server_not_configured");
});

test("rejects an untrusted origin", async () => {
  const response = await worker.fetch(request({ origin: "https://attacker.example" }), env);
  assert.equal(response.status, 403);
  assert.equal((await jsonResponse(response)).error, "origin_not_allowed");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
});

test("answers valid CORS preflight without contacting Turnstile", async () => {
  const response = await worker.fetch(request({ method: "OPTIONS", body: undefined }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.equal(response.headers.get("Access-Control-Allow-Methods"), "POST, OPTIONS");
});

test("rejects methods other than POST", async () => {
  const response = await worker.fetch(request({ method: "GET", body: undefined }), env);
  assert.equal(response.status, 405);
  assert.equal((await jsonResponse(response)).error, "method_not_allowed");
});

test("rejects non-JSON content types", async () => {
  const response = await worker.fetch(request({ contentType: "text/plain", body: "{}" }), env);
  assert.equal(response.status, 415);
  assert.equal((await jsonResponse(response)).error, "unsupported_media_type");
});

test("rejects an oversized body before parsing it", async () => {
  const response = await worker.fetch(request({ body: JSON.stringify({ token: "x".repeat(9000), action: "site_entry" }) }), env);
  assert.equal(response.status, 413);
  assert.equal((await jsonResponse(response)).error, "request_too_large");
});

test("enforces the request limit in UTF-8 bytes, not JavaScript characters", async () => {
  const response = await worker.fetch(request({ body: JSON.stringify({ token: "ی".repeat(4100), action: "site_entry" }) }), env);
  assert.equal(response.status, 413);
  assert.equal((await jsonResponse(response)).error, "request_too_large");
});

test("enforces the limit while streaming even when Content-Length is absent", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("x".repeat(5000)));
      controller.enqueue(new TextEncoder().encode("y".repeat(5000)));
      controller.close();
    }
  });
  const streamedRequest = new Request("https://worker.example/verify", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: stream,
    duplex: "half"
  });
  const response = await worker.fetch(streamedRequest, env);
  assert.equal(response.status, 413);
  assert.equal((await jsonResponse(response)).error, "request_too_large");
});

test("rejects a body that is not valid UTF-8", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array([0xc3, 0x28]));
      controller.close();
    }
  });
  const invalidRequest = new Request("https://worker.example/verify", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: stream,
    duplex: "half"
  });
  const response = await worker.fetch(invalidRequest, env);
  assert.equal(response.status, 400);
  assert.equal((await jsonResponse(response)).error, "invalid_body");
});

test("rejects malformed JSON", async () => {
  const response = await worker.fetch(request({ body: "{broken" }), env);
  assert.equal(response.status, 400);
  assert.equal((await jsonResponse(response)).error, "invalid_json");
});

test("rejects missing token and unexpected action", async () => {
  const response = await worker.fetch(request({ body: JSON.stringify({ token: "token", action: "admin_login" }) }), env);
  assert.equal(response.status, 400);
  assert.equal((await jsonResponse(response)).error, "invalid_challenge");
});

test("accepts only a successful Turnstile result matching action and hostname", async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let submitted;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), "https://challenges.cloudflare.com/turnstile/v0/siteverify");
    submitted = options.body;
    return new Response(JSON.stringify({ success: true, action: "site_entry", hostname: HOSTNAME }), { status: 200 });
  };

  const response = await worker.fetch(request({ body: JSON.stringify({ token: "test-token", action: "site_entry" }) }), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await jsonResponse(response), { success: true });
  assert.equal(submitted.get("secret"), "test-secret");
  assert.equal(submitted.get("response"), "test-token");
  assert.ok(submitted.get("idempotency_key"));
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
});

test("rejects a valid token assertion for a different hostname", async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: true, action: "site_entry", hostname: "attacker.example" }),
    { status: 200 }
  );
  const response = await worker.fetch(request({ body: JSON.stringify({ token: "test-token", action: "site_entry" }) }), env);
  assert.equal(response.status, 403);
  assert.deepEqual(await jsonResponse(response), { success: false });
});

test("fails closed if Turnstile is unavailable", async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => { throw new Error("network failure"); };
  const response = await worker.fetch(request({ body: JSON.stringify({ token: "test-token", action: "site_entry" }) }), env);
  assert.equal(response.status, 502);
  assert.equal((await jsonResponse(response)).error, "verification_unavailable");
});
