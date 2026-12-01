/**
 * Security helpers for BYOK (Bring Your Own Key).
 * Kept separate from server.ts so they can be unit-tested.
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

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
export function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return false;
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 192 && b === 0 && c === 0) return true;
  if (a >= 224) return true;
  return false;
}

export function isPrivateIpv6(ip: string): boolean {
  const h = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "::" || h === "::1") return true;
  if (h.startsWith("fc") || h.startsWith("fd")) return true;
  if (/^fe[89ab]/.test(h)) return true;
  const mapped = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIpv4(mapped[1]);
  return false;
}

export function isPrivateHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host === "metadata" || host === "metadata.google.internal") return true;
  const kind = isIP(host);
  if (kind === 4) return isPrivateIpv4(host);
  if (kind === 6) return isPrivateIpv6(host);
  return false;
}

/**
 * Blocks loopback/private/link-local destinations for user-supplied AI base URLs.
 * Set ALLOW_PRIVATE_AI_BASE_URL=true for a local llama.cpp/ollama server.
 */
export async function assertSafeAiBaseUrl(baseUrl: string, allowPrivate = false): Promise<void> {
  let url: URL;
  try {
    url = new URL(baseUrl);
  } catch {
    throw new Error("Некорректный Base URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Base URL должен начинаться с http:// или https://");
  }
  if (allowPrivate) return;

  const host = url.hostname;
  if (isPrivateHostname(host)) {
    throw new Error(
      "Приватные и локальные адреса запрещены. Для локального AI-сервера включите ALLOW_PRIVATE_AI_BASE_URL=true."
    );
  }

  let addresses: Array<{ address: string }>;
  try {
    addresses = await lookup(host, { all: true });
  } catch {
    throw new Error("Не удалось проверить адрес Base URL");
  }
  if (addresses.some((a) => isPrivateIpv4(a.address) || isPrivateIpv6(a.address))) {
    throw new Error("Base URL указывает на приватный адрес");
  }
}

export function redactSecrets(input: unknown): string {
  return String(input ?? "")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "AIza***")
    .replace(/\bsk-or-v1-[A-Za-z0-9_-]{8,}/g, "sk-or-v1-***")
    .replace(/\bsk-[A-Za-z0-9_-]{8,}/g, "sk-***")
    .replace(/\bgsk_[A-Za-z0-9_-]{8,}/g, "gsk_***")
    .replace(/Bearer\s+[A-Za-z0-9._-]{8,}/gi, "Bearer ***");
}