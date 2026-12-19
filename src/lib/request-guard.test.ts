import assert from "node:assert/strict";
import { test } from "node:test";
import { bodyTooLarge, isSameOrigin, looksAutomated } from "./request-guard.ts";

function req(headers: Record<string, string>) {
  return new Request("http://example.test/api", { method: "POST", headers });
}

test("same origin passes, other origin and missing origin fail", () => {
  assert.equal(isSameOrigin(req({ origin: "https://site.dev", host: "site.dev" })), true);
  assert.equal(isSameOrigin(req({ origin: "https://evil.dev", host: "site.dev" })), false);
  assert.equal(isSameOrigin(req({ host: "site.dev" })), false);
  assert.equal(isSameOrigin(req({ origin: "not a url", host: "site.dev" })), false);
});

test("forwarded host is used behind a proxy", () => {
  assert.equal(
    isSameOrigin(req({ origin: "https://site.dev", host: "internal:3000", "x-forwarded-host": "site.dev" })),
    true,
  );
});

test("oversized bodies are flagged by content-length", () => {
  assert.equal(bodyTooLarge(req({ "content-length": "50000" }), 8192), true);
  assert.equal(bodyTooLarge(req({ "content-length": "500" }), 8192), false);
  assert.equal(bodyTooLarge(req({}), 8192), false);
});

test("honeypot or instant submit looks automated", () => {
  assert.equal(looksAutomated({ honeypot: "http://spam", elapsedMs: 20000 }), true);
  assert.equal(looksAutomated({ honeypot: "", elapsedMs: 300 }), true);
  assert.equal(looksAutomated({ honeypot: "" }), true);
  assert.equal(looksAutomated({ honeypot: "", elapsedMs: 9000 }), false);
});
