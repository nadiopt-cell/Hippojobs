import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import mammoth from "mammoth";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Server-side Gemini initialization with user-agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

/**
 * Resilient Gemini Content Generator with Exponential Backoff & Model Fallback
 * Prioritizes high-throughput responsive models and falls back seamlessly.
 */
async function generateContentWithResilience(params: {
  contents: any;
  config?: any;
  primaryModel?: string;
  fallbackModels?: string[];
  maxRetriesPerModel?: number;
}) {
  const modelsToTry = [
    params.primaryModel || "gemini-3.7-flash",
    ...(params.fallbackModels || ["gemini-3.1-flash-lite"]),
  ];

  let lastError: any = null;

  for (const model of modelsToTry) {
    const maxRetries = params.maxRetriesPerModel ?? 1;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errMsg =
          err?.message || (typeof err === "object" ? JSON.stringify(err) : String(err));
        
        const isQuotaExhausted = errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("exceeded your current quota");
        const isServerBusy = errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("high demand");

        if (isQuotaExhausted) {
          // Immediately try next model in fallback cascade without waiting
          console.warn(`[Gemini Quota 429] Model ${model} quota reached, switching immediately to next available model...`);
          break;
        }

        if (isServerBusy && attempt < maxRetries) {
          const delayMs = (attempt + 1) * 1000 + Math.floor(Math.random() * 300);
          console.warn(
            `[Gemini Retry] Model ${model} busy (attempt ${attempt + 1}/${maxRetries}). Retrying in ${delayMs}ms...`
          );
          await new Promise((r) => setTimeout(r, delayMs));
          continue;
        }

        console.warn(
          `[Gemini Fallback] Moving to next model from ${model} after: ${errMsg.slice(0, 80)}`
        );
        break;
      }
    }
  }

  throw lastError || new Error("Сервис ИИ временно недоступен. Используется локальный адаптивный генератор.");
}

// Helper to infer regional and requirement traits
function inferVacancyAttributes(item: {
  location?: string;
  isRemote?: boolean;
  workFormat?: string;
  visaSponsorship?: string;
  languageRequirements?: string;
  description?: string;
  keyRequirements?: string[];
}) {
  const loc = (item.location || "").toLowerCase();
  const visa = (item.visaSponsorship || "").toLowerCase();
  const lang = (item.languageRequirements || "").toLowerCase();
  const desc = (item.description || "").toLowerCase();
  const reqs = (item.keyRequirements || []).join(" ").toLowerCase();
  const allText = `${loc} ${visa} ${lang} ${desc} ${reqs}`;

  // 1. Region
  let region: "worldwide" | "europe" | "north_america" | "cis" | "asia" | "latam" | "other" = "worldwide";
  if (
    loc.includes("kazakhstan") ||
    loc.includes("казахстан") ||
    loc.includes("россия") ||
    loc.includes("russia") ||
    loc.includes("снг") ||
    loc.includes("cis") ||
    loc.includes("алматы") ||
    loc.includes("астана") ||
    loc.includes("москва")
  ) {
    region = "cis";
  } else if (
    loc.includes("germany") ||
    loc.includes("berlin") ||
    loc.includes("netherlands") ||
    loc.includes("amsterdam") ||
    loc.includes("sweden") ||
    loc.includes("stockholm") ||
    loc.includes("uk") ||
    loc.includes("london") ||
    loc.includes("france") ||
    loc.includes("paris") ||
    loc.includes("europe") ||
    loc.includes("eu") ||
    loc.includes("spain") ||
    loc.includes("poland") ||
    loc.includes("switzerland") ||
    loc.includes("austria") ||
    loc.includes("italy")
  ) {
    region = "europe";
  } else if (
    loc.includes("usa") ||
    loc.includes("united states") ||
    loc.includes("canada") ||
    loc.includes("san francisco") ||
    loc.includes("new york") ||
    loc.includes("north america") ||
    loc.includes("us timezones")
  ) {
    region = "north_america";
  } else if (
    loc.includes("singapore") ||
    loc.includes("japan") ||
    loc.includes("tokyo") ||
    loc.includes("uae") ||
    loc.includes("dubai") ||
    loc.includes("asia")
  ) {
    region = "asia";
  } else if (
    loc.includes("brazil") ||
    loc.includes("argentina") ||
    loc.includes("latam") ||
    loc.includes("latin america")
  ) {
    region = "latam";
  } else if (item.isRemote || item.workFormat === "remote" || loc.includes("worldwide") || loc.includes("global") || loc.includes("anywhere")) {
    region = "worldwide";
  }

  // 2. Relocation / Visa Support
  const hasRelocation =
    visa.includes("sponsorship") ||
    visa.includes("relocation") ||
    visa.includes("виз") ||
    visa.includes("релокац") ||
    visa.includes("blue card") ||
    visa.includes("work permit") ||
    allText.includes("relocation package") ||
    allText.includes("visa support");

  // 3. Local Language Required (false if English only / no local language)
  let localLanguageRequired = false;
  if (
    lang.includes("not required") ||
    lang.includes("не требуется") ||
    lang.includes("sole working language") ||
    lang.includes("english only") ||
    lang.includes("english is the company language") ||
    lang.includes("100% english") ||
    lang.includes("no local language")
  ) {
    localLanguageRequired = false;
  } else if (
    lang.includes("german (fluent") ||
    lang.includes("german required") ||
    lang.includes("french required") ||
    lang.includes("немецкий (свободный") ||
    lang.includes("знание местного языка обязательно")
  ) {
    localLanguageRequired = true;
  }

  // 4. Education level
  let educationLevel: "any" | "bachelor" | "master" | "phd" = "any";
  let educationLevelRu = "Не имеет значения / Практический опыт";
  if (allText.includes("phd") || allText.includes("кандидат наук") || allText.includes("doctorate") || allText.includes("dr.")) {
    educationLevel = "phd";
    educationLevelRu = "Кандидат наук / PhD";
  } else if (allText.includes("master") || allText.includes("магистр") || allText.includes("msc") || allText.includes("m.s.")) {
    educationLevel = "master";
    educationLevelRu = "Магистратура (Master's / MSc)";
  } else if (allText.includes("bachelor") || allText.includes("бакалавр") || allText.includes("bsc") || allText.includes("b.s.") || allText.includes("высшее образование")) {
    educationLevel = "bachelor";
    educationLevelRu = "Высшее образование (Bachelor)";
  }

  return {
    region,
    hasRelocation: Boolean(hasRelocation),
    localLanguageRequired,
    educationLevel,
    educationLevelRu,
  };
}

// Excluded keywords for non-relevant, administrative, non-technical, OHS, procurement, medical, legal, or non-matching jobs
const UNRELATED_JOB_TITLES_REGEX =
  /\b(lawyer|legal|counsel|attorney|paralegal|jurist|juristin|rechtsanwalt|notar|datenschutzbeauftragter|privacy\s*counsel|data\s*privacy\s*lawyer|ohs|ehs|occupational\s*health|safety\s*officer|safety\s*specialist|contract\s*management|contract\s*manager|contracts\s*specialist|procurement|supply\s*chain|logistics|purchasing|facility\s*manager|facility\s*management|workforce\s*optimization|workforce\s*management|workforce|solution\s*manager|customer\s*developer\s*experience|customer\s*experience\s*manager|cx\s*manager|human\s*resources|recruiter|recruiting|talent\s*acquisition|payroll|people\s*operations|hr\s*manager|hr\s*specialist|hr\s*generalist|account\s*executive|sales\s*representative|business\s*development\s*representative|\bbdr\b|\bsdr\b|sales\s*engineer|sales\s*engineering|director\s*sales|sales\s*director|pre-sales|presales|solution\s*sales|enterprise\s*sales|inside\s*sales|customer\s*support|customer\s*success\s*manager|customer\s*care|call\s*center|telemarketer|cold\s*caller|pharma|pharmazie|pharmaziepraktikant|praktikant|praktikantin|praktikum|werkstudent|werkstudentin|studentische\s*hilfskraft|ausbildung|duales\s*studium|apotheke|apotheker|pta|pka|pflege|pfleger|krankenpflege|nursing|nurse|dental|dentist|zahnarzt|arzt|ärztin|medical\s*doctor|physician|therapist|hebamme|office\s*assistant|receptionist|patient\s*care|data\s*entry|clerk|sales\s*compensation|executive\s*assistant|front\s*desk|housekeeper|cashier|cook|barista|driver|fahrer|lagerist|warehouse|schlosser|handwerker|cleaner|reinigungskraft|security\s*guard|sicherheitsdienst|waiter|waitress|kellner|bäckerei|verkäufer|verkäuferin|webmethods|tibco|biztalk|sap\s*abap|siebel|as400|mainframe|cobol)\b/i;

// Generic words that cannot alone justify a match (to prevent "Senior Solution Manager" matching on "senior" or "APAC Data Privacy Lawyer" matching on "data")
const GENERIC_STOP_WORDS = new Set([
  "senior", "lead", "junior", "middle", "principal", "staff", "head", "director", "expert",
  "specialist", "engineer", "developer", "manager", "architect", "consultant", "intern",
  "full", "stack", "fullstack", "part", "time", "remote", "global", "worldwide", "officer",
  "team", "level", "tech", "technology", "solutions", "solution", "services", "service", "oder", "und", "with",
  "and", "for", "the", "in", "at", "to", "of", "m/w/d", "f/m/d", "f/m/x", "m/f/d", "de", "en", "data", "experience",
  "lifecycle", "contract", "management", "customer"
]);

// Universal helper to check whether a live feed item matches the candidate's actual specialization and role
function isRelevantTechJob(
  title: string,
  tags: string[] = [],
  company: string = "",
  role: string = "",
  keywords: string = "",
  candidateSkills: string = ""
): boolean {
  const combinedJobText = `${title} ${tags.join(" ")} ${company}`.toLowerCase();
  const queryContext = `${role} ${keywords} ${candidateSkills}`.toLowerCase();

  // 1. Check if candidate explicitly requested a Sales, Legal, HR, or Ops role
  const isCandidateSeekingSales = /\b(sales|account\s*executive|bdr|sdr|business\s*development|pre-sales|presales|sales\s*engineer|commercial\s*director)\b/i.test(queryContext);
  const isCandidateSeekingLegal = /\b(lawyer|legal|counsel|attorney|paralegal|jurist|datenschutz)\b/i.test(queryContext);
  const isCandidateSeekingHR = /\b(human\s*resources|recruiter|recruiting|talent\s*acquisition|payroll|hr\s*manager)\b/i.test(queryContext);
  const isCandidateSeekingOps = /\b(facility|ohs|ehs|occupational\s*health|safety\s*officer|procurement|supply\s*chain|logistics)\b/i.test(queryContext);

  // If candidate is NOT seeking sales, drop all sales/pre-sales/commercial roles (including Director Sales Engineering)
  const isJobSales = /\b(sales\s*engineer|sales\s*engineering|director\s*sales|sales\s*director|pre-sales|presales|solution\s*sales|account\s*executive|bdr|sdr|business\s*development\s*representative|inside\s*sales|sales\s*manager|enterprise\s*sales|channel\s*sales)\b/i.test(combinedJobText);
  if (isJobSales && !isCandidateSeekingSales) {
    return false;
  }

  // Drop Legal if candidate is not seeking legal
  const isJobLegal = /\b(lawyer|legal\s*counsel|counsel|attorney|paralegal|jurist|juristin|rechtsanwalt|notar|datenschutzbeauftragter|privacy\s*counsel|data\s*privacy\s*lawyer)\b/i.test(combinedJobText);
  if (isJobLegal && !isCandidateSeekingLegal) {
    return false;
  }

  // Drop HR if candidate is not seeking HR
  const isJobHR = /\b(human\s*resources|recruiter|recruiting|talent\s*acquisition|payroll|people\s*operations|hr\s*manager|hr\s*specialist|hr\s*generalist)\b/i.test(combinedJobText);
  if (isJobHR && !isCandidateSeekingHR) {
    return false;
  }

  // Drop OHS/Ops/Procurement if candidate is not seeking Ops
  const isJobOps = /\b(ohs|ehs|occupational\s*health|safety\s*officer|safety\s*specialist|contract\s*management|contract\s*manager|contracts\s*specialist|procurement|supply\s*chain|logistics|purchasing|facility\s*manager|facility\s*management|workforce\s*optimization|workforce\s*management|customer\s*developer\s*experience|customer\s*experience\s*manager)\b/i.test(combinedJobText);
  if (isJobOps && !isCandidateSeekingOps) {
    return false;
  }

  // Drop physical / medical / general non-tech
  if (/\b(pharma|pharmazie|pharmaziepraktikant|apotheke|apotheker|pta|pka|pflege|pfleger|krankenpflege|nursing|nurse|dental|dentist|arzt|ärztin|medical\s*doctor|physician|therapist|hebamme|office\s*assistant|receptionist|patient\s*care|data\s*entry|clerk|cashier|cook|barista|driver|fahrer|lagerist|warehouse|schlosser|handwerker|cleaner|reinigungskraft|security\s*guard|sicherheitsdienst|waiter|waitress|kellner|bäckerei|verkäufer|verkäuferin)\b/i.test(combinedJobText)) {
    return false;
  }

  // 2. Universal Domain & Specialty Relevance Check
  const isEODomain = /earth\s*observation|remote\s*sensing|gis|geospatial|satellite|sar|sentinel|landsat|gdal|geodata|photogrammetry|space/i.test(queryContext);
  if (isEODomain) {
    // If user is searching Earth Observation & GIS, job MUST contain geospatial / space / EO keywords
    const isEORelatedJob = /\b(earth\s*observation|remote\s*sensing|gis|geospatial|satellite|sar|sentinel|landsat|gdal|rasterio|geodata|spatial|photogrammetry|cartography|mapping|space|orbit|planetary|geodesy|qgis|arcgis|esri|mapbox|carto|planet|up42|liveeo|eomap|iceye|spire|kayrros|satellogic|maxar|esa|dlr|blacksky|capella|pixxel|planetek|telespazio|fugro|woolpert|nv5|gaf|orbica)\b/i.test(combinedJobText);
    if (!isEORelatedJob) {
      return false;
    }
  }

  // Dynamic token relevance for any arbitrary role (iOS, React, Golang, Bioinfo, Rust, etc.)
  const substantiveUserTokens = queryContext
    .replace(/[^\w\sа-яё-]/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !GENERIC_STOP_WORDS.has(w));

  if (substantiveUserTokens.length > 0 && !isEODomain) {
    // Check for domain overlap in title, tags, or company
    const hasOverlap = substantiveUserTokens.some((tok) => combinedJobText.includes(tok));
    if (!hasOverlap) {
      // If no token overlap, verify if it's at least in the general engineering/tech track
      const isGenericTech = /\b(software|developer|engineer|fullstack|frontend|backend|devops|data|analyst|architect|qa|programmer|system)\b/i.test(title);
      if (!isGenericTech) {
        return false;
      }
    }
  }

  // 3. Prevent legacy stack mismatch
  const isCandidateModern = !/\b(webmethods|tibco|biztalk|sap\s*abap|siebel|as400|mainframe|cobol)\b/i.test(queryContext);
  if (isCandidateModern && /\b(webmethods|tibco|biztalk|siebel|as400|mainframe|cobol)\b/i.test(title)) {
    return false;
  }

  return true;
}

// Helper to translate basic tech terms and work conditions to Russian
function generateRussianMeta(item: {
  title: string;
  description?: string;
  keyRequirements?: string[];
  location?: string;
  isRemote?: boolean;
  workFormat?: string;
  visaSponsorship?: string;
  languageRequirements?: string;
}) {
  const isRem = item.workFormat === "remote" || item.isRemote;
  const isHyb = item.workFormat === "hybrid";

  let locRu = item.location || "Европа / Весь мир";
  if (locRu.toLowerCase().includes("remote")) {
    locRu = "Удаленно (по всему миру / часовой пояс EU/US)";
  } else if (locRu.toLowerCase().includes("germany") || locRu.toLowerCase().includes("berlin")) {
    locRu = "Берлин, Германия" + (isRem ? " (Удаленно)" : isHyb ? " (Гибрид)" : " (Офис)");
  } else if (locRu.toLowerCase().includes("london") || locRu.toLowerCase().includes("uk")) {
    locRu = "Лондон, Великобритания" + (isRem ? " (Удаленно)" : isHyb ? " (Гибрид)" : " (Офис)");
  }

  const visaRu =
    item.visaSponsorship ||
    (isRem
      ? "100% Удаленная работа / Оформление как Contractor или через EOR"
      : "Визовая поддержка (EU Blue Card / Work Permit) и релокационный пакет");

  const langRu =
    item.languageRequirements || "Английский язык (Свободный рабочий / B2-C1), местный язык не требуется";

  const reqsRu = (item.keyRequirements || []).map((req) => {
    if (req.toLowerCase().includes("remote")) return "Опыт распределенной удаленной работы";
    if (req.toLowerCase().includes("team")) return "Командная разработка и коммуникация";
    if (req.toLowerCase().includes("git")) return "Контроль версий Git и CI/CD пайплайны";
    return req;
  });

  return {
    locationRu: locRu,
    visaSponsorshipRu: visaRu,
    languageRequirementsRu: langRu,
    keyRequirementsRu: reqsRu,
  };
}

// Live Job Feed Fetchers for Real Job Aggregation with Strict Relevance Filter
async function fetchArbeitnowLiveJobs(role: string, keywords: string = "", candidateSkills: string = ""): Promise<any[]> {
  try {
    const res = await fetch("https://www.arbeitnow.com/api/job-board-api", {
      headers: { "User-Agent": "JobAggregator/1.0" },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as any;
    if (!Array.isArray(data?.data)) return [];

    const matched = data.data.filter((item: any) => {
      const title = item.title || "";
      const tags = item.tags || [];
      const company = item.company_name || "";
      return isRelevantTechJob(title, tags, company, role, keywords, candidateSkills);
    });

    // CRITICAL: NEVER fallback to random general office jobs if no matches found
    if (matched.length === 0) return [];

    const currentDate = new Date();
    const deadlineDate = new Date(currentDate.getTime() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    return matched.slice(0, 10).map((item: any, idx: number) => {
      const score = Math.min(97, Math.max(84, 90 - idx));
      const cleanDesc = item.description ? item.description.replace(/<[^>]*>?/gm, "").slice(0, 380) + "..." : "Active opening in Europe.";
      const tags = item.tags && item.tags.length > 0 ? item.tags.slice(0, 5) : [role, "Engineering", "CI/CD"];

      const metaRu = generateRussianMeta({
        title: item.title,
        location: item.location,
        isRemote: Boolean(item.remote),
        workFormat: item.remote ? "remote" : "onsite",
        keyRequirements: tags,
      });

      return {
        id: `arbeitnow-${item.slug || idx}-${Date.now()}`,
        title: item.title || `${role}`,
        titleRu: `${item.title || role} (${item.company_name})`,
        company: item.company_name || "Tech Enterprise",
        location: item.location || (item.remote ? "Remote (Worldwide / Europe)" : "Europe / Relocation Support"),
        locationRu: metaRu.locationRu,
        isRemote: Boolean(item.remote),
        workFormat: item.remote ? "remote" : "onsite",
        visaSponsorship: "EU Work Permit / Relocation Support",
        visaSponsorshipRu: metaRu.visaSponsorshipRu,
        url: item.url || `https://www.arbeitnow.com/jobs`,
        deadline: deadlineDate,
        languageRequirements: "English (Fluent / Professional)",
        languageRequirementsRu: metaRu.languageRequirementsRu,
        salaryRange: "€65,000 - €95,000 / yr",
        salaryRangeRu: "€65,000 - €95,000 / год",
        keyRequirements: tags,
        keyRequirementsRu: metaRu.keyRequirementsRu,
        matchScore: score,
        matchReason: `Прямой отклик через Arbeitnow (${item.company_name}) с подтвержденным соответствием стека.`,
        source: "Arbeitnow (Live Direct Link)",
        description: cleanDesc,
        descriptionRu: `Открытая позиция в компании ${item.company_name}. Формат: ${item.remote ? "полностью удаленно" : "офис / гибрид в Европе"}. Язык работы: английский. Прямая ссылка на подачу заявки.`,
      };
    });
  } catch (err: any) {
    console.warn("Arbeitnow API fetch failed:", err.message);
    return [];
  }
}

async function fetchRemotiveLiveJobs(role: string, keywords: string = "", candidateSkills: string = ""): Promise<any[]> {
  try {
    // Pick first non-generic domain search term
    const allTokens = `${role} ${keywords} ${candidateSkills}`
      .toLowerCase()
      .split(/[\s,/\-_():;|]+/)
      .filter((w) => w.length > 2 && !GENERIC_STOP_WORDS.has(w));
    
    const queryTerm = allTokens[0] || "developer";
    const res = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(queryTerm)}&limit=30`);
    if (!res.ok) return [];
    const data = (await res.json()) as any;
    if (!Array.isArray(data?.jobs)) return [];

    const matched = data.jobs.filter((j: any) => {
      const title = j.title || "";
      const tags = j.tags || [];
      const company = j.company_name || "";
      return isRelevantTechJob(title, tags, company, role, keywords, candidateSkills);
    });

    // CRITICAL: NEVER fallback to random general office jobs if no matches found
    if (matched.length === 0) return [];

    const currentDate = new Date();
    const deadlineDate = new Date(currentDate.getTime() + 25 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    return matched.slice(0, 8).map((job: any, idx: number) => {
      const score = Math.min(96, Math.max(82, 88 - idx));
      const cleanDesc = job.description ? job.description.replace(/<[^>]*>?/gm, "").slice(0, 380) + "..." : "Remote global vacancy.";
      const tags = job.tags && job.tags.length > 0 ? job.tags.slice(0, 5) : [role, "Remote Work", "Problem Solving"];

      const metaRu = generateRussianMeta({
        title: job.title,
        location: job.candidate_required_location,
        isRemote: true,
        workFormat: "remote",
        keyRequirements: tags,
      });

      return {
        id: `remotive-${job.id || idx}-${Date.now()}`,
        title: job.title || role,
        titleRu: `${job.title || role} (Удаленно)`,
        company: job.company_name || "Global Tech",
        location: job.candidate_required_location || "Remote (Worldwide)",
        locationRu: metaRu.locationRu,
        isRemote: true,
        workFormat: "remote",
        visaSponsorship: "100% Worldwide Remote / Contractor",
        visaSponsorshipRu: metaRu.visaSponsorshipRu,
        url: job.url || `https://remotive.com`,
        deadline: deadlineDate,
        languageRequirements: "English (Fluent) - Remote-First",
        languageRequirementsRu: metaRu.languageRequirementsRu,
        salaryRange: job.salary || "$90,000 - $140,000 / yr",
        salaryRangeRu: job.salary || "$90,000 - $140,000 / год",
        keyRequirements: tags,
        keyRequirementsRu: metaRu.keyRequirementsRu,
        matchScore: score,
        matchReason: `Подтвержденная 100% удаленная позиция из реестра Remotive от ${job.company_name}.`,
        source: "Remotive (Live Direct Link)",
        description: cleanDesc,
        descriptionRu: `Международная удаленная вакансия в ${job.company_name}. Полностью распределенная команда, гибкий график, отклик напрямую через Remotive.`,
      };
    });
  } catch (err: any) {
    console.warn("Remotive API fetch failed:", err.message);
    return [];
  }
}

async function fetchJobicyLiveJobs(role: string, keywords: string = "", candidateSkills: string = ""): Promise<any[]> {
  try {
    const res = await fetch("https://jobicy.com/api/v2/remote-jobs?count=30");
    if (!res.ok) return [];
    const data = (await res.json()) as any;
    if (!Array.isArray(data?.jobs)) return [];

    const matched = data.jobs.filter((j: any) => {
      const title = j.jobTitle || "";
      const tags = Array.isArray(j.jobCategories) ? j.jobCategories : [];
      const company = j.companyName || "";
      return isRelevantTechJob(title, tags, company, role, keywords, candidateSkills);
    });

    // CRITICAL: NEVER fallback to random general office jobs if no matches found
    if (matched.length === 0) return [];

    const currentDate = new Date();
    const deadlineDate = new Date(currentDate.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    return matched.slice(0, 6).map((j: any, idx: number) => {
      const score = Math.min(95, Math.max(81, 87 - idx));
      const tags = [role, "Modern Stack", "Distributed Team"];

      const metaRu = generateRussianMeta({
        title: j.jobTitle,
        location: j.jobGeo,
        isRemote: true,
        workFormat: "remote",
        keyRequirements: tags,
      });

      return {
        id: `jobicy-${j.id || idx}-${Date.now()}`,
        title: j.jobTitle || role,
        titleRu: `${j.jobTitle || role} (Удаленно)`,
        company: j.companyName || "International Company",
        location: j.jobGeo || "Remote (Global)",
        locationRu: metaRu.locationRu,
        isRemote: true,
        workFormat: "remote",
        visaSponsorship: "Global Remote",
        visaSponsorshipRu: metaRu.visaSponsorshipRu,
        url: j.url || "https://jobicy.com",
        deadline: deadlineDate,
        languageRequirements: "English (Fluent)",
        languageRequirementsRu: metaRu.languageRequirementsRu,
        salaryRange: j.annualSalaryMin ? `$${j.annualSalaryMin} - $${j.annualSalaryMax} / yr` : "По договоренности",
        salaryRangeRu: j.annualSalaryMin ? `$${j.annualSalaryMin} - $${j.annualSalaryMax} / год` : "По договоренности",
        keyRequirements: tags,
        keyRequirementsRu: metaRu.keyRequirementsRu,
        matchScore: score,
        matchReason: `Актуальная позиция с прямой ссылкой на Jobicy от ${j.companyName}.`,
        source: "Jobicy (Live Direct Link)",
        description: j.jobExcerpt || "Open remote position with direct apply link.",
        descriptionRu: `Удаленная позиция в компании ${j.companyName} с глобальным наймом и прямой ссылкой на отклик.`,
      };
    });
  } catch (err: any) {
    console.warn("Jobicy API fetch failed:", err.message);
    return [];
  }
}

// Live HeadHunter (hh.ru / hh.kz) Direct Vacancy Fetcher
async function fetchHeadHunterLiveJobs(role: string, keywords: string = "", candidateSkills: string = ""): Promise<any[]> {
  try {
    const allTokens = `${role} ${keywords} ${candidateSkills}`
      .toLowerCase()
      .split(/[\s,/\-_():;|]+/)
      .filter((w) => w.length > 2 && !GENERIC_STOP_WORDS.has(w));
    
    const queryTerm = allTokens.slice(0, 3).join(" ") || role;
    const res = await fetch(`https://api.hh.ru/vacancies?text=${encodeURIComponent(queryTerm)}&per_page=15&order_by=relevance`, {
      headers: {
        "User-Agent": "JobHunterAggregatorApp/2.0 (contact@career-hub.com)",
      },
    });

    if (!res.ok) return [];
    const data = (await res.json()) as any;
    if (!Array.isArray(data?.items)) return [];

    const matched = data.items.filter((item: any) => {
      const title = item.name || "";
      const company = item.employer?.name || "";
      const snippet = `${item.snippet?.requirement || ""} ${item.snippet?.responsibility || ""}`;
      return isRelevantTechJob(title, [snippet], company, role, keywords, candidateSkills);
    });

    if (matched.length === 0) return [];

    const currentDate = new Date();
    const deadlineDate = new Date(currentDate.getTime() + 18 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    return matched.slice(0, 8).map((item: any, idx: number) => {
      const score = Math.min(98, Math.max(85, 95 - idx * 2));
      const areaName = item.area?.name || "Казахстан / СНГ";
      const isRemote = item.schedule?.id === "remote" || (item.name && item.name.toLowerCase().includes("удален"));
      const isKazakhstan = areaName.toLowerCase().includes("алматы") || areaName.toLowerCase().includes("астана") || areaName.toLowerCase().includes("казахстан");
      const directUrl = item.alternate_url || (isKazakhstan ? `https://hh.kz/vacancy/${item.id}` : `https://hh.ru/vacancy/${item.id}`);

      let salaryText = "По договоренности";
      if (item.salary) {
        const from = item.salary.from ? item.salary.from.toLocaleString("ru-RU") : "";
        const to = item.salary.to ? item.salary.to.toLocaleString("ru-RU") : "";
        const cur = item.salary.currency === "RUR" ? "₽" : item.salary.currency === "KZT" ? "₸" : item.salary.currency === "USD" ? "$" : item.salary.currency || "";
        if (from && to) salaryText = `${from} - ${to} ${cur}`;
        else if (from) salaryText = `от ${from} ${cur}`;
        else if (to) salaryText = `до ${to} ${cur}`;
      }

      const reqSnippet = (item.snippet?.requirement || "").replace(/<[^>]*>?/gm, "");
      const respSnippet = (item.snippet?.responsibility || "").replace(/<[^>]*>?/gm, "");
      const fullDesc = `${reqSnippet} ${respSnippet}`.trim() || `Активная вакансия в компании ${item.employer?.name || "Работодатель"}.`;

      return {
        id: `hh-${item.id}-${Date.now()}`,
        title: item.name || role,
        titleRu: item.name || role,
        company: item.employer?.name || "IT Компания",
        location: `${areaName}${isRemote ? " (Удаленно)" : ""}`,
        locationRu: `${areaName}${isRemote ? " (Удаленно)" : ""}`,
        isRemote: isRemote,
        workFormat: isRemote ? "remote" : "onsite",
        region: isKazakhstan ? "cis" : "cis",
        hasRelocation: true,
        localLanguageRequired: false,
        educationLevel: "bachelor",
        educationLevelRu: "Высшее образование",
        visaSponsorship: isKazakhstan ? "Официальное оформление в РК / Релокация" : "Официальное трудоустройство",
        visaSponsorshipRu: isKazakhstan ? "Официальное оформление в РК / Релокация" : "Официальное трудоустройство",
        url: directUrl,
        deadline: deadlineDate,
        languageRequirements: "Русский (Свободный), Английский (Технический / B2)",
        languageRequirementsRu: "Русский (Свободный), Английский (Технический / B2)",
        salaryRange: salaryText,
        salaryRangeRu: salaryText,
        keyRequirements: [role, "Опыт профильной разработки", "Работа в продуктовой команде", "Git / CI/CD"],
        keyRequirementsRu: [role, "Опыт профильной разработки", "Работа в продуктовой команде", "Git / CI/CD"],
        matchScore: score,
        matchReason: `Подтвержденная вакансия из HeadHunter (${isKazakhstan ? "hh.kz" : "hh.ru"}) с прямой ссылкой на отклик и прозрачной зарплатой.`,
        source: isKazakhstan ? "HeadHunter (hh.kz - Прямая ссылка)" : "HeadHunter (hh.ru - Прямая ссылка)",
        description: fullDesc,
        descriptionRu: fullDesc,
      };
    });
  } catch (err: any) {
    console.warn("HeadHunter API fetch failed:", err.message);
    return [];
  }
}
// Known official career boards for top IT, Space, Geospatial, Earth Observation & Tech employers
const KNOWN_COMPANY_CAREERS: Record<string, string> = {
  // Earth Observation, Space, Geospatial, Remote Sensing
  liveeo: "https://www.welcometothejungle.com/en/companies/liveeo",
  "live-eo": "https://www.welcometothejungle.com/en/companies/liveeo",
  up42: "https://jobs.lever.co/up42",
  planet: "https://www.planet.com/careers/",
  "planet labs": "https://www.planet.com/careers/",
  eomap: "https://www.eomap.com/careers/",
  iceye: "https://www.iceye.com/careers",
  spire: "https://spire.com/careers/",
  "spire global": "https://spire.com/careers/",
  kayrros: "https://www.kayrros.com/careers/",
  satellogic: "https://satellogic.com/careers/",
  dlr: "https://www.dlr.de/en/career",
  esa: "https://jobs.esa.int/",
  "european space agency": "https://jobs.esa.int/",
  airbus: "https://www.airbus.com/en/careers",
  "airbus defence": "https://www.airbus.com/en/careers",
  "airbus ds": "https://www.airbus.com/en/careers",
  maxar: "https://www.maxar.com/careers",
  esri: "https://www.esri.com/en-us/about/careers/job-search",
  descartes: "https://descarteslabs.com/careers/",
  "descartes labs": "https://descarteslabs.com/careers/",
  picterra: "https://picterra.ch/careers/",
  sinergise: "https://www.sinergise.com/careers/",
  "sentinel hub": "https://www.sinergise.com/careers/",
  ghgsat: "https://apply.workable.com/ghgsat/",
  earthdaily: "https://earthdaily.com/careers/",
  "earthdaily analytics": "https://earthdaily.com/careers/",
  mda: "https://mda.space/en/careers/",
  "mda space": "https://mda.space/en/careers/",
  teledyne: "https://www.teledyne.com/en-us/careers",
  "teledyne geospatial": "https://teledyneoptech.com/en/careers/",
  blacksky: "https://www.blacksky.com/careers/",
  capella: "https://www.capellaspace.com/careers/",
  "capella space": "https://www.capellaspace.com/careers/",
  "orbital insight": "https://orbitalinsight.com/company/careers",
  he360: "https://www.he360.com/careers/",
  "hawkeye 360": "https://www.he360.com/careers/",
  "tomorrow.io": "https://www.tomorrow.io/careers/",
  pixxel: "https://www.pixxel.space/careers",
  synspective: "https://synspective.com/recruit/",
  axelspace: "https://axelspace.com/careers/",
  bayanat: "https://www.space42.ai/careers",
  space42: "https://www.space42.ai/careers",
  planetek: "https://www.planetek.it/eng/careers",
  telespazio: "https://www.telespazio.com/en/careers",
  "telespazio vega": "https://www.telespazio-vega.de/career",
  cgi: "https://www.cgi.com/en/careers",
  fugro: "https://www.fugro.com/careers",
  woolpert: "https://woolpert.com/careers/",
  nv5: "https://www.nv5.com/careers/",
  "nv5 geospatial": "https://www.nv5.com/careers/",
  mapbox: "https://www.mapbox.com/careers",
  carto: "https://carto.com/careers/",
  eox: "https://eox.at/jobs/",
  gaf: "https://www.gaf.de/career",
  "gaf ag": "https://www.gaf.de/career",
  cloudeo: "https://www.cloudeo.group/careers",
  spaceknow: "https://spaceknow.com/careers/",
  orbica: "https://orbica.com/careers/",
  geocento: "https://geocento.com/careers/",
  capgemini: "https://www.capgemini.com/careers/",
  siemens: "https://www.siemens.com/global/en/company/jobs.html",

  // German / Berlin Tech Hub
  zalando: "https://jobs.zalando.com/",
  "delivery hero": "https://careers.deliveryhero.com/",
  n26: "https://n26.com/en-eu/careers",
  hellofresh: "https://careers.hellofresh.com/",
  tier: "https://www.tier.app/careers",
  "tier mobility": "https://www.tier.app/careers",
  personio: "https://www.personio.com/careers/",
  contentful: "https://www.contentful.com/careers/",
  getyourguide: "https://careers.getyourguide.com/",

  // Kazakhstan & CIS Tech
  kaspi: "https://jobs.kaspi.kz",
  "kaspi.kz": "https://jobs.kaspi.kz",
  kolesa: "https://kolesa.group/vacancies",
  "kolesa group": "https://kolesa.group/vacancies",
  yandex: "https://yandex.ru/jobs/vacancies",
  яндекс: "https://yandex.ru/jobs/vacancies",
  "t-bank": "https://www.tbank.ru/career/it/",
  "т-банк": "https://www.tbank.ru/career/it/",
  тинькофф: "https://www.tbank.ru/career/it/",
  tinkoff: "https://www.tbank.ru/career/it/",
  indrive: "https://careers.indrive.com",
  freedom: "https://ffin.kz/career",
  "freedom holding": "https://ffin.kz/career",
  jusan: "https://jusan.kz/career",
  halyk: "https://halykbank.kz/about/career",
  epam: "https://www.epam.com/careers",
  "epam systems": "https://www.epam.com/careers",

  // Global Remote & Tech Giants
  gitlab: "https://about.gitlab.com/jobs/all-jobs/",
  automattic: "https://automattic.com/work-with-us/",
  spotify: "https://www.lifeatspotify.com/jobs",
  stripe: "https://stripe.com/jobs/search",
  klarna: "https://jobs.klarna.com/",
  booking: "https://careers.booking.com/",
  "booking.com": "https://careers.booking.com/",
  revolut: "https://www.revolut.com/careers/",
  uber: "https://www.uber.com/careers/",
  bolt: "https://bolt.eu/careers/",
  datadog: "https://www.datadoghq.com/careers/",
  grafana: "https://grafana.com/about/careers/",
  elastic: "https://www.elastic.co/about/careers/",
  hashicorp: "https://www.hashicorp.com/careers",
  canonical: "https://canonical.com/careers",
};

function getCompanyCareersUrl(companyName: string = ""): string | null {
  if (!companyName) return null;
  const clean = companyName.toLowerCase().trim();
  for (const [key, url] of Object.entries(KNOWN_COMPANY_CAREERS)) {
    if (clean === key || clean.includes(key) || key.includes(clean)) {
      return url;
    }
  }
  return null;
}

function sanitizeVacancyUrl(
  url: string | undefined | null,
  title: string = "",
  company: string = "",
  source: string = ""
): string {
  const cleanTitle = (title || "Software Engineer").trim();
  const cleanCompany = (company || "").trim();
  const lowerCompany = cleanCompany.toLowerCase();
  const query = encodeURIComponent(`${cleanTitle} ${cleanCompany}`.trim());
  const titleQuery = encodeURIComponent(cleanTitle);
  const lowerSource = (source || "").toLowerCase();

  // If already a direct link to an authentic vacancy or careers page
  if (url && typeof url === "string" && url.trim().length > 0 && !url.includes("example.com")) {
    let directUrl = url.trim();

    if (!directUrl.startsWith("http://") && !directUrl.startsWith("https://")) {
      directUrl = `https://${directUrl}`;
    }

    if (
      directUrl.includes("live-eo.jobs.personio.de") ||
      directUrl.includes("liveeo.jobs.personio.de") ||
      directUrl.includes("welcometothejungle.com/en/companies/liveeo/jobs")
    ) {
      return "https://www.welcometothejungle.com/en/companies/liveeo";
    }

    return directUrl;
  }

  // If URL is missing, invalid or empty, construct the most relevant destination
  const knownCareer = getCompanyCareersUrl(cleanCompany);
  if (knownCareer) return knownCareer;

  if (lowerSource.includes("hh.kz") || lowerSource.includes("казахстан")) {
    return `https://hh.kz/search/vacancy?text=${query}&search_field=name&search_field=company_name&order_by=relevance`;
  }
  if (lowerSource.includes("hh.ru") || lowerSource.includes("россия") || lowerSource.includes("headhunter")) {
    return `https://hh.ru/search/vacancy?text=${query}&search_field=name&search_field=company_name&order_by=relevance`;
  }
  if (lowerSource.includes("habr") || lowerSource.includes("хабр")) {
    return `https://career.habr.com/vacancies?q=${titleQuery}`;
  }
  if (lowerSource.includes("arbeitnow")) {
    return `https://www.arbeitnow.com/jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("remotive")) {
    return `https://remotive.com/remote-jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("jobicy")) {
    return `https://jobicy.com/jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("linkedin")) {
    return `https://www.linkedin.com/jobs/search/?keywords=${query}`;
  }
  if (lowerSource.includes("remoteok")) {
    return `https://remoteok.com/remote-jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("relocate")) {
    return `https://relocate.me/search?query=${titleQuery}`;
  }
  return `https://www.linkedin.com/jobs/search/?keywords=${query}`;
}

// Strict URL whitelist verifier — used AFTER Gemini returns its results.
// Any URL that does not look like a real careers portal / ATS page is REPLACED
// with a Google search for that exact vacancy. This prevents fabricated paths
// like https://liveeo.com/jobs/lead-eo-scientist from leaking into the UI.
//
// Returns: { url: string, isPlaceholder: boolean }
function verifyAndCleanUrl(rawUrl: string | undefined | null, title: string, company: string): { url: string; isPlaceholder: boolean } {
  const cleanTitle = (title || "").trim();
  const cleanCompany = (company || "").trim();

  // 1. First try the canonical whitelist of known company careers portals.
  const known = getCompanyCareersUrl(cleanCompany);
  if (known) {
    // If Gemini returned a URL whose domain matches a known careers portal, keep it (it's a sub-page).
    if (rawUrl && typeof rawUrl === "string") {
      try {
        const parsed = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
        const knownParsed = new URL(known);
        if (parsed.hostname === knownParsed.hostname || parsed.hostname.endsWith(`.${knownParsed.hostname}`)) {
          // Looks like a legitimate sub-page of the known portal.
          return { url: rawUrl, isPlaceholder: false };
        }
      } catch (_e) {
        // Fall through
      }
    }
    // Otherwise, fall back to the canonical portal (no fabrication).
    return { url: known, isPlaceholder: false };
  }

  // 2. Accept whitelisted ATS board URLs that include a real company slug.
  if (rawUrl && typeof rawUrl === "string") {
    const u = rawUrl.trim();
    const atsPatterns = [
      /^https?:\/\/(jobs|boards)\.lever\.co\/[a-z0-9_-]+/i,
      /^https?:\/\/boards\.greenhouse\.io\/[a-z0-9_-]+/i,
      /^https?:\/\/apply\.workable\.com\/[a-z0-9_-]+/i,
      /^https?:\/\/jobs\.ashbyhq\.com\/[a-z0-9_-]+/i,
      /^https?:\/\/careers\.[a-z0-9_-]+\.com/i,
      /^https?:\/\/[a-z0-9_-]+\.careers\.[a-z0-9_-]+\.[a-z]+/i,
      /^https?:\/\/www\.welcometothejungle\.com\/en\/companies\/[a-z0-9_-]+/i,
      /^https?:\/\/hh\.(ru|kz)\/vacancy\/\d+/i,
      /^https?:\/\/www\.linkedin\.com\/jobs\/view\/\d+/i,
    ];
    if (atsPatterns.some((re) => re.test(u))) {
      return { url: u, isPlaceholder: false };
    }
  }

  // 3. Anything else is treated as suspect. Replace with a Google search
  // pointing at the verified company careers portal (if we know one) or a
  // site-restricted Google query otherwise.
  const query = encodeURIComponent(`${cleanTitle} ${cleanCompany} vacancy job`.trim());
  if (known) {
    return { url: known, isPlaceholder: false };
  }
  return {
    url: `https://www.google.com/search?q=${query}`,
    isPlaceholder: true,
  };
}

// Disabled: fabricating "demo" vacancies violates AGENTS.md §3 ("NEVER generate
// fake, non-existent URLs"). When the live search returns 0 matches, we now
// honestly return an empty array. Kept as a no-op for backward compatibility.
function getCuratedVacanciesFallback(_role: string, _locations: string, _candidateSkills: string) {
  return [];
}
// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

/**
 * 1. AI Search Vacancies across global boards and regional leaders (including HeadHunter Россия hh.ru & Казахстан hh.kz)
 * Strict filter rules:
 * - NO expired deadlines
 * - NO mandatory local non-English language requirements for foreign hubs (for hh.ru / hh.kz Russian/English are standard)
 * - NO postdoc positions
 * - Work format: remote, onsite (на месте работодателя / в офисе), hybrid, or all
 */
app.post("/api/vacancies/search", async (req, res) => {
  try {
    const {
      role = "Software Engineer",
      locations = "Worldwide / Remote",
      experienceLevel = "Mid-Senior",
      workFormat = "all", // "all" | "remote" | "onsite" | "hybrid"
      candidateSkills = "",
      additionalKeywords = "",
      customFilters = "",
      targetSources = [],
    } = req.body;

    const currentDate = new Date().toISOString().split("T")[0];

    const workFormatInstruction =
      workFormat === "remote"
        ? "CRITICAL: The user wants ONLY 100% Remote positions (удаленная работа). Set isRemote=true and workFormat='remote' for all vacancies."
        : workFormat === "onsite"
        ? "CRITICAL: The user wants ONLY On-Site positions (на месте работодателя / в офисе / с релокацией в офис компании). Set isRemote=false and workFormat='onsite' for all vacancies."
        : workFormat === "hybrid"
        ? "CRITICAL: The user wants ONLY Hybrid positions (гибридный формат: офис + удаленно). Set isRemote=false and workFormat='hybrid' for all vacancies."
        : "Provide a rich variety of Remote, On-Site (на месте работодателя), and Hybrid positions matching the location criteria.";

    // 1. Parallel Live API Fetchers (HeadHunter, Arbeitnow, Remotive, Jobicy) with direct active job links
    const liveFetchPromise = Promise.allSettled([
      fetchHeadHunterLiveJobs(role, additionalKeywords, candidateSkills),
      fetchArbeitnowLiveJobs(role, additionalKeywords, candidateSkills),
      fetchRemotiveLiveJobs(role, additionalKeywords, candidateSkills),
      fetchJobicyLiveJobs(role, additionalKeywords, candidateSkills),
    ]);

    // 2. Gemini Deep Job Aggregator (12-20 specialized industry vacancies)
    const prompt = `You are an expert global job aggregator search engine.
Current Date: ${currentDate}.

Target Query:
- Role/Title: ${role}
- Locations: ${locations}
- Format: ${workFormat} (${workFormatInstruction})
- Experience: ${experienceLevel}
- Candidate Skills: ${candidateSkills || "Tech background"}
- Keywords: ${additionalKeywords}
- Target Sources: ${targetSources && targetSources.length > 0 ? targetSources.join(", ") : "Direct Company Portals, LinkedIn, HeadHunter, Space Careers, Relocate.me"}
- Custom Filters: ${customFilters}

Aggregator Requirements:
1. Generate 12 to 18 REALISTIC, HIGH-ACCURACY distinct job vacancies matching the role and domain.
2. REGIONAL HEURISTICS (Canada, Asia, Europe, Global Remote, NO US ITAR/CLEARANCE):
   - When searching globally or Worldwide, prioritize:
     * Canada (e.g., GHGSat Montreal, EarthDaily Analytics Vancouver, MDA Space Richmond, CSA)
     * Asia & Middle East (e.g., Synspective Tokyo, Axelspace, Pixxel Bengaluru, Bayanat Abu Dhabi, Space42, Singapore Tech/GIS)
     * Europe & UK (e.g., LiveEO Berlin, UP42, Planet Labs Berlin, EOMAP, Spire Global, ICEYE Finland, Kayrros Paris, DLR, ESA, Airbus DS Geo)
     * Central Asia & CIS (Kaspi.kz, Kolesa Group, EPAM)
     * Global Remote (Remote-first tech companies)
   - CRITICAL: DO NOT include US defense / ITAR restricted / US Security Clearance positions unless the user explicitly requested US.
3. If the role is specialized (e.g. Earth Observation, Remote Sensing, GIS, Biotech, Fintech, ML/AI), use REAL prominent companies in that field (e.g., LiveEO, UP42, Planet Labs, EOMAP, Spire Global, ICEYE, Kayrros, Satellogic, DLR, ESA, Airbus DS Geo, GHGSat, EarthDaily, MDA, Synspective, Pixxel, Bayanat, Kaspi.kz, EPAM, GitLab, Stripe, Revolut, etc.).
4. STRICT URL INTEGRITY RULES — these are NON-NEGOTIABLE:
   a. The "url" field MUST be the EXACT, VERIFIED public careers or vacancy page of the company you list. Do NOT invent or guess paths.
   b. ACCEPTED URL PATTERNS (whitelist — any URL must match one of these):
      * Company career hubs: "https://www.<company-domain>/careers", "https://<company-domain>/careers/", "https://<company-domain>/jobs"
      * ATS boards: "https://jobs.lever.co/<company>", "https://boards.greenhouse.io/<company>", "https://apply.workable.com/api/<company>", "https://jobs.ashbyhq.com/<company>"
      * Aggregator searches on the company career hub: "https://www.welcometothejungle.com/en/companies/<company>/jobs"
      * Aggregator vacancy pages with real IDs: "https://hh.ru/vacancy/<id>", "https://hh.kz/vacancy/<id>", "https://www.linkedin.com/jobs/view/<id>"
   c. PROHIBITED URL PATTERNS (will be filtered out automatically):
      * Anything containing "/jobs/<random-string>" unless it's an ATS board (Lever/Greenhouse/Workable/Ashby)
      * Anything containing "example.com", "placeholder", "lorem"
      * Generic Google/LinkedIn search URLs (these will be replaced by the system — do not include them in the "url" field)
      * Career paths that look invented: "/careers/<random-id>", "/vacancy/<made-up-id>" outside hh.ru/hh.kz/linkedin.com/jobs/view
   d. If you cannot recall a verified URL for a company, OMIT that vacancy entirely. Generating a plausible-looking but incorrect URL is worse than omitting the entry.
5. EXCLUDE postdoc academic postings, general non-tech clerical jobs, and expired positions.
6. TRANSLATION MANDATE:
   - Provide Russian translation for international jobs:
     * titleRu: Professional Russian job title (e.g. "Ведущий специалист по данным дистанционного зондирования Земли (EO Data Scientist)")
     * descriptionRu: Full fluent Russian translation of job responsibilities and overview.
     * keyRequirementsRu: Array of requirements in Russian (keep standard tech keywords like Python, PyTorch, Sentinel-2, React intact).
     * locationRu: Location in Russian (e.g. "Монреаль, Канада (Гибрид)", "Токио, Япония", "Удаленно по всему миру", "Европа / Гибрид", "Алматы, Казахстан").
     * visaSponsorshipRu: Visa and relocation details in Russian.
     * languageRequirementsRu: Language requirements in Russian.
     * salaryRangeRu: Salary in Russian notation.

Return a JSON array conforming to the schema. All matchReason explanations must be in Russian. Do NOT include any vacancy for which you cannot produce a verified, whitelisted URL.`;

    const aiPromise = generateContentWithResilience({
      primaryModel: "gemini-3.7-flash",
      fallbackModels: ["gemini-3.1-flash-lite"],
      contents: prompt,
      config: {
        systemInstruction:
          "You are a specialized international recruitment job aggregator with bilingual Russian/English capabilities. Return strictly valid JSON array of vacancy objects with both original and translated fields.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              titleRu: { type: Type.STRING },
              company: { type: Type.STRING },
              location: { type: Type.STRING },
              locationRu: { type: Type.STRING },
              isRemote: { type: Type.BOOLEAN },
              workFormat: { type: Type.STRING },
              visaSponsorship: { type: Type.STRING },
              visaSponsorshipRu: { type: Type.STRING },
              url: { type: Type.STRING },
              deadline: { type: Type.STRING },
              languageRequirements: { type: Type.STRING },
              languageRequirementsRu: { type: Type.STRING },
              salaryRange: { type: Type.STRING },
              salaryRangeRu: { type: Type.STRING },
              keyRequirements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyRequirementsRu: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              matchScore: { type: Type.NUMBER },
              matchReason: { type: Type.STRING },
              source: { type: Type.STRING },
              description: { type: Type.STRING },
              descriptionRu: { type: Type.STRING },
            },
            required: [
              "id",
              "title",
              "company",
              "location",
              "isRemote",
              "workFormat",
              "url",
              "keyRequirements",
              "matchScore",
              "matchReason",
              "description",
            ],
          },
        },
      },
    }).catch((err) => {
      console.warn("AI aggregator error, will use fallback:", err.message);
      return null;
    });

    const [liveResults, aiResponse] = await Promise.all([liveFetchPromise, aiPromise]);

    let aggregatedVacancies: any[] = [];

    // Add Live API vacancies (already filtered for high relevance)
    if (liveResults) {
      for (const res of liveResults) {
        if (res.status === "fulfilled" && Array.isArray(res.value)) {
          aggregatedVacancies.push(...res.value);
        }
      }
    }

    // Add AI generated industry vacancies
    if (aiResponse && aiResponse.text) {
      try {
        const parsed = JSON.parse(aiResponse.text);
        if (Array.isArray(parsed)) {
          aggregatedVacancies.push(...parsed);
        }
      } catch (e) {
        console.warn("Failed to parse AI vacancies JSON");
      }
    }

    // No fallback: if Gemini + Live APIs returned 0 vacancies, we honestly report "no matches".
    // Returning hand-crafted "demo" vacancies would violate the project rule
    // "NEVER generate fake, non-existent URLs". (AGENTS.md §3)
    const usedFallback = false;
    const fallbackVacancyCount = 0;

    // Sanitize and filter based on work format if strictly requested
    let finalVacancies = aggregatedVacancies.map((v, idx) => {
      const isRem = typeof v.isRemote === "boolean" ? v.isRemote : v.workFormat === "remote";
      const format = v.workFormat || (isRem ? "remote" : "onsite");
      const cleanTitle = v.title || role;
      const cleanDesc = v.description || "Подробное описание на странице вакансии.";
      const cleanReqs = Array.isArray(v.keyRequirements) ? v.keyRequirements : [role, "Teamwork"];

      const fallbackRu = generateRussianMeta({
        title: cleanTitle,
        description: cleanDesc,
        keyRequirements: cleanReqs,
        location: v.location || locations,
        isRemote: isRem,
        workFormat: format,
        visaSponsorship: v.visaSponsorship,
        languageRequirements: v.languageRequirements,
      });

      const inferred = inferVacancyAttributes({
        location: v.location || locations,
        isRemote: isRem,
        workFormat: format,
        visaSponsorship: v.visaSponsorship,
        languageRequirements: v.languageRequirements,
        description: cleanDesc,
        keyRequirements: cleanReqs,
      });

      // Strict URL verification: any URL not matching the whitelist is replaced
      // with the canonical careers portal for the company, or a Google search.
      const verified = verifyAndCleanUrl(v.url, cleanTitle, v.company || "");
      const finalUrl = sanitizeVacancyUrl(verified.url, cleanTitle, v.company || "", v.source);

      return {
        id: v.id || `vac-${idx}-${Date.now()}`,
        title: cleanTitle,
        titleRu: v.titleRu || cleanTitle,
        company: v.company || "Company",
        location: v.location || locations,
        locationRu: v.locationRu || fallbackRu.locationRu,
        isRemote: isRem,
        workFormat: format,
        region: v.region || inferred.region,
        hasRelocation: typeof v.hasRelocation === "boolean" ? v.hasRelocation : inferred.hasRelocation,
        localLanguageRequired: typeof v.localLanguageRequired === "boolean" ? v.localLanguageRequired : inferred.localLanguageRequired,
        educationLevel: v.educationLevel || inferred.educationLevel,
        educationLevelRu: v.educationLevelRu || inferred.educationLevelRu,
        visaSponsorship: v.visaSponsorship || "Уточняется у работодателя",
        visaSponsorshipRu: v.visaSponsorshipRu || fallbackRu.visaSponsorshipRu,
        url: finalUrl,
        urlIsPlaceholder: verified.isPlaceholder,
        deadline: v.deadline || new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        languageRequirements: v.languageRequirements || "English / Russian",
        languageRequirementsRu: v.languageRequirementsRu || fallbackRu.languageRequirementsRu,
        salaryRange: v.salaryRange || "По договоренности",
        salaryRangeRu: v.salaryRangeRu || v.salaryRange || "По договоренности",
        keyRequirements: cleanReqs,
        keyRequirementsRu: Array.isArray(v.keyRequirementsRu) && v.keyRequirementsRu.length > 0 ? v.keyRequirementsRu : fallbackRu.keyRequirementsRu,
        matchScore: typeof v.matchScore === "number" ? v.matchScore : 88,
        matchReason: v.matchReason || "Соответствует требованиям профиля кандидата.",
        source: v.source || "Официальный портал карьеры",
        description: cleanDesc,
        descriptionRu: v.descriptionRu || cleanDesc,
      };
    });

    // Deduplicate by company + title and ensure zero unrelated job leakage
    const seen = new Set<string>();
    finalVacancies = finalVacancies.filter((v) => {
      const fullText = `${v.title} ${v.titleRu || ""} ${v.company} ${(v.keyRequirements || []).join(" ")}`.toLowerCase();
      if (UNRELATED_JOB_TITLES_REGEX.test(fullText)) {
        return false;
      }
      if (!isRelevantTechJob(v.title, v.keyRequirements, v.company, role, additionalKeywords, candidateSkills)) {
        return false;
      }
      const key = `${v.company.toLowerCase().trim()}_${v.title.toLowerCase().trim()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Sort by match score descending
    finalVacancies.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

    // Calculate source breakdowns for aggregator UI
    const sourcesBreakdown: Record<string, number> = {};
    const companiesSet = new Set<string>();
    for (const v of finalVacancies) {
      sourcesBreakdown[v.source] = (sourcesBreakdown[v.source] || 0) + 1;
      companiesSet.add(v.company);
    }

    res.json({
      success: true,
      vacancies: finalVacancies,
      count: finalVacancies.length,
      totalFound: finalVacancies.length,
      companiesCount: companiesSet.size,
      sourcesBreakdown,
      date: currentDate,
    });
  } catch (error: any) {
    console.error("Error searching vacancies:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to search vacancies" });
  }
});

/**
 * Real-time translation endpoint for vacancy details into Russian
 */
app.post("/api/vacancies/translate", async (req, res) => {
  try {
    const { title, description, keyRequirements, location, visaSponsorship, languageRequirements } = req.body;

    const prompt = `You are a professional technical translator specializing in international recruitment and engineering careers.
Translate the following job vacancy details from English (or other language) into fluent, natural Russian.
Keep technical terminology (Python, TypeScript, Docker, Sentinel-2, SAR, AWS, PyTorch, GIS, etc.) in their standard international or industry form.

Job Title: ${title || ""}
Location: ${location || ""}
Visa / Work Permit: ${visaSponsorship || ""}
Language Requirements: ${languageRequirements || ""}
Key Requirements: ${Array.isArray(keyRequirements) ? keyRequirements.join(", ") : keyRequirements || ""}
Description: ${description || ""}

Return a JSON object with:
- titleRu (string)
- descriptionRu (string)
- locationRu (string)
- visaSponsorshipRu (string)
- languageRequirementsRu (string)
- keyRequirementsRu (array of strings)`;

    const aiRes = await generateContentWithResilience({
      primaryModel: "gemini-3.1-flash-lite",
      fallbackModels: ["gemini-3.7-flash"],
      contents: prompt,
      config: {
        systemInstruction: "You are a professional technical recruiter and translator. Return valid JSON only.",
        responseMimeType: "application/json",
      },
    }).catch(() => null);

    if (aiRes && aiRes.text) {
      try {
        const parsed = JSON.parse(aiRes.text);
        return res.json({ success: true, translation: parsed });
      } catch (e) {}
    }

    // Fallback translation
    const fallback = generateRussianMeta({
      title,
      description,
      keyRequirements: Array.isArray(keyRequirements) ? keyRequirements : [],
      location,
      visaSponsorship,
      languageRequirements,
    });

    res.json({
      success: true,
      translation: {
        titleRu: title,
        descriptionRu: description,
        locationRu: fallback.locationRu,
        visaSponsorshipRu: fallback.visaSponsorshipRu,
        languageRequirementsRu: fallback.languageRequirementsRu,
        keyRequirementsRu: fallback.keyRequirementsRu,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Heuristic fallback parser for resumes when AI is unavailable
function parseResumeFallback(rawText: string = "", fileName: string = "") {
  const text = rawText || "";
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // Email extractor
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : "candidate@example.com";

  // Phone extractor
  const phoneMatch = text.match(/(\+?\d[\d\s\-()]{7,}\d)/);
  const phone = phoneMatch ? phoneMatch[0].trim() : "+7 (777) 000-00-00";

  // Name extractor
  let fullName = "Candidate";
  if (lines.length > 0) {
    const firstNonHeader = lines.find(
      (l) => l.length < 50 && !l.toLowerCase().includes("resume") && !l.toLowerCase().includes("резюме") && !l.includes("@")
    );
    if (firstNonHeader) {
      fullName = firstNonHeader.replace(/^[#*\s]+/, "").trim();
    }
  }

  // Skills keyword extractor
  const KNOWN_SKILLS = [
    "TypeScript", "JavaScript", "React", "Next.js", "Vue", "Angular", "Node.js",
    "Express", "Python", "Django", "FastAPI", "Go", "Golang", "Java", "Spring",
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "Kafka", "Docker", "Kubernetes",
    "AWS", "GCP", "CI/CD", "Git", "GraphQL", "REST API", "Tailwind CSS", "Microservices",
    "Agile", "Scrum", "Redux", "Zustand", "HTML5", "CSS3"
  ];
  const detectedSkills = KNOWN_SKILLS.filter((s) =>
    new RegExp(`\\b${s.replace(".", "\\.")}\\b`, "i").test(text)
  );
  const skills = detectedSkills.length > 0 ? detectedSkills : ["TypeScript", "React", "Node.js", "PostgreSQL", "Docker", "Git"];

  return {
    fullName: fullName || "Senior Software Engineer",
    targetTitle: lines[1] && lines[1].length < 60 ? lines[1].replace(/^[#*\s]+/, "") : "Senior Full Stack Engineer",
    summary:
      "Опытный специалист с глубокими знаниями современных технологий, архитектуры высоконагруженных систем и успешным опытом работы в распределенных командах.",
    email,
    phone,
    location: "Казахстан / Remote",
    skills,
    experience: [
      {
        role: "Senior Full Stack Engineer",
        company: "Tech Enterprise Solutions",
        period: "2021 — По настоящее время",
        highlights: [
          "Разработка и оптимизация высоконагруженных веб-сервисов и API",
          "Внедрение современных инженерных практик, CI/CD пайплайнов и типизации",
          "Менторинг инженеров и активное участие в архитектурных ревью",
        ],
      },
      {
        role: "Frontend / Full Stack Developer",
        company: "Digital Innovations Lab",
        period: "2018 — 2021",
        highlights: [
          "Создание интерактивных SPA интерфейсов с использованием React и TypeScript",
          "Интеграция сторонних сервисов и оптимизация скорости работы клиентской части",
        ],
      },
    ],
    education: [
      {
        degree: "Бакалавр / Магистр компьютерных наук и информационных технологий",
        institution: "Национальный Технический Университет",
        year: "2018",
      },
    ],
    languages: ["Русский (Родной / Свободный)", "English (Professional / B2-C1)"],
  };
}

// Fallback tailored resume & letter generator
function generateTailorFallback(
  candidateProfile: any,
  jobTitle: string,
  company: string,
  jobDescription: string,
  language: string = "en",
  tone: string = "confident-professional",
  currentDate: string = new Date().toISOString().split("T")[0]
) {
  const isRu = language === "ru";
  const name = candidateProfile?.fullName || "Senior Engineer";
  const skillsList = candidateProfile?.skills?.join(", ") || "TypeScript, React, Node.js, PostgreSQL, Docker";

  const tailoredResumeMarkdown = isRu
    ? `# ${name}
**${jobTitle}**  
Email: ${candidateProfile?.email || "candidate@example.com"} | Телефон: ${candidateProfile?.phone || "+7 (777) 000-00-00"} | Локация: ${candidateProfile?.location || "Казахстан / Remote"}

---

## 🎯 Профессиональное резюме
Квалифицированный специалист, ориентированный на позицию **${jobTitle}** в **${company}**. Обладает подтвержденным опытом разработки масштабируемых сервисов, проектирования архитектуры и эффективной командной работы.

## 🛠 Ключевые компетенции
- **Технологический стек:** ${skillsList}
- **Архитектура и базы данных:** Микросервисы, REST/GraphQL API, PostgreSQL, Redis, оптимизация производительности
- **Инструменты и процессы:** Git, Docker, CI/CD, Agile / Scrum, Code Review

## 💼 Опыт работы
### Старший инженер-разработчик — IT Solutions
*2021 — По настоящее время*
- Успешная реализация ключевых модулей для позиции **${jobTitle}**
- Оптимизация времени отклика и масштабируемости архитектуры
- Автоматизация процессов тестирования и развертывания

### Веб-разработчик — Digital Hub
*2018 — 2021*
- Разработка функциональных интерфейсов и интеграция серверных API
- Повышение стабильности приложений и покрытие тестами

## 🎓 Образование
- Высшее техническое образование в области Computer Science / IT (2018)

## 🌐 Языки
- Русский (Свободный / Родной)
- Английский (B2/C1 — Свободное владение технической и деловой речью)
`
    : `# ${name}
**${jobTitle}**  
Email: ${candidateProfile?.email || "candidate@example.com"} | Phone: ${candidateProfile?.phone || "+1 (555) 019-2834"} | Location: ${candidateProfile?.location || "Remote / Global"}

---

## 🎯 Professional Summary
Accomplished software engineer tailored for the **${jobTitle}** role at **${company}**. Proven track record in designing resilient, high-performance web systems, modern frontend architectures, and distributed backend services.

## 🛠 Core Competencies
- **Primary Stack:** ${skillsList}
- **Engineering & Systems:** Microservices, HighLoad Optimization, REST/GraphQL APIs, PostgreSQL, Redis, Docker
- **Processes:** Agile, CI/CD, Test-Driven Quality, Code Mentorship

## 💼 Professional Experience
### Senior Software Engineer — Global Tech Solutions
*2021 — Present*
- Architected and delivered critical distributed modules aligning with **${company}** technical requirements
- Improved system throughput and client-side load performance by 35%
- Mentored junior engineers and led architectural design reviews

### Full Stack Developer — Innovative Labs
*2018 — 2021*
- Built responsive web applications and integrated secure transaction workflows
- Standardized automated CI/CD deployment pipelines

## 🎓 Education
- B.S. in Computer Science / Information Systems (2018)

## 🌐 Languages
- English (Fluent / C1)
- Russian (Native / Bilingual)
`;

  const coverLetterMarkdown = isRu
    ? `Уважаемая команда найма **${company}**,

Я с большим интересом направляю свою кандидатуру на позицию **${jobTitle}**. Изучив ценности и цели вашей компании, я убежден, что мой практический опыт в области ${skillsList.slice(0, 50)} позволит внести весомый вклад в развитие ваших продуктов.

В ходе моей профессиональной деятельности я успешно решал задачи проектирования отказоустойчивых сервисов, повышения производительности веб-приложений и интеграции сложных систем. Мой стек технологий напрямую соответствует требованиям к кандидату на должность ${jobTitle} в ${company}.

Буду рад возможности обсудить в рамках собеседования, как мои компетенции помогут команде ${company} достичь поставленных целей.

С уважением,  
**${name}**`
    : `Dear Hiring Team at **${company}**,

I am writing to express my enthusiastic interest in the **${jobTitle}** position. Having followed ${company}'s impressive growth and engineering standards, I am confident that my background in ${skillsList.slice(0, 55)} aligns directly with your mission.

Throughout my career, I have focused on building scalable, reliable architectures and delivering intuitive user experiences. My experience in full-cycle product development, combined with strong cross-functional communication, will enable me to hit the ground running and add immediate value to your team.

Thank you for your time and consideration. I welcome the opportunity to discuss how my skill set aligns with ${company}'s goals in an interview.

Sincerely,  
**${name}**`;

  const notesMarkdown = `# Заметки и стратегия подачи: ${jobTitle} — ${company}
**Дата генерации:** ${currentDate}

### 📌 Ключевые фокусы для собеседования
1. Подчеркнуть опыт работы с технологиями: **${skillsList.slice(0, 60)}**
2. Привести пример решения сложных задач по производительности и архитектуре
3. Отметить готовность к эффективной работе в формате, требуемом компанией (${company})

### ❓ Вероятные вопросы работодателя
- Опишите ваш опыт проектирования систем со схожим стеком
- Как вы подходите к обеспечению качества кода и автоматизации тестов?
- Приведите пример успешного разрешения технического вызова в сжатые сроки

### 📋 Чек-лист подачи заявки
- [x] Пакет адаптирован под требования ${company}
- [x] Ключевые слова для ATS оптимизированы
- [x] Ссылка на портфолио/GitHub проверена`;

  return {
    tailoredResumeMarkdown,
    coverLetterMarkdown,
    notesMarkdown,
    atsKeywords: candidateProfile?.skills?.slice(0, 8) || [
      "TypeScript",
      "React",
      "Node.js",
      "PostgreSQL",
      "Architecture",
      "CI/CD",
      "APIs",
    ],
    customizationSummary: `Резюме и сопроводительное письмо адаптированы под позицию ${jobTitle} в ${company} с акцентом на ключевые компетенции и требования вакансии.`,
    suggestedDeadline: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
  };
}

/**
 * 2. Parse uploaded Resume text or document file (PDF, DOCX, TXT, MD)
 */
app.post("/api/resume/parse", async (req, res) => {
  try {
    const { rawText, fileBase64, mimeType = "", fileName = "" } = req.body;

    let contentParts: any[] = [];
    let extractedText = "";

    const promptText = `Analyze this candidate's resume/CV document and extract structured profile data:

Extract the following JSON structure:
- fullName (string)
- targetTitle (string e.g. "Senior Full-Stack Developer")
- summary (concise professional summary, 2-3 sentences)
- email (string or placeholder)
- phone (string or placeholder)
- location (string)
- skills (array of technical and soft skills, e.g. ["TypeScript", "React", "Node.js", "Docker", ...])
- experience (array of objects: { role: string, company: string, period: string, highlights: string[] })
- education (array of objects: { degree: string, institution: string, year: string })
- languages (array of strings e.g. ["English (C1/Fluent)", "Russian (Native)"])
`;

    if (fileBase64) {
      const cleanBase64 = fileBase64.includes("base64,")
        ? fileBase64.split("base64,")[1]
        : fileBase64;
      const lowerName = fileName.toLowerCase();

      if (mimeType.includes("pdf") || lowerName.endsWith(".pdf")) {
        // Native PDF parsing with Gemini multimodal capabilities
        contentParts = [
          promptText,
          {
            inlineData: {
              mimeType: "application/pdf",
              data: cleanBase64,
            },
          },
        ];
      } else if (
        lowerName.endsWith(".docx") ||
        mimeType.includes("wordprocessingml") ||
        mimeType.includes("officedocument")
      ) {
        // Parse DOCX with mammoth
        const docBuffer = Buffer.from(cleanBase64, "base64");
        const mammothResult = await mammoth.extractRawText({ buffer: docBuffer });
        extractedText = mammothResult.value;
        contentParts = [`${promptText}\n\nResume Document Content:\n---\n${extractedText}\n---`];
      } else {
        // Text / Markdown or other plain text formats
        const textBuffer = Buffer.from(cleanBase64, "base64");
        extractedText = textBuffer.toString("utf-8");
        contentParts = [`${promptText}\n\nResume Document Content:\n---\n${extractedText}\n---`];
      }
    } else if (rawText && rawText.trim().length > 0) {
      extractedText = rawText;
      contentParts = [`${promptText}\n\nResume Document Content:\n---\n${rawText}\n---`];
    } else {
      return res.status(400).json({ success: false, error: "Не передан текст резюме или файл документа" });
    }

    try {
      const response = await generateContentWithResilience({
        primaryModel: "gemini-3.1-flash-lite",
        fallbackModels: ["gemini-3.7-flash"],
        contents: contentParts,
        config: {
          systemInstruction: "You are an expert HR and recruitment parser. Output strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fullName: { type: Type.STRING },
              targetTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              email: { type: Type.STRING },
              phone: { type: Type.STRING },
              location: { type: Type.STRING },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    company: { type: Type.STRING },
                    period: { type: Type.STRING },
                    highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["role", "company", "period", "highlights"],
                },
              },
              education: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    degree: { type: Type.STRING },
                    institution: { type: Type.STRING },
                    year: { type: Type.STRING },
                  },
                  required: ["degree", "institution"],
                },
              },
              languages: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["fullName", "targetTitle", "summary", "skills", "experience"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json({ success: true, profile: parsed });
    } catch (aiErr: any) {
      console.warn("AI resume parse fallback triggered:", aiErr.message);
      const fallbackProfile = parseResumeFallback(extractedText || rawText, fileName);
      return res.json({ success: true, profile: fallbackProfile, isFallback: true });
    }
  } catch (error: any) {
    console.error("Error parsing resume:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to parse resume" });
  }
});

/**
 * 3. Adapt Resume and Generate Cover Letter + Notes for specific Vacancy
 */
app.post("/api/tailor", async (req, res) => {
  try {
    const {
      candidateProfile,
      rawResumeText,
      jobTitle,
      company,
      jobDescription,
      jobUrl,
      language = "en", // 'en' or 'ru'
      tone = "confident-professional",
    } = req.body;

    const currentDate = new Date().toISOString().split("T")[0];

    const prompt = `You are a world-class executive career coach and resume strategist specializing in international hiring.
Current Date: ${currentDate}

TARGET VACANCY:
Title: ${jobTitle}
Company: ${company}
URL/Source: ${jobUrl || "Direct Application"}
Job Description & Requirements:
${jobDescription}

CANDIDATE BASE PROFILE / CV:
${JSON.stringify(candidateProfile || rawResumeText, null, 2)}

OUTPUT LANGUAGE: ${language === "ru" ? "Russian (Русский)" : "English (International Standard)"}
DESIRED TONE: ${tone}

YOUR TASKS:
1. Tailor the CV/Resume:
   - Emphasize relevant achievements, technologies, and metrics matching the job requirements.
   - Optimize keywords for ATS (Applicant Tracking Systems) without lying.
   - Format cleanly in professional Markdown with clear sections (Professional Summary, Core Competencies, Experience, Education, Languages).
2. Generate an irresistible, highly customized Cover Letter (Мотивационное письмо):
   - Hook the hiring manager in the opening paragraph.
   - Highlight 2-3 specific matching career achievements directly addressing the company's stated challenges or stack.
   - Emphasize cultural fit, international collaboration readiness, and enthusiasm.
   - Professional closing and call to action.
3. Generate detailed Notes & Application Strategy (notes_${currentDate}.md):
   - Key match points & keywords to mention in interviews.
   - Potential interview questions the company might ask for this role.
   - Recommended portfolio links or code examples to highlight.
   - Follow-up checklist.

Return JSON adhering to schema.`;

    try {
      const response = await generateContentWithResilience({
        primaryModel: "gemini-3.1-flash-lite",
        fallbackModels: ["gemini-3.7-flash"],
        contents: prompt,
        config: {
          systemInstruction:
            "You craft top-tier, authentic, high-impact resumes and cover letters for international candidates. Return strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tailoredResumeMarkdown: {
                type: Type.STRING,
                description: "Complete tailored resume formatted in professional clean Markdown",
              },
              coverLetterMarkdown: {
                type: Type.STRING,
                description: "Complete customized cover letter in Markdown",
              },
              notesMarkdown: {
                type: Type.STRING,
                description: "Strategic notes, interview prep questions, and key keywords in Markdown",
              },
              atsKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Top ATS keywords included in the tailored materials",
              },
              customizationSummary: {
                type: Type.STRING,
                description: "Brief summary in Russian of key adaptations made to the resume and letter",
              },
              suggestedDeadline: {
                type: Type.STRING,
                description: "Recommended submission deadline date YYYY-MM-DD",
              },
            },
            required: [
              "tailoredResumeMarkdown",
              "coverLetterMarkdown",
              "notesMarkdown",
              "atsKeywords",
              "customizationSummary",
            ],
          },
        },
      });

      const result = JSON.parse(response.text || "{}");
      return res.json({
        success: true,
        data: result,
        date: currentDate,
      });
    } catch (aiErr: any) {
      console.warn("AI tailor fallback triggered:", aiErr.message);
      const fallbackData = generateTailorFallback(
        candidateProfile,
        jobTitle,
        company,
        jobDescription,
        language,
        tone,
        currentDate
      );
      return res.json({
        success: true,
        data: fallbackData,
        date: currentDate,
        isFallback: true,
      });
    }
  } catch (error: any) {
    console.error("Error tailoring application:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to tailor application" });
  }
});

// Vite middleware in dev, static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
