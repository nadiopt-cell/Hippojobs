/**
 * BYOK (Bring Your Own Key) storage.
 * The key lives only in this browser (localStorage or sessionStorage) and is
 * forwarded per request; the server never persists or logs it.
 */
export type AiProvider = "gemini" | "openai";

export interface AiUserSettings {
  provider: AiProvider;
  apiKey: string;
  baseUrl?: string;
  model?: string;
  /** true = localStorage (survives restart), false = sessionStorage (tab only). */
  persist: boolean;
}

const LOCAL_KEY = "gjob_ai_settings";
const SESSION_KEY = "gjob_ai_settings_session";
export const AI_KEY_EVENT = "ai-key-updated";

interface StoredSettings {
  provider: AiProvider;
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

function isValid(raw: unknown): raw is StoredSettings {
  if (!raw || typeof raw !== "object") return false;
  const s = raw as Record<string, unknown>;
  if (s.provider !== "gemini" && s.provider !== "openai") return false;
  return typeof s.apiKey === "string" && s.apiKey.trim().length >= 10;
}

function read(storage: Storage, key: string): StoredSettings | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!isValid(parsed)) {
      storage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAiSettings(): AiUserSettings | null {
  try {
    const session = read(sessionStorage, SESSION_KEY);
    if (session) return { ...session, apiKey: session.apiKey.trim(), persist: false };
    const local = read(localStorage, LOCAL_KEY);
    if (local) return { ...local, apiKey: local.apiKey.trim(), persist: true };
  } catch {
    /* storage unavailable (private mode) */
  }
  return null;
}

export function setAiSettings(settings: AiUserSettings): void {
  const payload: StoredSettings = {
    provider: settings.provider,
    apiKey: settings.apiKey.trim(),
    ...(settings.baseUrl ? { baseUrl: settings.baseUrl.trim() } : {}),
    ...(settings.model ? { model: settings.model.trim() } : {}),
  };
  try {
    if (settings.persist) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(payload));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
      localStorage.removeItem(LOCAL_KEY);
    }
  } catch {
    /* ignore storage errors */
  }
  window.dispatchEvent(new Event(AI_KEY_EVENT));
}

export function clearAiSettings(): void {
  try {
    localStorage.removeItem(LOCAL_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(AI_KEY_EVENT));
}

export function hasUserApiKey(): boolean {
  return getAiSettings() !== null;
}

/** Spread into a fetch body to attach the user key to an AI request. */
export function getAiOverrideBody(): Record<string, unknown> {
  const s = getAiSettings();
  if (!s) return {};
  return {
    aiOverride: {
      provider: s.provider,
      apiKey: s.apiKey,
      ...(s.baseUrl ? { baseUrl: s.baseUrl } : {}),
      ...(s.model ? { model: s.model } : {}),
    },
  };
}