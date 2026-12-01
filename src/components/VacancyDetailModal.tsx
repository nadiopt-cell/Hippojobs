import React, { useState } from "react";
import {
  X,
  Sparkles,
  Building2,
  MapPin,
  DollarSign,
  Plane,
  Languages,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Copy,
  Check,
  ExternalLink,
  Search,
  Calendar,
  Globe,
  GraduationCap,
  Heart,
  Ban,
  BookOpen,
} from "lucide-react";
import { CandidateProfile, Vacancy } from "../types";
import {
  sanitizeVacancyUrl,
  getSourceLabel,
  getExactVacancyGoogleUrl,
  getLinkedInDirectSearchUrl,
} from "../utils/urlUtils";
import { computeExplainableMatch, inferAcademicDetails, inferPositionType } from "../utils/relevanceEngine";

interface VacancyDetailModalProps {
  vacancy: Vacancy | null;
  candidateProfile?: CandidateProfile;
  onClose: () => void;
  onSelectForTailoring: (vacancy: Vacancy) => void;
  onAddToTracker: (vacancy: Vacancy) => void;
  onToggleStatus?: (vacancyId: string, status: "saved" | "rejected" | "new") => void;
  getEffectiveCardLanguage: (vacancy: Vacancy) => "ru" | "orig";
  toggleCardLanguage: (vacancy: Vacancy) => Promise<void>;
  translatingCardId: string | null;
}

export const VacancyDetailModal: React.FC<VacancyDetailModalProps> = ({
  vacancy,
  candidateProfile,
  onClose,
  onSelectForTailoring,
  onAddToTracker,
  onToggleStatus,
  getEffectiveCardLanguage,
  toggleCardLanguage,
  translatingCardId,
}) => {
  const [copied, setCopied] = useState(false);

  if (!vacancy) return null;

  const v = vacancy;
  const cardLang = getEffectiveCardLanguage(v);
  const isRu = cardLang === "ru";
  const modalTitle = isRu && v.titleRu ? v.titleRu : v.title;
  const modalDesc = isRu && v.descriptionRu ? v.descriptionRu : v.description;
  const modalReqs =
    isRu && v.keyRequirementsRu && v.keyRequirementsRu.length > 0
      ? v.keyRequirementsRu
      : v.keyRequirements;
  const modalLoc = isRu && v.locationRu ? v.locationRu : v.location;
  const modalSalary = isRu && v.salaryRangeRu ? v.salaryRangeRu : v.salaryRange;
  const modalVisa = isRu && v.visaSponsorshipRu ? v.visaSponsorshipRu : v.visaSponsorship;
  const modalLangReq = isRu && v.languageRequirementsRu ? v.languageRequirementsRu : v.languageRequirements;

  const validUrl = sanitizeVacancyUrl(v.url, v.title, v.company, v.source);
  const sourceLabel = getSourceLabel(v.source, validUrl);
  const exactGoogleUrl = getExactVacancyGoogleUrl(v.title, v.company, v.source);
  const linkedinSearchUrl = getLinkedInDirectSearchUrl(v.title, v.company);

  const posType = v.positionType || inferPositionType(v.title, v.description, v.keyRequirements);
  const academicDetails =
    v.academicDetails ||
    inferAcademicDetails({
      title: v.title,
      company: v.company,
      description: v.description,
      keyRequirements: v.keyRequirements,
      salaryRange: v.salaryRange,
      positionType: posType,
    });

  const matchAnalysis =
    v.matchAnalysis ||
    (candidateProfile
      ? computeExplainableMatch(v, candidateProfile)
      : undefined);

  const copyFullVacancyText = () => {
    const fullText = `=== КАРТОЧКА ВАКАНСИИ ===
Должность: ${v.title} ${v.titleRu && v.titleRu !== v.title ? `(${v.titleRu})` : ""}
Компания / Институт: ${v.company}
Тип позиции: ${posType.toUpperCase()}
Локация: ${v.location} (Формат: ${v.workFormat || (v.isRemote ? "Remote" : "On-site")})
Зарплата / Финансирование: ${v.salaryRange || "По договоренности"}
Виза/Релокация: ${v.visaSponsorship || "не указано"}
Языковые требования: ${v.languageRequirements || "не указаны"}
Дедлайн: ${v.deadline || "не указан"}
Источник: ${v.source}

КЛЮЧЕВЫЕ ТРЕБОВАНИЯ:
${(v.keyRequirements || []).map((r) => `• ${r}`).join("\n")}

ОПИСАНИЕ ВАКАНСИИ:
${v.description}

Ссылка на вакансию: ${validUrl}`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                {v.matchScore}% Match
              </span>

              {posType === "phd" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300">
                  <GraduationCap className="w-3.5 h-3.5 text-purple-700" />
                  🎓 PhD / Докторантура
                </span>
              )}
              {posType === "postdoc" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-700" />
                  🔬 Postdoc / Постдок
                </span>
              )}
              {posType === "researcher" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-100 text-teal-800 border border-teal-300">
                  <BookOpen className="w-3.5 h-3.5 text-teal-700" />
                  🧪 Research Scientist
                </span>
              )}

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200 text-slate-800">
                <Building2 className="w-3.5 h-3.5 text-slate-600" />
                {v.company}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-white text-slate-700 border border-slate-200">
                {v.source}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {modalTitle}
            </h3>

            {isRu && v.titleRu && v.titleRu !== v.title && (
              <p className="text-xs text-slate-500 font-medium">
                Оригинальное название: <span className="font-semibold text-slate-700">{v.title}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleCardLanguage(v)}
              disabled={translatingCardId === v.id}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isRu
                  ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
              title="Переключить язык карточки (Русский / Оригинал)"
            >
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <span>{translatingCardId === v.id ? "Перевод..." : isRu ? "🇷🇺 Русский" : "🇬🇧 English"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title="Закрыть карточку вакансии"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 text-xs sm:text-sm">
          {/* Grid of Key Info Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Локация и формат</span>
              <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{modalLoc}</span>
              </p>
              <p className="text-xs text-slate-500 pl-5">
                {v.isRemote
                  ? "🌍 100% Удаленная работа"
                  : v.workFormat === "hybrid"
                  ? "🏢 Гибридный формат"
                  : "🏢 На месте / Кампус / Офис"}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {posType === "phd" || posType === "postdoc" ? "Стипендия / Зарплата" : "Зарплатная вилка"}
              </span>
              <p className="font-bold text-emerald-700 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{modalSalary || "По договоренности"}</span>
              </p>
              <p className="text-xs text-slate-500 pl-5">
                {v.salaryRange ? "Ориентировочная компенсация" : "По тарифной сетке / собеседованию"}
              </p>
            </div>

            <div className="space-y-1 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Виза и релокация</span>
              <p className="font-medium text-slate-800 flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{modalVisa || "Уточняется у работодателя"}</span>
              </p>
            </div>

            <div className="space-y-1 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Язык и дедлайн</span>
              <p className="font-medium text-slate-800 flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{modalLangReq || "не указаны"}</span>
              </p>
              <p className="text-xs text-slate-500 pl-5">
                Дедлайн приема заявок: <span className="font-semibold text-slate-700">{v.deadline || "не указан в источнике"}</span>
              </p>
            </div>
          </div>

          {/* Academic Details Card (if PhD / Postdoc / Research) */}
          {academicDetails && (
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-purple-700" />
                  <h4 className="font-bold text-purple-950 text-xs uppercase tracking-wider">
                    Академические параметры позиции ({posType.toUpperCase()})
                  </h4>
                </div>
                {academicDetails.contractDuration && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                    Длительность: {academicDetails.contractDuration}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[11px] font-semibold text-purple-700 block">Университет / Институт:</span>
                  <span className="font-bold text-slate-900">{academicDetails.university || v.company}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-purple-700 block">Научное направление:</span>
                  <span className="font-medium text-slate-800">{academicDetails.researchField || "Не указано"}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-purple-700 block">Финансирование / Грант:</span>
                  <span className="font-semibold text-emerald-800">{academicDetails.funding || "Не указано"}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-purple-700 block">Требуемая степень:</span>
                  <span className="font-medium text-slate-800">{academicDetails.requiredDegree || "Не указано"}</span>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: EXPLAINABLE AI MATCHING (ROADMAP Days 18-20) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h4 className="font-bold text-blue-950 text-xs uppercase tracking-wider">
                  Объяснимый матчинг ({v.matchScore}% Match)
                </h4>
              </div>
              <span className="text-[11px] font-semibold text-blue-700 bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
                {matchAnalysis ? `Оценка по ${matchAnalysis.knownFactors ?? 0} из 6 факторов` : "Оценка по доступным данным"}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-blue-950 font-medium">
              {v.matchReason || "Оценка построена по доступным данным вакансии и профиля."}
            </p>
            {matchAnalysis?.confidence === "low" && (
              <p className="text-[11px] text-amber-800">
                Мало данных: часть требований не указана в вакансии или в вашем профиле.
              </p>
            )}

            {matchAnalysis && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Why this job matches you */}
                <div className="bg-white rounded-xl p-3.5 border border-emerald-200/80 space-y-2">
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Почему вакансия подходит вам:</span>
                  </div>
                  <div className="space-y-1.5">
                    {matchAnalysis.strengths.length === 0 ? (
                      <p className="text-xs text-slate-500">Явных совпадений не найдено.</p>
                    ) : (
                      matchAnalysis.strengths.map((s, i) => (
                        <div key={i} className="text-xs flex items-start gap-2">
                          <span className="shrink-0">{s.icon}</span>
                          <div>
                            <span className="font-semibold text-slate-900">{s.label}</span>
                            {s.detail && <p className="text-[11px] text-slate-500">{s.detail}</p>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Potential problems & Weighted Breakdown */}
                <div className="space-y-3">
                  {matchAnalysis.warnings.length > 0 ? (
                    <div className="bg-amber-50/90 rounded-xl p-3.5 border border-amber-200 space-y-2">
                      <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>Потенциальные сложности / риски:</span>
                      </div>
                      <div className="space-y-1.5">
                        {matchAnalysis.warnings.map((w, i) => (
                          <div key={i} className="text-xs flex items-start gap-2">
                            <span className="shrink-0">{w.icon}</span>
                            <div>
                              <span className="font-semibold text-amber-950">{w.label}</span>
                              {w.detail && <p className="text-[11px] text-amber-800">{w.detail}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-50/80 rounded-xl p-3.5 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Явных блокеров (язык, степень, формат) не обнаружено.</span>
                    </div>
                  )}

                  {/* Weighted Score Mini-Bars */}
                  <div className="bg-white rounded-xl p-3 border border-slate-200/80 grid grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block">Стек / Навыки</span>
                      <span className="font-bold text-blue-700">{matchAnalysis.weightedScores.skills}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Домен / Тема</span>
                      <span className="font-bold text-emerald-700">{matchAnalysis.weightedScores.domain}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Образование</span>
                      <span className="font-bold text-purple-700">{matchAnalysis.weightedScores.education}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Key Requirements & Tech Stack */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Ключевые требования и стек технологий</span>
            </h4>
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {modalReqs.map((req, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-medium text-xs border border-slate-200/80"
                >
                  {req}
                </span>
              ))}
            </div>
          </div>

          {/* Full Job Description */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-700" />
              <span>Описание роли и должностных обязанностей</span>
            </h4>
            <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 sm:p-5 text-slate-700 leading-relaxed text-xs sm:text-sm whitespace-pre-line space-y-2">
              {modalDesc}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {onToggleStatus && (
              <>
                <button
                  type="button"
                  onClick={() => onToggleStatus(v.id, v.status === "saved" ? "new" : "saved")}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    v.status === "saved"
                      ? "bg-rose-50 text-rose-700 border-rose-300"
                      : "bg-white hover:bg-rose-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${v.status === "saved" ? "fill-rose-600 text-rose-600" : "text-rose-500"}`} />
                  <span>{v.status === "saved" ? "В избранном" : "Сохранить"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onToggleStatus(v.id, v.status === "rejected" ? "new" : "rejected");
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5 text-slate-400" />
                  <span>{v.status === "rejected" ? "Вернуть" : "Не подходит"}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={copyFullVacancyText}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              title="Скопировать полный текст вакансии в буфер обмена"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Скопировано!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Скопировать</span>
                </>
              )}
            </button>

            <a
              href={linkedinSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              <span>LinkedIn</span>
            </a>

            <a
              href={exactGoogleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span>Google</span>
            </a>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                onAddToTracker(v);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>В трекер</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectForTailoring(v);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Адаптировать CV</span>
            </button>

            <a
              href={validUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shadow-xs"
              title={`Открыть внешнюю страницу: ${validUrl}`}
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
              <span>{sourceLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
