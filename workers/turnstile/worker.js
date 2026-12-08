/**
 * Cloudflare Worker: server-side validation for the site's Cloudflare Turnstile gate.
 * Required Worker secrets/variables:
 *   TURNSTILE_SECRET_KEY (secret)
 *   SITE_ORIGIN = https://thedeverfankhajo-bot.github.io
 *   SITE_HOSTNAME = thedeverfankhajo-bot.github.io
 */
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};
const MAX_REQUEST_BYTES = 8192;

function json(data, status, origin) {
  const headers = new Headers(JSON_HEADERS);
  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return new Response(JSON.stringify(data), { status, headers });
}

async function readLimitedBody(request) {
  const declaredLength = request.headers.get("Content-Length");
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength)) return { error: "invalid_body" };
    if (Number(declaredLength) > MAX_REQUEST_BYTES) return { error: "request_too_large" };
  }

  if (!request.body) return { error: "invalid_body" };
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_REQUEST_BYTES) {
        try { await reader.cancel(); } catch { /* The body is already rejected. */ }
        return { error: "request_too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { error: "invalid_body" };
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { body: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { error: "invalid_body" };
  }
}

export default {
  async fetch(request, env) {
    const allowedOrigin = String(env.SITE_ORIGIN || "").replace(/\/+$/, "");
    const allowedHostname = String(env.SITE_HOSTNAME || "");
    const origin = request.headers.get("Origin") || "";
    const pathname = new URL(request.url).pathname;

    if (pathname !== "/verify") return json({ success: false, error: "not_found" }, 404);
    if (!allowedOrigin || !allowedHostname || !env.TURNSTILE_SECRET_KEY) {
      return json({ success: false, error: "server_not_configured" }, 503);
    }
    if (origin !== allowedOrigin) return json({ success: false, error: "origin_not_allowed" }, 403, allowedOrigin);
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }
    });
    if (request.method !== "POST") return json({ success: false, error: "method_not_allowed" }, 405, allowedOrigin);

    const contentType = request.headers.get("Content-Type") || "";
    if (!/^application\/json(?:\s*;|$)/i.test(contentType)) return json({ success: false, error: "unsupported_media_type" }, 415, allowedOrigin);
    const readResult = await readLimitedBody(request);
    if (readResult.error === "request_too_large") return json({ success: false, error: "request_too_large" }, 413, allowedOrigin);
    if (readResult.error) return json({ success: false, error: "invalid_body" }, 400, allowedOrigin);

    let body;
    try { body = JSON.parse(readResult.body); } catch { return json({ success: false, error: "invalid_json" }, 400, allowedOrigin); }

    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const action = typeof body?.action === "string" ? body.action : "";
    if (!token || token.length > 2048 || action !== "site_entry") {
      return json({ success: false, error: "invalid_challenge" }, 400, allowedOrigin);
    }

    const form = new FormData();
    form.set("secret", env.TURNSTILE_SECRET_KEY);
    form.set("response", token);
    form.set("idempotency_key", crypto.randomUUID());
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (clientIp) form.set("remoteip", clientIp);

    let verification;
    try {
      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) return json({ success: false, error: "verification_unavailable" }, 502, allowedOrigin);
      verification = await response.json();
    } catch {
      return json({ success: false, error: "verification_unavailable" }, 502, allowedOrigin);
    }

    const valid = verification?.success === true &&
      verification?.action === "site_entry" &&
      verification?.hostname === allowedHostname;

    return json({ success: valid }, valid ? 200 : 403, allowedOrigin);
  }
};
