/**
 * Universal Relevance, Academic Classification & Explainable AI Matching Engine
 * Dynamically categorizes career tracks, detects PhD/Postdoc/Research positions,
 * computes weighted explainable scores, and surfaces strengths & potential blockers.
 */

import {
  AcademicDetails,
  CandidateProfile,
  MatchAnalysis,
  MatchStrength,
  MatchWarning,
  PositionType,
  SearchMode,
  Vacancy,
} from "../types";

export interface CandidateQueryContext {
  role: string;
  keywords?: string;
  candidateSkills?: string | string[];
  searchMode?: SearchMode;
  includeKeywords?: string;
  excludeKeywords?: string;
}

export type JobTrack =
  | "TECH_RND"
  | "ACADEMIC_RESEARCH"
  | "SALES_COMMERCIAL"
  | "PRODUCT_DESIGN"
  | "LEGAL_COMPLIANCE"
  | "PEOPLE_HR"
  | "OPERATIONS_ADMIN"
  | "GENERAL_SERVICE";

// Detect the candidate's intended track dynamically from their role/skills/mode
export function detectCandidateTrack(ctx: CandidateQueryContext): Set<JobTrack> {
  const skillsStr = Array.isArray(ctx.candidateSkills)
    ? ctx.candidateSkills.join(" ")
    : ctx.candidateSkills || "";
  const text = `${ctx.role || ""} ${ctx.keywords || ""} ${skillsStr}`.toLowerCase();

  const tracks = new Set<JobTrack>();

  if (ctx.searchMode === "phd" || ctx.searchMode === "postdoc" || ctx.searchMode === "academic_all") {
    tracks.add("ACADEMIC_RESEARCH");
    tracks.add("TECH_RND");
  }

  if (/\b(phd|doctoral|doctorate|postdoc|postdoctoral|researcher|research\s*fellow|professor|lecturer|academic|scientist|forestry|ecology|environmental)\b/i.test(text)) {
    tracks.add("ACADEMIC_RESEARCH");
  }

  const isSalesIntent = /\b(sales|account\s*executive|bdr|sdr|business\s*development|pre-sales|presales|sales\s*engineer|commercial\s*director|key\s*account|marketing|revenue|communications|partnerships)\b/i.test(text);
  const isLegalIntent = /\b(lawyer|legal|counsel|attorney|paralegal|jurist|datenschutz|compliance)\b/i.test(text);
  const isHRIntent = /\b(human\s*resources|recruiter|recruiting|talent\s*acquisition|people\s*operations|payroll|hr\s*manager)\b/i.test(text);
  const isProductDesignIntent = /\b(product\s*manager|product\s*owner|ux|ui|designer|ux\/ui|design\s*system|figma|ux\s*researcher)\b/i.test(text);
  const isOperationsIntent = /\b(facility|ohs|ehs|occupational\s*health|safety\s*officer|procurement|supply\s*chain|logistics|purchasing)\b/i.test(text);

  if (isSalesIntent) tracks.add("SALES_COMMERCIAL");
  if (isLegalIntent) tracks.add("LEGAL_COMPLIANCE");
  if (isHRIntent) tracks.add("PEOPLE_HR");
  if (isProductDesignIntent) tracks.add("PRODUCT_DESIGN");
  if (isOperationsIntent) tracks.add("OPERATIONS_ADMIN");

  if (
    tracks.size === 0 ||
    /\b(engineer|developer|scientist|analyst|architect|specialist|devops|programmer|tech|data|gis|cloud|qa|fullstack|backend|frontend|ios|android|ml|ai|vision|remote\s*sensing|forestry|ecology)\b/i.test(
      text
    )
  ) {
    tracks.add("TECH_RND");
  }

  return tracks;
}

// Detect the job's track from its title and description
export function detectJobTrack(title: string, tags: string[] = [], description: string = ""): JobTrack {
  const jobText = `${title} ${tags.join(" ")} ${description.slice(0, 350)}`.toLowerCase();

  if (
    /\b(sales\s*engineer|sales\s*engineering|director\s*sales|sales\s*director|pre-sales|presales|solution\s*sales|account\s*executive|bdr|sdr|business\s*development\s*representative|inside\s*sales|sales\s*manager|sales\s*rep|sales\s*compensation|enterprise\s*sales|channel\s*sales|telemarketer|cold\s*caller|chief\s*revenue\s*officer|revenue\s*(officer|operations)|marketing|content\s*marketing|field\s*marketing|growth\s*marketing|product\s*marketing|performance\s*marketing|brand\s*(manager|lead)|seo\s*(manager|specialist)|demand\s*generation|communications?\s*(manager|lead|specialist)|public\s*relations|partnerships?\s*(manager|lead)|business\s*development|founder\s*associate|sales\s*(strategy|operations|ops|planning|analyst|enablement|specialist|consultant|representative|rep|associate|executive|lead)|revenue\s*operations|gtm|go-to-market)\b/i.test(
      jobText
    )
  ) {
    return "SALES_COMMERCIAL";
  }

  if (
    /\b(lawyer|legal\s*counsel|counsel|attorney|paralegal|jurist|juristin|rechtsanwalt|notar|datenschutzbeauftragter|privacy\s*counsel|data\s*privacy\s*lawyer|negotiator|contract\s*negotiator)\b/i.test(
      jobText
    )
  ) {
    return "LEGAL_COMPLIANCE";
  }

  if (
    /\b(human\s*resources|recruiter|recruiting|talent\s*acquisition|payroll|people\s*operations|hr\s*manager|hr\s*specialist|hr\s*generalist|people\s*partner)\b/i.test(
      jobText
    )
  ) {
    return "PEOPLE_HR";
  }

  if (
    /\b(ohs|ehs|occupational\s*health|safety\s*officer|safety\s*specialist|contract\s*management|contract\s*manager|contracts\s*specialist|procurement|supply\s*chain|logistics|purchasing|facility\s*manager|facility\s*management|workforce\s*optimization|workforce\s*management|solution\s*manager|customer\s*developer\s*experience|customer\s*experience\s*manager|cx\s*manager|projektcontroller|controller|finance|accounting|bookkeeping|buchhaltung|customer\s*strategy\s*(&|and)\s*operations|buyer|procurement|purchasing|financial|reporting|accounts?\s*(payable|receivable)|investigator|trust\s*(&|and)\s*safety|metering|photovoltaik|pv-planer|elektrotechnik|energiedaten)\b/i.test(
      jobText
    )
  ) {
    return "OPERATIONS_ADMIN";
  }

  if (
    /\b(pharma|pharmazie|pharmaziepraktikant|apotheke|apotheker|pta|pka|pflege|pfleger|krankenpflege|nursing|nurse|dental|dentist|zahnarzt|arzt|ärztin|medical\s*doctor|physician|therapist|hebamme|office\s*assistant|receptionist|patient\s*care|data\s*entry|clerk|cashier|cook|barista|driver|fahrer|lagerist|warehouse|schlosser|handwerker|cleaner|reinigungskraft|security\s*guard|sicherheitsdienst|waiter|waitress|kellner|bäckerei|verkäufer|verkäuferin)\b/i.test(
      jobText
    )
  ) {
    return "GENERAL_SERVICE";
  }

  if (
    /\b(phd|doctoral\s*researcher|doctoral\s*candidate|doctoral\s*student|doktorand|postdoc|post-doc|postdoctoral|research\s*fellow|assistant\s*professor|associate\s*professor|tenure\s*track)\b/i.test(
      jobText
    )
  ) {
    return "ACADEMIC_RESEARCH";
  }

  if (
    /\b(product\s*manager|product\s*owner|ux\s*designer|ui\s*designer|ux\/ui|product\s*designer|ux\s*researcher|lead\s*designer)\b/i.test(
      jobText
    )
  ) {
    return "PRODUCT_DESIGN";
  }

  return "TECH_RND";
}

/**
 * Classifies PositionType ("job" | "phd" | "postdoc" | "researcher" | "internship")
 * even when the title uses indirect academic phrasing (ROADMAP Day 17).
 */
export function inferPositionType(title: string = "", description: string = "", tags: string[] = []): PositionType {
  const titleLower = title.toLowerCase();
  const fullText = `${title} ${tags.join(" ")} ${description}`.toLowerCase();

  // 1. Postdoc detection
  if (
    /\b(postdoc|post-doc|postdoctoral|постдок|post-doctoral\s*researcher|postdoctoral\s*fellow|postdoctoral\s*research\s*associate|wiss\.\s*mitarbeiter.*postdoc)\b/i.test(
      titleLower
    ) ||
    /\b(postdoctoral\s*position|postdoctoral\s*fellowship|post-doctoral\s*fellow)\b/i.test(fullText)
  ) {
    return "postdoc";
  }

  // 2. PhD / Doctoral detection
  if (
    /\b(phd|ph\.d\.|doctoral\s*researcher|doctoral\s*candidate|doctoral\s*student|doctoral\s*fellow|doktorand|doktorandin| аспирант|early\s*stage\s*researcher|esr\s*position|marie\s*curie\s*phd)\b/i.test(
      titleLower
    ) ||
    /\b(phd\s*position|phd\s*student|phd\s*candidate|doctoral\s*programme|towards\s*a\s*phd|obtain\s*a\s*doctoral\s*degree)\b/i.test(
      fullText
    )
  ) {
    return "phd";
  }

  // 3. Academic / Research Fellow / Research Scientist
  if (
    /\b(research\s*fellow|research\s*associate|wissenschaftlicher\s*mitarbeiter|academic\s*researcher|faculty\s*researcher|principal\s*investigator|research\s*scientist\s*at\s*university)\b/i.test(
      fullText
    )
  ) {
    return "researcher";
  }

  // 4. Internship / Working student
  if (/\b(intern|internship|стажер|стажировка|working\s*student|werkstudent|trainee)\b/i.test(titleLower)) {
    return "internship";
  }

  return "job";
}

/**
 * Extracts structured academic metadata (ROADMAP Day 16)
 */
export function inferAcademicDetails(item: {
  title?: string;
  company?: string;
  description?: string;
  keyRequirements?: string[];
  salaryRange?: string;
  positionType?: PositionType;
}): AcademicDetails | undefined {
  const posType = item.positionType || inferPositionType(item.title, item.description, item.keyRequirements);
  const fullText = `${item.title || ""} ${item.company || ""} ${item.description || ""} ${(item.keyRequirements || []).join(" ")}`;

  const isAcademicContext =
    posType === "phd" ||
    posType === "postdoc" ||
    posType === "researcher" ||
    /\b(university|universität|institute|institut|eth|tum|wur|wageningen|slu|dlr|esa|helmholtz|max\s*planck|fraunhofer|iiasa|efi|cifor)\b/i.test(
      fullText
    );

  if (!isAcademicContext) return undefined;

  // Research field
  let researchField: string | undefined;
  if (/forest|forestry|silviculture|лесное|лесоводств|biomass|canopy|tree|timber|carbon/i.test(fullText)) {
    researchField = "Forestry, Ecosystem Monitoring & Carbon Dynamics";
  } else if (/earth\s*observation|remote\s*sensing|sar|sentinel|landsat|lidar|photogrammetry/i.test(fullText)) {
    researchField = "Earth Observation & Satellite Remote Sensing";
  } else if (/climate|ecology|biodiversity|conservation|environmental|климат|эколог/i.test(fullText)) {
    researchField = "Climate Science, Ecology & Environmental Modelling";
  } else if (/machine\s*learning|computer\s*vision|ai|deep\s*learning|neural/i.test(fullText)) {
    researchField = "AI, Computer Vision & Scientific Machine Learning";
  }

  // Funding
  let funding: string | undefined;
  if (/horizon\s*europe|erc|marie\s*curie|msca/i.test(fullText)) {
    funding = "EU Horizon Europe / ERC / MSCA Fellowship (100% Funded)";
  } else if (/dfg|tv-l\s*e13|tvöD\s*e13|bmbf/i.test(fullText)) {
    funding = "DFG / TV-L E13 (100% Public Research Scale)";
  } else if (/snsf|snf|eth/i.test(fullText)) {
    funding = "SNSF / ETH Zurich Standard Doctoral/Postdoc Salary";
  } else if (/esa|dlr/i.test(fullText)) {
    funding = "ESA / DLR Research Fellowship Grant";
  }

  // Contract Duration (only if explicitly stated)
  const durMatch = fullText.match(/(\d\s*(?:to|-|–)\s*\d\s*years|\d\s*years|\d{2}\s*months)/i);
  const contractDuration = durMatch ? durMatch[1] : undefined;

  return {
    researchField,
    university: item.company || undefined,
    funding,
    contractDuration,
    researchTopic: item.title || undefined,
  };
}

// Substantive domain stop-words
const GENERIC_MODIFIERS = new Set([
  "senior", "lead", "junior", "middle", "principal", "staff", "head", "director", "expert",
  "specialist", "engineer", "developer", "manager", "architect", "consultant", "intern",
  "full", "stack", "fullstack", "part", "time", "remote", "global", "worldwide", "officer",
  "team", "level", "tech", "technology", "solutions", "solution", "services", "service", "oder", "und", "with",
  "and", "for", "the", "in", "at", "to", "of", "m/w/d", "f/m/d", "f/m/x", "m/f/d", "de", "en", "data", "experience",
  "lifecycle", "contract", "management", "customer", "group", "holding", "company", "center", "centre",
]);

export function extractDomainTokens(ctx: CandidateQueryContext): string[] {
  const skillsStr = Array.isArray(ctx.candidateSkills)
    ? ctx.candidateSkills.join(" ")
    : ctx.candidateSkills || "";
  const combined = `${ctx.role || ""} ${ctx.keywords || ""} ${skillsStr}`.toLowerCase();

  const words = combined
    .replace(/[^\w\sа-яё-]/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !GENERIC_MODIFIERS.has(w));

  const compounds: string[] = [];
  if (/earth\s*observation/i.test(combined)) compounds.push("earth observation");
  if (/remote\s*sensing/i.test(combined)) compounds.push("remote sensing");
  if (/forest|forestry|лесное|лес/i.test(combined)) compounds.push("forest", "forestry");
  if (/computer\s*vision/i.test(combined)) compounds.push("computer vision");
  if (/machine\s*learning/i.test(combined)) compounds.push("machine learning");
  if (/deep\s*learning/i.test(combined)) compounds.push("deep learning");
  if (/data\s*science|data\s*scientist/i.test(combined)) compounds.push("data science", "data scientist");
  if (/full\s*stack/i.test(combined)) compounds.push("full stack");
  if (/cloud\s*infrastructure/i.test(combined)) compounds.push("cloud infrastructure");
  if (/product\s*design/i.test(combined)) compounds.push("product design");

  return Array.from(new Set([...compounds, ...words]));
}

/**
 * Universal Relevancy Filter for Job & Academic Listings
 */
export function isUniversallyRelevantJob(
  job: {
    title: string;
    keyRequirements?: string[];
    company?: string;
    description?: string;
    positionType?: PositionType;
  },
  ctx: CandidateQueryContext
): boolean {
  const jobTitle = (job.title || "").trim();
  const jobReqs = job.keyRequirements || [];
  const jobCompany = job.company || "";
  const jobDesc = job.description || "";
  const fullJobText = `${jobTitle} ${jobReqs.join(" ")} ${jobCompany} ${jobDesc}`.toLowerCase();

  // Check user's explicit excludeKeywords
  if (ctx.excludeKeywords && ctx.excludeKeywords.trim().length > 0) {
    const excludedTerms = ctx.excludeKeywords
      .toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (excludedTerms.some((term) => fullJobText.includes(term))) {
      return false;
    }
  }

  // Check user's explicit includeKeywords
  if (ctx.includeKeywords && ctx.includeKeywords.trim().length > 0) {
    const requiredTerms = ctx.includeKeywords
      .toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (requiredTerms.length > 0 && !requiredTerms.some((term) => fullJobText.includes(term))) {
      return false;
    }
  }

  // Position Type / Search Mode check
  const posType = job.positionType || inferPositionType(jobTitle, jobDesc, jobReqs);
  if (ctx.searchMode === "phd") {
    if (posType !== "phd" && posType !== "researcher") return false;
  } else if (ctx.searchMode === "postdoc") {
    if (posType !== "postdoc" && posType !== "researcher") return false;
  } else if (ctx.searchMode === "academic_all") {
    if (posType !== "phd" && posType !== "postdoc" && posType !== "researcher") return false;
  }

  // 1. Detect candidate desired tracks
  const candidateTracks = detectCandidateTrack(ctx);
  // 2. Detect job track
  const jobTrack = detectJobTrack(jobTitle, jobReqs, jobDesc);

  if (!candidateTracks.has("SALES_COMMERCIAL") && jobTrack === "SALES_COMMERCIAL") return false;
  if (!candidateTracks.has("LEGAL_COMPLIANCE") && jobTrack === "LEGAL_COMPLIANCE") return false;
  if (!candidateTracks.has("PEOPLE_HR") && jobTrack === "PEOPLE_HR") return false;
  if (!candidateTracks.has("OPERATIONS_ADMIN") && jobTrack === "OPERATIONS_ADMIN") return false;
  if (!candidateTracks.has("GENERAL_SERVICE") && jobTrack === "GENERAL_SERVICE") return false;

  // 3. Outdated legacy enterprise middleware check
  const queryStr = `${ctx.role || ""} ${ctx.keywords || ""}`.toLowerCase();
  const legacyStack = /\b(webmethods|tibco|biztalk|siebel|as400|mainframe|cobol|sap\s*abap)\b/i;
  if (legacyStack.test(jobTitle) && !legacyStack.test(queryStr)) {
    return false;
  }

  // 3.1 Exclude strict US-only / ITAR / US Security Clearance jobs if candidate did not explicitly target US
  const isCandidateExplicitUS = /\b(usa|united\s*states|сша|us\s*only)\b/i.test(queryStr);
  const isStrictUSClearance = /\b(itar\s*restricted|us\s*citizenship\s*required|active\s*security\s*clearance|ts\/sci|top\s*secret\s*clearance|dod\s*secret|us\s*person\s*only|secret\s*clearance)\b/i.test(
    fullJobText
  );
  if (isStrictUSClearance && !isCandidateExplicitUS) {
    return false;
  }

  // 4. Domain & Specialty Relevance Check
  const domainTokens = extractDomainTokens(ctx);
  if (domainTokens.length === 0) {
    return true;
  }

  const hasDomainOverlap = domainTokens.some((tok) => fullJobText.includes(tok));

  // Specialized Earth Observation / Remote Sensing / Forestry check
  const isEOCandidate = domainTokens.some((t) =>
    ["earth observation", "remote sensing", "gis", "geospatial", "satellite", "sar", "sentinel", "gdal", "qgis", "forest", "forestry"].includes(t)
  );

  if (isEOCandidate) {
    const isEOJob =
      /\b(earth\s*observation|remote\s*sensing|gis|geospatial|satellite|sar|sentinel|landsat|gdal|rasterio|geodata|spatial|photogrammetry|cartography|mapping|space|orbit|planetary|geodesy|qgis|arcgis|esri|mapbox|carto|planet|up42|liveeo|eomap|iceye|spire|kayrros|satellogic|maxar|esa|dlr|blacksky|capella|pixxel|planetek|telespazio|fugro|woolpert|nv5|gaf|orbica|forest|forestry|ecology|environmental|biomass|lidar|canopy|climate|carbon)\b/i.test(
        fullJobText
      );
    if (!isEOJob) return false;
  }

  return hasDomainOverlap || jobTrack === "TECH_RND" || jobTrack === "ACADEMIC_RESEARCH";
}

/**
 * Explainable AI Matching Engine (ROADMAP Days 18-20)
 * Computes weighted score breakdown + human-readable Strengths ("Why this job matches you")
 * and Warnings ("Potential problems / blockers").
 */
export function computeExplainableMatch(
  vacancy: Partial<Vacancy>,
  profile: CandidateProfile,
  queryCtx?: { role?: string; keywords?: string; searchMode?: SearchMode }
): MatchAnalysis {
  const title = (vacancy.title || "").toLowerCase();
  const desc = `${vacancy.description || ""} ${vacancy.descriptionRu || ""}`.toLowerCase();
  const reqs = (vacancy.keyRequirements || []).map((r) => r.toLowerCase());
  const fullVacText = `${title} ${desc} ${reqs.join(" ")} ${(vacancy.company || "").toLowerCase()}`;

  const candidateSkills = (profile.skills || []).map((s) => s.trim()).filter(Boolean);
  const queryKeywords = (queryCtx?.keywords || "")
    .split(/[,;|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const allCandidateTerms = Array.from(new Set([...candidateSkills, ...queryKeywords]));

  const strengths: MatchStrength[] = [];
  const warnings: MatchWarning[] = [];

  // 1. Domain & Specialty Alignment
  let domainScore = 82;
  if (/\b(forest|forestry|canopy|biomass|silviculture|timber|лесное|лес)\b/i.test(fullVacText)) {
    domainScore = 96;
    strengths.push({
      icon: "🌲",
      label: "Forestry & Ecosystems — отлично",
      level: "excellent",
      detail: "Прямое совпадение с мониторингом лесных экосистем и биомассы",
    });
  }
  if (/\b(remote\s*sensing|earth\s*observation|sentinel|landsat|sar|satellite|lidar|дзз)\b/i.test(fullVacText)) {
    domainScore = Math.max(domainScore, 97);
    strengths.push({
      icon: "🛰",
      label: "Remote Sensing & EO — отлично",
      level: "excellent",
      detail: "Работа со спутниковыми данными (SAR / Optical / LiDAR)",
    });
  }
  if (/\b(gis|geospatial|qgis|arcgis|gdal|rasterio|postgis|spatial|геоинформац)\b/i.test(fullVacText)) {
    domainScore = Math.max(domainScore, 95);
    strengths.push({
      icon: "🗺",
      label: "GIS & Spatial Analysis — отлично",
      level: "excellent",
      detail: "Геопространственный анализ и геоданные",
    });
  }

  // 2. Technical Skills Matching
  const matchedSkills: string[] = [];
  for (const skill of allCandidateTerms) {
    const clean = skill.toLowerCase();
    if (clean.length >= 2 && fullVacText.includes(clean)) {
      matchedSkills.push(skill);
    }
  }

  let skillsScore = Math.min(98, 76 + matchedSkills.length * 5);
  if (/\b(python|pytorch|tensorflow|scikit|xarray|pandas|numpy)\b/i.test(fullVacText)) {
    strengths.push({
      icon: "🐍",
      label: "Python & Data Science — отлично",
      level: "excellent",
      detail: "Ваш стек анализа данных и ML востребован в этой роли",
    });
    skillsScore = Math.max(skillsScore, 92);
  }
  if (/\b(typescript|react|node\.js|nextjs|javascript|graphql|postgresql|docker|kubernetes)\b/i.test(fullVacText)) {
    const matchedWeb = matchedSkills.filter((s) =>
      /typescript|react|node|postgres|docker|kubernetes|aws|go|java/i.test(s)
    );
    if (matchedWeb.length > 0) {
      strengths.push({
        icon: "💻",
        label: `${matchedWeb.slice(0, 3).join(", ")} — отлично`,
        level: "excellent",
        detail: `Совпадение по ключевым технологиям (${matchedWeb.length} из стека)`,
      });
      skillsScore = Math.max(skillsScore, 93);
    }
  } else if (matchedSkills.length > 0 && strengths.length < 2) {
    strengths.push({
      icon: "⚡",
      label: `Навыки: ${matchedSkills.slice(0, 3).join(", ")}`,
      level: "good",
      detail: "Подтвержденное пересечение с требованиями вакансии",
    });
  }

  // 3. Education & Academic Fit
  let educationScore = 90;
  const candidateHasPhd = profile.education?.some((e) => /phd|ph\.d|doctor|кандидат\s*наук/i.test(e.degree));
  const candidateHasMaster =
    candidateHasPhd || profile.education?.some((e) => /master|msc|m\.s\.|магистр/i.test(e.degree));

  const posType = vacancy.positionType || inferPositionType(vacancy.title, vacancy.description, vacancy.keyRequirements);
  if (posType === "postdoc" || vacancy.educationLevel === "phd") {
    if (candidateHasPhd) {
      educationScore = 98;
      strengths.push({
        icon: "🎓",
        label: "Образование (PhD) — полное соответствие",
        level: "excellent",
        detail: "Ваша степень PhD соответствует требованиям позиции",
      });
    } else {
      educationScore = 68;
      warnings.push({
        icon: "⚠️",
        label: "Требуется степень PhD / Doctorate",
        severity: posType === "postdoc" ? "blocker" : "warning",
        detail: "Для постдок-позиций и ряда R&D ролей обязательна защищенная степень кандидата наук / PhD",
      });
    }
  } else if (posType === "phd") {
    if (candidateHasMaster) {
      educationScore = 96;
      strengths.push({
        icon: "🎓",
        label: "Степень магистра — подходит для PhD",
        level: "excellent",
        detail: "Вы соответствуете академическому цензу для поступления в докторантуру",
      });
    } else {
      strengths.push({
        icon: "🎓",
        label: "Академический трек (PhD)",
        level: "meets",
        detail: "Обычно требуется диплом магистра (MSc) к моменту начала контракта",
      });
    }
  } else if (vacancy.educationLevel === "bachelor" || vacancy.educationLevel === "master") {
    strengths.push({
      icon: "🎓",
      label: "Уровень образования указан",
      level: "meets",
      detail: "Проверьте соответствие степени в описании вакансии",
    });
  }

  // 4. Language Requirements Analysis
  let languageScore = 95;
  const langReqText = `${vacancy.languageRequirements || ""} ${vacancy.languageRequirementsRu || ""} ${desc}`.toLowerCase();
  if (
    vacancy.localLanguageRequired === true ||
    /\b(german\s*b2|german\s*c1|fluent\s*german|deutsch\s*c1|deutsch\s*b2|french\s*required|dutch\s*required|swedish\s*required|немецкий\s*обязател)\b/i.test(
      langReqText
    )
  ) {
    languageScore = 62;
    warnings.push({
      icon: "⚠️",
      label: "Требуется местный язык (German / French B2-C1)",
      severity: "warning",
      detail: "В описании указано требование к владению национальным языком страны работодателя",
    });
  } else if (/\b(english|английск)\b/i.test(langReqText)) {
    strengths.push({
      icon: "🇬🇧",
      label: "Английский указан в требованиях",
      level: "good",
      detail: "Рабочий язык вакансии — английский",
    });
  }

  // 5. Location & Work Format Analysis
  let locationFormatScore = 92;
  const isRemote = vacancy.isRemote || vacancy.workFormat === "remote";
  if (isRemote) {
    locationFormatScore = 97;
    strengths.push({
      icon: "🌍",
      label: "Удаленный формат (Remote) — отлично",
      level: "excellent",
      detail: "Доступна распределенная работа без привязки к офису",
    });
  } else if (vacancy.hasRelocation) {
    locationFormatScore = 90;
    strengths.push({
      icon: "✈️",
      label: "Релокация / Визовая поддержка",
      level: "good",
      detail: vacancy.visaSponsorshipRu || vacancy.visaSponsorship || "Предоставляется помощь с переездом",
    });
  } else if (vacancy.workFormat === "onsite") {
    locationFormatScore = 78;
    warnings.push({
      icon: "⚠️",
      label: "Работа в офисе (On-site)",
      severity: "warning",
      detail: `Требуется присутствие в локации: ${vacancy.locationRu || vacancy.location}`,
    });
  }

  // 6. Experience Level Warning Check
  let experienceScore = 90;
  const yearsMatch = fullVacText.match(/\b([5-9]|10)\+?\s*years?\s*(?:of\s*)?experience/i);
  if (yearsMatch) {
    const reqYears = parseInt(yearsMatch[1], 10);
    if (reqYears >= 5) {
      warnings.push({
        icon: "⚠️",
        label: `Запрошено ${reqYears}+ лет профильного опыта`,
        severity: "warning",
        detail: "Убедитесь, что релевантные проекты и исследования явно отражены в резюме",
      });
    }
  }

  // Academic Funding highlight
  if (vacancy.academicDetails?.funding) {
    strengths.push({
      icon: "🏛️",
      label: `Финансирование: ${vacancy.academicDetails.funding.slice(0, 36)}`,
      level: "good",
      detail: `Контракт: ${vacancy.academicDetails.contractDuration || "Полная ставка"}`,
    });
  }

  const computedOverall = Math.round(
    skillsScore * 0.28 +
      domainScore * 0.27 +
      educationScore * 0.15 +
      languageScore * 0.12 +
      locationFormatScore * 0.1 +
      experienceScore * 0.08
  );

  const overallScore =
    typeof vacancy.matchScore === "number" && vacancy.matchScore > 0
      ? vacancy.matchScore
      : Math.min(99, Math.max(72, computedOverall));

  return {
    overallScore,
    weightedScores: {
      skills: skillsScore,
      domain: domainScore,
      experience: experienceScore,
      locationFormat: locationFormatScore,
      language: languageScore,
      education: educationScore,
    },
    strengths: strengths.slice(0, 5),
    warnings: warnings.slice(0, 3),
  };
}
