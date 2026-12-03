import React, { useState } from "react";
import {
  Sparkles,
  FileText,
  Mail,
  FileCode,
  Download,
  CheckCircle2,
  AlertCircle,
  Copy,
  Calendar,
  Save,
  RefreshCw,
  FolderPlus,
  ExternalLink,
  ChevronRight,
  UploadCloud,
} from "lucide-react";
import { Vacancy, CandidateProfile, TailoredPackage } from "../types";
import {
  getJobFolderSlug,
  getResumeFileName,
  getCoverLetterFileName,
  getNotesFileName,
  getFormattedDate,
} from "../utils/fileNaming";
import { getAiOverrideBody } from "../utils/aiKeyStore";
import {
  downloadTextFile,
  generateAndDownloadPdf,
  generateIcsCalendar,
  getGoogleCalendarUrl,
} from "../utils/exportUtils";
import { sanitizeVacancyUrl } from "../utils/urlUtils";

interface TailorTabProps {
  vacancies: Vacancy[];
  selectedVacancy: Vacancy | null;
  candidateProfile: CandidateProfile;
  onSavePackage: (pkg: TailoredPackage) => void;
  onAddToTrackerWithPackage: (vacancyTitle: string, company: string, deadline: string, url: string, pkgId: string) => void;
}

export const TailorTab: React.FC<TailorTabProps> = ({
  vacancies,
  selectedVacancy,
  candidateProfile,
  onSavePackage,
  onAddToTrackerWithPackage,
}) => {
  const currentDate = getFormattedDate();

  // Input states
  const [targetJobTitle, setTargetJobTitle] = useState(
    selectedVacancy?.title || ""
  );
  const [targetCompany, setTargetCompany] = useState(
    selectedVacancy?.company || ""
  );
  const [targetJobUrl, setTargetJobUrl] = useState(
    selectedVacancy?.url
      ? sanitizeVacancyUrl(selectedVacancy.url, selectedVacancy.title, selectedVacancy.company, selectedVacancy.source)
      : ""
  );
  const [targetDeadline, setTargetDeadline] = useState(
    selectedVacancy?.deadline || ""
  );
  const [targetJobDescription, setTargetJobDescription] = useState(
    selectedVacancy?.description || ""
  );

  const [language, setLanguage] = useState<"en" | "ru">("en");
  const [tone, setTone] = useState("confident-professional");
  const [applicationMode, setApplicationMode] = useState<"industry" | "academic">(() => {
    const pos = selectedVacancy?.positionType;
    if (pos === "phd" || pos === "postdoc" || pos === "researcher") return "academic";
    if (/phd|postdoc|doctoral|research|fellow/i.test(selectedVacancy?.title || "")) return "academic";
    return "industry";
  });

  // Output states
  const [isGenerating, setIsGenerating] = useState(false);
  const [tailorError, setTailorError] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [tailoredData, setTailoredData] = useState<TailoredPackage | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"resume" | "cover_letter" | "notes" | "ats">("resume");
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedState, setCopiedState] = useState<string | null>(null);

  // Editable output state
  const [editableResume, setEditableResume] = useState("");
  const [editableCoverLetter, setEditableCoverLetter] = useState("");
  const [editableNotes, setEditableNotes] = useState("");

  const handleSelectPreloadedVacancy = (v: Vacancy) => {
    const validUrl = sanitizeVacancyUrl(v.url, v.title, v.company, v.source);
    setTargetJobTitle(v.title);
    setTargetCompany(v.company);
    setTargetJobUrl(validUrl);
    setTargetDeadline(v.deadline || "");
    const isAcad =
      v.positionType === "phd" ||
      v.positionType === "postdoc" ||
      v.positionType === "researcher" ||
      /phd|postdoc|doctoral|research/i.test(v.title);
    setApplicationMode(isAcad ? "academic" : "industry");
    setTargetJobDescription(
      `${v.description}\n\nKey Requirements:\n- ${v.keyRequirements.join("\n- ")}\n\nLanguage: ${v.languageRequirements}\nLocation: ${v.location}${
        v.academicDetails?.researchTopic ? `\nResearch Topic: ${v.academicDetails.researchTopic}` : ""
      }${v.academicDetails?.funding ? `\nFunding: ${v.academicDetails.funding}` : ""}`
    );
  };

  const handleGenerateTailoredApplication = async () => {
    if (!targetJobTitle.trim() || !targetJobDescription.trim()) {
      setTailorError("Пожалуйста, укажите название вакансии и описание требований.");
      return;
    }

    setIsGenerating(true);
    setSavedSuccess(false);
    setTailorError(null);
    setDraftNotice(null);

    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateProfile,
          jobTitle: targetJobTitle,
          company: targetCompany,
          jobDescription: targetJobDescription,
          jobUrl: targetJobUrl,
          language,
          tone,
          applicationMode,
          ...getAiOverrideBody(),
        }),
      });

      const res = await response.json();
      if (res.success && res.data) {
        setDraftNotice(
          res.isFallback
            ? res.fallbackReason === "ai_key_required"
              ? "AI-ключ не подключён: сгенерирован шаблонный черновик. Подключите ключ в шапке, чтобы получить адаптацию под вакансию."
              : `AI-провайдер недоступен${res.fallbackDetail ? `: ${res.fallbackDetail}` : ""}. Сгенерирован шаблонный черновик; проверьте ключ, модель или Base URL.`
            : null
        );
        const date = res.date || currentDate;
        const folderSlug = getJobFolderSlug(targetJobTitle, targetCompany, date);

        const newPkg: TailoredPackage = {
          id: `pkg-${Date.now()}`,
          vacancyId: selectedVacancy?.id,
          jobTitle: targetJobTitle,
          company: targetCompany,
          date,
          folderName: folderSlug,
          resumeFileName: getResumeFileName(date, "pdf"),
          coverLetterFileName: getCoverLetterFileName(date, "pdf"),
          notesFileName: getNotesFileName(date),
          tailoredResumeMarkdown: res.data.tailoredResumeMarkdown,
          coverLetterMarkdown: res.data.coverLetterMarkdown,
          notesMarkdown: res.data.notesMarkdown,
          atsKeywords: res.data.atsKeywords || [],
          customizationSummary: res.data.customizationSummary || "",
          suggestedDeadline: res.data.suggestedDeadline || targetDeadline,
          applicationMode,
        };

        setTailoredData(newPkg);
        setEditableResume(newPkg.tailoredResumeMarkdown);
        setEditableCoverLetter(newPkg.coverLetterMarkdown);
        setEditableNotes(newPkg.notesMarkdown);
        setActiveSubTab("resume");
      } else {
        throw new Error(res.error || "Не удалось адаптировать материалы");
      }
    } catch (err: any) {
      console.error("Tailoring error:", err);
      setTailorError("Ошибка генерации: " + (err.message || "Сервис временно перегружен, попробуйте снова."));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToArchive = () => {
    if (!tailoredData) return;
    const updatedPkg: TailoredPackage = {
      ...tailoredData,
      tailoredResumeMarkdown: editableResume,
      coverLetterMarkdown: editableCoverLetter,
      notesMarkdown: editableNotes,
    };
    onSavePackage(updatedPkg);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

    const handleAddToTracker = () => {
    if (!tailoredData) return;
    handleSaveToArchive();
    onAddToTrackerWithPackage(
      targetJobTitle,
      targetCompany,
      targetDeadline,
      targetJobUrl,
      tailoredData.id
    );
  };

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedState(type);
    setTimeout(() => setCopiedState(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Instructions */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl text-white p-6 shadow-sm">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>AI Resume & Motivation Letter Tailor</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Автоматическая адаптация резюме и Cover Letter под вакансию
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Вставьте ссылку или описание любой вакансии. ИИ проанализирует требования, выделит ключевые совпадения из вашего опыта, сгенерирует оптимизированное резюме, убедительное мотивационное письмо и подготовит пакет файлов по стандарту <code className="bg-blue-950/60 px-1.5 py-0.5 rounded text-blue-200">docs/&lt;вакансия_гггг-мм-дд&gt;/</code>.
          </p>
        </div>
      </div>

      {draftNotice && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl px-4 py-3">
          {draftNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Job Input & Settings */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quick select from recent search */}
          {vacancies.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Выбрать из найденных вакансий:
              </label>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {vacancies.slice(0, 5).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => handleSelectPreloadedVacancy(v)}
                    className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-800 text-left shrink-0 transition-colors"
                  >
                    <div className="font-semibold truncate max-w-[140px]">{v.title}</div>
                    <div className="text-[10px] text-slate-500">{v.company}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Целевая вакансия и параметры</span>
              </h3>
            </div>

            {/* Industry vs Academic Track Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setApplicationMode("industry")}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  applicationMode === "industry"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                💼 Индустрия (ATS CV + Cover Letter)
              </button>
              <button
                type="button"
                onClick={() => setApplicationMode("academic")}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  applicationMode === "academic"
                    ? "bg-purple-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                🎓 Академия (PhD/Postdoc CV + Proposal)
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Название должности (Job Title) *
              </label>
              <input
                type="text"
                value={targetJobTitle}
                onChange={(e) => setTargetJobTitle(e.target.value)}
                placeholder="Senior Full Stack Engineer"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Компания (Company)
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="Stripe, GitLab, etc."
                  className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Дедлайн подачи (Deadline)
                </label>
                <input
                  type="date"
                  value={targetDeadline}
                  onChange={(e) => setTargetDeadline(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ссылка на вакансию (URL)
              </label>
              <input
                type="url"
                value={targetJobUrl}
                onChange={(e) => setTargetJobUrl(e.target.value)}
                placeholder="https://..."
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Описание вакансии и стек требований *
              </label>
              <textarea
                rows={6}
                value={targetJobDescription}
                onChange={(e) => setTargetJobDescription(e.target.value)}
                placeholder="Вставьте описание обязанностей и требований..."
                className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Язык документов
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="en">English (International CV)</option>
                  <option value="ru">Русский язык</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Стиль и тон
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="confident-professional">Уверенный & Профессиональный</option>
                  <option value="impact-driven">Metric & Impact-Driven</option>
                  <option value="technical-deep">Технический эксперт</option>
                </select>
              </div>
            </div>

            {tailorError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">{tailorError}</p>
                  <button
                    type="button"
                    onClick={handleGenerateTailoredApplication}
                    className="mt-2 text-xs underline font-semibold text-red-800 hover:text-red-900"
                  >
                    Попробовать снова
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleGenerateTailoredApplication}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>ИИ адаптирует резюме и пишет Cover Letter...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Сгенерировать адаптированный пакет</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Tailored Outputs */}
        <div className="lg:col-span-7 space-y-4">
          {tailoredData ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-full">
              {/* Folder & meta banner */}
              <div className="p-4 border-b border-slate-200 bg-slate-50/80 rounded-t-2xl flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                    <span className="font-semibold text-blue-700">{tailoredData.folderName}/</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                    {tailoredData.jobTitle} • {tailoredData.company}
                  </h3>
                </div>

                {/* Save to archive, Drive & tracker buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleSaveToArchive}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs"
                  >
                    <Save className="w-3.5 h-3.5 text-blue-600" />
                    <span>{savedSuccess ? "Сохранено в docs/!" : "В архив docs/"}</span>
                  </button>

                  

                  <button
                    onClick={handleAddToTracker}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>В трекер</span>
                  </button>
                </div>
              </div>

              

              {/* Summary of adaptations */}
              {tailoredData.customizationSummary && (
                <div className="px-4 py-2.5 bg-blue-50/50 border-b border-blue-100 text-xs text-blue-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Ключевые адаптации: </span>
                    <span>{tailoredData.customizationSummary}</span>
                  </div>
                </div>
              )}

              {/* Sub-tabs for outputs */}
              <div className="flex items-center justify-between border-b border-slate-200 px-4 pt-2 overflow-x-auto">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveSubTab("resume")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeSubTab === "resume"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {applicationMode === "academic"
                        ? `Academic CV (${tailoredData.resumeFileName})`
                        : `Резюме (${tailoredData.resumeFileName})`}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveSubTab("cover_letter")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeSubTab === "cover_letter"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>
                      {applicationMode === "academic"
                        ? `Motivation Statement для PI`
                        : `Cover Letter (${tailoredData.coverLetterFileName})`}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveSubTab("notes")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeSubTab === "notes"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5" />
                    <span>
                      {applicationMode === "academic"
                        ? `Research Proposal & Вопросы PI`
                        : `Заметки (${tailoredData.notesFileName})`}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveSubTab("ats")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeSubTab === "ats"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>ATS Ключи ({tailoredData.atsKeywords.length})</span>
                  </button>
                </div>

                {/* Sub-tab quick download action */}
                <div className="flex items-center gap-1.5 py-1">
                  {activeSubTab === "resume" && (
                    <>
                      <button
                        onClick={() =>
                          generateAndDownloadPdf(
                            candidateProfile.fullName || "Resume",
                            editableResume,
                            tailoredData.resumeFileName,
                            { candidateName: candidateProfile.fullName, subtitle: tailoredData.jobTitle }
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={() =>
                          downloadTextFile(
                            editableResume,
                            tailoredData.resumeFileName.replace(".pdf", ".md"),
                            "text/markdown"
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                      >
                        <Download className="w-3 h-3" />
                        <span>MD</span>
                      </button>
                    </>
                  )}

                  {activeSubTab === "cover_letter" && (
                    <>
                      <button
                        onClick={() =>
                          generateAndDownloadPdf(
                            "Cover Letter",
                            editableCoverLetter,
                            tailoredData.coverLetterFileName,
                            { candidateName: candidateProfile.fullName, subtitle: `Application for ${tailoredData.jobTitle} at ${tailoredData.company}` }
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={() =>
                          downloadTextFile(
                            editableCoverLetter,
                            tailoredData.coverLetterFileName.replace(".pdf", ".md"),
                            "text/markdown"
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                      >
                        <Download className="w-3 h-3" />
                        <span>MD</span>
                      </button>
                    </>
                  )}

                  {activeSubTab === "notes" && (
                    <button
                      onClick={() =>
                        downloadTextFile(editableNotes, tailoredData.notesFileName, "text/markdown")
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                    >
                      <Download className="w-3 h-3" />
                      <span>MD</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sub-tab Body Content */}
              <div className="p-4 flex-1">
                {activeSubTab === "resume" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Редактируемый текст адаптированного резюме (Markdown):</span>
                      <button
                        onClick={() => handleCopy(editableResume, "resume")}
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedState === "resume" ? "Скопировано!" : "Копировать"}</span>
                      </button>
                    </div>
                    <textarea
                      rows={18}
                      value={editableResume}
                      onChange={(e) => setEditableResume(e.target.value)}
                      className="w-full text-xs font-mono p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
                    />
                  </div>
                )}

                {activeSubTab === "cover_letter" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Редактируемый текст мотивационного письма (Cover Letter):</span>
                      <button
                        onClick={() => handleCopy(editableCoverLetter, "cover")}
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedState === "cover" ? "Скопировано!" : "Копировать"}</span>
                      </button>
                    </div>
                    <textarea
                      rows={18}
                      value={editableCoverLetter}
                      onChange={(e) => setEditableCoverLetter(e.target.value)}
                      className="w-full text-xs font-mono p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
                    />
                  </div>
                )}

                {activeSubTab === "notes" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Стратегические заметки, вопросы к собеседованию и план:</span>
                      <button
                        onClick={() => handleCopy(editableNotes, "notes")}
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedState === "notes" ? "Скопировано!" : "Копировать"}</span>
                      </button>
                    </div>
                    <textarea
                      rows={18}
                      value={editableNotes}
                      onChange={(e) => setEditableNotes(e.target.value)}
                      className="w-full text-xs font-mono p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
                    />
                  </div>
                )}

                {activeSubTab === "ats" && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-800">
                      Ключевые слова ATS, интегрированные в документы:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {tailoredData.atsKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-medium"
                        >
                          ✓ {kw}
                        </span>
                      ))}
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 mt-4 text-xs text-slate-600">
                      <p className="font-bold text-slate-800">Календарное напоминание о дедлайне:</p>
                      <p>
                        Дедлайн вакансии: <strong className="text-slate-900">{targetDeadline}</strong>
                      </p>
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          onClick={() =>
                            generateIcsCalendar(
                              targetJobTitle,
                              targetCompany,
                              targetDeadline,
                              targetJobUrl,
                              tailoredData.customizationSummary
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 shadow-2xs"
                        >
                          <Calendar className="w-3.5 h-3.5 text-blue-600" />
                          <span>Скачать .ics файл</span>
                        </button>

                        <a
                          href={getGoogleCalendarUrl(
                            targetJobTitle,
                            targetCompany,
                            targetDeadline,
                            targetJobUrl
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                        >
                          <span>Google Calendar</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-dashed border-slate-300">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Sparkles className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                Готов к генерации пакета отклика
              </h4>
              <p className="text-xs text-slate-500 max-w-md mt-1 mb-4">
                Заполните параметры слева или выберите вакансию из списка поиска, затем нажмите кнопку «Сгенерировать адаптированный пакет».
              </p>
              <button
                onClick={handleGenerateTailoredApplication}
                disabled={isGenerating}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 shadow-xs"
              >
                Сгенерировать для выбранной роли
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
