import { test } from "node:test";
import assert from "node:assert/strict";
import { redactSecrets, sanitizeAiOverride } from "./aiSecurity";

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