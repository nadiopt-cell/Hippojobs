import React, { useState } from "react";
import {
  FolderArchive,
  Folder,
  FileText,
  FileCode,
  Download,
  Eye,
  FileCheck,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Trash2,
  UploadCloud,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { TailoredPackage, Vacancy } from "../types";
import {
  downloadTextFile,
  generateAndDownloadPdf,
  exportVacanciesCsv,
} from "../utils/exportUtils";
import {
  getFormattedDate,
  getSearchReportFileName,
  getVacanciesExportFileName,
} from "../utils/fileNaming";

interface DocumentArchiveTabProps {
  packages: TailoredPackage[];
  vacancies: Vacancy[];
  candidateName: string;
  onDeletePackage: (id: string) => void;
}

export const DocumentArchiveTab: React.FC<DocumentArchiveTabProps> = ({
  packages,
  vacancies,
  candidateName,
  onDeletePackage,
}) => {
  const currentDate = getFormattedDate();
  const [selectedFile, setSelectedFile] = useState<{
    title: string;
    path: string;
    type: "resume" | "cover" | "notes" | "report" | "csv" | "template";
    content: string;
    pkg?: TailoredPackage;
  } | null>(null);

  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    docs: true,
    reports: true,
    workData: true,
    workTemplates: false,
    workFilters: false,
  });

  const toggleFolder = (key: string) => {
    setExpandedFolders((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  ;

  // Report is computed from the current data: no hardcoded compliance claims.
  const datedVacancies = vacancies.filter((v) => Boolean(v.deadline));
  const expiredVacancies = datedVacancies.filter((v) => {
    const t = new Date(v.deadline).getTime();
    return Number.isFinite(t) && t < Date.now();
  });
  const companiesCount = new Set(vacancies.map((v) => v.company)).size;

  const searchReportContent = `# Отчёт по текущей выдаче (${currentDate})

## Сводка
- Вакансий в выдаче: ${vacancies.length}
- Уникальных компаний: ${companiesCount}
- Источник указал дедлайн: ${datedVacancies.length}
- Дедлайн не указан: ${vacancies.length - datedVacancies.length}
- Дедлайн уже истёк: ${expiredVacancies.length}
- Сформированных пакетов документов: ${packages.length}

## Топ-5 по текущей сортировке
${vacancies
  .slice(0, 5)
  .map(
    (v, i) =>
      `${i + 1}. **${v.title}** at *${v.company}* (${v.location}) — Match Score: ${v.matchScore}% | Deadline: ${v.deadline || "не указан"}`
  )
  .join("\n")}
`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FolderArchive className="w-5 h-5 text-blue-600" />
            <span>Каталог документов проекта (Стандарт нейминга гггг-мм-дд)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Все файлы создаются латиницей с включением даты в формате <code className="text-blue-700 font-bold">YYYY-MM-DD</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          

          <button
            onClick={() => exportVacanciesCsv(vacancies, currentDate)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Экспорт выгрузки ({getVacanciesExportFileName(currentDate)})</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Directory Tree */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-sans font-bold text-slate-800">
            <span>Файловое дерево проекта</span>
            <span className="text-[11px] text-slate-400 font-mono">/workspace</span>
          </div>

          {/* 1. docs/ folder */}
          <div className="space-y-1">
            <button
              onClick={() => toggleFolder("docs")}
              className="flex items-center gap-1.5 font-bold text-slate-800 hover:text-blue-600 w-full text-left py-1"
            >
              {expandedFolders.docs ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <Folder className="w-4 h-4 text-blue-500" />
              <span>docs/</span>
              <span className="text-[10px] font-sans font-normal text-slate-400 ml-1">
                ({packages.length} вакансий)
              </span>
            </button>

            {expandedFolders.docs && (
              <div className="pl-5 space-y-3 border-l-2 border-slate-100 ml-2 mt-1">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="space-y-1">
                    <div className="flex items-center justify-between text-slate-700 font-semibold py-0.5">
                      <div className="flex items-center gap-1.5 truncate">
                        <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">{pkg.folderName}/</span>
                      </div>
                      <div className="flex items-center gap-1">
                        
                        <button
                          onClick={() => onDeletePackage(pkg.id)}
                          className="text-slate-300 hover:text-red-600 p-0.5"
                          title="Удалить"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="pl-4 space-y-1 text-slate-600">
                      {/* resume */}
                      <div
                        onClick={() =>
                          setSelectedFile({
                            title: pkg.resumeFileName,
                            path: `${pkg.folderName}/${pkg.resumeFileName}`,
                            type: "resume",
                            content: pkg.tailoredResumeMarkdown,
                            pkg,
                          })
                        }
                        className="flex items-center justify-between hover:bg-blue-50 hover:text-blue-700 p-1 rounded cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-blue-500" />
                          <span>{pkg.resumeFileName}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">PDF/MD</span>
                      </div>

                      {/* cover letter */}
                      <div
                        onClick={() =>
                          setSelectedFile({
                            title: pkg.coverLetterFileName,
                            path: `${pkg.folderName}/${pkg.coverLetterFileName}`,
                            type: "cover",
                            content: pkg.coverLetterMarkdown,
                            pkg,
                          })
                        }
                        className="flex items-center justify-between hover:bg-blue-50 hover:text-blue-700 p-1 rounded cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{pkg.coverLetterFileName}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">PDF/MD</span>
                      </div>

                      {/* notes */}
                      <div
                        onClick={() =>
                          setSelectedFile({
                            title: pkg.notesFileName,
                            path: `${pkg.folderName}/${pkg.notesFileName}`,
                            type: "notes",
                            content: pkg.notesMarkdown,
                            pkg,
                          })
                        }
                        className="flex items-center justify-between hover:bg-blue-50 hover:text-blue-700 p-1 rounded cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5">
                          <FileCode className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{pkg.notesFileName}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">MD</span>
                      </div>
                    </div>
                  </div>
                ))}

                {packages.length === 0 && (
                  <div className="text-slate-400 text-[11px] py-1 italic font-sans">
                    Папка пуста. Адаптируйте резюме во вкладке №2, чтобы сгенерировать файлы.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. reports/ folder */}
          <div className="space-y-1 pt-1">
            <button
              onClick={() => toggleFolder("reports")}
              className="flex items-center gap-1.5 font-bold text-slate-800 hover:text-blue-600 w-full text-left py-1"
            >
              {expandedFolders.reports ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <Folder className="w-4 h-4 text-purple-500" />
              <span>reports/</span>
            </button>

            {expandedFolders.reports && (
              <div className="pl-5 space-y-1 border-l-2 border-slate-100 ml-2 mt-1">
                <div
                  onClick={() =>
                    setSelectedFile({
                      title: getSearchReportFileName(currentDate),
                      path: `reports/${getSearchReportFileName(currentDate)}`,
                      type: "report",
                      content: searchReportContent,
                    })
                  }
                  className="flex items-center justify-between hover:bg-blue-50 hover:text-blue-700 p-1 rounded cursor-pointer text-slate-600"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-purple-500" />
                    <span>{getSearchReportFileName(currentDate)}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">MD</span>
                </div>
              </div>
            )}
          </div>

          {/* 3. work/data/ folder */}
          <div className="space-y-1 pt-1">
            <button
              onClick={() => toggleFolder("workData")}
              className="flex items-center gap-1.5 font-bold text-slate-800 hover:text-blue-600 w-full text-left py-1"
            >
              {expandedFolders.workData ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <Folder className="w-4 h-4 text-emerald-500" />
              <span>work/data/</span>
            </button>

            {expandedFolders.workData && (
              <div className="pl-5 space-y-1 border-l-2 border-slate-100 ml-2 mt-1">
                <div
                  onClick={() => exportVacanciesCsv(vacancies, currentDate)}
                  className="flex items-center justify-between hover:bg-emerald-50 hover:text-emerald-700 p-1 rounded cursor-pointer text-slate-600"
                >
                  <span className="flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{getVacanciesExportFileName(currentDate)}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">CSV</span>
                </div>
              </div>
            )}
          </div>

          {/* 4. work/templates/ folder */}
          <div className="space-y-1 pt-1">
            <button
              onClick={() => toggleFolder("workTemplates")}
              className="flex items-center gap-1.5 font-bold text-slate-800 hover:text-blue-600 w-full text-left py-1"
            >
              {expandedFolders.workTemplates ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <Folder className="w-4 h-4 text-slate-400" />
              <span>work/templates/</span>
            </button>

            {expandedFolders.workTemplates && (
              <div className="pl-5 space-y-1 border-l-2 border-slate-100 ml-2 mt-1 text-slate-500 text-[11px]">
                <div>• modern_tech_resume_template.md</div>
                <div>• cover_letter_template.md</div>
              </div>
            )}
          </div>

          {/* 5. work/filters/ folder */}
          <div className="space-y-1 pt-1">
            <button
              onClick={() => toggleFolder("workFilters")}
              className="flex items-center gap-1.5 font-bold text-slate-800 hover:text-blue-600 w-full text-left py-1"
            >
              {expandedFolders.workFilters ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <Folder className="w-4 h-4 text-slate-400" />
              <span>work/filters/</span>
            </button>

            {expandedFolders.workFilters && (
              <div className="pl-5 space-y-1 border-l-2 border-slate-100 ml-2 mt-1 text-slate-500 text-[11px]">
                <div>• active_search_criteria_{currentDate}.json</div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: File Preview Panel */}
        <div className="lg:col-span-7 space-y-4">
          {selectedFile ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-full min-h-[500px]">
              {/* File header */}
              <div className="p-4 border-b border-slate-200 bg-slate-50/80 rounded-t-2xl flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono text-slate-400">{selectedFile.path}</span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                    {selectedFile.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {selectedFile.type === "resume" && selectedFile.pkg && (
                    <button
                      onClick={() =>
                        generateAndDownloadPdf(
                          candidateName,
                          selectedFile.content,
                          selectedFile.title,
                          { candidateName, subtitle: selectedFile.pkg?.jobTitle }
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Скачать PDF</span>
                    </button>
                  )}

                  {selectedFile.type === "cover" && selectedFile.pkg && (
                    <button
                      onClick={() =>
                        generateAndDownloadPdf(
                          "Cover Letter",
                          selectedFile.content,
                          selectedFile.title,
                          { candidateName, subtitle: `Application for ${selectedFile.pkg?.jobTitle}` }
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Скачать PDF</span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      downloadTextFile(
                        selectedFile.content,
                        selectedFile.title.endsWith(".pdf")
                          ? selectedFile.title.replace(".pdf", ".md")
                          : selectedFile.title,
                        "text/markdown"
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>MD</span>
                  </button>

                  
                </div>
              </div>

              

              {/* File content preview */}
              <div className="p-5 flex-1 overflow-y-auto max-h-[600px]">
                <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {selectedFile.content}
                </pre>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[450px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-dashed border-slate-300">
              <Eye className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-700">Выберите файл в дереве для просмотра</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Нажмите на любой файл в папках <code className="text-blue-600">docs/</code>, <code className="text-blue-600">reports/</code> или <code className="text-blue-600">work/</code>, чтобы открыть его содержимое и скачать.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
