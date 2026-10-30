import React, { useState, useRef } from "react";
import {
  Search,
  Upload,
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
  Copy,
  DollarSign,
} from "lucide-react";
import { Vacancy, CandidateProfile } from "../types";
import { DEMO_PROFILES } from "../data/defaultTemplates";
import { exportVacanciesCsv, generateIcsCalendar } from "../utils/exportUtils";
import { getFormattedDate } from "../utils/fileNaming";
import {
  sanitizeVacancyUrl,
  getSourceLabel,
  getExactVacancyGoogleUrl,
  getCompanyCareersUrl,
  getLinkedInDirectSearchUrl,
} from "../utils/urlUtils";
import { isUniversallyRelevantJob } from "../utils/relevanceEngine";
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
    name: "Earth Observation & GIS",
    role: "Lead Earth Observation Scientist",
    locations: "Worldwide Remote / Europe",
    experienceLevel: "Lead / Principal",
    workFormat: "all" as const,
    keywords: "SAR, Sentinel-2, Remote Sensing, Google Earth Engine, PyTorch, Cloud Geodata",
    skills: ["Python", "Remote Sensing", "SAR Analytics", "Sentinel-2", "Google Earth Engine", "PyTorch", "GIS"],
  },
  {
    id: "fullstack",
    icon: "💻",
    name: "Full-Stack & Cloud",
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
    role: "Senior Backend Engineer (HighLoad)",
    locations: "Казахстан (hh.kz / Алматы / Астана / Remote)",
    experienceLevel: "Senior (5+ years)",
    workFormat: "all" as const,
    keywords: "HighLoad, Microservices, Go, Java, PostgreSQL, Kafka, Kaspi",
    skills: ["Go / Java", "Microservices", "PostgreSQL", "Kafka", "HighLoad", "Redis"],
  },
  {
    id: "ai-ml",
    icon: "🧠",
    name: "AI & Computer Vision",
    role: "Senior ML / Computer Vision Scientist",
    locations: "Worldwide Remote / Global",
    experienceLevel: "Senior / Lead",
    workFormat: "all" as const,
    keywords: "PyTorch, Computer Vision, Transformers, LLM, MLOps, Deep Learning",
    skills: ["Python", "PyTorch", "Computer Vision", "Transformers", "Deep Learning"],
  },
  {
    id: "devops",
    icon: "☁️",
    name: "DevOps & Cloud SRE",
    role: "Lead Cloud Infrastructure Architect",
    locations: "Remote Worldwide / Europe",
    experienceLevel: "Lead (6+ years)",
    workFormat: "all" as const,
    keywords: "Kubernetes, Terraform, AWS, CI/CD, Observability, SRE",
    skills: ["Kubernetes", "Terraform", "AWS / GCP", "CI/CD Pipelines", "Linux", "SRE"],
  },
];

const AVAILABLE_SOURCES = [
  { id: "arbeitnow", name: "Arbeitnow API (EU / DE)", shortName: "Arbeitnow", flag: "🇪🇺" },
  { id: "remotive", name: "Remotive API (Worldwide)", shortName: "Remotive", flag: "🌐" },
  { id: "jobicy", name: "Jobicy API (Global Remote)", shortName: "Jobicy", flag: "⚡" },
  { id: "careers", name: "Официальные порталы компаний (ATS)", shortName: "Direct ATS", flag: "🏢" },
  { id: "space-careers", name: "Space Careers & GIS Jobs", shortName: "Space/GIS", flag: "🛰️" },
  { id: "himalayas", name: "Himalayas & WWR", shortName: "Himalayas", flag: "🏔️" },
  { id: "hh.kz", name: "HeadHunter Казахстан (hh.kz)", shortName: "hh.kz", flag: "🇰🇿" },
  { id: "hh.ru", name: "HeadHunter Россия (hh.ru)", shortName: "hh.ru", flag: "🇷🇺" },
  { id: "linkedin", name: "LinkedIn Global Jobs", shortName: "LinkedIn", flag: "💼" },
  { id: "habr", name: "Хабр Карьера", shortName: "Хабр", flag: "💻" },
  { id: "wellfound", name: "Wellfound / AngelList", shortName: "Wellfound", flag: "🚀" },
];

const LOCATION_PRESETS = [
  { label: "🌍 Весь мир (Remote excl. US)", value: "Worldwide Remote (Global excl. US)" },
  { label: "🇪🇺 Европа / EU (Relocation & Remote)", value: "Europe / EU Relocation / Remote" },
  { label: "🇨🇦 Канада (Toronto / Vancouver / Montreal)", value: "Canada / Toronto / Vancouver / Remote" },
  { label: "🌏 Азия & ОАЭ (Сингапур / Токио / Дубай)", value: "Singapore / Tokyo / UAE Dubai / Asia Remote" },
  { label: "🇰🇿 Казахстан (hh.kz / Алматы / Астана)", value: "Казахстан (hh.kz / Алматы / Астана / Remote)" },
  { label: "🇩🇪 Германия (Берлин / Мюнхен / EU Blue Card)", value: "Germany / Berlin / Munich / EU Blue Card" },
];

const WORK_FORMAT_OPTIONS = [
  { id: "all", label: "Все форматы", icon: Globe, desc: "Удаленно, офис и гибрид" },
  { id: "remote", label: "Только Remote (Удаленно)", icon: Home, desc: "100% дистанционная работа" },
  { id: "onsite", label: "На месте работодателя (Офис)", icon: Building2, desc: "Работа в офисе / релокация" },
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
  const [role, setRole] = useState(candidateProfile.targetTitle || "Lead Earth Observation Scientist");
  const [locations, setLocations] = useState(candidateProfile.location || "Worldwide Remote / Global");
  const [experienceLevel, setExperienceLevel] = useState("Lead / Principal");
  const [workFormat, setWorkFormat] = useState<"all" | "remote" | "onsite" | "hybrid">("all");
  const [keywords, setKeywords] = useState("SAR, Sentinel-2, Remote Sensing, Google Earth Engine, PyTorch, GIS");
  const [selectedSources, setSelectedSources] = useState<string[]>([
    "Arbeitnow API",
    "Remotive API",
    "Jobicy API",
    "Официальные порталы компаний",
    "LinkedIn Jobs",
    "HeadHunter Казахстан (hh.kz)",
    "HeadHunter Россия (hh.ru)",
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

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

  // Active domain preset tracker
  const [activeDomainPresetId, setActiveDomainPresetId] = useState<string>("eo-gis");

  // Filter & Pagination states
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
  const [modalCopiedText, setModalCopiedText] = useState(false);

  // Translation Preferences: "smart" (EN in English, non-EN in Russian), "ru" (all Russian), "orig" (all original)
  const [languageDisplayMode, setLanguageDisplayMode] = useState<"smart" | "ru" | "orig">("smart");
  const [cardLangOverrides, setCardLangOverrides] = useState<Record<string, "ru" | "orig">>({});
  const [translatingCardId, setTranslatingCardId] = useState<string | null>(null);

  const isNonEnglishForeignVacancy = (v: Vacancy): boolean => {
    const text = `${v.title || ""} ${v.description || ""}`.toLowerCase();
    return /\b(m\/w\/d|f\/m\/d|m\/w\/x|entwickler|wissenschaftlicher|mitarbeiter|stellenangebot|fachinformatiker|ingenieur|bereich|leiter|und|oder|für|aufgaben|profil|kenntnisse|standort|gehalt|développeur|ingénieur|avec|pour|postulez|empresa|requisitos|experiencia|berlin|münchen|köln|deutschland)\b/i.test(text);
  };

  const getEffectiveCardLanguage = (vacancy: Vacancy): "ru" | "orig" => {
    if (cardLangOverrides[vacancy.id]) {
      return cardLangOverrides[vacancy.id];
    }
    if (languageDisplayMode === "ru") return "ru";
    if (languageDisplayMode === "orig") return "orig";
    // Smart mode: translate German/French/etc. non-English vacancies to Russian; keep English in original English
    return isNonEnglishForeignVacancy(vacancy) ? "ru" : "orig";
  };

  const toggleCardLanguage = async (vacancy: Vacancy) => {
    const currentLang = getEffectiveCardLanguage(vacancy);
    const nextLang = currentLang === "ru" ? "orig" : "ru";

    // If switching to Russian and vacancy doesn't have translated description yet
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

  const toggleSource = (sourceName: string) => {
    setSelectedSources((prev) =>
      prev.includes(sourceName)
        ? prev.filter((s) => s !== sourceName)
        : [...prev, sourceName]
    );
  };

  const applyDomainPreset = async (preset: typeof DOMAIN_PRESETS[0]) => {
    setActiveDomainPresetId(preset.id);
    setRole(preset.role);
    setLocations(preset.locations);
    setExperienceLevel(preset.experienceLevel);
    setWorkFormat(preset.workFormat);
    setKeywords(preset.keywords);
    setCandidateProfile({
      ...candidateProfile,
      targetTitle: preset.role,
      skills: preset.skills,
    });

    // Automatically trigger immediate search for the selected domain preset
    setIsLoading(true);
    setSearchError(null);
    setSelectedVacancyIds(new Set());
    setCurrentPage(1);

    try {
      const response = await fetch("/api/vacancies/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: preset.role,
          locations: preset.locations,
          experienceLevel: preset.experienceLevel,
          workFormat: preset.workFormat,
          candidateSkills: preset.skills.join(", "),
          additionalKeywords: preset.keywords,
          targetSources: selectedSources,
          customFilters: "Strict: No postdocs, no expired deadlines, include direct careers pages and live feed listings",
        }),
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.vacancies)) {
        setVacancies(data.vacancies);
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

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setSearchError(null);
    setSelectedVacancyIds(new Set());
    setCurrentPage(1);

    try {
      const response = await fetch("/api/vacancies/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          locations,
          experienceLevel,
          workFormat,
          candidateSkills: candidateProfile.skills.join(", "),
          additionalKeywords: keywords,
          targetSources: selectedSources,
          customFilters: "Strict: No postdocs, no expired deadlines, include direct careers pages and live feed listings",
        }),
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.vacancies)) {
        setVacancies(data.vacancies);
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

  const toggleSelectVacancy = (id: string) => {
    setSelectedVacancyIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAllVisible = (visibleIds: string[]) => {
    const allSelected = visibleIds.every((id) => selectedVacancyIds.has(id));
    setSelectedVacancyIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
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

        // Convert file to base64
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
        setKeywords(data.profile.skills?.slice(0, 5).join(", ") || keywords);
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

  const loadDemo = (key: string) => {
    const demo = DEMO_PROFILES[key];
    if (demo) {
      setCandidateProfile(demo);
      setRole(demo.targetTitle);
      setKeywords(demo.skills.slice(0, 6).join(", "));
    }
  };

  // Filtered Vacancies Logic
  const filteredVacancies = vacancies.filter((v) => {
    // 0. Universal Track & Domain Relevance Guard
    if (
      !isUniversallyRelevantJob(
        {
          title: v.title,
          keyRequirements: v.keyRequirements,
          company: v.company,
          description: v.description,
        },
        {
          role,
          keywords,
          candidateSkills: candidateProfile.skills,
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
      const vRegion = v.region || (
        loc.includes("kazakhstan") || loc.includes("казахстан") || loc.includes("россия") || loc.includes("russia") || loc.includes("снг") || loc.includes("алматы") || loc.includes("астана") || loc.includes("москва") ? "cis" :
        loc.includes("germany") || loc.includes("berlin") || loc.includes("netherlands") || loc.includes("amsterdam") || loc.includes("sweden") || loc.includes("stockholm") || loc.includes("uk") || loc.includes("london") || loc.includes("france") || loc.includes("europe") || loc.includes("eu") || loc.includes("германия") || loc.includes("берлин") || loc.includes("швеция") || loc.includes("стокгольм") || loc.includes("нидерланды") || loc.includes("европ") ? "europe" :
        loc.includes("usa") || loc.includes("united states") || loc.includes("canada") || loc.includes("сша") || loc.includes("канада") || loc.includes("north america") ? "north_america" :
        loc.includes("singapore") || loc.includes("japan") || loc.includes("dubai") || loc.includes("uae") || loc.includes("asia") || loc.includes("азия") ? "asia" :
        v.isRemote || v.workFormat === "remote" || loc.includes("worldwide") || loc.includes("global") || loc.includes("всему миру") ? "worldwide" : "other"
      );

      if (regionFilter === "worldwide") {
        const isWorldwide = vRegion === "worldwide" || v.isRemote || v.workFormat === "remote" || loc.includes("worldwide") || loc.includes("global") || loc.includes("всему миру");
        if (!isWorldwide) return false;
      } else if (regionFilter === "europe") {
        const isEurope = vRegion === "europe" || loc.includes("europe") || loc.includes("европ") || loc.includes("germany") || loc.includes("berlin") || loc.includes("германия") || loc.includes("берлин") || loc.includes("sweden") || loc.includes("швеция") || loc.includes("netherlands") || loc.includes("нидерланды") || loc.includes("uk") || loc.includes("london") || loc.includes("лондон");
        if (!isEurope) return false;
      } else if (regionFilter === "north_america") {
        const isNA = vRegion === "north_america" || loc.includes("usa") || loc.includes("сша") || loc.includes("canada") || loc.includes("канада") || loc.includes("americas");
        if (!isNA) return false;
      } else if (regionFilter === "cis") {
        const isCis = vRegion === "cis" || loc.includes("казахстан") || loc.includes("kazakhstan") || loc.includes("россия") || loc.includes("russia") || loc.includes("снг") || loc.includes("алматы") || loc.includes("астана");
        if (!isCis) return false;
      } else if (regionFilter === "asia") {
        const isAsia = vRegion === "asia" || loc.includes("asia") || loc.includes("азия") || loc.includes("singapore") || loc.includes("сингапур") || loc.includes("dubai") || loc.includes("дубай") || loc.includes("uae") || loc.includes("japan") || loc.includes("япония");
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
      const hasReloc = typeof v.hasRelocation === "boolean" ? v.hasRelocation : (
        visaText.includes("sponsorship") ||
        visaText.includes("relocation") ||
        visaText.includes("виз") ||
        visaText.includes("релокац") ||
        visaText.includes("blue card") ||
        visaText.includes("work permit")
      );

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
      const eduLevel = v.educationLevel || (
        descText.includes("phd") || descText.includes("кандидат наук") || descText.includes("doctorate") ? "phd" :
        descText.includes("master") || descText.includes("магистр") || descText.includes("msc") ? "master" :
        descText.includes("bachelor") || descText.includes("бакалавр") || descText.includes("bsc") || descText.includes("высшее образование") ? "bachelor" : "any"
      );

      if (educationFilter === "phd" && eduLevel !== "phd") return false;
      if (educationFilter === "master" && eduLevel !== "master" && eduLevel !== "phd") return false;
      if (educationFilter === "bachelor" && eduLevel !== "bachelor" && eduLevel !== "master" && eduLevel !== "phd") return false;
    }

    // 6. Source platform filter
    if (sourceFilter !== "all") {
      const src = (v.source || "").toLowerCase();
      const url = (v.url || "").toLowerCase();
      if (sourceFilter === "live_apis" && !src.includes("arbeitnow") && !src.includes("remotive") && !src.includes("jobicy")) return false;
      if (sourceFilter === "careers" && !src.includes("портал") && !src.includes("careers") && !url.includes("/careers") && !url.includes("/jobs")) return false;
      if (sourceFilter === "hh.ru" && !src.includes("hh.ru") && !src.includes("россия") && !url.includes("hh.ru")) return false;
      if (sourceFilter === "hh.kz" && !src.includes("hh.kz") && !src.includes("казахстан") && !url.includes("hh.kz")) return false;
      if (sourceFilter === "linkedin" && !src.includes("linkedin") && !url.includes("linkedin")) return false;
      if (sourceFilter === "habr" && !src.includes("habr") && !src.includes("хабр") && !url.includes("career.habr.com")) return false;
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
  const totalAggregated = vacancies.length;
  const companiesCount = new Set(vacancies.map((v) => v.company.toLowerCase().trim())).size;
  const liveApisCount = vacancies.filter((v) => {
    const s = (v.source || "").toLowerCase();
    return s.includes("arbeitnow") || s.includes("remotive") || s.includes("jobicy");
  }).length;
  const directPortalsCount = vacancies.filter((v) => {
    const s = (v.source || "").toLowerCase();
    const u = (v.url || "").toLowerCase();
    return s.includes("портал") || s.includes("careers") || u.includes("/careers") || u.includes("/jobs");
  }).length;
  const linkedinCount = vacancies.filter((v) => (v.source || "").toLowerCase().includes("linkedin")).length;
  const hhCount = vacancies.filter((v) => (v.source || "").toLowerCase().includes("hh")).length;

  // Pagination
  const effectivePageSize = pageSize === -1 ? filteredVacancies.length : pageSize;
  const totalPages = effectivePageSize > 0 ? Math.ceil(filteredVacancies.length / effectivePageSize) : 1;
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages || 1);
  const startIndex = (safeCurrentPage - 1) * effectivePageSize;
  const displayedVacancies = pageSize === -1 ? filteredVacancies : filteredVacancies.slice(startIndex, startIndex + effectivePageSize);

  return (
    <div className="space-y-6">
      {/* Top Banner: Profile summary & Quick Controls */}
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
                {candidateProfile.skills.slice(0, 6).map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md"
                  >
                    {skill}
                  </span>
                ))}
                {candidateProfile.skills.length > 6 && (
                  <span className="text-[11px] text-slate-400">
                    +{candidateProfile.skills.length - 6} навыков
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick profile actions */}
          <div className="flex items-center gap-2 flex-wrap lg:shrink-0">
            <button
              onClick={() => setResumeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors shadow-xs cursor-pointer"
            >
              <FileUp className="w-4 h-4 text-blue-600" />
              <span>Загрузить резюме (PDF / DOCX / Текст)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Domain Quick Presets Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-4 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-100">
              Быстрый подбор по специализации (1 клик):
            </h3>
          </div>
          <span className="text-[11px] text-slate-300">
            Мгновенная конфигурация роли, навыков и региона поиска
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {DOMAIN_PRESETS.map((preset) => {
            const isActive = activeDomainPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyDomainPreset(preset)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-600/90 border-blue-400 ring-2 ring-blue-400/40 text-white shadow-sm"
                    : "bg-slate-800/80 border-slate-700/80 hover:bg-slate-750 text-slate-200"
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

      {/* Search Criteria Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Параметры поиска агрегатора вакансий
            </h3>
          </div>

          <div className="flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="font-semibold">Агрегация из 5+ live-источников</span>
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Целевая позиция / Роль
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
                Локации / Страны
              </label>
              <input
                type="text"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder="Worldwide Remote / Европа / Казахстан / Global"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Уровень опыта
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="Lead / Principal">Lead / Principal</option>
                <option value="Senior (5+ years)">Senior (5+ years)</option>
                <option value="Mid-Level (3-5 years)">Mid-Level (3-5 years)</option>
                <option value="Junior / Entry">Junior / Entry</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ключевые технологии / Стек
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="SAR, Sentinel-2, PyTorch, GIS"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Work Format Selection */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700">
                Формат работы (Remote / На месте работодателя / Гибрид):
              </label>
              <span className="text-[11px] text-slate-500">
                {workFormat === "remote"
                  ? "Только 100% Remote"
                  : workFormat === "onsite"
                  ? "Только На месте / Офис"
                  : workFormat === "hybrid"
                  ? "Только Гибрид"
                  : "Все форматы (Удаленно + Офис + Гибрид)"}
              </span>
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
                        isSelected ? "bg-blue-600 text-white shadow-2xs" : "bg-white text-slate-500 border border-slate-200"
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
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700">
                Каналы и агрегируемые источники:
              </label>
              <span className="text-[11px] text-slate-500">
                Выбрано: {selectedSources.length} из {AVAILABLE_SOURCES.length}
              </span>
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
          </div>

          {/* Search Trigger */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 flex-wrap text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Автоматическая валидация:</span>
              <span className="flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" /> Прямые ссылки на отклик
              </span>
              <span className="flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" /> Без просроченных дедлайнов
              </span>
              <span className="flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" /> Без дубликатов позиций
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-xs sm:text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Агрегация вакансий из всех каналов...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Собрать вакансии ({selectedSources.length} источников)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Aggregator Metrics Overview Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Всего собрано позиций</div>
          <div className="text-xl font-extrabold text-blue-600 mt-0.5">{totalAggregated}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">В единой ленте агрегатора</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Компаний / Работодателей</div>
          <div className="text-xl font-extrabold text-slate-800 mt-0.5">{companiesCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Уникальных организаций</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Live API + Прямые порталы</div>
          <div className="text-xl font-extrabold text-emerald-600 mt-0.5">{liveApisCount + directPortalsCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">100% прямые ссылки</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">LinkedIn & hh.ru/hh.kz</div>
          <div className="text-xl font-extrabold text-indigo-600 mt-0.5">{linkedinCount + hhCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">СНГ и международные сети</div>
        </div>
      </div>

      {/* Batch Action Notification */}
      {batchActionMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{batchActionMsg}</span>
        </div>
      )}

      {/* Results Header and Quick Filter */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Найдено вакансий: {filteredVacancies.length}
            </h3>
            <span className="text-xs text-slate-500">
              (обновлено {getFormattedDate()})
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <input
                type="text"
                placeholder="Фильтр по названию/стеку..."
                value={searchQueryFilter}
                onChange={(e) => {
                  setSearchQueryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="text-xs px-3 py-1.5 pl-8 rounded-lg border border-slate-300 w-48 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            <button
              onClick={() => exportVacanciesCsv(filteredVacancies)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer"
              title="Экспорт в vacancies_YYYY-MM-DD.csv"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Экспорт CSV</span>
            </button>
          </div>
        </div>

        {/* Multi-Dimensional Filter Suite */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3.5">
          {/* Header of Filter Suite */}
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                Фильтры вакансий
              </span>
              {(regionFilter !== "all" ||
                workFormatFilter !== "all" ||
                relocationFilter !== "all" ||
                languageFilter !== "all" ||
                educationFilter !== "all" ||
                sourceFilter !== "all") && (
                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  Активно фильтров:{" "}
                  {[
                    regionFilter !== "all",
                    workFormatFilter !== "all",
                    relocationFilter !== "all",
                    languageFilter !== "all",
                    educationFilter !== "all",
                    sourceFilter !== "all",
                  ].filter(Boolean).length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {(regionFilter !== "all" ||
                workFormatFilter !== "all" ||
                relocationFilter !== "all" ||
                languageFilter !== "all" ||
                educationFilter !== "all" ||
                sourceFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setRegionFilter("all");
                    setWorkFormatFilter("all");
                    setRelocationFilter("all");
                    setLanguageFilter("all");
                    setEducationFilter("all");
                    setSourceFilter("all");
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Сбросить все фильтры</span>
                </button>
              )}

              {/* Translation Mode Global Switch */}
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
                  title="Английские вакансии в оригинале, немецкие/французские переведены на русский"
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
                      ? "bg-white text-blue-700 font-bold shadow-xs border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  🇬🇧 Оригинал
                </button>
              </div>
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
                { id: "worldwide", label: "🌐 Весь мир (Global / Remote excl. US)" },
                { id: "europe", label: "🇪🇺 Европа & UK" },
                { id: "north_america", label: "🇨🇦 Канада & Сев. Америка" },
                { id: "asia", label: "🌏 Азия & ОАЭ (Сингапур/Дубай/Япония)" },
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
                { id: "onsite", label: "🏢 В офисе / На месте" },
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

          {/* 3. Relocation & Visa Filter */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Plane className="w-3.5 h-3.5 text-emerald-600" />
              <span>Релокация / Виза:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "Все условия" },
                { id: "yes", label: "✈️ Есть релокация / Visa Sponsorship" },
                { id: "no", label: "🚫 Без релокации (Местный найм / Remote)" },
              ].map((reloc) => (
                <button
                  key={reloc.id}
                  type="button"
                  onClick={() => {
                    setRelocationFilter(reloc.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    relocationFilter === reloc.id
                      ? "bg-emerald-600 text-white font-bold shadow-xs border border-emerald-600"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                  }`}
                >
                  {reloc.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Language Requirements Filter */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Languages className="w-3.5 h-3.5 text-amber-600" />
              <span>Знание языка:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "Любые требования" },
                { id: "english_only", label: "🇬🇧 Только английский (местный язык НЕ нужен)" },
                { id: "local_required", label: "🗣️ Требуется местный язык (немецкий/французский)" },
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

          {/* 5. Education Level Filter */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
              <span>Образование:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "Не имеет значения / Практика" },
                { id: "bachelor", label: "🎓 Высшее (Bachelor)" },
                { id: "master", label: "📜 Магистратура (Master's / MSc)" },
                { id: "phd", label: "🔬 Кандидат наук (PhD)" },
              ].map((edu) => (
                <button
                  key={edu.id}
                  type="button"
                  onClick={() => {
                    setEducationFilter(edu.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    educationFilter === edu.id
                      ? "bg-purple-600 text-white font-bold shadow-xs border border-purple-600"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                  }`}
                >
                  {edu.label}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Source Filter Tabs */}
          <div className="flex items-start sm:items-center gap-2 flex-wrap text-xs pt-1 border-t border-slate-100">
            <span className="text-slate-500 font-semibold px-1 min-w-[130px] flex items-center gap-1.5 shrink-0">
              <Layers className="w-3.5 h-3.5 text-slate-600" />
              <span>Источник данных:</span>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: `Все (${vacancies.length})` },
                { id: "live_apis", label: `⚡ Live APIs (${liveApisCount})` },
                { id: "careers", label: `🏢 Порталы (${directPortalsCount})` },
                { id: "hh.kz", label: "🇰🇿 hh.kz" },
                { id: "hh.ru", label: "🇷🇺 hh.ru" },
                { id: "linkedin", label: "💼 LinkedIn" },
                { id: "habr", label: "💻 Хабр" },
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
                <span>Выбрать все на этой странице ({displayedVacancies.length})</span>
              </label>

              {selectedVacancyIds.size > 0 && (
                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  Выбрано: {selectedVacancyIds.size}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Language Mode Switcher */}
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 text-xs">
                <span className="text-slate-400 px-1.5 font-medium">Язык:</span>
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDisplayMode("smart");
                    setCardLangOverrides({});
                  }}
                  className={`px-2 py-0.5 rounded font-medium text-[11px] transition-colors cursor-pointer ${
                    languageDisplayMode === "smart"
                      ? "bg-blue-600 text-white shadow-xs font-semibold"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  title="Английские вакансии отображаются в оригинале, а немецкие/французские переводятся на русский"
                >
                  🌐 Умный (EN orig / DE перевод)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDisplayMode("ru");
                    setCardLangOverrides({});
                  }}
                  className={`px-2 py-0.5 rounded font-medium text-[11px] transition-colors cursor-pointer ${
                    languageDisplayMode === "ru"
                      ? "bg-blue-600 text-white shadow-xs font-semibold"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  title="Перевести все вакансии на русский"
                >
                  🇷🇺 Все на русском
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDisplayMode("orig");
                    setCardLangOverrides({});
                  }}
                  className={`px-2 py-0.5 rounded font-medium text-[11px] transition-colors cursor-pointer ${
                    languageDisplayMode === "orig"
                      ? "bg-blue-600 text-white shadow-xs font-semibold"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  title="Отображать все вакансии в оригинале"
                >
                  🇬🇧 Все в оригинале
                </button>
              </div>

              {selectedVacancyIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => handleBatchAddToTracker(vacancies)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 text-white font-medium text-xs hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Добавить выбранные в трекер ({selectedVacancyIds.size})</span>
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

      {/* Vacancies List */}
      <div className="grid grid-cols-1 gap-4">
        {displayedVacancies.map((vacancy) => {
          const isRemote = vacancy.workFormat === "remote" || vacancy.isRemote === true;
          const isOnsite = vacancy.workFormat === "onsite" || (!vacancy.isRemote && vacancy.workFormat !== "hybrid");
          const isHybrid = vacancy.workFormat === "hybrid";
          const isSelected = selectedVacancyIds.has(vacancy.id);

          // Language resolution for this specific vacancy card
          const cardLang = getEffectiveCardLanguage(vacancy);
          const isRuMode = cardLang === "ru";

          const displayTitle = isRuMode && vacancy.titleRu ? vacancy.titleRu : vacancy.title;
          const displayDescription = isRuMode && vacancy.descriptionRu ? vacancy.descriptionRu : vacancy.description;
          const displayLocation = isRuMode && vacancy.locationRu ? vacancy.locationRu : vacancy.location;
          const displaySalary = isRuMode && vacancy.salaryRangeRu ? vacancy.salaryRangeRu : vacancy.salaryRange;
          const displayLanguageReq = isRuMode && vacancy.languageRequirementsRu ? vacancy.languageRequirementsRu : vacancy.languageRequirements;
          const displayVisa = isRuMode && vacancy.visaSponsorshipRu ? vacancy.visaSponsorshipRu : vacancy.visaSponsorship;
          const displayRequirements =
            isRuMode && Array.isArray(vacancy.keyRequirementsRu) && vacancy.keyRequirementsRu.length > 0
              ? vacancy.keyRequirementsRu
              : vacancy.keyRequirements;

          return (
            <div
              key={vacancy.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all ${
                isSelected ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/20" : "border-slate-200 hover:border-blue-300"
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left Column: Job Info */}
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectVacancy(vacancy.id)}
                        className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                        title="Выбрать вакансию"
                      />

                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <button
                            type="button"
                            onClick={() => setSelectedVacancyForModal(vacancy)}
                            className="text-left text-base font-bold text-slate-900 leading-tight hover:text-blue-600 transition-colors cursor-pointer group flex items-center gap-1.5"
                            title="Нажмите, чтобы открыть полную карточку вакансии"
                          >
                            <span>{displayTitle}</span>
                            <Eye className="w-4 h-4 text-blue-500 opacity-75 group-hover:opacity-100 shrink-0" />
                          </button>

                          {/* Show English original title if Russian mode is active and title is translated */}
                          {isRuMode && vacancy.titleRu && vacancy.titleRu !== vacancy.title && (
                            <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">
                              Orig: {vacancy.title}
                            </span>
                          )}

                          {/* Work Format Badge */}
                          {isRemote && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                              <Home className="w-3 h-3" />
                              Удаленно (Remote)
                            </span>
                          )}
                          {isOnsite && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200 shrink-0">
                              <Building2 className="w-3 h-3" />
                              На месте работодателя (On-site)
                            </span>
                          )}
                          {isHybrid && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200 shrink-0">
                              <Layers className="w-3 h-3" />
                              Гибридный формат (Hybrid)
                            </span>
                          )}

                          {/* Region Badge */}
                          {vacancy.region && vacancy.region !== "worldwide" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                              <Globe className="w-3 h-3" />
                              {vacancy.region === "europe" ? "🇪🇺 Европа" : vacancy.region === "cis" ? "🇰🇿 СНГ" : vacancy.region === "north_america" ? "🇺🇸 Сев. Америка" : vacancy.region === "asia" ? "🌏 Азия" : vacancy.region}
                            </span>
                          )}

                          {/* Relocation Badge */}
                          {vacancy.hasRelocation && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 shrink-0">
                              <Plane className="w-3 h-3" />
                              ✈️ Визовая поддержка / Релокация
                            </span>
                          )}

                          {/* Language Badge */}
                          {vacancy.localLanguageRequired === false && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                              <Languages className="w-3 h-3" />
                              🇬🇧 Только английский
                            </span>
                          )}
                          {vacancy.localLanguageRequired === true && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50/80 text-amber-900 border border-amber-300 shrink-0">
                              <Languages className="w-3 h-3" />
                              🗣️ Нужен местный язык
                            </span>
                          )}

                          {/* Education Badge */}
                          {vacancy.educationLevel && vacancy.educationLevel !== "any" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200 shrink-0">
                              <GraduationCap className="w-3 h-3" />
                              {vacancy.educationLevelRu || (vacancy.educationLevel === "phd" ? "🔬 PhD" : vacancy.educationLevel === "master" ? "📜 Магистратура" : "🎓 Бакалавриат")}
                            </span>
                          )}

                          {/* Source Platform Badge */}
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
                        </div>
                      </div>
                    </div>

                    {/* Top right badges: Match score & Card Translation toggle */}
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
                        title="Переключить язык этой вакансии (Русский / Оригинал)"
                      >
                        <Globe className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          {translatingCardId === vacancy.id
                            ? "Перевод..."
                            : isRuMode
                            ? "🇷🇺 Русский"
                            : "🇬🇧 Оригинал"}
                        </span>
                      </button>

                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs">
                        <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                        {vacancy.matchScore}% Match
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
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

                  {/* Compliance & Relocation notes */}
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-900">Оценка соответствия:</span>
                      <span className="text-slate-600">{vacancy.matchReason}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 shrink-0 flex-wrap">
                      <span className="font-mono text-slate-700">Дедлайн: {vacancy.deadline}</span>
                      <span>•</span>
                      <span className="text-blue-600">{displayLanguageReq}</span>
                      {displayVisa && displayVisa !== "Уточняется у работодателя" && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-700 font-medium">{displayVisa}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Actions */}
                <div className="flex flex-row lg:flex-col items-center lg:items-stretch gap-2 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-4 min-w-[200px]">
                  {(() => {
                    const validUrl = sanitizeVacancyUrl(vacancy.url, vacancy.title, vacancy.company, vacancy.source);
                    const sourceLabel = getSourceLabel(vacancy.source, validUrl);
                    const sanitizedVacancy = { ...vacancy, url: validUrl };
                    const companyCareersUrl = getCompanyCareersUrl(vacancy.company);
                    const exactGoogleUrl = getExactVacancyGoogleUrl(vacancy.title, vacancy.company, vacancy.source);
                    const linkedinSearchUrl = getLinkedInDirectSearchUrl(vacancy.title, vacancy.company);

                    return (
                      <>
                        <button
                          onClick={() => setSelectedVacancyForModal(sanitizedVacancy)}
                          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                          title="Открыть подробную карточку вакансии со всеми деталями, требованиями и текстом"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-600" />
                          <span>Карточка вакансии</span>
                        </button>

                        <button
                          onClick={() => onSelectForTailoring(sanitizedVacancy)}
                          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Адаптировать резюме</span>
                        </button>

                        <button
                          onClick={() => onAddToTracker(sanitizedVacancy)}
                          className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>В трекер дедлайнов</span>
                        </button>

                        <div className="flex flex-col gap-1.5 w-full pt-1">
                          <a
                            href={validUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-all shadow-xs"
                            title={`Открыть прямую страницу вакансии: ${validUrl}`}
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
                              title={`Перейти на сайт работодателя ${vacancy.company}`}
                            >
                              <Building2 className="w-3 h-3 text-slate-500" />
                              <span>Сайт {vacancy.company}</span>
                              <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                            </a>
                          )}

                          <div className="flex items-center gap-1.5 pt-0.5">
                            <a
                              href={linkedinSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg py-1 px-1.5 font-medium transition-colors"
                              title={`Искать вакансию "${vacancy.title}" компании ${vacancy.company} в LinkedIn`}
                            >
                              <ExternalLink className="w-3 h-3 text-blue-600" />
                              <span>В LinkedIn</span>
                            </a>

                            <a
                              href={exactGoogleUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg py-1 px-1.5 font-medium transition-colors"
                              title="Искать прямую страницу этой вакансии в Google"
                            >
                              <Search className="w-3 h-3 text-slate-500" />
                              <span>В Google</span>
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
                По текущей комбинации фильтров нет подходящих вакансий
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                В базе сейчас <span className="font-semibold text-slate-700">{vacancies.length}</span> вакансий, но они не прошли через текущие активные фильтры:
              </p>
            </div>

            {/* Active filters breakdown */}
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto text-xs">
              {regionFilter !== "all" && (
                <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                  Регион: {regionFilter}
                </span>
              )}
              {workFormatFilter !== "all" && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                  Формат: {workFormatFilter}
                </span>
              )}
              {relocationFilter !== "all" && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                  Релокация: {relocationFilter}
                </span>
              )}
              {languageFilter !== "all" && (
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                  Язык: {languageFilter}
                </span>
              )}
              {educationFilter !== "all" && (
                <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 font-medium">
                  Образование: {educationFilter}
                </span>
              )}
              {sourceFilter !== "all" && (
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-300 font-medium">
                  Источник: {sourceFilter}
                </span>
              )}
              {searchQueryFilter && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                  Поиск: «{searchQueryFilter}»
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRegionFilter("all");
                  setWorkFormatFilter("all");
                  setRelocationFilter("all");
                  setLanguageFilter("all");
                  setEducationFilter("all");
                  setSourceFilter("all");
                  setSearchQueryFilter("");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сбросить все фильтры ({vacancies.length} вакансий)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSearch()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-300 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
                <span>Запустить живой поиск в интернете</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Global & Industry Job Engines Fast-Jump Hub */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-400" />
            <div>
              <h4 className="text-sm font-bold text-white">
                Быстрый переход в мировые и отраслевые агрегаторы
              </h4>
              <p className="text-xs text-slate-400">
                Прямой поиск по вашему запросу «<span className="text-blue-300 font-semibold">{role}</span>» на внешних платформах (Европа, Канада, Азия, Remote, Space/GIS)
              </p>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
            Без ограничений US/ITAR
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
          {[
            {
              name: "Space Careers",
              tag: "🛰️ Space & Earth Obs",
              url: `https://space-careers.com/jobsearch.php?query=${encodeURIComponent(role)}`,
            },
            {
              name: "GISJobs.com",
              tag: "🗺️ GIS & Remote Sensing",
              url: `https://www.gisjobs.com/search.php?query=${encodeURIComponent(role)}`,
            },
            {
              name: "Himalayas",
              tag: "🏔️ Global Remote",
              url: `https://himalayas.app/jobs?q=${encodeURIComponent(role)}`,
            },
            {
              name: "We Work Remotely",
              tag: "🌐 Worldwide (excl. US)",
              url: `https://weworkremotely.com/remote-jobs/search?term=${encodeURIComponent(role)}`,
            },
            {
              name: "Job Bank Canada",
              tag: "🇨🇦 Канада (Official)",
              url: `https://www.jobbank.gc.ca/jobsearch/jobsearch?searchstring=${encodeURIComponent(role)}`,
            },
            {
              name: "Wellfound / AngelList",
              tag: "🚀 Tech Startups & Visa",
              url: `https://wellfound.com/jobs?query=${encodeURIComponent(role)}`,
            },
          ].map((engine, idx) => (
            <a
              key={idx}
              href={engine.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-blue-900/40 border border-slate-700/80 hover:border-blue-500/50 transition-all flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-slate-200 group-hover:text-blue-300 flex items-center justify-between">
                  <span>{engine.name}</span>
                  <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">{engine.tag}</div>
              </div>
              <div className="text-[9px] text-blue-400 mt-2 font-medium">Открыть поиск →</div>
            </a>
          ))}
        </div>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && pageSize !== -1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 text-xs">
          <div className="text-slate-500">
            Показаны вакансии <span className="font-semibold text-slate-900">{startIndex + 1}</span>–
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
                    Загрузка резюме соискателя
                  </h3>
                  <p className="text-xs text-slate-500">
                    Файл документа или вставка текста для умного анализа ИИ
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

            {/* Mode Switcher Tabs */}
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
                <span>Вставить текстом (Копипаст)</span>
              </button>
            </div>

            {/* File Upload Mode */}
            {uploadMode === "file" && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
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
                        {(selectedFile.size / 1024).toFixed(1)} KB • Нажмите, чтобы выбрать другой файл
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-800">
                        Перетащите сюда файл резюме или нажмите для выбора
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Поддерживаются форматы: <span className="font-semibold text-slate-700">PDF, DOCX, TXT, MD</span> (до 15 МБ)
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    ИИ напрямую извлечет из документа имя, стек навыков, периоды опыта и проекты для точного подбора вакансий.
                  </span>
                </div>
              </div>
            )}

            {/* Text Paste Mode */}
            {uploadMode === "text" && (
              <div className="space-y-2">
                <textarea
                  rows={8}
                  value={rawResumeInput}
                  onChange={(e) => setRawResumeInput(e.target.value)}
                  placeholder="Вставьте текст резюме:
Иван Иванов
Senior Software Engineer (TypeScript, React, Node.js)
Опыт: 6 лет разработки распределенных систем...
Образование: МГТУ им. Баумана..."
                  className="w-full text-xs font-mono p-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-slate-400">
                  Можно вставлять текст на русском или английском языке в свободном формате.
                </p>
              </div>
            )}

            {/* Error message */}
            {parseErrorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{parseErrorMsg}</span>
              </div>
            )}

            {/* Success message */}
            {parseSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{parseSuccessMsg}</span>
              </div>
            )}

            {/* Actions */}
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
                    <span>Анализируем документ...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {uploadMode === "file"
                        ? "Распарсить документ"
                        : "Распарсить текст"}
                    </span>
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
        onClose={() => setSelectedVacancyForModal(null)}
        onSelectForTailoring={onSelectForTailoring}
        onAddToTracker={onAddToTracker}
        getEffectiveCardLanguage={getEffectiveCardLanguage}
        toggleCardLanguage={toggleCardLanguage}
        translatingCardId={translatingCardId}
      />
    </div>
  );
};
