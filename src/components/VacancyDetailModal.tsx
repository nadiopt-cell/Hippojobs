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
  FileText,
  Copy,
  Check,
  ExternalLink,
  Search,
  Calendar,
  Globe,
} from "lucide-react";
import { Vacancy } from "../types";
import {
  sanitizeVacancyUrl,
  getSourceLabel,
  getExactVacancyGoogleUrl,
  getLinkedInDirectSearchUrl,
} from "../utils/urlUtils";

interface VacancyDetailModalProps {
  vacancy: Vacancy | null;
  onClose: () => void;
  onSelectForTailoring: (vacancy: Vacancy) => void;
  onAddToTracker: (vacancy: Vacancy) => void;
  getEffectiveCardLanguage: (vacancy: Vacancy) => "ru" | "orig";
  toggleCardLanguage: (vacancy: Vacancy) => Promise<void>;
  translatingCardId: string | null;
}

export const VacancyDetailModal: React.FC<VacancyDetailModalProps> = ({
  vacancy,
  onClose,
  onSelectForTailoring,
  onAddToTracker,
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

  const copyFullVacancyText = () => {
    const fullText = `=== КАРТОЧКА ВАКАНСИИ ===
Должность: ${v.title} ${v.titleRu && v.titleRu !== v.title ? `(${v.titleRu})` : ""}
Компания: ${v.company}
Локация: ${v.location} (Формат: ${v.workFormat || (v.isRemote ? "Remote" : "On-site")})
Зарплата: ${v.salaryRange || "По договоренности"}
Виза/Релокация: ${v.visaSponsorship || "Уточняется"}
Языковые требования: ${v.languageRequirements || "English"}
Дедлайн: ${v.deadline}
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
                {v.isRemote ? "🌍 100% Удаленная работа" : v.workFormat === "hybrid" ? "🏢 Гибридный формат" : "🏢 Работа в офисе работодателя"}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Зарплатная вилка</span>
              <p className="font-bold text-emerald-700 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{modalSalary || "По договоренности"}</span>
              </p>
              <p className="text-xs text-slate-500 pl-5">
                {v.salaryRange ? "Ориентировочная компенсация" : "Обсуждается по результатам собеседования"}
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
                <span>{modalLangReq || "Английский"}</span>
              </p>
              <p className="text-xs text-slate-500 pl-5">
                Дедлайн приема заявок: <span className="font-semibold text-slate-700">{v.deadline}</span>
              </p>
            </div>
          </div>

          {/* AI Match Analysis */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <h4 className="font-bold text-blue-900 text-xs uppercase tracking-wider">
                Оценка соответствия профилю ({v.matchScore}%)
              </h4>
            </div>
            <p className="text-xs leading-relaxed text-blue-950">
              {v.matchReason}
            </p>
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
                  <span>Скопировать текст</span>
                </>
              )}
            </button>

            <a
              href={linkedinSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-colors"
              title="Искать вакансию в LinkedIn"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              <span>LinkedIn</span>
            </a>

            <a
              href={exactGoogleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors"
              title="Искать страницу вакансии в Google"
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
              <span>Адаптировать резюме</span>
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
