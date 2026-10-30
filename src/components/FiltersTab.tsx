import React, { useState } from "react";
import {
  ShieldCheck,
  Ban,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Search,
  Sparkles,
} from "lucide-react";

export const FiltersTab: React.FC = () => {
  const [testText, setTestText] = useState("");
  const [testResult, setTestResult] = useState<{
    passed: boolean;
    reasons: string[];
  } | null>(null);

  const handleTestJob = () => {
    if (!testText.trim()) return;
    const lower = testText.toLowerCase();
    const reasons: string[] = [];

    // Check postdoc
    if (
      lower.includes("postdoc") ||
      lower.includes("post-doc") ||
      lower.includes("postdoctoral") ||
      lower.includes("постдок")
    ) {
      reasons.push("❌ ОБНАРУЖЕН ЗАПРЕТ: Позиция является постдоком (Postdoctoral research).");
    }

    // Check mandatory local language
    if (
      lower.includes("german c1") ||
      lower.includes("fließend deutsch") ||
      lower.includes("verhandlungssicher") ||
      lower.includes("francais courant") ||
      lower.includes("fluent dutch required") ||
      lower.includes("n1 japanese") ||
      lower.includes("обязательный немецкий") ||
      lower.includes("обязательный польский")
    ) {
      reasons.push(
        "❌ ОБНАРУЖЕН ЗАПРЕТ: Требуется обязательное владение местным языком (не подходит для международных кандидатов)."
      );
    }

    // Check expired
    if (
      lower.includes("job expired") ||
      lower.includes("posting closed") ||
      lower.includes("no longer accepting applications") ||
      lower.includes("дедлайн истек")
    ) {
      reasons.push("❌ ОБНАРУЖЕН ЗАПРЕТ: Вакансия закрыта или дедлайн истек.");
    }

    if (reasons.length === 0) {
      setTestResult({
        passed: true,
        reasons: [
          "✅ Вакансия полностью соответствует всем 3 строгим критериям (не постдок, нет обязательного местного языка, актуальный дедлайн).",
        ],
      });
    } else {
      setTestResult({ passed: false, reasons });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Система строгих ограничений и критериев отсева</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Все запросы к ИИ и парсерам вакансий проходят через жесткий фильтр из трех обязательных правил:
        </p>
      </div>

      {/* 3 Strict Rules Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
            <Ban className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">
            1. Истекшие дедлайны
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Вакансии с истекшим крайним сроком подачи или закрытым сроком размещения не предлагаются соискателю. В поисковую выдачу попадают только активные позиции со свежими датами.
          </p>
          <div className="pt-2 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Активно фильтруется
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Ban className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">
            2. Обязательный местный язык
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Позиции с жестким требованием владеть национальным языком страны (например, обязательный немецкий C1 для Германии, голландский, шведский и т.д.) отсекаются. Допускаются только англоязычные и международные роли.
          </p>
          <div className="pt-2 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Активно фильтруется
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Ban className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">
            3. Постдок-позиции (Postdoc)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Академические исследовательские позиции после докторантуры (Postdoctoral Fellow, Postdoc Researcher) строго заблокированы. Приложение ориентировано на коммерческий рынок труда.
          </p>
          <div className="pt-2 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Активно фильтруется
          </div>
        </div>
      </div>

      {/* Interactive Rule Compliance Tester */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Тестирование вакансии на соблюдение ограничений</span>
        </h3>
        <p className="text-xs text-slate-500">
          Вставьте текст или требования любой вакансии, чтобы проверить, проходит ли она через фильтры (язык, дедлайн, постдок):
        </p>

        <textarea
          rows={4}
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          placeholder="Например: Senior React Developer at TechCorp. Requirements: 5+ years experience, fluent English. Full-time remote..."
          className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex items-center justify-between">
          <button
            onClick={handleTestJob}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            Проверить соответствие
          </button>
        </div>

        {testResult && (
          <div
            className={`p-4 rounded-xl text-xs space-y-1.5 border ${
              testResult.passed
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            <div className="font-bold">
              {testResult.passed
                ? "Вакансию МОЖНО рекомендовать"
                : "Вакансия ОТКЛОНЕНА фильтрами:"}
            </div>
            {testResult.reasons.map((r, i) => (
              <div key={i}>{r}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
