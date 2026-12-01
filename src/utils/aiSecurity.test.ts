import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assertSafeAiBaseUrl,
  isPrivateHostname,
  redactSecrets,
  sanitizeAiOverride,
} from "./aiSecurity";

test("accepts a valid Gemini key", () => {
  const out = sanitizeAiOverride({ provider: "gemini", apiKey: "AIzaSyExampleKey1234567890" });
  assert.deepEqual(out, { provider: "gemini", apiKey: "AIzaSyExampleKey1234567890", baseUrl: undefined, model: undefined });
});

test("rejects short keys and unknown providers", () => {
  assert.equal(sanitizeAiOverride({ provider: "gemini", apiKey: "short" }), null);
  assert.equal(sanitizeAiOverride({ provider: "anthropic", apiKey: "abcdefghijklmno" }), null);
  assert.equal(sanitizeAiOverride(null), null);
});

test("normalizes OpenAI-compatible base URL and model", () => {
  const out = sanitizeAiOverride({
    provider: "openai",
    apiKey: "gsk_abcdefghijklmnop",
    baseUrl: "https://api.groq.com/openai/v1/",
    model: "  llama-3.3-70b-versatile  ",
  });
  assert.equal(out?.baseUrl, "https://api.groq.com/openai/v1");
  assert.equal(out?.model, "llama-3.3-70b-versatile");
});

test("drops non-http base URLs", () => {
  const out = sanitizeAiOverride({ provider: "openai", apiKey: "sk-abcdefghijklmnop", baseUrl: "file:///etc/passwd" });
  assert.equal(out?.baseUrl, undefined);
});

test("redacts Gemini, OpenAI, Groq and bearer tokens", () => {
  const input =
    "AIzaSyABCDEFGHIJKLMNOPQRSTUVWXYZ123456 sk-abcdefghijklmnopqrstuvwxyz gsk_abcdefghijklmnopqrstuvwxyz Bearer abcdefghijklmnop";
  const out = redactSecrets(input);
  assert.ok(!out.includes("AIzaSyABCDEFGHIJKLMNOPQRSTUVWXYZ123456"));
  assert.ok(!out.includes("sk-abcdefghijklmnopqrstuvwxyz"));
  assert.ok(!out.includes("gsk_abcdefghijklmnopqrstuvwxyz"));
  assert.ok(!out.includes("Bearer abcdefghijklmnop"));
  assert.ok(out.includes("***"));
});
test("detects private, loopback and link-local hosts", () => {
  const privateHosts = [
    "localhost",
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254",
    "::1",
    "fc00::1",
    "fe80::1",
    "metadata.google.internal",
  ];
  for (const host of privateHosts) assert.equal(isPrivateHostname(host), true, host);
  for (const host of ["api.openai.com", "8.8.8.8", "172.32.0.1"]) {
    assert.equal(isPrivateHostname(host), false, host);
  }
});

test("SSRF guard blocks private base URLs unless explicitly allowed", async () => {
  await assert.rejects(assertSafeAiBaseUrl("http://127.0.0.1:11434/v1"), /Приватные/);
  await assert.doesNotReject(assertSafeAiBaseUrl("http://127.0.0.1:11434/v1", true));
  await assert.rejects(assertSafeAiBaseUrl("file:///etc/passwd"), /http/);
});
