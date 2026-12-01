import React from "react";
import {
  Search,
  FileText,
  Calendar,
  FolderArchive,
  ShieldCheck,
  Globe2,
  Sparkles,
  KeyRound,
} from "lucide-react";
import { getFormattedDate } from "../utils/fileNaming";

export type ActiveTab = "search" | "tailor" | "deadlines" | "archive" | "rules";

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  savedPackagesCount: number;
  deadlinesCount: number;
  candidateName: string;
  onOpenAiKey: () => void;
  userKeyPresent: boolean;
  serverAiEnabled: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  savedPackagesCount,
  deadlinesCount,
  candidateName,
  onOpenAiKey,
  userKeyPresent,
  serverAiEnabled,
}) => {
  const currentDate = getFormattedDate();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo and branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
                  🦛 HippoJobs — AI Career & Academic Assistant
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  <Sparkles className="w-3 h-3 mr-1 text-blue-500" />
                  15 Live Sources
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Jobs · PhD · Postdoc • Explainable AI Matching • Адаптация CV и Proposal
              </p>
            </div>
          </div>

          {/* Right badges: Date */}
          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={onOpenAiKey}
              title="Подключить свой ключ Google AI или OpenAI-совместимого провайдера"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                userKeyPresent
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                  : serverAiEnabled
                  ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                  : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{userKeyPresent ? "AI: свой ключ" : serverAiEnabled ? "AI: серверный" : "AI: не подключён"}</span>
            </button>

            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Активен:<strong className="ml-1">{candidateName}</strong></span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono font-medium border border-slate-200">
              {currentDate}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 border-t border-slate-100 overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => setActiveTab("search")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "search"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Search className="w-4 h-4" />
            <span>1. Поиск вакансий</span>
          </button>

          <button
            onClick={() => setActiveTab("tailor")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "tailor"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>2. Адаптация CV и Cover Letter</span>
          </button>

          <button
            onClick={() => setActiveTab("deadlines")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap relative ${
              activeTab === "deadlines"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>3. Трекер и Дедлайны</span>
            {deadlinesCount > 0 && (
              <span className="w-4 h-4 bg-amber-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {deadlinesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("archive")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "archive"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <FolderArchive className="w-4 h-4" />
            <span>4. Каталог docs/ и Экспорт</span>
            {savedPackagesCount > 0 && (
              <span className="w-4 h-4 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {savedPackagesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("rules")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "rules"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>5. Фильтры и Правила</span>
          </button>
        </div>
      </div>
    </header>
  );
};

