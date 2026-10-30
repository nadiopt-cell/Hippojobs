import React, { useState, useEffect } from "react";
import { Header, ActiveTab } from "./components/Header";
import { JobSearchTab } from "./components/JobSearchTab";
import { TailorTab } from "./components/TailorTab";
import { DeadlinesTab } from "./components/DeadlinesTab";
import { DocumentArchiveTab } from "./components/DocumentArchiveTab";
import { FiltersTab } from "./components/FiltersTab";
import { Vacancy, CandidateProfile, TailoredPackage, JobTrackerItem } from "./types";
import { DEMO_PROFILES, INITIAL_VACANCIES } from "./data/defaultTemplates";
import { getFormattedDate, getJobFolderSlug, getResumeFileName, getCoverLetterFileName, getNotesFileName } from "./utils/fileNaming";

export default function App() {
  const currentDate = getFormattedDate();

  // Google Drive / Firebase auth temporarily disabled
  const user: { email?: string } | null = null;
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load from localStorage or defaults
  const [activeTab, setActiveTab] = useState<ActiveTab>("search");
  const [vacancies, setVacancies] = useState<Vacancy[]>(() => {
    const saved = localStorage.getItem("gjob_vacancies");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.some((v: Vacancy) => v.positionType === "phd" || v.positionType === "postdoc")) {
          return parsed;
        }
      } catch {
        // fallback to INITIAL_VACANCIES
      }
    }
    return INITIAL_VACANCIES;
  });

  const [candidateProfile, setCandidateProfile] = useState<CandidateProfile>(() => {
    const saved = localStorage.getItem("gjob_profile");
    return saved ? JSON.parse(saved) : DEMO_PROFILES["eo-forestry-gis"];
  });

  const [savedPackages, setSavedPackages] = useState<TailoredPackage[]>(() => {
    const saved = localStorage.getItem("gjob_packages");
    if (saved) return JSON.parse(saved);

    // Initial demo package
    const initialPkg: TailoredPackage = {
      id: "pkg-stripe-initial",
      vacancyId: "vac-stripe-01",
      jobTitle: "Senior Full Stack Software Engineer - Global Payments",
      company: "Stripe",
      date: currentDate,
      folderName: getJobFolderSlug("Senior Full Stack Software Engineer", "Stripe", currentDate),
      resumeFileName: getResumeFileName(currentDate, "pdf"),
      coverLetterFileName: getCoverLetterFileName(currentDate, "pdf"),
      notesFileName: getNotesFileName(currentDate),
      tailoredResumeMarkdown: `# Alexey Smirnov\n**Senior Full-Stack Engineer | Global Payments & Distributed Systems**\nEmail: alex.smirnov.dev@example.com | Remote Worldwide\n\n## Professional Summary\nAccomplished Senior Full-Stack Engineer with 7+ years architecting high-throughput financial web services, idempotent APIs, and responsive React applications. Proven track record scaling fintech systems handling 500k+ daily transactions with 99.99% uptime.\n\n## Core Competencies\n- **Languages:** TypeScript, JavaScript, Python, SQL\n- **Frontend:** React, Next.js, Tailwind CSS, Web Vitals Optimization\n- **Backend & Cloud:** Node.js, Express, PostgreSQL, Redis, AWS, Docker, Kubernetes\n- **Specialization:** Global Payments, Idempotent APIs, Distributed Systems, ATS-Optimized\n\n## Professional Experience\n### Senior Full-Stack Engineer | GlobalFintech Solutions (2022 - Present)\n- Spearheaded redesign of real-time payment gateway processing 500k daily operations.\n- Reduced latency by 35% through Redis caching and PostgreSQL query optimizations.\n- Mentored 6 distributed team members across 4 time zones.\n\n### Full-Stack Developer | CloudScale SaaS (2019 - 2022)\n- Engineered multi-tenant SaaS interfaces using React and Node.js microservices.\n\n## Education\n- **B.S. in Computer Science & Information Systems**, State Technical University (2018)\n\n## Languages\n- English (C1 - Full Professional), Russian (Native)`,
      coverLetterMarkdown: `Dear Stripe Hiring Team,\n\nI am writing to express my enthusiasm for the Senior Full Stack Software Engineer role on the Global Payments team at Stripe. Having spent the last 5+ years architecting scalable fintech dashboards and resilient payment processing workflows, I have long admired Stripe's world-class developer experience, relentless focus on API idempotency, and culture of engineering excellence.\n\nIn my current role at GlobalFintech Solutions, I led the core engineering initiative to overhaul our payment execution pipeline, scaling transaction throughput to over 500,000 daily events while reducing p99 latency by 35%. I work daily with modern TypeScript, React, and Node.js microservices in a fully distributed, asynchronous international environment.\n\nStripe's mission to grow the GDP of the internet aligns deeply with my passion for building delightful, bulletproof financial tools. I would welcome the opportunity to discuss how my hands-on background in payments infrastructure and frontend optimization can bring immediate impact to your team.\n\nSincerely,\nAlexey Smirnov`,
      notesMarkdown: `# Strategic Notes & Interview Preparation (Stripe)\n**Target Role:** Senior Full Stack Software Engineer\n**Company:** Stripe\n**Date:** ${currentDate}\n\n## Key Value Propositions to Highlight:\n1. Hands-on experience with high-concurrency payment processing and state synchronization.\n2. Deep expertise in modern TypeScript/React and API design (idempotency, error taxonomy).\n3. Proven track record in autonomous, asynchronous remote collaboration.\n\n## Anticipated Technical Interview Topics:\n- System Design: Design an idempotent global payment webhook dispatcher.\n- Frontend: React state management for financial checkout flows and optimistic UI updates.\n- Distributed Systems: Handling network partitions during multi-step banking settlement.\n\n## Application Checklist:\n- [x] Tailored Resume generated\n- [x] Custom Cover Letter generated\n- [ ] Submit application via Stripe Careers\n- [ ] Follow up on LinkedIn with Hiring Manager after 5 days`,
      atsKeywords: [
        "TypeScript",
        "React",
        "Node.js",
        "Global Payments",
        "Idempotency",
        "Distributed Systems",
        "Fintech",
        "PostgreSQL",
      ],
      customizationSummary:
        "Резюме адаптировано под платежный стек Stripe: сделан акцент на обработку 500k+ транзакций, идемпотентность API и международную удаленную работу.",
      suggestedDeadline: "2026-09-15",
    };

    return [initialPkg];
  });

  const [trackerItems, setTrackerItems] = useState<JobTrackerItem[]>(() => {
    const saved = localStorage.getItem("gjob_tracker");
    if (saved) return JSON.parse(saved);

    return [
      {
        id: "track-1",
        title: "Senior Full Stack Software Engineer - Global Payments",
        company: "Stripe",
        location: "Remote (Global / EMEA / Americas)",
        url: "https://stripe.com/jobs/search?q=fullstack",
        deadline: "2026-09-15",
        status: "to_apply",
        dateAdded: currentDate,
        notes: "Пакет документов подготовлен в docs/senior-full-stack-software-engineer-stripe_2026-08-18/",
        packageId: "pkg-stripe-initial",
      },
      {
        id: "track-2",
        title: "Senior Frontend / Fullstack Engineer - Growth",
        company: "GitLab",
        location: "Remote (Worldwide, Any Country)",
        url: "https://about.gitlab.com/jobs/",
        deadline: "2026-09-20",
        status: "applied",
        dateAdded: currentDate,
        notes: "Отклик отправлен через сайт GitLab.",
      },
    ];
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
      deadline: vacancy.deadline || "2026-09-15",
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
      />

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
