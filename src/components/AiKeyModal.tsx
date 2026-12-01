/**
 * BYOK modal: the user plugs in their own AI key (Google AI or any
 * OpenAI-compatible provider). The key is stored in the browser and sent only
 * with the user's own requests.
 */
import React, { useEffect, useState } from "react";
import { X, KeyRound, CheckCircle2, AlertTriangle, Trash2, ShieldCheck, Loader2 } from "lucide-react";
import {
  AiProvider,
  AiUserSettings,
  getAiSettings,
  setAiSettings,
  clearAiSettings,
} from "../utils/aiKeyStore";

interface AiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const OPENAI_PRESETS = [
  { label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  { label: "Groq", baseUrl: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" },
  { label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "meta-llama/llama-3.3-70b-instruct:free" },
  { label: "Mistral", baseUrl: "https://api.mistral.ai/v1", model: "mistral-small-latest" },
  { label: "DeepSeek", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" },
];

export const AiKeyModal: React.FC<AiKeyModalProps> = ({ isOpen, onClose }) => {
  const existing = getAiSettings();
  const [provider, setProvider] = useState<AiProvider>(existing?.provider || "gemini");
  const [apiKey, setApiKey] = useState(existing?.apiKey || "");
  const [baseUrl, setBaseUrl] = useState(existing?.baseUrl || "https://api.openai.com/v1");
  const [model, setModel] = useState(existing?.model || "gpt-4o-mini");
  const [persist, setPersist] = useState(existing?.persist ?? true);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const s = getAiSettings();
    setProvider(s?.provider || "gemini");
    setApiKey(s?.apiKey || "");
    setBaseUrl(s?.baseUrl || "https://api.openai.com/v1");
    setModel(s?.model || "gpt-4o-mini");
    setPersist(s?.persist ?? true);
    setTestResult(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const applyPreset = (preset: (typeof OPENAI_PRESETS)[number]) => {
    setBaseUrl(preset.baseUrl);
    setModel(preset.model);
    setTestResult(null);
  };

  const buildSettings = (): AiUserSettings => ({
    provider,
    apiKey: apiKey.trim(),
    persist,
    ...(provider === "openai" ? { baseUrl, model } : {}),
  });

  const handleTest = async () => {
    if (apiKey.trim().length < 10) {
      setTestResult({ ok: false, message: "Вставьте ключ (минимум 10 символов)" });
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const settings = buildSettings();
      const res = await fetch("/api/ai-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aiOverride: {
            provider: settings.provider,
            apiKey: settings.apiKey,
            ...(settings.provider === "openai"
              ? { baseUrl: settings.baseUrl, model: settings.model }
              : {}),
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({ ok: true, message: `Ключ работает. Провайдер: ${data.provider}, модель: ${data.model}` });
      } else {
        setTestResult({ ok: false, message: data.error || "Ключ не прошёл проверку" });
      }
    } catch (err: any) {
      setTestResult({ ok: false, message: `Сеть недоступна: ${err.message || "ошибка"}` });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    if (apiKey.trim().length < 10) {
      setTestResult({ ok: false, message: "Ключ слишком короткий" });
      return;
    }
    setAiSettings(buildSettings());
    onClose();
  };

  const handleRemove = () => {
    clearAiSettings();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto my-auto">
        <div className="p-5 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between gap-3 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <KeyRound className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Свой ИИ-ключ</h2>
              <p className="text-xs text-slate-500">Google AI или любой OpenAI-совместимый API</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] text-emerald-800 leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Ключ хранится <b>только в вашем браузере</b> и передаётся на сервер лишь для выполнения
              вашего запроса. Сервер не сохраняет и не логирует его.
            </span>
          </div>

          <div className="bg-slate-100 p-1 rounded-xl flex">
            <button
              onClick={() => { setProvider("gemini"); setTestResult(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                provider === "gemini" ? "bg-white text-blue-700 shadow-xs" : "text-slate-500"
              }`}
            >
              Google AI
            </button>
            <button
              onClick={() => { setProvider("openai"); setTestResult(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                provider === "openai" ? "bg-white text-blue-700 shadow-xs" : "text-slate-500"
              }`}
            >
              OpenAI-совместимый
            </button>
          </div>

          {provider === "gemini" ? (
            <div className="text-xs text-slate-600 bg-blue-50/60 border border-blue-100 rounded-xl px-3 py-2.5">
              Бесплатный ключ: <b>aistudio.google.com</b> → «Get API key». Free-тира хватает на
              десятки генераций в день.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {OPENAI_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => applyPreset(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      baseUrl === preset.baseUrl
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Base URL</label>
                <input
                  type="text"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.groq.com/openai/v1"
                  className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Модель</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="llama-3.3-70b-versatile"
                  className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">API-ключ</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); setTestResult(null); }}
              placeholder={provider === "gemini" ? "AIza..." : "gsk_... / sk-... / sk-or-v1-..."}
              className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <label className="flex items-start gap-2 text-[11px] text-slate-600">
            <input
              type="checkbox"
              checked={persist}
              onChange={(e) => setPersist(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>
              Хранить ключ после закрытия браузера. Если галочка снята, ключ живёт только в текущей
              сессии — удобно на чужом компьютере.
            </span>
          </label>

          {testResult && (
            <div
              className={`flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs ${
                testResult.ok
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={handleTest}
              disabled={isTesting}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              {isTesting ? "Проверка..." : "Проверить ключ"}
            </button>
            <button
              onClick={handleSave}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              Сохранить
            </button>
            {existing && (
              <button
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors"
                title="Удалить сохранённый ключ"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Удалить
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Без ключа сервис продолжает работать: поиск, трекер и черновики документов. Ключ включает
            перевод карточек, ИИ-разбор резюме и полноценную адаптацию под вакансию.
          </p>
        </div>
      </div>
    </div>
  );
};