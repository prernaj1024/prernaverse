import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { clientIp, consumeRateLimit, resetRateLimits } from "./rate-limit.ts";

beforeEach(() => resetRateLimits());

test("allows hits up to the limit, then blocks with a retry time", () => {
  const rules = [{ bucket: "t:minute", key: "1.1.1.1", limit: 3, windowMs: 60_000 }];
  assert.equal(consumeRateLimit(rules).ok, true);
  assert.equal(consumeRateLimit(rules).ok, true);
  assert.equal(consumeRateLimit(rules).ok, true);
  const blocked = consumeRateLimit(rules);
  assert.equal(blocked.ok, false);
  assert.ok(!blocked.ok && blocked.retryAfterSeconds > 0 && blocked.retryAfterSeconds <= 60);
});

test("each IP has its own counter", () => {
  const rule = (key: string) => [{ bucket: "t:minute", key, limit: 1, windowMs: 60_000 }];
  assert.equal(consumeRateLimit(rule("1.1.1.1")).ok, true);
  assert.equal(consumeRateLimit(rule("1.1.1.1")).ok, false);
  assert.equal(consumeRateLimit(rule("2.2.2.2")).ok, true);
});

test("global cap blocks every IP once reached", () => {
  const rules = (ip: string) => [
    { bucket: "t:ip", key: ip, limit: 10, windowMs: 60_000 },
    { bucket: "t:global", key: "global", limit: 2, windowMs: 60_000 },
  ];
  assert.equal(consumeRateLimit(rules("1.1.1.1")).ok, true);
  assert.equal(consumeRateLimit(rules("2.2.2.2")).ok, true);
  assert.equal(consumeRateLimit(rules("3.3.3.3")).ok, false);
});

test("a blocked request does not consume other counters", () => {
  const rules = (ip: string) => [
    { bucket: "t:ip", key: ip, limit: 1, windowMs: 60_000 },
    { bucket: "t:global", key: "global", limit: 2, windowMs: 60_000 },
  ];
  assert.equal(consumeRateLimit(rules("1.1.1.1")).ok, true);
  assert.equal(consumeRateLimit(rules("1.1.1.1")).ok, false);
  assert.equal(consumeRateLimit(rules("1.1.1.1")).ok, false);
  assert.equal(consumeRateLimit(rules("2.2.2.2")).ok, true);
});

test("counter resets after the window", async () => {
  const rules = [{ bucket: "t:short", key: "1.1.1.1", limit: 1, windowMs: 30 }];
  assert.equal(consumeRateLimit(rules).ok, true);
  assert.equal(consumeRateLimit(rules).ok, false);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(consumeRateLimit(rules).ok, true);
});

test("clientIp reads the first forwarded address", () => {
  const forwarded = new Request("http://x", {
    headers: { "x-forwarded-for": "9.9.9.9, 10.0.0.1" },
  });
  assert.equal(clientIp(forwarded), "9.9.9.9");
  const realIp = new Request("http://x", { headers: { "x-real-ip": "8.8.8.8" } });
  assert.equal(clientIp(realIp), "8.8.8.8");
  assert.equal(clientIp(new Request("http://x")), "unknown");
});
