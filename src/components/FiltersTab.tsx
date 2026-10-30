import React, { useState } from "react";
import {
  ShieldCheck,
  Ban,
  CheckCircle2,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { inferPositionType, inferAcademicDetails, isUniversallyRelevantJob } from "../utils/relevanceEngine";
import { SearchMode } from "../types";

export const FiltersTab: React.FC = () => {
  const [testTitle, setTestTitle] = useState("PhD Candidate in Forest Remote Sensing & LiDAR");
  const [testText, setTestText] = useState(
    "Fully funded 4-year doctoral position at ETH Zurich. Requirements: MSc in Forestry, Geoinformatics or Environmental Sciences, Python, R, QGIS, fluent English."
  );
  const [testMode, setTestMode] = useState<SearchMode>("phd");
  const [testResult, setTestResult] = useState<{
    passed: boolean;
    positionType: string;
    reasons: string[];
    academicSummary?: string;
  } | null>(null);

  const handleTestJob = () => {
    if (!testText.trim() && !testTitle.trim()) return;
    const lower = `${testTitle} ${testText}`.toLowerCase();
    const reasons: string[] = [];

    const posType = inferPositionType(testTitle, testText);
    const acad = inferAcademicDetails({
      title: testTitle,
      description: testText,
      company: "University / Lab",
      positionType: posType,
    });
    const passesMode = isUniversallyRelevantJob(
      { title: testTitle, description: testText, positionType: posType },
      { role: testTitle, searchMode: testMode }
    );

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
        "❌ ОБНАРУЖЕН ЗАПРЕТ: Требуется обязательное владение местным языком C1/C2 (не подходит для англоязычных международных кандидатов)."
      );
    }

    if (
      lower.includes("job expired") ||
      lower.includes("posting closed") ||
      lower.includes("no longer accepting applications") ||
      lower.includes("дедлайн истек")
    ) {
      reasons.push("❌ ОБНАРУЖЕН ЗАПРЕТ: Вакансия закрыта или дедлайн истек.");
    }

    if (!passesMode && reasons.length === 0) {
      reasons.push(
        `⚠️ Позиция классифицирована как «${posType.toUpperCase()}», что отсекается в выбранном режиме «${testMode}». Переключите режим поиска (например, на Academic / PhD / Postdoc).`
      );
    }

    if (reasons.length === 0 && passesMode) {
      reasons.push(
        `✅ Вакансия успешно проходит фильтр в режиме «${testMode.toUpperCase()}» (тип позиции: ${posType.toUpperCase()}, нет обязательного местного языка, актуальный статус).`
      );
    }

    setTestResult({
      passed: passesMode && reasons.every((r) => !r.startsWith("❌") && !r.startsWith("⚠️")),
      positionType: posType.toUpperCase(),
      reasons,
      academicSummary: acad
        ? `Академические метаданные: степень=${acad.requiredDegree || "—"}, финансирование=${acad.funding || "—"}, длительность=${acad.contractDuration || "—"}`
        : undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Система строгих ограничений, Academic Mode и классификации</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Все запросы к 7 живым источникам и Gemini AI проходят через детерминированный движок фильтрации и классификации:
        </p>
      </div>

      {/* 3 Strict Rules Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
            <Ban className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">1. Истекшие дедлайны</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Вакансии с истекшим крайним сроком подачи или закрытым сроком размещения автоматически блокируются. В поисковую выдачу попадают только активные позиции.
          </p>
          <div className="pt-2 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Активно фильтруется
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Ban className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">2. Обязательный местный язык</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Позиции с жестким требованием владеть национальным языком страны (немецкий C1, французский, голландский, польский) отсекаются или помечаются предупреждением в Explainable Matching.
          </p>
          <div className="pt-2 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Активно фильтруется
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <GraduationCap className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">3. Умное разделение Jobs vs PhD / Postdoc</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            В режиме <strong>Jobs</strong> академические постдоки и PhD строго скрыты. В режимах <strong>PhD / Postdoc / Все научные</strong> наоборот активируется поиск оплачиваемых научных позиций (ETH Zurich, WUR, DLR, EURAXESS).
          </p>
          <div className="pt-2 text-[11px] font-semibold text-purple-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Управляется переключателем режима
          </div>
        </div>
      </div>

      {/* Interactive Rule Compliance Tester */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Тестирование классификатора и ограничений</span>
          </h3>
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(["jobs", "phd", "postdoc", "academic_all"] as SearchMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setTestMode(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  testMode === m ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m === "jobs" ? "💼 Jobs" : m === "phd" ? "🎓 PhD" : m === "postdoc" ? "🔬 Postdoc" : "📚 Academic All"}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={testTitle}
          onChange={(e) => setTestTitle(e.target.value)}
          placeholder="Заголовок вакансии..."
          className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
        />

        <textarea
          rows={3}
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          placeholder="Описание и требования вакансии..."
          className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex items-center justify-between">
          <button
            onClick={handleTestJob}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            Проверить классификацию и фильтры
          </button>
        </div>

        {testResult && (
          <div
            className={`p-4 rounded-xl text-xs space-y-1.5 border ${
              testResult.passed
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
          >
            <div className="font-bold flex items-center justify-between">
              <span>
                {testResult.passed ? "Вакансия ПРОХОДИТ фильтр" : "Вакансия ОТКЛОНЕНА в данном режиме"}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white/80 text-slate-800 border border-slate-200 text-[11px]">
                Тип: {testResult.positionType}
              </span>
            </div>
            {testResult.reasons.map((r, i) => (
              <div key={i}>{r}</div>
            ))}
            {testResult.academicSummary && (
              <div className="pt-1 text-[11px] font-medium text-purple-800">{testResult.academicSummary}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
