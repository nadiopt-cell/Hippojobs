/**
 * Security helpers for BYOK (Bring Your Own Key).
 * Kept separate from server.ts so they can be unit-tested.
 */
export type AiProvider = "gemini" | "openai";

export interface AiOverride {
  provider: AiProvider;
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

/** Validates a user-supplied key. Returns null for anything suspicious. */
export function sanitizeAiOverride(raw: any): AiOverride | null {
  if (!raw || typeof raw !== "object") return null;
  const provider = raw.provider === "gemini" || raw.provider === "openai" ? raw.provider : null;
  const apiKey = typeof raw.apiKey === "string" ? raw.apiKey.trim() : "";
  if (!provider || apiKey.length < 10 || apiKey.length > 400) return null;
  const baseUrl =
    typeof raw.baseUrl === "string" && /^https?:\/\//i.test(raw.baseUrl.trim())
      ? raw.baseUrl.trim().replace(/\/+$/, "").slice(0, 300)
      : undefined;
  const model =
    typeof raw.model === "string" && raw.model.trim().length > 0
      ? raw.model.trim().slice(0, 100)
      : undefined;
  return { provider, apiKey, baseUrl, model };
}

/** Remove anything that looks like a secret before logging or returning an error. */
export function redactSecrets(input: unknown): string {
  return String(input ?? "")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "AIza***")
    .replace(/\bsk-or-v1-[A-Za-z0-9_-]{8,}/g, "sk-or-v1-***")
    .replace(/\bsk-[A-Za-z0-9_-]{8,}/g, "sk-***")
    .replace(/\bgsk_[A-Za-z0-9_-]{8,}/g, "gsk_***")
    .replace(/Bearer\s+[A-Za-z0-9._-]{8,}/gi, "Bearer ***");
}