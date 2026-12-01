import React, { useState, useEffect } from "react";
import { Header, ActiveTab } from "./components/Header";
import { JobSearchTab } from "./components/JobSearchTab";
import { TailorTab } from "./components/TailorTab";
import { DeadlinesTab } from "./components/DeadlinesTab";
import { DocumentArchiveTab } from "./components/DocumentArchiveTab";
import { FiltersTab } from "./components/FiltersTab";
import { Vacancy, CandidateProfile, TailoredPackage, JobTrackerItem } from "./types";
import { EMPTY_PROFILE } from "./data/defaultTemplates";
import { AiKeyModal } from "./components/AiKeyModal";
import { AI_KEY_EVENT, hasUserApiKey } from "./utils/aiKeyStore";
import { getFormattedDate, getJobFolderSlug, getResumeFileName, getCoverLetterFileName, getNotesFileName } from "./utils/fileNaming";

export default function App() {
  const currentDate = getFormattedDate();

  // Google Drive / Firebase auth temporarily disabled
  const user: { email?: string } | null = null;
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [userKeyPresent, setUserKeyPresent] = useState(() => hasUserApiKey());
  const [serverAiEnabled, setServerAiEnabled] = useState<boolean | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load from localStorage or defaults
  const [activeTab, setActiveTab] = useState<ActiveTab>("search");
  const [vacancies, setVacancies] = useState<Vacancy[]>(() => {
    const saved = localStorage.getItem("gjob_vacancies");
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [candidateProfile, setCandidateProfile] = useState<CandidateProfile>(() => {
    const saved = localStorage.getItem("gjob_profile");
    if (!saved) return EMPTY_PROFILE;
    try {
      return JSON.parse(saved);
    } catch {
      return EMPTY_PROFILE;
    }
  });

  const [savedPackages, setSavedPackages] = useState<TailoredPackage[]>(() => {
    const saved = localStorage.getItem("gjob_packages");
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [trackerItems, setTrackerItems] = useState<JobTrackerItem[]>(() => {
    const saved = localStorage.getItem("gjob_tracker");
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [selectedVacancyForTailoring, setSelectedVacancyForTailoring] = useState<Vacancy | null>(
    vacancies[0] || null
  );

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("gjob_vacancies", JSON.stringify(vacancies));
  }, [vacancies]);

  useEffect(() => {
    localStorage.setItem("gjob_profile", JSON.stringify(candidateProfile));
  }, [candidateProfile]);

  useEffect(() => {
    localStorage.setItem("gjob_packages", JSON.stringify(savedPackages));
  }, [savedPackages]);

  useEffect(() => {
    localStorage.setItem("gjob_tracker", JSON.stringify(trackerItems));
  }, [trackerItems]);

  useEffect(() => {
    const sync = () => setUserKeyPresent(hasUserApiKey());
    sync();
    window.addEventListener(AI_KEY_EVENT, sync);
    fetch("/api/ai-status")
      .then((r) => r.json())
      .then((d) => setServerAiEnabled(Boolean(d?.aiEnabled)))
      .catch(() => setServerAiEnabled(false));
    return () => window.removeEventListener(AI_KEY_EVENT, sync);
  }, []);

  const handleSelectForTailoring = (vacancy: Vacancy) => {
    setSelectedVacancyForTailoring(vacancy);
    setActiveTab("tailor");
  };

  const handleAddToTracker = (vacancy: Vacancy) => {
    const exists = trackerItems.some((t) => t.title === vacancy.title && t.company === vacancy.company);
    if (exists) {
      showToast(`Вакансия «${vacancy.title}» (${vacancy.company}) уже находится в трекере.`);
      setActiveTab("deadlines");
      return;
    }

    const newItem: JobTrackerItem = {
      id: `track-${Date.now()}`,
      vacancyId: vacancy.id,
      title: vacancy.title,
      company: vacancy.company,
      location: vacancy.location,
      url: vacancy.url,
      deadline: vacancy.deadline || "",
      status: "to_apply",
      dateAdded: currentDate,
      notes: vacancy.matchReason || "Добавлено из поиска.",
    };

    setTrackerItems([newItem, ...trackerItems]);
    showToast(`Добавлено в трекер: ${vacancy.title}`);
    setActiveTab("deadlines");
  };

  const handleSavePackage = (pkg: TailoredPackage) => {
    setSavedPackages((prev) => {
      const filtered = prev.filter((p) => p.id !== pkg.id);
      return [pkg, ...filtered];
    });
    showToast(`Пакет документов для ${pkg.company} сохранен в архив.`);
  };

  const handleAddToTrackerWithPackage = (
    vacancyTitle: string,
    company: string,
    deadline: string,
    url: string,
    pkgId: string
  ) => {
    const newItem: JobTrackerItem = {
      id: `track-${Date.now()}`,
      title: vacancyTitle,
      company,
      location: "Remote / International",
      url,
      deadline,
      status: "to_apply",
      dateAdded: currentDate,
      notes: `Пакет сформирован в архиве документов (${pkgId})`,
      packageId: pkgId,
    };

    setTrackerItems((prev) => [newItem, ...prev.filter((p) => p.title !== vacancyTitle)]);
    setActiveTab("deadlines");
  };

  const handleDeletePackage = (id: string) => {
    setSavedPackages((prev) => prev.filter((p) => p.id !== id));
    showToast("Пакет документов удален из архива.");
  };

  const handleOpenPackageFromTracker = (_packageId: string) => {
    setActiveTab("archive");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedPackagesCount={savedPackages.length}
        deadlinesCount={trackerItems.filter((i) => i.status === "to_apply").length}
        candidateName={candidateProfile.fullName}
        onOpenAiKey={() => setAiModalOpen(true)}
        userKeyPresent={userKeyPresent}
        serverAiEnabled={Boolean(serverAiEnabled)}
      />

      {!userKeyPresent && serverAiEnabled === false && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
            <span>
              AI не подключён: перевод карточек, разбор PDF и адаптация работают в режиме черновика.
            </span>
            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors"
            >
              Подключить свой ключ
            </button>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg border border-slate-700">
          {toastMessage}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === "search" && (
          <JobSearchTab
            vacancies={vacancies}
            setVacancies={setVacancies}
            candidateProfile={candidateProfile}
            setCandidateProfile={setCandidateProfile}
            onSelectForTailoring={handleSelectForTailoring}
            onAddToTracker={handleAddToTracker}
          />
        )}

        {activeTab === "tailor" && (
          <TailorTab
            vacancies={vacancies}
            selectedVacancy={selectedVacancyForTailoring}
            candidateProfile={candidateProfile}
            onSavePackage={handleSavePackage}
            onAddToTrackerWithPackage={handleAddToTrackerWithPackage}
          />
        )}

        {activeTab === "deadlines" && (
          <DeadlinesTab
            items={trackerItems}
            setItems={setTrackerItems}
            onOpenPackage={handleOpenPackageFromTracker}
          />
        )}

        {activeTab === "archive" && (
          <DocumentArchiveTab
            packages={savedPackages}
            vacancies={vacancies}
            candidateName={candidateProfile.fullName}
            onDeletePackage={handleDeletePackage}
          />
        )}

        {activeTab === "rules" && <FiltersTab />}
      </main>

      <AiKeyModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">HippoJobs — International AI Job & Academic Search</span>
            <span>•</span>
            <span>15 Live Sources & ATS (EURAXESS, Personio, Ashby, Workable, Greenhouse, SmartRecruiters, JobTech SE, HH, Arbeitnow, Remotive, Jobicy, RemoteOK)</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Стандарт нейминга: Latin YYYY-MM-DD</span>
            <span>•</span>
            <span>Jobs · PhD · Postdoc · Explainable AI Matching</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
