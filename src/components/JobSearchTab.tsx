import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  Sparkles,
  ExternalLink,
  Calendar,
  Building,
  Building2,
  Home,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Download,
  Filter,
  FileText,
  UserCheck,
  ShieldCheck,
  Globe,
  FileUp,
  FileType,
  X,
  Check,
  Briefcase,
  Layers,
  GraduationCap,
  Plane,
  Languages,
  RotateCcw,
  RefreshCw,
  Eye,
  Heart,
  Ban,
  Bookmark,
  BookmarkPlus,
  BookOpen,
  Bell,
  Trash2,
} from "lucide-react";
import {
  Vacancy,
  CandidateProfile,
  SearchMode,
  SavedSearchPreset,
  AlertNotificationItem,
} from "../types";
import { DEMO_PROFILES, DEFAULT_SAVED_SEARCHES } from "../data/defaultTemplates";
import { exportVacanciesCsv } from "../utils/exportUtils";
import { getFormattedDate } from "../utils/fileNaming";
import {
  sanitizeVacancyUrl,
  getSourceLabel,
  getExactVacancyGoogleUrl,
  getCompanyCareersUrl,
  getLinkedInDirectSearchUrl,
} from "../utils/urlUtils";
import {
  computeExplainableMatch,
  inferAcademicDetails,
  inferPositionType,
  isUniversallyRelevantJob,
} from "../utils/relevanceEngine";
import { VacancyDetailModal } from "./VacancyDetailModal";

interface JobSearchTabProps {
  vacancies: Vacancy[];
  setVacancies: React.Dispatch<React.SetStateAction<Vacancy[]>>;
  candidateProfile: CandidateProfile;
  setCandidateProfile: (profile: CandidateProfile) => void;
  onSelectForTailoring: (vacancy: Vacancy) => void;
  onAddToTracker: (vacancy: Vacancy) => void;
}

const DOMAIN_PRESETS = [
  {
    id: "eo-gis",
    icon: "🛰️",
    name: "Earth Observation & Forestry GIS",
    searchMode: "jobs" as SearchMode,
    role: "Lead Earth Observation & Forest GIS Scientist",
    locations: "Worldwide Remote / Europe",
    experienceLevel: "Lead / Principal",
    workFormat: "all" as const,
    keywords: "SAR, Sentinel-2, Remote Sensing, Forestry, Google Earth Engine, PyTorch, GDAL, GIS",
    skills: ["Python", "Remote Sensing", "Forestry", "SAR Analytics", "Sentinel-2", "Google Earth Engine", "PyTorch", "GIS"],
  },
  {
    id: "phd-forestry",
    icon: "🎓",
    name: "PhD: Forestry & Remote Sensing",
    searchMode: "phd" as SearchMode,
    role: "Doctoral Researcher (PhD) in Forest Remote Sensing",
    locations: "Europe (ETH Zurich, Wageningen, TUM, SLU Sweden, Finland)",
    experienceLevel: "Junior / Entry",
    workFormat: "all" as const,
    keywords: "PhD, Doctoral, Forestry, Remote Sensing, Earth Observation, LiDAR, SAR, Python",
    skills: ["Remote Sensing", "Forestry", "GIS", "Python", "Sentinel-2", "LiDAR", "R", "Scientific Writing"],
  },
  {
    id: "postdoc-eo",
    icon: "🔬",
    name: "Postdoc: EO & Climate Science",
    searchMode: "postdoc" as SearchMode,
    role: "Postdoctoral Researcher in Earth Observation & Ecosystem Monitoring",
    locations: "Europe / Germany / Switzerland / Netherlands / Sweden",
    experienceLevel: "Senior (5+ years)",
    workFormat: "all" as const,
    keywords: "Postdoc, Postdoctoral, Earth Observation, SAR, Forest Carbon, Deep Learning, Sentinel",
    skills: ["Earth Observation", "SAR", "Forest Ecology", "Python", "PyTorch", "GIS", "Scientific Publishing"],
  },
  {
    id: "fullstack",
    icon: "💻",
    name: "Full-Stack & Cloud",
    searchMode: "jobs" as SearchMode,
    role: "Senior Full-Stack Engineer",
    locations: "Worldwide Remote / Europe",
    experienceLevel: "Senior (5+ years)",
    workFormat: "all" as const,
    keywords: "TypeScript, React, Node.js, Cloud, PostgreSQL, Docker",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "REST/GraphQL", "Docker", "AWS"],
  },
  {
    id: "fintech",
    icon: "🏦",
    name: "Fintech & HighLoad",
    searchMode: "jobs" as SearchMode,
    role: "Senior Backend Engineer (HighLoad)",
    locations: "Казахстан (hh.kz / Алматы / Астана / Remote)",
    experienceLevel: "Senior (5+ years)",
    workFormat: "all" as const,
    keywords: "HighLoad, Microservices, Go, Java, PostgreSQL, Kafka, Kaspi",
    skills: ["Go / Java", "Microservices", "PostgreSQL", "Kafka", "HighLoad", "Redis"],
  },
];

const AVAILABLE_SOURCES = [
  { id: "hh", name: "HeadHunter API (hh.ru / hh.kz)", shortName: "HH", flag: "🇰🇿/🇷🇺" },
  { id: "arbeitnow", name: "Arbeitnow API (EU / DACH)", shortName: "Arbeitnow", flag: "🇪🇺" },
  { id: "remotive", name: "Remotive API (Worldwide)", shortName: "Remotive", flag: "🌐" },
  { id: "jobicy", name: "Jobicy API (Global Remote)", shortName: "Jobicy", flag: "⚡" },
  { id: "remoteok", name: "RemoteOK API (Tech Remote)", shortName: "RemoteOK", flag: "🚀" },
  { id: "arbetsformedlingen", name: "Arbetsförmedlingen SE (Gov Open API)", shortName: "JobTech SE", flag: "🇸🇪" },
  { id: "euraxess", name: "EURAXESS EU (PhD / Postdoc / Research)", shortName: "EURAXESS", flag: "🎓" },
  { id: "greenhouse_ats", name: "Greenhouse ATS (Planet Labs, BlackSky, Stripe, GitLab)", shortName: "Greenhouse", flag: "🏢" },
  { id: "ashby_ats", name: "Ashby ATS (Overstory Forestry, Sylvera, Watershed)", shortName: "Ashby", flag: "🌲" },
  { id: "personio_ats", name: "Personio XML DACH (LiveEO, OroraTech, Tanso)", shortName: "Personio", flag: "🇩🇪" },
  { id: "workable_ats", name: "Workable ATS (Pix4D GIS, ICEYE SAR, Satellogic)", shortName: "Workable", flag: "🛰️" },
  { id: "smartrecruiters_ats", name: "SmartRecruiters API (CERN, SGS Env, Bosch)", shortName: "SmartRecruiters", flag: "🔬" },
  { id: "lever_recruitee_ats", name: "Lever & Recruitee ATS (Palantir, Channable NL)", shortName: "Lever/Recruitee", flag: "🇳🇱" },
  { id: "himalayas_muse", name: "Himalayas & The Muse Open APIs", shortName: "Himalayas/Muse", flag: "🏔️" },
];

const LOCATION_PRESETS = [
  { label: "🌍 Весь мир (Remote excl. US)", value: "Worldwide Remote (Global excl. US)" },
  { label: "🇪🇺 Европа / EU (Relocation & Remote)", value: "Europe / EU Relocation / Remote" },
  { label: "🇨🇭/🇳🇱/🇸🇪 Академическая Европа (ETH / WUR / SLU / TUM)", value: "Europe (Switzerland, Netherlands, Sweden, Germany, Finland)" },
  { label: "🇨🇦 Канада (Toronto / Vancouver / Montreal)", value: "Canada / Toronto / Vancouver / Remote" },
  { label: "🇰🇿 Казахстан (hh.kz / Алматы / Астана)", value: "Казахстан (hh.kz / Алматы / Астана / Remote)" },
  { label: "🇩🇪 Германия (Берлин / Мюнхен / EU Blue Card)", value: "Germany / Berlin / Munich / EU Blue Card" },
];

const WORK_FORMAT_OPTIONS = [
  { id: "all", label: "Все форматы", icon: Globe, desc: "Удаленно, офис и гибрид" },
  { id: "remote", label: "Только Remote (Удаленно)", icon: Home, desc: "100% дистанционная работа" },
  { id: "onsite", label: "На месте работодателя (Офис/Кампус)", icon: Building2, desc: "Работа в офисе / лаборатории" },
  { id: "hybrid", label: "Гибридный формат", icon: Layers, desc: "Офис + удаленные дни" },
];

export const JobSearchTab: React.FC<JobSearchTabProps> = ({
  vacancies,
  setVacancies,
  candidateProfile,
  setCandidateProfile,
  onSelectForTailoring,
  onAddToTracker,
}) => {
  const [searchMode, setSearchMode] = useState<SearchMode>("jobs");
  const [role, setRole] = useState(candidateProfile.targetTitle || "Lead Earth Observation & Forest GIS Scientist");
  const [locations, setLocations] = useState(candidateProfile.location || "Worldwide Remote / Europe");
  const [experienceLevel, setExperienceLevel] = useState("Lead / Principal");
  const [workFormat, setWorkFormat] = useState<"all" | "remote" | "onsite" | "hybrid">("all");
  const [keywords, setKeywords] = useState("SAR, Sentinel-2, Remote Sensing, Forestry, Google Earth Engine, PyTorch, GIS");
  const [includeKeywords, setIncludeKeywords] = useState("");
  const [excludeKeywords, setExcludeKeywords] = useState("");

  const [selectedSources, setSelectedSources] = useState<string[]>(
    AVAILABLE_SOURCES.map((s) => s.name)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Saved Searches & Alerts state (ROADMAP Day 13 & Day 23)
  const [savedSearches, setSavedSearches] = useState<SavedSearchPreset[]>(() => {
    const raw = localStorage.getItem("hippo_saved_searches");
    return raw ? JSON.parse(raw) : DEFAULT_SAVED_SEARCHES;
  });
  const [alertsList, setAlertsList] = useState<AlertNotificationItem[]>(() => {
    const raw = localStorage.getItem("hippo_alerts_list");
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    return [
      {
        id: "alert-initial-1",
        presetId: "saved-gis-remote-eu",
        presetName: "GIS / Remote / Europe / English",
        presetIcon: "🌲",
        timestamp: getFormattedDate(),
        totalFound: 8,
        newJobsCount: 3,
        newPhdCount: 1,
        newPostdocCount: 1,
        sourcesCount: 6,
        topMatches: [
          {
            id: "vac-eo-01",
            title: "Lead Earth Observation Scientist (SAR & Forest Analytics)",
            company: "LiveEO",
            url: "https://liveeo-gmbh.jobs.personio.de/",
            matchScore: 98,
            positionType: "job",
          },
          {
            id: "vac-phd-ethz-01",
            title: "Doctoral Researcher (PhD) in Remote Sensing of Forest Ecosystems",
            company: "ETH Zurich",
            url: "https://jobs.ethz.ch/",
            matchScore: 96,
            positionType: "phd",
          },
        ],
        read: false,
      },
    ];
  });
  const [newSearchName, setNewSearchName] = useState("");
  const [showSaveSearchInput, setShowSaveSearchInput] = useState(false);
  const [alertNotification, setAlertNotification] = useState<string | null>(null);
  const [autoPollingEnabled, setAutoPollingEnabled] = useState<boolean>(false);
  const [isPollingAll, setIsPollingAll] = useState<boolean>(false);
  const [lastSourcesBreakdown, setLastSourcesBreakdown] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    localStorage.setItem("hippo_saved_searches", JSON.stringify(savedSearches));
  }, [savedSearches]);

  useEffect(() => {
    localStorage.setItem("hippo_alerts_list", JSON.stringify(alertsList));
  }, [alertsList]);

  // Animated Hippo Search Steps (ROADMAP Day 27)
  useEffect(() => {
    if (!isLoading) {
      setLoadingStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStepIdx((prev) => (prev + 1) % 5);
    }, 1250);
    return () => clearInterval(timer);
  }, [isLoading]);

  // Resume Upload states
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<"file" | "text">("file");
  const [rawResumeInput, setRawResumeInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [parseSuccessMsg, setParseSuccessMsg] = useState<string | null>(null);
  const [parseErrorMsg, setParseErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeDomainPresetId, setActiveDomainPresetId] = useState<string>("eo-gis");

  // Filter & Pagination states
  const [statusViewFilter, setStatusViewFilter] = useState<"active" | "saved" | "academic" | "alerts" | "rejected">("active");
  const [positionTypeFilter, setPositionTypeFilter] = useState<string>("all");
  const [searchQueryFilter, setSearchQueryFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [workFormatFilter, setWorkFormatFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [relocationFilter, setRelocationFilter] = useState<string>("all");
  const [languageFilter, setLanguageFilter] = useState<string>("all");
  const [educationFilter, setEducationFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(12);
  const [selectedVacancyIds, setSelectedVacancyIds] = useState<Set<string>>(new Set());
  const [batchActionMsg, setBatchActionMsg] = useState<string | null>(null);

  // Vacancy Detail Card Modal state
  const [selectedVacancyForModal, setSelectedVacancyForModal] = useState<Vacancy | null>(null);

  // Translation Preferences
  const [languageDisplayMode, setLanguageDisplayMode] = useState<"smart" | "ru" | "orig">("smart");
  const [cardLangOverrides, setCardLangOverrides] = useState<Record<string, "ru" | "orig">>({});
  const [translatingCardId, setTranslatingCardId] = useState<string | null>(null);

  const isNonEnglishForeignVacancy = (v: Vacancy): boolean => {
    const text = `${v.title || ""} ${v.description || ""}`.toLowerCase();
    return /\b(m\/w\/d|f\/m\/d|m\/w\/x|entwickler|wissenschaftlicher|mitarbeiter|stellenangebot|fachinformatiker|ingenieur|bereich|leiter|und|oder|für|aufgaben|profil|kenntnisse|standort|gehalt|développeur|ingénieur|avec|pour|postulez|empresa|requisitos|experiencia|berlin|münchen|köln|deutschland)\b/i.test(
      text
    );
  };

  const getEffectiveCardLanguage = (vacancy: Vacancy): "ru" | "orig" => {
    if (cardLangOverrides[vacancy.id]) {
      return cardLangOverrides[vacancy.id];
    }
    if (languageDisplayMode === "ru") return "ru";
    if (languageDisplayMode === "orig") return "orig";
    return isNonEnglishForeignVacancy(vacancy) ? "ru" : "orig";
  };

  const toggleCardLanguage = async (vacancy: Vacancy) => {
    const currentLang = getEffectiveCardLanguage(vacancy);
    const nextLang = currentLang === "ru" ? "orig" : "ru";

    if (nextLang === "ru" && (!vacancy.descriptionRu || vacancy.descriptionRu === vacancy.description)) {
      setTranslatingCardId(vacancy.id);
      try {
        const res = await fetch("/api/vacancies/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: vacancy.title,
            description: vacancy.description,
            keyRequirements: vacancy.keyRequirements,
            location: vacancy.location,
            visaSponsorship: vacancy.visaSponsorship,
            languageRequirements: vacancy.languageRequirements,
          }),
        });
        const data = await res.json();
        if (data.success && data.translation) {
          setVacancies((prev) =>
            prev.map((v) =>
              v.id === vacancy.id
                ? {
                    ...v,
                    titleRu: data.translation.titleRu || v.title,
                    descriptionRu: data.translation.descriptionRu || v.description,
                    keyRequirementsRu: data.translation.keyRequirementsRu || v.keyRequirements,
                    locationRu: data.translation.locationRu || v.location,
                    visaSponsorshipRu: data.translation.visaSponsorshipRu || v.visaSponsorship,
                    languageRequirementsRu: data.translation.languageRequirementsRu || v.languageRequirements,
                  }
                : v
            )
          );
        }
      } catch (err) {
        console.warn("Failed on-demand translation:", err);
      } finally {
        setTranslatingCardId(null);
      }
    }

    setCardLangOverrides((prev) => ({ ...prev, [vacancy.id]: nextLang }));
  };

  const handleToggleVacancyStatus = (vacancyId: string, newStatus: "saved" | "rejected" | "new") => {
    setVacancies((prev) =>
      prev.map((v) => (v.id === vacancyId ? { ...v, status: newStatus } : v))
    );
    if (selectedVacancyForModal?.id === vacancyId) {
      setSelectedVacancyForModal((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const toggleSource = (sourceName: string) => {
    setSelectedSources((prev) =>
      prev.includes(sourceName)
        ? prev.filter((s) => s !== sourceName)
        : [...prev, sourceName]
    );
  };

  // Live Aggregators Health Check state
  const [isCheckingSources, setIsCheckingSources] = useState(false);
  const [sourcesHealthReport, setSourcesHealthReport] = useState<{
    totalSources: number;
    totalDurationMs: number;
    totalSampleJobs: number;
    sources: Array<{
      id: string;
      name: string;
      status: string;
      jobsReturned: number;
      latencyMs: number;
      sampleTitle?: string | null;
      sampleCompany?: string | null;
      sampleUrl?: string | null;
    }>;
  } | null>(null);

  const fetchBrowserHhFallback = async (queryText: string, mode: SearchMode): Promise<Vacancy[]> => {
    try {
      const res = await fetch(
        `https://api.hh.ru/vacancies?text=${encodeURIComponent(queryText)}&per_page=10&order_by=relevance`
      );
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data?.items)) return [];

      const deadlineDate = new Date(Date.now() + 18 * 86400000).toISOString().split("T")[0];
      return data.items.slice(0, 6).map((item: any, idx: number) => {
        const areaName = item.area?.name || "Казахстан / СНГ";
        const isRemote =
          item.schedule?.id === "remote" ||
          Boolean(item.name && item.name.toLowerCase().includes("удален"));
        const isKazakhstan =
          areaName.toLowerCase().includes("алматы") ||
          areaName.toLowerCase().includes("астана") ||
          areaName.toLowerCase().includes("казахстан");
        const directUrl =
          item.alternate_url ||
          (isKazakhstan ? `https://hh.kz/vacancy/${item.id}` : `https://hh.ru/vacancy/${item.id}`);

        let salaryText = "По договоренности";
        if (item.salary) {
          const from = item.salary.from ? item.salary.from.toLocaleString("ru-RU") : "";
          const to = item.salary.to ? item.salary.to.toLocaleString("ru-RU") : "";
          const cur = item.salary.currency === "RUR" ? "₽" : item.salary.currency === "KZT" ? "₸" : item.salary.currency || "";
          if (from && to) salaryText = `${from} - ${to} ${cur}`;
          else if (from) salaryText = `от ${from} ${cur}`;
          else if (to) salaryText = `до ${to} ${cur}`;
        }

        const reqSnippet = (item.snippet?.requirement || "").replace(/<[^>]*>?/gm, "");
        const respSnippet = (item.snippet?.responsibility || "").replace(/<[^>]*>?/gm, "");
        const fullDesc = `${reqSnippet} ${respSnippet}`.trim() || `Активная вакансия в ${item.employer?.name || "компании"}.`;
        const posType = inferPositionType(item.name || "", fullDesc);

        const vObj: Vacancy = {
          id: `hh-client-${item.id || idx}`,
          title: item.name || queryText,
          titleRu: item.name || queryText,
          company: item.employer?.name || "IT Компания",
          location: `${areaName}${isRemote ? " (Удаленно)" : ""}`,
          locationRu: `${areaName}${isRemote ? " (Удаленно)" : ""}`,
          isRemote,
          workFormat: isRemote ? "remote" : "onsite",
          region: "cis",
          hasRelocation: true,
          localLanguageRequired: false,
          educationLevel: "bachelor",
          educationLevelRu: "Высшее образование",
          positionType: posType,
          academicDetails: inferAcademicDetails({
            title: item.name,
            company: item.employer?.name,
            description: fullDesc,
            positionType: posType,
          }),
          visaSponsorship: "Официальное трудоустройство / Релокация",
          visaSponsorshipRu: "Официальное трудоустройство / Релокация",
          url: directUrl,
          deadline: deadlineDate,
          languageRequirements: "Русский (Свободный), Английский (B2)",
          languageRequirementsRu: "Русский (Свободный), Английский (B2)",
          salaryRange: salaryText,
          salaryRangeRu: salaryText,
          keyRequirements: [queryText, "Профильный опыт", "Git"],
          keyRequirementsRu: [queryText, "Профильный опыт", "Git"],
          matchScore: 92 - idx,
          matchReason: `Подтвержденная вакансия из HeadHunter (${isKazakhstan ? "hh.kz" : "hh.ru"}) с прямой ссылкой.`,
          source: isKazakhstan ? "HeadHunter (hh.kz - Прямая ссылка)" : "HeadHunter (hh.ru - Прямая ссылка)",
          description: fullDesc,
          descriptionRu: fullDesc,
          status: "new",
        };

        const analysis = computeExplainableMatch(vObj, candidateProfile, {
          role: queryText,
          keywords,
          searchMode: mode,
        });
        vObj.matchAnalysis = analysis;
        vObj.matchScore = analysis.overallScore;
        return vObj;
      });
    } catch {
      return [];
    }
  };

  const handleRunSourceHealthCheck = async () => {
    setIsCheckingSources(true);
    try {
      const res = await fetch("/api/sources/health");
      const data = await res.json();
      if (data && Array.isArray(data.sources)) {
        // Also test browser CORS to api.hh.ru if server IP was blocked by HH
        const hhEntry = data.sources.find((s: any) => s.id === "hh");
        if (hhEntry && hhEntry.jobsReturned === 0) {
          const t0 = Date.now();
          const clientHh = await fetchBrowserHhFallback("GIS Python", "jobs");
          if (clientHh.length > 0) {
            hhEntry.status = "online_with_jobs";
            hhEntry.jobsReturned = clientHh.length;
            hhEntry.latencyMs = Date.now() - t0;
            hhEntry.sampleTitle = clientHh[0].title;
            hhEntry.sampleCompany = clientHh[0].company;
            hhEntry.sampleUrl = clientHh[0].url;
            data.totalSampleJobs += clientHh.length;
          }
        }
        setSourcesHealthReport(data);
      }
    } catch (err) {
      console.error("Failed source health check:", err);
    } finally {
      setIsCheckingSources(false);
    }
  };

  const executeSearchRequest = async (params: {
    mode: SearchMode;
    role: string;
    locations: string;
    experienceLevel: string;
    workFormat: "all" | "remote" | "onsite" | "hybrid";
    keywords: string;
    skills: string[];
    includeKw?: string;
    excludeKw?: string;
    isAlertCheck?: boolean;
    presetName?: string;
  }) => {
    setIsLoading(true);
    setSearchError(null);
    setSelectedVacancyIds(new Set());
    setCurrentPage(1);

    try {
      const [response, clientHhJobs] = await Promise.all([
        fetch("/api/vacancies/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            searchMode: params.mode,
            role: params.role,
            locations: params.locations,
            experienceLevel: params.experienceLevel,
            workFormat: params.workFormat,
            candidateSkills: params.skills.join(", "),
            additionalKeywords: params.keywords,
            includeKeywords: params.includeKw ?? includeKeywords,
            excludeKeywords: params.excludeKw ?? excludeKeywords,
            targetSources: selectedSources,
            candidateProfile,
            customFilters:
              params.mode === "jobs"
                ? "Strict: No postdocs, no expired deadlines, include direct careers pages and live feed listings"
                : `Academic Mode (${params.mode.toUpperCase()}): Prioritize fully funded PhD/Postdoc/Research positions at recognized universities & research institutes with verified portals`,
          }),
        }),
        fetchBrowserHhFallback(params.role, params.mode),
      ]);

      const data = await response.json();
      if (data.success && Array.isArray(data.vacancies)) {
        const hasServerHh = data.vacancies.some((v: Vacancy) =>
          (v.source || "").toLowerCase().includes("headhunter")
        );
        const combined: Vacancy[] =
          !hasServerHh && clientHhJobs.length > 0
            ? [...data.vacancies, ...clientHhJobs]
            : data.vacancies;

        const breakdown: Record<string, number> = { ...(data.sourcesBreakdown || {}) };
        if (!hasServerHh && clientHhJobs.length > 0) {
          breakdown["HeadHunter Browser CORS (hh.ru / hh.kz)"] = clientHhJobs.length;
        }
        setLastSourcesBreakdown(breakdown);

        setVacancies(combined);
        if (params.isAlertCheck) {
          const phdCnt = combined.filter((v) => v.positionType === "phd").length;
          const postdocCnt = combined.filter((v) => v.positionType === "postdoc").length;
          const jobsCnt = Math.max(0, combined.length - phdCnt - postdocCnt);
          const sourcesCnt = Object.values(breakdown).filter((n) => n > 0).length || 1;

          const newAlert: AlertNotificationItem = {
            id: `alert-${Date.now()}`,
            presetId: params.presetName || "manual",
            presetName: params.presetName || params.role,
            presetIcon: params.mode === "phd" ? "🎓" : params.mode === "postdoc" ? "🔬" : "🌲",
            timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) + ` (${getFormattedDate()})`,
            totalFound: combined.length,
            newJobsCount: jobsCnt,
            newPhdCount: phdCnt,
            newPostdocCount: postdocCnt,
            sourcesCount: sourcesCnt,
            topMatches: combined.slice(0, 4).map((v) => ({
              id: v.id,
              title: v.title,
              company: v.company,
              url: v.url,
              matchScore: v.matchScore,
              positionType: v.positionType,
            })),
            read: false,
          };

          setAlertsList((prev) => [newAlert, ...prev.slice(0, 14)]);
          setAlertNotification(
            `🔔 Проверка «${params.presetName || params.role}» завершена: найдено ${combined.length} актуальных позиций (Jobs: ${jobsCnt}, PhD: ${phdCnt}, Postdoc: ${postdocCnt}) из ${sourcesCnt} источников!`
          );
          setTimeout(() => setAlertNotification(null), 7000);
        }
      } else {
        throw new Error(data.error || "Не удалось загрузить вакансии");
      }
    } catch (err: any) {
      console.error(err);
      setSearchError(err.message || "Ошибка подключения к серверу поиска");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePollAllSavedSearches = async () => {
    if (savedSearches.length === 0 || isPollingAll) return;
    setIsPollingAll(true);
    try {
      const targetPreset = savedSearches[0];
      await handleApplySavedSearch(targetPreset, true);
      setSavedSearches((prev) =>
        prev.map((s) => ({
          ...s,
          lastCheckedAt: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        }))
      );
    } finally {
      setIsPollingAll(false);
    }
  };

  useEffect(() => {
    if (!autoPollingEnabled) return;
    const interval = setInterval(() => {
      handlePollAllSavedSearches();
    }, 300000); // 5 minutes polling
    return () => clearInterval(interval);
  }, [autoPollingEnabled, savedSearches]);

  const applyDomainPreset = async (preset: (typeof DOMAIN_PRESETS)[0]) => {
    setActiveDomainPresetId(preset.id);
    setSearchMode(preset.searchMode);
    setRole(preset.role);
    setLocations(preset.locations);
    setExperienceLevel(preset.experienceLevel);
    setWorkFormat(preset.workFormat);
    setKeywords(preset.keywords);
    setPositionTypeFilter("all");
    setCandidateProfile({
      ...candidateProfile,
      targetTitle: preset.role,
      skills: preset.skills,
    });

    await executeSearchRequest({
      mode: preset.searchMode,
      role: preset.role,
      locations: preset.locations,
      experienceLevel: preset.experienceLevel,
      workFormat: preset.workFormat,
      keywords: preset.keywords,
      skills: preset.skills,
    });
  };

  const handleModeSwitch = async (newMode: SearchMode) => {
    setSearchMode(newMode);
    let nextRole = role;
    let nextKeywords = keywords;

    if (newMode === "phd" && !/phd|doctoral/i.test(role)) {
      nextRole = `PhD Candidate in ${role.replace(/^(Senior|Lead|Principal)\s+/i, "")}`;
      nextKeywords = `PhD, Doctoral Researcher, ${keywords}`;
      setRole(nextRole);
      setKeywords(nextKeywords);
    } else if (newMode === "postdoc" && !/postdoc/i.test(role)) {
      nextRole = `Postdoctoral Researcher in ${role.replace(/^(Senior|Lead|Principal|PhD Candidate in)\s+/i, "")}`;
      nextKeywords = `Postdoc, Postdoctoral Fellow, ${keywords}`;
      setRole(nextRole);
      setKeywords(nextKeywords);
    }

    await executeSearchRequest({
      mode: newMode,
      role: nextRole,
      locations,
      experienceLevel,
      workFormat,
      keywords: nextKeywords,
      skills: candidateProfile.skills,
    });
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeSearchRequest({
      mode: searchMode,
      role,
      locations,
      experienceLevel,
      workFormat,
      keywords,
      skills: candidateProfile.skills,
    });
  };

  const handleSaveCurrentSearch = () => {
    const title =
      newSearchName.trim() ||
      `${searchMode === "phd" ? "PhD" : searchMode === "postdoc" ? "Postdoc" : role.slice(0, 22)} / ${workFormat === "remote" ? "Remote" : locations.slice(0, 14)}`;
    const icon = searchMode === "phd" ? "🎓" : searchMode === "postdoc" ? "🔬" : /forest|gis|eo|remote sensing/i.test(keywords) ? "🌲" : "🔎";

    const newPreset: SavedSearchPreset = {
      id: `saved-${Date.now()}`,
      name: title,
      icon,
      searchMode,
      role,
      locations,
      experienceLevel,
      workFormat,
      keywords,
      includeKeywords,
      excludeKeywords,
      regionFilter,
      languageFilter,
      educationFilter,
      lastCount: filteredVacancies.length,
      createdAt: getFormattedDate(),
    };

    setSavedSearches((prev) => [newPreset, ...prev]);
    setNewSearchName("");
    setShowSaveSearchInput(false);
    setBatchActionMsg(`Поисковый пресет «${title}» сохранен!`);
    setTimeout(() => setBatchActionMsg(null), 3500);
  };

  const handleApplySavedSearch = async (preset: SavedSearchPreset, isAlertCheck = false) => {
    setSearchMode(preset.searchMode);
    setRole(preset.role);
    setLocations(preset.locations);
    setExperienceLevel(preset.experienceLevel);
    setWorkFormat(preset.workFormat);
    setKeywords(preset.keywords);
    setIncludeKeywords(preset.includeKeywords || "");
    setExcludeKeywords(preset.excludeKeywords || "");
    if (preset.regionFilter) setRegionFilter(preset.regionFilter);
    if (preset.languageFilter) setLanguageFilter(preset.languageFilter);
    if (preset.educationFilter) setEducationFilter(preset.educationFilter);

    await executeSearchRequest({
      mode: preset.searchMode,
      role: preset.role,
      locations: preset.locations,
      experienceLevel: preset.experienceLevel,
      workFormat: preset.workFormat,
      keywords: preset.keywords,
      skills: candidateProfile.skills,
      includeKw: preset.includeKeywords || "",
      excludeKw: preset.excludeKeywords || "",
      isAlertCheck,
      presetName: preset.name,
    });
  };

  const handleDeleteSavedSearch = (id: string) => {
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleSelectVacancy = (id: string) => {
    setSelectedVacancyIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = (visibleIds: string[]) => {
    const allSelected = visibleIds.every((id) => selectedVacancyIds.has(id));
    setSelectedVacancyIds((prev) => {
      const next = new Set(prev);
      if (allSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const handleBatchAddToTracker = (vacanciesToAdd: Vacancy[]) => {
    const targetVacancies = vacanciesToAdd.filter((v) => selectedVacancyIds.has(v.id));
    if (targetVacancies.length === 0) return;

    targetVacancies.forEach((v) => onAddToTracker(v));
    setBatchActionMsg(`Добавлено вакансий в трекер: ${targetVacancies.length}`);
    setTimeout(() => setBatchActionMsg(null), 4000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setParseErrorMsg(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
      setParseErrorMsg(null);
    }
  };

  const handleParseResume = async () => {
    setIsParsingResume(true);
    setParseErrorMsg(null);
    setParseSuccessMsg(null);

    try {
      let bodyData: any = {};

      if (uploadMode === "file") {
        if (!selectedFile) {
          setParseErrorMsg("Пожалуйста, выберите файл документа (PDF, DOCX, TXT, MD)");
          setIsParsingResume(false);
          return;
        }

        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(selectedFile);
        });

        bodyData = {
          fileBase64: base64Data,
          fileName: selectedFile.name,
          mimeType: selectedFile.type || "application/octet-stream",
        };
      } else {
        if (!rawResumeInput.trim()) {
          setParseErrorMsg("Пожалуйста, вставьте текст резюме");
          setIsParsingResume(false);
          return;
        }
        bodyData = { rawText: rawResumeInput };
      }

      const response = await fetch("/api/resume/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();
      if (data.success && data.profile) {
        setCandidateProfile(data.profile);
        setRole(data.profile.targetTitle || role);
        setKeywords(data.profile.skills?.slice(0, 6).join(", ") || keywords);
        setParseSuccessMsg(`Резюме ${data.profile.fullName || ""} успешно проанализировано и загружено!`);

        setTimeout(() => {
          setResumeModalOpen(false);
          setParseSuccessMsg(null);
          setSelectedFile(null);
          setRawResumeInput("");
        }, 1200);
      } else {
        setParseErrorMsg("Не удалось распарсить резюме: " + (data.error || "Неизвестная ошибка"));
      }
    } catch (err: any) {
      console.error("Resume parse error:", err);
      setParseErrorMsg("Ошибка парсинга: " + err.message);
    } finally {
      setIsParsingResume(false);
    }
  };

  const recalculateVacanciesForProfile = (profile: CandidateProfile, nextMode: SearchMode, nextRole: string, nextKeywords: string) => {
    setVacancies((prev) =>
      prev.map((v) => {
        const analysis = computeExplainableMatch(v, profile, {
          role: nextRole,
          keywords: nextKeywords,
          searchMode: nextMode,
        });
        return {
          ...v,
          matchScore: analysis.overallScore,
          matchAnalysis: analysis,
        };
      })
    );
  };

  const loadDemoProfile = (key: string) => {
    const demo = DEMO_PROFILES[key];
    if (demo) {
      const nextMode: SearchMode = key === "academic-researcher" ? "phd" : "jobs";
      const nextRole = demo.targetTitle;
      const nextKeywords = demo.skills.slice(0, 7).join(", ");
      setCandidateProfile(demo);
      setRole(nextRole);
      setKeywords(nextKeywords);
      setSearchMode(nextMode);
      recalculateVacanciesForProfile(demo, nextMode, nextRole, nextKeywords);
      setBatchActionMsg(
        `Профиль переключен на «${demo.fullName}» (${demo.targetTitle}). Explainable AI-матчинг пересчитан для всех ${vacancies.length} позиций!`
      );
      setTimeout(() => setBatchActionMsg(null), 4000);
    }
  };

  // Filtered Vacancies Logic
  const filteredVacancies = vacancies.filter((v) => {
    const posType = v.positionType || inferPositionType(v.title, v.description, v.keyRequirements);

    // Status tab view filter (ROADMAP Day 22: Search / Saved / Academic / Alerts / Rejected)
    if (statusViewFilter === "saved") {
      if (v.status !== "saved") return false;
    } else if (statusViewFilter === "rejected") {
      if (v.status !== "rejected") return false;
    } else if (statusViewFilter === "academic") {
      if (posType !== "phd" && posType !== "postdoc" && posType !== "researcher") return false;
      if (v.status === "rejected") return false;
    } else {
      // "active" or "alerts" view hides rejected items
      if (v.status === "rejected") return false;
    }

    // Position Type filter (ROADMAP Day 11)
    if (positionTypeFilter !== "all") {
      if (positionTypeFilter === "academic" && posType !== "phd" && posType !== "postdoc" && posType !== "researcher") {
        return false;
      } else if (positionTypeFilter !== "academic" && posType !== positionTypeFilter) {
        return false;
      }
    }

    // Universal Track & Domain Relevance Guard
    if (
      !isUniversallyRelevantJob(
        {
          title: v.title,
          keyRequirements: v.keyRequirements,
          company: v.company,
          description: v.description,
          positionType: posType,
        },
        {
          role,
          keywords,
          candidateSkills: candidateProfile.skills,
          searchMode: statusViewFilter === "academic" ? "academic_all" : searchMode,
          includeKeywords,
          excludeKeywords,
        }
      )
    ) {
      return false;
    }

    const loc = `${v.location || ""} ${v.locationRu || ""}`.toLowerCase();
    const visaText = `${v.visaSponsorship || ""} ${v.visaSponsorshipRu || ""}`.toLowerCase();
    const langText = `${v.languageRequirements || ""} ${v.languageRequirementsRu || ""}`.toLowerCase();
    const descText = `${v.title || ""} ${v.description || ""} ${v.keyRequirements?.join(" ") || ""}`.toLowerCase();

    // 1. Region / Geography Filter
    if (regionFilter !== "all") {
      const vRegion =
        v.region ||
        (loc.includes("kazakhstan") || loc.includes("казахстан") || loc.includes("россия") || loc.includes("russia") || loc.includes("снг") || loc.includes("алматы") || loc.includes("астана") || loc.includes("москва")
          ? "cis"
          : loc.includes("germany") || loc.includes("berlin") || loc.includes("netherlands") || loc.includes("wageningen") || loc.includes("amsterdam") || loc.includes("sweden") || loc.includes("stockholm") || loc.includes("switzerland") || loc.includes("zurich") || loc.includes("uk") || loc.includes("london") || loc.includes("france") || loc.includes("europe") || loc.includes("eu") || loc.includes("германия") || loc.includes("швейцария") || loc.includes("швеция") || loc.includes("нидерланды") || loc.includes("европ")
          ? "europe"
          : loc.includes("usa") || loc.includes("united states") || loc.includes("canada") || loc.includes("сша") || loc.includes("канада") || loc.includes("north america")
          ? "north_america"
          : loc.includes("singapore") || loc.includes("japan") || loc.includes("dubai") || loc.includes("uae") || loc.includes("asia") || loc.includes("азия")
          ? "asia"
          : v.isRemote || v.workFormat === "remote" || loc.includes("worldwide") || loc.includes("global") || loc.includes("всему миру")
          ? "worldwide"
          : "other");

      if (regionFilter === "worldwide") {
        const isWorldwide = vRegion === "worldwide" || v.isRemote || v.workFormat === "remote" || loc.includes("worldwide") || loc.includes("global") || loc.includes("всему миру");
        if (!isWorldwide) return false;
      } else if (regionFilter === "europe") {
        const isEurope = vRegion === "europe" || loc.includes("europe") || loc.includes("европ") || loc.includes("germany") || loc.includes("berlin") || loc.includes("switzerland") || loc.includes("zurich") || loc.includes("wageningen") || loc.includes("sweden") || loc.includes("netherlands") || loc.includes("uk");
        if (!isEurope) return false;
      } else if (regionFilter === "north_america") {
        const isNA = vRegion === "north_america" || loc.includes("usa") || loc.includes("сша") || loc.includes("canada") || loc.includes("канада");
        if (!isNA) return false;
      } else if (regionFilter === "cis") {
        const isCis = vRegion === "cis" || loc.includes("казахстан") || loc.includes("kazakhstan") || loc.includes("россия") || loc.includes("russia") || loc.includes("снг");
        if (!isCis) return false;
      } else if (regionFilter === "asia") {
        const isAsia = vRegion === "asia" || loc.includes("asia") || loc.includes("азия") || loc.includes("singapore") || loc.includes("dubai") || loc.includes("japan");
        if (!isAsia) return false;
      }
    }

    // 2. Work format filter
    if (workFormatFilter !== "all") {
      const isRemoteJob = v.workFormat === "remote" || v.isRemote === true;
      const isOnsiteJob = v.workFormat === "onsite" || (!v.isRemote && v.workFormat !== "hybrid");
      const isHybridJob = v.workFormat === "hybrid";

      if (workFormatFilter === "remote" && !isRemoteJob) return false;
      if (workFormatFilter === "onsite" && !isOnsiteJob) return false;
      if (workFormatFilter === "hybrid" && !isHybridJob) return false;
    }

    // 3. Relocation & Visa Sponsorship filter
    if (relocationFilter !== "all") {
      const hasReloc =
        typeof v.hasRelocation === "boolean"
          ? v.hasRelocation
          : visaText.includes("sponsorship") ||
            visaText.includes("relocation") ||
            visaText.includes("permit") ||
            visaText.includes("виз") ||
            visaText.includes("релокац") ||
            visaText.includes("blue card");

      if (relocationFilter === "yes" && !hasReloc) return false;
      if (relocationFilter === "no" && hasReloc) return false;
    }

    // 4. Language Requirements Filter
    if (languageFilter !== "all") {
      const isEnglishOnly =
        v.localLanguageRequired === false ||
        langText.includes("not required") ||
        langText.includes("не требуется") ||
        langText.includes("sole working language") ||
        langText.includes("english only") ||
        langText.includes("english is the company language") ||
        langText.includes("100% english") ||
        langText.includes("no local language") ||
        langText.includes("только английский");

      if (languageFilter === "english_only" && !isEnglishOnly) return false;
      if (languageFilter === "local_required" && isEnglishOnly) return false;
    }

    // 5. Education Level Filter
    if (educationFilter !== "all") {
      const eduLevel =
        v.educationLevel ||
        (descText.includes("phd") || descText.includes("кандидат наук") || descText.includes("doctorate")
          ? "phd"
          : descText.includes("master") || descText.includes("магистр") || descText.includes("msc")
          ? "master"
          : descText.includes("bachelor") || descText.includes("бакалавр") || descText.includes("bsc")
          ? "bachelor"
          : "any");

      if (educationFilter === "phd" && eduLevel !== "phd") return false;
      if (educationFilter === "master" && eduLevel !== "master" && eduLevel !== "phd") return false;
      if (educationFilter === "bachelor" && eduLevel !== "bachelor" && eduLevel !== "master" && eduLevel !== "phd") return false;
    }

    // 6. Source platform filter
    if (sourceFilter !== "all") {
      const src = (v.source || "").toLowerCase();
      const url = (v.url || "").toLowerCase();
      if (sourceFilter === "live_apis" && !src.includes("arbeitnow") && !src.includes("remotive") && !src.includes("jobicy") && !src.includes("remoteok") && !src.includes("arbetsformedlingen")) return false;
      if (sourceFilter === "ats" && !src.includes("lever") && !src.includes("greenhouse") && !url.includes("lever.co") && !url.includes("greenhouse.io") && !url.includes("workable.com")) return false;
      if (sourceFilter === "academic" && posType !== "phd" && posType !== "postdoc" && posType !== "researcher" && !src.includes("eth") && !src.includes("wageningen") && !src.includes("dlr")) return false;
      if (sourceFilter === "hh.ru" && !src.includes("hh.ru") && !url.includes("hh.ru")) return false;
      if (sourceFilter === "hh.kz" && !src.includes("hh.kz") && !url.includes("hh.kz")) return false;
    }

    // 7. Search text query
    if (!searchQueryFilter) return true;
    const query = searchQueryFilter.toLowerCase();
    return (
      v.title.toLowerCase().includes(query) ||
      (v.titleRu && v.titleRu.toLowerCase().includes(query)) ||
      v.company.toLowerCase().includes(query) ||
      v.location.toLowerCase().includes(query) ||
      (v.locationRu && v.locationRu.toLowerCase().includes(query)) ||
      (v.source && v.source.toLowerCase().includes(query)) ||
      (v.description && v.description.toLowerCase().includes(query)) ||
      (v.descriptionRu && v.descriptionRu.toLowerCase().includes(query)) ||
      v.keyRequirements.some((k) => k.toLowerCase().includes(query)) ||
      (v.keyRequirementsRu && v.keyRequirementsRu.some((k) => k.toLowerCase().includes(query)))
    );
  });

  // Aggregator Statistics
  const savedCount = vacancies.filter((v) => v.status === "saved").length;
  const rejectedCount = vacancies.filter((v) => v.status === "rejected").length;
  const academicCount = vacancies.filter((v) => {
    const pt = v.positionType || inferPositionType(v.title, v.description, v.keyRequirements);
    return pt === "phd" || pt === "postdoc" || pt === "researcher";
  }).length;
  const companiesCount = new Set(vacancies.map((v) => v.company.toLowerCase().trim())).size;

  // Pagination
  const effectivePageSize = pageSize === -1 ? filteredVacancies.length : pageSize;
  const totalPages = effectivePageSize > 0 ? Math.ceil(filteredVacancies.length / effectivePageSize) : 1;
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages || 1);
  const startIndex = (safeCurrentPage - 1) * effectivePageSize;
  const displayedVacancies =
    pageSize === -1
      ? filteredVacancies
      : filteredVacancies.slice(startIndex, startIndex + effectivePageSize);

  const unreadAlertsCount = alertsList.filter((a) => !a.read).length;

  const hippoLoadingSteps = [
    "🦛 Беня запускает поиск по вашему профилю и 15 живым источникам...",
    "🔎 Опрос корпоративных ATS и job-бордов (Personio, Ashby, Greenhouse, Workable, HH, JobTech SE)...",
    "🎓 Проверка академических порталов (EURAXESS 43 страны, ETH Zurich, Wageningen, DLR, CERN)...",
    "🧠 Explainable AI-матчинг с вашим CV и проверка языковых/квалификационных блокеров...",
    "✨ Дедупликация и верификация прямых ссылок...",
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner: Profile Summary, Demo CV Switcher & Resume Upload */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {candidateProfile.fullName || "Кандидат"}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  {candidateProfile.targetTitle}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl line-clamp-2">
                {candidateProfile.summary}
              </p>
              <div className="flex items-center gap-1.5 flex-wrap mt-2">
                {candidateProfile.skills.slice(0, 7).map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md"
                  >
                    {skill}
                  </span>
                ))}
                {candidateProfile.skills.length > 7 && (
                  <span className="text-[11px] text-slate-400">
                    +{candidateProfile.skills.length - 7} навыков
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick CV Switcher & Upload */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:shrink-0">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => loadDemoProfile("eo-forestry-gis")}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  candidateProfile.fullName.includes("Nadezhda")
                    ? "bg-white text-emerald-800 font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Профиль GIS / Remote Sensing / Forestry (ROADMAP CV 2)"
              >
                🌲 CV: GIS/Forestry
              </button>
              <button
                type="button"
                onClick={() => loadDemoProfile("academic-researcher")}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  candidateProfile.fullName.includes("Volkova")
                    ? "bg-white text-purple-800 font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Академический профиль PhD / Postdoc (ROADMAP CV 3)"
              >
                🎓 CV: Academic
              </button>
              <button
                type="button"
                onClick={() => loadDemoProfile("fullstack-engineer")}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  candidateProfile.fullName.includes("Alexey")
                    ? "bg-white text-blue-800 font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Профиль Full-Stack Engineer (ROADMAP CV 1)"
              >
                💻 CV: Tech
              </button>
            </div>

            <button
              onClick={() => setResumeModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>Загрузить свое CV (PDF / DOCX)</span>
            </button>
          </div>
        </div>
      </div>

      {/* STAGE 2: ACADEMIC MODE & POSITION TRACK BAR (Jobs | PhD | Postdoc | All Academic) */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 sm:p-5 text-white shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm sm:text-base font-bold text-white">
                Режим поиска HippoJobs: Индустрия и Академия (Jobs · PhD · Postdoc)
              </h3>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Переключайтесь между коммерческими вакансиями, докторантурой (PhD) и постдок-исследованиями
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700 flex-wrap">
            {[
              { id: "jobs" as SearchMode, label: "💼 Jobs (Индустрия)", desc: "Компании и стартапы" },
              { id: "phd" as SearchMode, label: "🎓 PhD (Докторантура)", desc: "Университеты и гранты" },
              { id: "postdoc" as SearchMode, label: "🔬 Postdoc (Постдок)", desc: "Научные центры" },
              { id: "academic_all" as SearchMode, label: "📚 Все научные (R&D)", desc: "PhD + Postdoc + Research" },
            ].map((m) => {
              const active = searchMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeSwitch(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-amber-400 text-slate-950 shadow-xs"
                      : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Domain Quick Presets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {DOMAIN_PRESETS.map((preset) => {
            const isActive = activeDomainPresetId === preset.id && searchMode === preset.searchMode;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyDomainPreset(preset)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-600/90 border-blue-400 ring-2 ring-blue-400/40 text-white shadow-sm"
                    : "bg-slate-800/80 border-slate-700/80 hover:bg-slate-800 text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base">{preset.icon}</span>
                  <span className="text-xs font-bold leading-tight truncate">{preset.name}</span>
                </div>
                <div className="text-[10px] text-slate-300 line-clamp-1 opacity-90">{preset.role}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SAVED SEARCHES & ALERTS BAR (ROADMAP Day 13 & Day 23) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900">
              Сохраненные поиски и мониторинг новых вакансий (Alerts)
            </h3>
            <span className="text-[11px] text-slate-500">
              ({savedSearches.length} пресетов)
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handlePollAllSavedSearches}
              disabled={isPollingAll || isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              title="Опросить живые источники по сохраненным поискам"
            >
              <Bell className={`w-3.5 h-3.5 text-amber-600 ${isPollingAll ? "animate-bounce" : ""}`} />
              <span>{isPollingAll ? "Проверка..." : "🔔 Проверить новые вакансии (Polling)"}</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoPollingEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                autoPollingEnabled
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
              title="Автоматический фоновый мониторинг каждые 5 минут"
            >
              <span className={`w-2 h-2 rounded-full ${autoPollingEnabled ? "bg-emerald-500 animate-ping" : "bg-slate-400"}`} />
              <span>Авто-мониторинг: {autoPollingEnabled ? "ВКЛ" : "ВЫКЛ"}</span>
            </button>

            {showSaveSearchInput ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newSearchName}
                  onChange={(e) => setNewSearchName(e.target.value)}
                  placeholder="Название (напр. 🌲 GIS / Europe)..."
                  className="text-xs px-2.5 py-1 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleSaveCurrentSearch}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                >
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveSearchInput(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSaveSearchInput(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Сохранить текущий фильтр</span>
              </button>
            )}
          </div>
        </div>

        {alertNotification && (
          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs font-semibold flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600 shrink-0 animate-bounce" />
              <span>{alertNotification}</span>
            </div>
            <button
              type="button"
              onClick={() => setAlertNotification(null)}
              className="text-indigo-500 hover:text-indigo-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {savedSearches.map((preset) => (
            <div
              key={preset.id}
              className="inline-flex items-center gap-1 bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 rounded-xl px-2.5 py-1.5 transition-all group"
            >
              <button
                type="button"
                onClick={() => handleApplySavedSearch(preset, false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 group-hover:text-indigo-900 cursor-pointer"
                title={`Запустить сохраненный поиск: ${preset.role} (${preset.locations})`}
              >
                <span>{preset.icon}</span>
                <span>{preset.name}</span>
              </button>

              <button
                type="button"
                onClick={() => handleApplySavedSearch(preset, true)}
                className="ml-1 p-1 rounded-lg text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer"
                title="Проверить новые вакансии (Polling Alert)"
              >
                <Bell className="w-3 h-3" />
              </button>

              {savedSearches.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteSavedSearch(preset.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Удалить сохраненный поиск"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Search Criteria Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Параметры поиска ({searchMode === "phd" ? "Докторантура / PhD" : searchMode === "postdoc" ? "Постдок / Postdoc" : searchMode === "academic_all" ? "Академический поиск" : "Вакансии индустрии"})
            </h3>
          </div>

          <div className="flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="font-semibold">7 live-адаптеров JobSource + белый список URL</span>
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Целевая позиция / Тема исследования
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Lead Earth Observation Scientist"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Локации / Страны / Университеты
              </label>
              <input
                type="text"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder="Worldwide Remote / Европа / ETH Zurich / WUR"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Уровень / Академический грейд
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="Lead / Principal">Lead / Principal / PI</option>
                <option value="Senior (5+ years)">Senior (5+ years) / Postdoc</option>
                <option value="Mid-Level (3-5 years)">Mid-Level (3-5 years)</option>
                <option value="Junior / Entry">Junior / PhD Candidate / Entry</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ключевые технологии и домен
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Forestry, SAR, Sentinel-2, PyTorch, GIS"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Include / Exclude Keywords (ROADMAP Day 12) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-emerald-700 mb-1">
                ➕ Обязательные слова (Include keywords, через запятую):
              </label>
              <input
                type="text"
                value={includeKeywords}
                onChange={(e) => setIncludeKeywords(e.target.value)}
                placeholder="Например: Python, Sentinel, Forestry (оставьте пустым для умного поиска)"
                className="w-full text-xs px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/30 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-rose-700 mb-1">
                ➖ Исключить слова (Exclude keywords, через запятую):
              </label>
              <input
                type="text"
                value={excludeKeywords}
                onChange={(e) => setExcludeKeywords(e.target.value)}
                placeholder="Например: Sales, Defense, Clearance, PHP"
                className="w-full text-xs px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50/30 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Work Format Selection */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700">
                Формат работы (Remote / На месте / Гибрид):
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WORK_FORMAT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = workFormat === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWorkFormat(opt.id as any)}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 text-blue-950 shadow-xs"
                        : "bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 text-slate-700"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-blue-600 text-white shadow-2xs"
                          : "bg-white text-slate-500 border border-slate-200"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-tight truncate">{opt.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[11px] font-semibold text-slate-500 mr-1">Быстрый выбор региона:</span>
            {LOCATION_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLocations(preset.value)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  locations === preset.value
                    ? "bg-blue-600 text-white border-blue-600 font-medium shadow-2xs"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Target Platforms / Sources Selector */}
          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="block text-xs font-bold text-slate-700">
                Подключенные адаптеры источников (14 безключевых Live API + ATS):
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">
                  Активно: {selectedSources.length} из {AVAILABLE_SOURCES.length}
                </span>
                <button
                  type="button"
                  onClick={handleRunSourceHealthCheck}
                  disabled={isCheckingSources}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${isCheckingSources ? "animate-spin" : ""}`} />
                  <span>{isCheckingSources ? "Опрос API..." : "📡 Проверить доступность всех агрегаторов"}</span>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {AVAILABLE_SOURCES.map((source) => {
                const isSelected = selectedSources.includes(source.name);
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => toggleSource(source.name)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-blue-50 text-blue-800 border-blue-300 shadow-2xs"
                        : "bg-white text-slate-400 border-slate-200 hover:bg-slate-50 line-through opacity-70"
                    }`}
                  >
                    <span>{source.flag}</span>
                    <span>{source.name}</span>
                    {isSelected ? (
                      <Check className="w-3 h-3 text-blue-600" />
                    ) : (
                      <X className="w-3 h-3 text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {sourcesHealthReport && (
              <div className="mt-2 p-3 rounded-xl bg-slate-900 text-slate-100 border border-slate-700 space-y-2 text-xs">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-2">
                  <div className="font-bold text-emerald-400">
                    ✅ Диагностика завершена за {sourcesHealthReport.totalDurationMs} мс: получено {sourcesHealthReport.totalSampleJobs} релевантных вакансий (профиль GIS/EO/Python)
                  </div>
                  <button
                    type="button"
                    onClick={() => setSourcesHealthReport(null)}
                    className="text-slate-400 hover:text-white text-[11px] cursor-pointer"
                  >
                    Скрыть ✕
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {sourcesHealthReport.sources.map((src) => (
                    <div
                      key={src.id}
                      className="p-2 rounded-lg bg-slate-800/90 border border-slate-700/80 flex flex-col justify-between gap-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-[11px] text-white truncate">{src.name}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            src.jobsReturned > 0
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : src.status === "optional_key_missing"
                              ? "bg-slate-700 text-slate-300"
                              : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                          }`}
                        >
                          {src.jobsReturned > 0
                            ? `200 OK · ${src.jobsReturned} вак.`
                            : src.status === "optional_key_missing"
                            ? "Опц. ключ .env"
                            : "200 OK · Online"}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between">
                        <span className="truncate">
                          {src.sampleTitle ? `${src.sampleCompany}: ${src.sampleTitle}` : "Доступен (0 совпадений по тест-фильтру)"}
                        </span>
                        <span className="shrink-0 ml-1 font-mono text-slate-500">{src.latencyMs}ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search Trigger + Hippo Animated Progress (ROADMAP Day 27) */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {isLoading ? (
                <div className="flex flex-col gap-2 bg-blue-50/90 px-4 py-3 rounded-xl border border-blue-200 flex-1">
                  <div className="flex items-center gap-3 text-xs font-bold text-blue-950">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>{hippoLoadingSteps[loadingStepIdx]}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 pt-1">
                    {hippoLoadingSteps.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx <= loadingStepIdx ? "bg-blue-600" : "bg-blue-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 flex-wrap text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Гарантия качества данных:</span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 15 живых API & ATS
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Explainable AI-матчинг
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Дедупликация
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-xs sm:text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
              >
                {isLoading ? (
                  <span>🦛 Беня ищет...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {searchMode === "phd"
                        ? "Найти позиции PhD"
                        : searchMode === "postdoc"
                        ? "Найти позиции Postdoc"
                        : "Собрать вакансии"}
                    </span>
                  </>
                )}
              </button>
            </div>

            {!isLoading && lastSourcesBreakdown && (
              <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-200/80 text-[11px]">
                <span className="font-bold text-slate-700">✨ Сводка Бени по источникам:</span>
                {Object.entries(lastSourcesBreakdown)
                  .filter(([, count]) => count > 0)
                  .map(([srcName, count]) => (
                    <span
                      key={srcName}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium"
                    >
                      {srcName.split("(")[0].trim()}: <strong className="text-blue-700">{count}</strong>
                    </span>
                  ))}
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Dashboard Sections Switcher (ROADMAP Day 22: Search / Saved / Academic / Alerts / Rejected) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => {
            setStatusViewFilter("active");
            setCurrentPage(1);
          }}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
            statusViewFilter === "active"
              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
              : "bg-white border-slate-200 hover:border-blue-300 text-slate-800"
          }`}
        >
          <div className={`text-[11px] font-semibold ${statusViewFilter === "active" ? "text-blue-100" : "text-slate-500"}`}>
            🔍 Активная выдача
          </div>
          <div className="text-xl font-extrabold mt-0.5">
            {vacancies.filter((v) => v.status !== "rejected").length}
          </div>
          <div className={`text-[10px] mt-0.5 ${statusViewFilter === "active" ? "text-blue-100" : "text-slate-400"}`}>
            {companiesCount} организаций
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusViewFilter("saved");
            setCurrentPage(1);
          }}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
            statusViewFilter === "saved"
              ? "bg-rose-600 text-white border-rose-600 shadow-sm"
              : "bg-white border-slate-200 hover:border-rose-300 text-slate-800"
          }`}
        >
          <div className={`text-[11px] font-semibold ${statusViewFilter === "saved" ? "text-rose-100" : "text-slate-500"}`}>
            ❤️ Сохраненные (Saved)
          </div>
          <div className="text-xl font-extrabold mt-0.5">{savedCount}</div>
          <div className={`text-[10px] mt-0.5 ${statusViewFilter === "saved" ? "text-rose-100" : "text-slate-400"}`}>
            Отложенные для отклика
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusViewFilter("academic");
            setCurrentPage(1);
          }}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
            statusViewFilter === "academic"
              ? "bg-purple-600 text-white border-purple-600 shadow-sm"
              : "bg-white border-slate-200 hover:border-purple-300 text-slate-800"
          }`}
        >
          <div className={`text-[11px] font-semibold ${statusViewFilter === "academic" ? "text-purple-100" : "text-slate-500"}`}>
            🎓 Academic (PhD / Postdoc)
          </div>
          <div className="text-xl font-extrabold mt-0.5">{academicCount}</div>
          <div className={`text-[10px] mt-0.5 ${statusViewFilter === "academic" ? "text-purple-100" : "text-slate-400"}`}>
            Университеты и гранты
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusViewFilter("alerts");
            setAlertsList((prev) => prev.map((a) => ({ ...a, read: true })));
          }}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer relative ${
            statusViewFilter === "alerts"
              ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
              : "bg-white border-slate-200 hover:border-amber-300 text-slate-800"
          }`}
        >
          <div className={`text-[11px] font-semibold flex items-center justify-between ${statusViewFilter === "alerts" ? "text-slate-900" : "text-slate-500"}`}>
            <span>🔔 Уведомления (Alerts)</span>
            {unreadAlertsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                +{unreadAlertsCount}
              </span>
            )}
          </div>
          <div className="text-xl font-extrabold mt-0.5">{alertsList.length}</div>
          <div className={`text-[10px] mt-0.5 ${statusViewFilter === "alerts" ? "text-slate-800" : "text-slate-400"}`}>
            Новые Jobs · PhD · Postdoc
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusViewFilter("rejected");
            setCurrentPage(1);
          }}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
            statusViewFilter === "rejected"
              ? "bg-slate-800 text-white border-slate-800 shadow-sm"
              : "bg-white border-slate-200 hover:border-slate-300 text-slate-800"
          }`}
        >
          <div className={`text-[11px] font-semibold ${statusViewFilter === "rejected" ? "text-slate-300" : "text-slate-500"}`}>
            ❌ Скрытые (Rejected)
          </div>
          <div className="text-xl font-extrabold mt-0.5">{rejectedCount}</div>
          <div className={`text-[10px] mt-0.5 ${statusViewFilter === "rejected" ? "text-slate-300" : "text-slate-400"}`}>
            Отклоненные позиции
          </div>
        </button>
      </div>

      {/* ALERTS & POLLING PANEL (Shown when statusViewFilter === "alerts") */}
      {statusViewFilter === "alerts" && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-500" />
                <span>Центр уведомлений по сохранённым поискам (Alerts & Polling)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Отслеживание новых вакансий, PhD и Postdoc позиций по вашим сохранённым пресетам
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePollAllSavedSearches}
                disabled={isPollingAll || isLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPollingAll ? "animate-spin" : ""}`} />
                <span>{isPollingAll ? "Опрос источников..." : "Запустить проверку сейчас"}</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusViewFilter("active")}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                К списку вакансий
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {alertsList.map((alert) => (
              <div
                key={alert.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{alert.presetIcon}</span>
                      <span className="text-xs sm:text-sm font-bold text-slate-900">{alert.presetName}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Проверено: {alert.timestamp} • Опрошено источников: {alert.sourcesCount}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-bold">
                      Jobs: {alert.newJobsCount}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[10px] font-bold">
                      PhD: {alert.newPhdCount}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                      Postdoc: {alert.newPostdocCount}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  {alert.topMatches.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-slate-200/80 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-800 truncate">{m.title}</div>
                        <div className="text-[10px] text-slate-500 truncate">{m.company}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                          {m.matchScore}% Match
                        </span>
                        <a
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title="Открыть вакансию"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Batch Action Notification */}
      {batchActionMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{batchActionMsg}</span>
        </div>
      )}

      {/* Results Header and Multi-Dimensional Filter Suite */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Показано позиций: {filteredVacancies.length}
            </h3>
            <span className="text-xs text-slate-500">
              (актуально на {getFormattedDate()})
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <input
                type="text"
                placeholder="Быстрый фильтр по списку..."
                value={searchQueryFilter}
                onChange={(e) => {
                  setSearchQueryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="text-xs px-3 py-1.5 pl-8 rounded-lg border border-slate-300 w-52 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            <button
              onClick={() => exportVacanciesCsv(filteredVacancies)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Экспорт CSV</span>
            </button>
          </div>
        </div>

        {/* Multi-Dimensional Filter Suite */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                Гибкие фильтры выдачи
              </span>
            </div>

            <div className="flex items-center gap-2">
              {(regionFilter !== "all" ||
                workFormatFilter !== "all" ||
                relocationFilter !== "all" ||
                languageFilter !== "all" ||
                educationFilter !== "all" ||
                positionTypeFilter !== "all" ||
                sourceFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setRegionFilter("all");
                    setWorkFormatFilter("all");
                    setRelocationFilter("all");
                    setLanguageFilter("all");
                    setEducationFilter("all");
                    setPositionTypeFilter("all");
                    setSourceFilter("all");
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Сбросить фильтры</span>
                </button>
              )}

              <div className="flex items-center gap-1 text-xs bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDisplayMode("smart");
                    setCardLangOverrides({});
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                    languageDisplayMode === "smart"
                      ? "bg-white text-blue-700 font-bold shadow-xs border border-blue-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  🌐 Умный режим
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDisplayMode("ru");
                    setCardLangOverrides({});
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                    languageDisplayMode === "ru"
                      ? "bg-white text-blue-700 font-bold shadow-xs border border-blue-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  🇷🇺 Русский
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDisplayMode("orig");
                    setCardLangOverrides({});
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                    languageDisplayMode === "orig"
                      ? "bg-white text-blue-700 font-bold shadow-xs border border-blue-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  🇬🇧 Оригинал
                </button>
              </div>
            </div>
          </div>

          {/* Position Type Filter (ROADMAP Day 11) */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
              <span>Тип позиции:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "Все типы" },
                { id: "job", label: "💼 Job (Индустрия)" },
                { id: "phd", label: "🎓 PhD (Докторантура)" },
                { id: "postdoc", label: "🔬 Postdoc (Постдок)" },
                { id: "researcher", label: "🧪 Researcher (R&D)" },
              ].map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    setPositionTypeFilter(pt.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    positionTypeFilter === pt.id
                      ? "bg-purple-600 text-white font-bold shadow-xs border border-purple-600"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. Region / Geography Filter */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              <span>Регион / Локация:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "🌍 Все регионы" },
                { id: "worldwide", label: "🌐 Весь мир (Global Remote)" },
                { id: "europe", label: "🇪🇺 Европа & UK" },
                { id: "north_america", label: "🇨🇦 Канада & Сев. Америка" },
                { id: "asia", label: "🌏 Азия & ОАЭ" },
                { id: "cis", label: "🇰🇿/🇷🇺 Казахстан & СНГ" },
              ].map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => {
                    setRegionFilter(reg.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    regionFilter === reg.id
                      ? "bg-indigo-600 text-white font-bold shadow-xs border border-indigo-600"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                  }`}
                >
                  {reg.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Work Format Filter */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
              <span>Формат работы:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "Все форматы" },
                { id: "remote", label: "🏠 Удаленно (Remote)" },
                { id: "onsite", label: "🏢 В офисе / Кампусе" },
                { id: "hybrid", label: "🔄 Гибридный" },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => {
                    setWorkFormatFilter(fmt.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    workFormatFilter === fmt.id
                      ? "bg-blue-600 text-white font-bold shadow-xs border border-blue-600"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Language Requirements Filter */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Languages className="w-3.5 h-3.5 text-amber-600" />
              <span>Знание языка:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "Любые требования" },
                { id: "english_only", label: "🇬🇧 Английского достаточно (местный язык НЕ нужен)" },
                { id: "local_required", label: "🗣️ Требуется местный язык" },
              ].map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    setLanguageFilter(lang.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    languageFilter === lang.id
                      ? "bg-amber-600 text-white font-bold shadow-xs border border-amber-600"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Source Filter Tabs */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs pt-1 border-t border-slate-100">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Layers className="w-3.5 h-3.5 text-slate-600" />
              <span>Канал источника:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: `Все источники (${vacancies.length})` },
                { id: "live_apis", label: "⚡ Live Job APIs (Arbeitnow/Remotive/Jobicy/RemoteOK/SE)" },
                { id: "ats", label: "🏢 Прямые ATS (Lever / Greenhouse)" },
                { id: "academic", label: "🎓 Университеты и НИИ (ETH / WUR / DLR)" },
                { id: "hh.kz", label: "🇰🇿 hh.kz" },
                { id: "hh.ru", label: "🇷🇺 hh.ru" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSourceFilter(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                    sourceFilter === tab.id
                      ? "bg-slate-800 text-white font-bold shadow-xs border border-slate-800"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Batch Operations Bar */}
        {displayedVacancies.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={
                    displayedVacancies.length > 0 &&
                    displayedVacancies.every((v) => selectedVacancyIds.has(v.id))
                  }
                  onChange={() => toggleSelectAllVisible(displayedVacancies.map((v) => v.id))}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span>Выбрать все на странице ({displayedVacancies.length})</span>
              </label>

              {selectedVacancyIds.size > 0 && (
                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  Выбрано: {selectedVacancyIds.size}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {selectedVacancyIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => handleBatchAddToTracker(vacancies)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 text-white font-medium text-xs hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>В трекер дедлайнов ({selectedVacancyIds.size})</span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-slate-500">
                <span>Показывать:</span>
                {[12, 24, 48, -1].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setPageSize(sz);
                      setCurrentPage(1);
                    }}
                    className={`px-2 py-0.5 rounded text-xs font-semibold cursor-pointer ${
                      pageSize === sz
                        ? "bg-slate-800 text-white"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {sz === -1 ? "Все" : sz}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {searchError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{searchError}</span>
          </div>
          <button
            type="button"
            onClick={() => handleSearch()}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold text-xs hover:bg-red-700 transition-colors shrink-0 cursor-pointer"
          >
            Повторить поиск
          </button>
        </div>
      )}

      {/* VACANCIES LIST WITH EXPLAINABLE AI MATCHING & ACADEMIC CARDS (ROADMAP Day 19-20) */}
      <div className="grid grid-cols-1 gap-4">
        {displayedVacancies.map((vacancy) => {
          const isRemote = vacancy.workFormat === "remote" || vacancy.isRemote === true;
          const isOnsite = vacancy.workFormat === "onsite" || (!vacancy.isRemote && vacancy.workFormat !== "hybrid");
          const isHybrid = vacancy.workFormat === "hybrid";
          const isSelected = selectedVacancyIds.has(vacancy.id);

          const posType =
            vacancy.positionType ||
            inferPositionType(vacancy.title, vacancy.description, vacancy.keyRequirements);
          const academicDetails =
            vacancy.academicDetails ||
            inferAcademicDetails({
              title: vacancy.title,
              company: vacancy.company,
              description: vacancy.description,
              keyRequirements: vacancy.keyRequirements,
              salaryRange: vacancy.salaryRange,
              positionType: posType,
            });
          const matchAnalysis =
            vacancy.matchAnalysis ||
            computeExplainableMatch(vacancy, candidateProfile, {
              role,
              keywords,
              searchMode,
            });

          const cardLang = getEffectiveCardLanguage(vacancy);
          const isRuMode = cardLang === "ru";

          const displayTitle = isRuMode && vacancy.titleRu ? vacancy.titleRu : vacancy.title;
          const displayDescription = isRuMode && vacancy.descriptionRu ? vacancy.descriptionRu : vacancy.description;
          const displayLocation = isRuMode && vacancy.locationRu ? vacancy.locationRu : vacancy.location;
          const displaySalary = isRuMode && vacancy.salaryRangeRu ? vacancy.salaryRangeRu : vacancy.salaryRange;
          const displayRequirements =
            isRuMode && Array.isArray(vacancy.keyRequirementsRu) && vacancy.keyRequirementsRu.length > 0
              ? vacancy.keyRequirementsRu
              : vacancy.keyRequirements;

          return (
            <div
              key={vacancy.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all ${
                isSelected
                  ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/20"
                  : vacancy.status === "saved"
                  ? "border-rose-300 bg-rose-50/10"
                  : "border-slate-200 hover:border-blue-300"
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left Column: Job Info + Explainable Match */}
                <div className="space-y-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectVacancy(vacancy.id)}
                        className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />

                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          {/* Position Type Badge */}
                          {posType === "phd" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300 shrink-0">
                              <GraduationCap className="w-3 h-3" />
                              🎓 PhD Position
                            </span>
                          )}
                          {posType === "postdoc" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-300 shrink-0">
                              <BookOpen className="w-3 h-3" />
                              🔬 Postdoc
                            </span>
                          )}
                          {posType === "researcher" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-teal-100 text-teal-800 border border-teal-300 shrink-0">
                              🧪 Research
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedVacancyForModal(vacancy)}
                            className="text-left text-base font-bold text-slate-900 leading-tight hover:text-blue-600 transition-colors cursor-pointer group flex items-center gap-1.5"
                          >
                            <span>{displayTitle}</span>
                            <Eye className="w-4 h-4 text-blue-500 opacity-75 group-hover:opacity-100 shrink-0" />
                          </button>

                          {isRemote && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                              <Home className="w-3 h-3" />
                              Remote
                            </span>
                          )}
                          {isOnsite && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200 shrink-0">
                              <Building2 className="w-3 h-3" />
                              On-site
                            </span>
                          )}
                          {isHybrid && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200 shrink-0">
                              <Layers className="w-3 h-3" />
                              Hybrid
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                            {vacancy.source}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap text-xs text-slate-600 mt-1">
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            <Building className="w-3.5 h-3.5 text-slate-400" />
                            {vacancy.company}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {displayLocation}
                          </span>
                          {displaySalary && (
                            <>
                              <span>•</span>
                              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                {displaySalary}
                              </span>
                            </>
                          )}
                          <span>•</span>
                          <span className="text-slate-500">Дедлайн: {vacancy.deadline}</span>
                        </div>
                      </div>
                    </div>

                    {/* Top right badges: Language toggle & Match Score */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCardLanguage(vacancy)}
                        disabled={translatingCardId === vacancy.id}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          isRuMode
                            ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                            : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          {translatingCardId === vacancy.id
                            ? "..."
                            : isRuMode
                            ? "🇷🇺 RU"
                            : "🇬🇧 EN"}
                        </span>
                      </button>

                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-600 text-white font-extrabold text-xs shadow-2xs">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        {vacancy.matchScore}% MATCH
                      </div>
                    </div>
                  </div>

                  {/* Academic Summary Strip (if PhD/Postdoc/Research) */}
                  {academicDetails && (
                    <div className="flex items-center gap-2 flex-wrap bg-purple-50/70 border border-purple-200/80 rounded-xl px-3 py-2 text-xs text-purple-950">
                      <span className="font-bold text-purple-800">
                        🏛️ {academicDetails.researchField}
                      </span>
                      <span>•</span>
                      <span className="text-emerald-800 font-semibold">
                        💰 {academicDetails.funding}
                      </span>
                      {academicDetails.contractDuration && (
                        <>
                          <span>•</span>
                          <span className="text-slate-700">⏳ {academicDetails.contractDuration}</span>
                        </>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {displayDescription}
                  </p>

                  {/* Key Tags */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {displayRequirements.map((req, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                      >
                        {req}
                      </span>
                    ))}
                  </div>

                  {/* STAGE 3: EXPLAINABLE MATCHING BLOCK ON CARD (ROADMAP Day 19-20) */}
                  <div className="bg-slate-50/90 rounded-xl p-3 border border-slate-200/80 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide mr-1">
                          Почему подходит:
                        </span>
                        {matchAnalysis.strengths.slice(0, 4).map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200"
                            title={s.detail}
                          >
                            <span>{s.icon}</span>
                            <span>{s.label}</span>
                          </span>
                        ))}
                      </div>

                      {matchAnalysis.warnings.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {matchAnalysis.warnings.map((w, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-300"
                              title={w.detail}
                            >
                              <span>{w.icon}</span>
                              <span>{w.label}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Actions ([Apply] [Save] [Reject] + Tailor + Direct URL) */}
                <div className="flex flex-row lg:flex-col items-center lg:items-stretch gap-2 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-4 min-w-[210px]">
                  {(() => {
                    const validUrl = sanitizeVacancyUrl(vacancy.url, vacancy.title, vacancy.company, vacancy.source);
                    const sourceLabel = getSourceLabel(vacancy.source, validUrl);
                    const sanitizedVacancy = {
                      ...vacancy,
                      url: validUrl,
                      positionType: posType,
                      academicDetails,
                      matchAnalysis,
                    };
                    const companyCareersUrl = getCompanyCareersUrl(vacancy.company);
                    const exactGoogleUrl = getExactVacancyGoogleUrl(vacancy.title, vacancy.company, vacancy.source);
                    const linkedinSearchUrl = getLinkedInDirectSearchUrl(vacancy.title, vacancy.company);

                    return (
                      <>
                        {/* Save & Reject Quick Buttons (ROADMAP Day 20: [Apply] [Save] [Reject]) */}
                        <div className="flex items-center gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleVacancyStatus(
                                vacancy.id,
                                vacancy.status === "saved" ? "new" : "saved"
                              )
                            }
                            className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              vacancy.status === "saved"
                                ? "bg-rose-50 text-rose-700 border-rose-300"
                                : "bg-white hover:bg-rose-50 text-slate-700 border-slate-200"
                            }`}
                            title="Сохранить вакансию в Избранное"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                vacancy.status === "saved"
                                  ? "fill-rose-600 text-rose-600"
                                  : "text-rose-500"
                              }`}
                            />
                            <span>{vacancy.status === "saved" ? "Сохранено" : "Save"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleVacancyStatus(
                                vacancy.id,
                                vacancy.status === "rejected" ? "new" : "rejected"
                              )
                            }
                            className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                              vacancy.status === "rejected"
                                ? "bg-slate-800 text-white border-slate-800"
                                : "bg-white hover:bg-slate-100 text-slate-500 border-slate-200"
                            }`}
                            title="Скрыть нерелевантную вакансию"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>{vacancy.status === "rejected" ? "Вернуть" : "Скрыть"}</span>
                          </button>
                        </div>

                        <button
                          onClick={() => setSelectedVacancyForModal(sanitizedVacancy)}
                          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-600" />
                          <span>Разбор AI Match</span>
                        </button>

                        <button
                          onClick={() => onSelectForTailoring(sanitizedVacancy)}
                          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Адаптировать CV</span>
                        </button>

                        <button
                          onClick={() => onAddToTracker(sanitizedVacancy)}
                          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>В трекер</span>
                        </button>

                        <div className="flex flex-col gap-1.5 w-full pt-1">
                          <a
                            href={validUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-all shadow-xs"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                            <span className="truncate">{sourceLabel}</span>
                          </a>

                          {companyCareersUrl && companyCareersUrl !== validUrl && (
                            <a
                              href={companyCareersUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition-colors"
                            >
                              <Building2 className="w-3 h-3 text-slate-500" />
                              <span>Портал {vacancy.company}</span>
                            </a>
                          )}

                          <div className="flex items-center gap-1.5 pt-0.5">
                            <a
                              href={linkedinSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg py-1 px-1.5 font-medium transition-colors"
                            >
                              <ExternalLink className="w-3 h-3 text-blue-600" />
                              <span>LinkedIn</span>
                            </a>

                            <a
                              href={exactGoogleUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg py-1 px-1.5 font-medium transition-colors"
                            >
                              <Search className="w-3 h-3 text-slate-500" />
                              <span>Google</span>
                            </a>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          );
        })}

        {filteredVacancies.length === 0 && !isLoading && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
              <Search className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h4 className="text-base font-bold text-slate-800">
                По текущей комбинации фильтров нет подходящих позиций
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                В локальном кэше сейчас <span className="font-semibold text-slate-700">{vacancies.length}</span> вакансий. Сбросьте фильтры или запустите живой поиск по выбранному режиму ({searchMode.toUpperCase()}).
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStatusViewFilter("active");
                  setPositionTypeFilter("all");
                  setRegionFilter("all");
                  setWorkFormatFilter("all");
                  setRelocationFilter("all");
                  setLanguageFilter("all");
                  setEducationFilter("all");
                  setSourceFilter("all");
                  setSearchQueryFilter("");
                  setIncludeKeywords("");
                  setExcludeKeywords("");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сбросить все фильтры</span>
              </button>

              <button
                type="button"
                onClick={() => handleSearch()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-300 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
                <span>Запустить живой поиск ({searchMode.toUpperCase()})</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && pageSize !== -1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 text-xs">
          <div className="text-slate-500">
            Показаны позиции <span className="font-semibold text-slate-900">{startIndex + 1}</span>–
            <span className="font-semibold text-slate-900">
              {Math.min(startIndex + pageSize, filteredVacancies.length)}
            </span>{" "}
            из <span className="font-semibold text-slate-900">{filteredVacancies.length}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
            >
              Предыдущая
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setCurrentPage(pg)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer ${
                  safeCurrentPage === pg
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {pg}
              </button>
            ))}

            <button
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
            >
              Следующая
            </button>
          </div>
        </div>
      )}

      {/* Modal: Upload Document (PDF/DOCX/TXT) or Paste Text */}
      {resumeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <FileUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Загрузка резюме / академического CV
                  </h3>
                  <p className="text-xs text-slate-500">
                    Файл документа или вставка текста для ИИ-анализа профиля
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setResumeModalOpen(false);
                  setParseErrorMsg(null);
                  setParseSuccessMsg(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setUploadMode("file");
                  setParseErrorMsg(null);
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  uploadMode === "file"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileType className="w-3.5 h-3.5" />
                <span>Документ (PDF / DOCX / TXT)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUploadMode("text");
                  setParseErrorMsg(null);
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  uploadMode === "text"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Вставить текстом</span>
              </button>
            </div>

            {uploadMode === "file" && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    isDragging
                      ? "border-blue-500 bg-blue-50/70"
                      : selectedFile
                      ? "border-emerald-400 bg-emerald-50/40"
                      : "border-slate-300 hover:border-blue-400 hover:bg-slate-50/80"
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-2.5">
                    <FileUp className="w-6 h-6" />
                  </div>

                  {selectedFile ? (
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Файл выбран: {selectedFile.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Нажмите для замены
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-800">
                        Перетащите сюда файл CV или нажмите для выбора
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Форматы: <span className="font-semibold text-slate-700">PDF, DOCX, TXT, MD</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {uploadMode === "text" && (
              <div className="space-y-2">
                <textarea
                  rows={8}
                  value={rawResumeInput}
                  onChange={(e) => setRawResumeInput(e.target.value)}
                  placeholder="Вставьте текст вашего резюме или академического CV..."
                  className="w-full text-xs font-mono p-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {parseErrorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{parseErrorMsg}</span>
              </div>
            )}

            {parseSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{parseSuccessMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setResumeModalOpen(false);
                  setParseErrorMsg(null);
                  setParseSuccessMsg(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleParseResume}
                disabled={
                  isParsingResume ||
                  (uploadMode === "file" && !selectedFile) ||
                  (uploadMode === "text" && !rawResumeInput.trim())
                }
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 shadow-xs transition-colors"
              >
                {isParsingResume ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Анализируем...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Распарсить CV</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full interactive Vacancy Details Card Modal */}
      <VacancyDetailModal
        vacancy={selectedVacancyForModal}
        candidateProfile={candidateProfile}
        onClose={() => setSelectedVacancyForModal(null)}
        onSelectForTailoring={onSelectForTailoring}
        onAddToTracker={onAddToTracker}
        onToggleStatus={handleToggleVacancyStatus}
        getEffectiveCardLanguage={getEffectiveCardLanguage}
        toggleCardLanguage={toggleCardLanguage}
        translatingCardId={translatingCardId}
      />
    </div>
  );
};
