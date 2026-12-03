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
    /\b(sales\s*engineer|sales\s*engineering|director\s*sales|sales\s*director|pre-sales|presales|solution\s*sales|account\s*executive|bdr|sdr|business\s*development\s*representative|inside\s*sales|sales\s*manager|sales\s*rep|sales\s*compensation|enterprise\s*sales|channel\s*sales|telemarketer|cold\s*caller|chief\s*revenue\s*officer|revenue\s*(officer|operations)|marketing|content\s*marketing|field\s*marketing|growth\s*marketing|product\s*marketing|performance\s*marketing|brand\s*(manager|lead)|seo\s*(manager|specialist)|demand\s*generation|communications?\s*(manager|lead|specialist)|public\s*relations|partnerships?\s*(manager|lead)|ecosystem|community\s*(manager|lead)|developer\s*relations|devrel|business\s*development|founder\s*associate|\bsales\b|customer\s*success|sales\s*(strategy|operations|ops|planning|analyst|enablement|specialist|consultant|representative|rep|associate|executive|lead)|revenue\s*operations|gtm|go-to-market)\b/i.test(
      jobText
    )
  ) {
    return "SALES_COMMERCIAL";
  }

  if (
    /\b(lawyer|legal\s*counsel|counsel|attorney|paralegal|jurist|juristin|rechtsanwalt|notar|datenschutzbeauftragter|privacy\s*counsel|data\s*privacy\s*lawyer|negotiator|contract\s*negotiator|regulatory|compliance\s*(officer|manager|analyst|lead))\b/i.test(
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
    /\b(ohs|ehs|occupational\s*health|safety\s*officer|safety\s*specialist|contract\s*management|contract\s*manager|contracts\s*specialist|procurement|supply\s*chain|logistics|purchasing|facility\s*manager|facility\s*management|workforce\s*optimization|workforce\s*management|solution\s*manager|customer\s*developer\s*experience|customer\s*experience\s*manager|cx\s*manager|projektcontroller|controller|finance|accounting|bookkeeping|buchhaltung|customer\s*strategy\s*(&|and)\s*operations|buyer|procurement|purchasing|financial|reporting|accounts?\s*(payable|receivable)|administrative|administrator|business\s*partner|activations?\s*(specialist|manager)|investigator|trust\s*(&|and)\s*safety|metering|photovoltaik|pv-planer|elektrotechnik|energiedaten)\b/i.test(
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

  // 3.1 Research scientist / researcher titles (industry and academia)
  if (
    /\b(research\s*scientist|researcher|scientist)\b/i.test(titleLower) &&
    !/\b(data|product|marketing|sales)\s+scientist\b/i.test(titleLower)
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
  if (/картограф|cartograph/i.test(combined)) compounds.push("cartography");
  if (/геоинформатик|геоинформационн/i.test(combined) || termMatches(combined, "гис")) compounds.push("gis");
  if (/дистанционн[а-яё]*\s+зондирован/i.test(combined) || termMatches(combined, "дзз")) compounds.push("remote sensing");
  if (/лесн|лесоводств|forest/i.test(combined)) compounds.push("forestry");
  if (/cloud\s*infrastructure/i.test(combined)) compounds.push("cloud infrastructure");
  if (/product\s*design/i.test(combined)) compounds.push("product design");

  return Array.from(new Set([...compounds, ...words]));
}

/**
 * Universal Relevancy Filter for Job & Academic Listings
 */
/** True when the query targets a research/academic role rather than an industry job. */
export function isResearchCandidate(ctx: CandidateQueryContext): boolean {
  if (ctx.searchMode === "phd" || ctx.searchMode === "postdoc" || ctx.searchMode === "academic_all") {
    return true;
  }
  const skills = Array.isArray(ctx.candidateSkills)
    ? ctx.candidateSkills.join(" ")
    : ctx.candidateSkills || "";
  const text = `${ctx.role || ""} ${ctx.keywords || ""} ${skills}`;
  return /\b(phd|doctoral|postdoc|postdoctoral|researcher|research\s+scientist|scientist|professor|lecturer|academic)\b/i.test(
    text
  );
}

const RESEARCH_TITLE_SIGNAL = /\b(research|researcher|scientist|postdoc|postdoctoral|phd|doctoral)\b/i;
const NON_RESEARCH_TITLE =
  /\b(account|project|program|product|sales|marketing)\s+manager\b|\bprojektmanager\b|\btechnical\s+account\b|\b(master|bachelor)\s*thesis\b|\bworking\s+student\b|\bintern(ship)?\b|\btrainee\b/i;

/** Engineering/ops/manager/thesis titles are not a match for a research profile. */
export function isEngineeringOnlyTitle(title: string): boolean {
  const text = String(title || "");
  if (RESEARCH_TITLE_SIGNAL.test(text)) return false;
  return (
    /\b(engineer|engineering|developer|sre|devops|architect|administrator)\b/i.test(text) ||
    NON_RESEARCH_TITLE.test(text)
  );
}

export type WorkFamily = "research" | "engineering" | "data" | "other";

export function detectWorkFamily(text: string): WorkFamily {
  const t = String(text || "").toLowerCase();
  if (/\b(research|researcher|scientist|postdoc|postdoctoral|phd|doctoral|professor|academic)\b/.test(t)) {
    return "research";
  }
  if (/\b(engineer|engineering|developer|sre|devops|architect|administrator)\b/.test(t)) {
    return "engineering";
  }
  if (/\b(data\s+(analyst|scientist)|analytics)\b/.test(t)) return "data";
  return "other";
}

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
  // Domain relevance must come from the vacancy itself, not from the company
  // brand: "Software Engineer" at Planet Labs is still a software role.
  const domainText = `${jobTitle} ${jobReqs.join(" ")} ${jobDesc}`.toLowerCase();
  const fullJobText = `${domainText} ${jobCompany}`.toLowerCase();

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
  const candidateIsResearch = isResearchCandidate(ctx);
  const domainTokens = extractDomainTokens(ctx);

  // A research/scientific query must not return pure engineering or ops roles
  // just because they sit on an EO/climate company board.
  if (candidateIsResearch && jobTrack === "TECH_RND" && isEngineeringOnlyTitle(jobTitle)) {
    return false;
  }

  // The title itself must look like a research or domain role ("Member of
  // Technical Staff" or "Product Lead" is noise even at a climate company).
  if (candidateIsResearch) {
    const titleLower = jobTitle.toLowerCase();
    const titleRelevant =
      RESEARCH_TITLE_SIGNAL.test(jobTitle) || domainTokens.some((tok) => titleLower.includes(tok));
    if (!titleRelevant) {
      return false;
    }
  }

  if (!candidateTracks.has("SALES_COMMERCIAL") && jobTrack === "SALES_COMMERCIAL") return false;
  if (!candidateTracks.has("PRODUCT_DESIGN") && jobTrack === "PRODUCT_DESIGN") return false;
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
  if (domainTokens.length === 0) {
    return true;
  }

  const hasDomainOverlap = domainTokens.some((tok) => domainText.includes(tok));

  // Specialized Earth Observation / Remote Sensing / Forestry check
  const isEOCandidate = domainTokens.some((t) =>
    ["earth observation", "remote sensing", "gis", "geospatial", "satellite", "sar", "sentinel", "gdal", "qgis", "forest", "forestry"].includes(t)
  );

  if (isEOCandidate) {
    const isEOJob =
      /\b(earth\s*observation|remote\s*sensing|gis|geospatial|satellite|sar|sentinel|landsat|gdal|rasterio|geodata|spatial|photogrammetry|cartography|mapping|space|orbit|planetary|geodesy|qgis|arcgis|esri|mapbox|carto|planet|up42|liveeo|eomap|iceye|spire|kayrros|satellogic|maxar|esa|dlr|blacksky|capella|pixxel|planetek|telespazio|fugro|woolpert|nv5|gaf|orbica|forest|forestry|ecology|environmental|biomass|lidar|canopy|climate|carbon)\b/i.test(
        domainText
      );
    if (!isEOJob) return false;
  }

  return (
    hasDomainOverlap ||
    jobTrack === "ACADEMIC_RESEARCH" ||
    (jobTrack === "TECH_RND" && !candidateIsResearch)
  );
}

/**
 * Explainable AI Matching Engine (ROADMAP Days 18-20)
 * Computes weighted score breakdown + human-readable Strengths ("Why this job matches you")
 * and Warnings ("Potential problems / blockers").
 */

/* -------------------------------------------------------------------------
 * Explainable matching v2
 *
 * Every factor is scored only from evidence that actually exists in the
 * vacancy and the candidate profile. Unknown factors are NOT counted as
 * positive or negative: they are excluded from the weighted average and
 * reduce `confidence` instead. No constant scores, no minimum floor.
 * ---------------------------------------------------------------------- */

const SCORE_WEIGHTS = {
  skills: 0.3,
  domain: 0.25,
  experience: 0.15,
  language: 0.12,
  education: 0.1,
  locationFormat: 0.08,
};

const SKILL_STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "your", "you", "our", "are", "was",
  "will", "work", "team", "role", "job", "company", "candidate", "experience", "years",
  "skills", "remote", "hybrid", "onsite", "global", "worldwide", "senior", "junior", "lead",
  "работа", "команда", "опыт", "навыки", "компания", "вакансия", "кандидат", "удаленно",
]);

const DOMAIN_PATTERNS: Record<string, RegExp> = {
  eo: /\b(earth\s*observation|remote\s*sensing|satellite|sar|sentinel|landsat|lidar|geospatial|gis|geodata|photogrammetry|cartography|forest|forestry|biomass|canopy|vegetation|wildfire)\b/i,
  backend: /\b(backend|back-end|node\.?js|python|java|golang|postgres(ql)?|redis|microservices?|rest\s*api|graphql|docker|kubernetes|aws|gcp|azure)\b/i,
  frontend: /\b(frontend|front-end|react|typescript|javascript|next\.?js|css|html|ui|ux)\b/i,
  ml: /\b(ai|machine\s*learning|deep\s*learning|pytorch|tensorflow|nlp|computer\s*vision|llm|data\s*science)\b/i,
  academic: /\b(phd|postdoc|doctoral|research\s*fellow|university|institute|fellowship|professor)\b/i,
};

const RUSSIAN_DOMAIN_TERMS: Record<string, string[]> = {
  eo: ["гис", "картограф", "картография", "геоинформатика", "дзз", "дистанционное зондирование", "спутниковые данные", "лесное хозяйство", "лесоводство", "лидар"],
  academic: ["аспирант", "докторант", "постдок", "исследователь", "университет"],
};

const DOMAIN_LABELS: Record<string, string> = {
  eo: "Earth Observation / GIS",
  backend: "Backend / Cloud",
  frontend: "Frontend",
  ml: "AI / ML",
  academic: "Academic / Research",
};

const LOCAL_LANGUAGES: Array<[string, string[]]> = [
  ["немецкий", ["german", "deutsch", "немецк"]],
  ["французский", ["french", "français", "francais", "француз"]],
  ["нидерландский", ["dutch", "nederlands", "нидерланд"]],
  ["шведский", ["swedish", "svenska", "швед"]],
  ["польский", ["polish", "polski", "польск"]],
  ["испанский", ["spanish", "español", "испан"]],
  ["итальянский", ["italian", "italiano", "итальян"]],
  ["финский", ["finnish", "suomi", "финск"]],
  ["датский", ["danish", "dansk", "датск"]],
  ["норвежский", ["norwegian", "norsk", "норвеж"]],
  ["казахский", ["kazakh", "қазақ", "казах"]],
  ["русский", ["russian", "русск"]],
];

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function termMatches(text: string, term: string): boolean {
  const clean = term.toLowerCase().trim();
  if (clean.length < 2 || SKILL_STOPWORDS.has(clean)) return false;
  if (clean.length <= 3) {
    return new RegExp(`(^|[^a-zа-яё0-9])${escapeRegex(clean)}([^a-zа-яё0-9]|$)`, "i").test(text);
  }
  return text.includes(clean);
}

function detectDomainGroups(text: string): Set<string> {
  const groups = new Set<string>();
  for (const [group, pattern] of Object.entries(DOMAIN_PATTERNS)) {
    if (pattern.test(text)) groups.add(group);
  }
  for (const [group, terms] of Object.entries(RUSSIAN_DOMAIN_TERMS)) {
    if (terms.some((term) => termMatches(text, term))) groups.add(group);
  }
  return groups;
}

function candidateEducationLevel(profile: CandidateProfile): 0 | 1 | 2 | 3 {
  const degrees = (profile.education || []).map((e) => String(e.degree || "")).join(" ").toLowerCase();
  if (/\b(phd|ph\.d|doctorate|doctoral|кандидат\s*наук)\b/i.test(degrees)) return 3;
  if (/\b(master|msc|m\.s\.|магистр)\b/i.test(degrees)) return 2;
  if (/\b(bachelor|bsc|b\.s\.|бакалавр)\b/i.test(degrees)) return 1;
  return 0;
}

function requiredEducationLevel(vacancy: Partial<Vacancy>): 0 | 1 | 2 | 3 {
  const posType = vacancy.positionType || inferPositionType(vacancy.title, vacancy.description, vacancy.keyRequirements);
  if (posType === "postdoc") return 3;
  if (posType === "phd") return 2;
  if (vacancy.educationLevel === "phd") return 3;
  if (vacancy.educationLevel === "master") return 2;
  if (vacancy.educationLevel === "bachelor") return 1;
  return 0;
}

function parseRequiredYears(text: string): number | null {
  if (/\b(no\s+experience|без\s+опыта)\b/i.test(text)) return null;
  const patterns = [
    /(\d{1,2})\s*\+\s*(?:years?|лет|года)/i,
    /(?:experience|опыт)[^.\n]{0,30}?(\d{1,2})\s*(?:years?|лет|года)/i,
    /(\d{1,2})\s*(?:years?|лет|года)\s*(?:of\s*)?(?:[a-z-]+\s+){0,3}experience/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const years = Number(match[1]);
      if (Number.isFinite(years) && years > 0 && years <= 30) return years;
    }
  }
  return null;
}

function estimateCandidateYears(profile: CandidateProfile): number | null {
  let minStart: number | null = null;
  let maxEnd: number | null = null;
  for (const item of profile.experience || []) {
    const match = String(item.period || "").match(
      /((?:19|20)\d{2})\s*[-–—]\s*((?:19|20)\d{2}|present|current|now|н\.?\s*в\.?)/i
    );
    if (!match) continue;
    const start = Number(match[1]);
    const end = /present|current|now|н/i.test(match[2]) ? new Date().getFullYear() : Number(match[2]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) continue;
    minStart = minStart === null ? start : Math.min(minStart, start);
    maxEnd = maxEnd === null ? end : Math.max(maxEnd, end);
  }
  if (minStart === null || maxEnd === null) return null;
  return Math.max(0, Math.min(40, maxEnd - minStart));
}

function detectRequiredLocalLanguage(text: string): { language: string; evidence: string } | null {
  const negative = /(not\s+required|не\s+требуется|no\s+(local|german|french|dutch|swedish)\s+required|english\s+only|english\s+is\s+the|местный\s+язык\s+не)/i;
  if (negative.test(text)) return null;
  for (const [language, aliases] of LOCAL_LANGUAGES) {
    for (const alias of aliases) {
      let index = text.indexOf(alias);
      while (index !== -1) {
        const window = text.slice(Math.max(0, index - 50), index + 70);
        if (
          /(b1|b2|c1|c2|fluent|native|required|mandatory|обязател|свободн|владение)/i.test(window) &&
          !negative.test(window)
        ) {
          return { language, evidence: window.replace(/\s+/g, " ").trim().slice(0, 90) };
        }
        index = text.indexOf(alias, index + 1);
      }
    }
  }
  return null;
}

function candidateHasLanguage(profile: CandidateProfile, language: string): boolean {
  const text = `${(profile.languages || []).join(" ")} ${profile.summary || ""}`.toLowerCase();
  const entry = LOCAL_LANGUAGES.find(([name]) => name === language);
  if (!entry) return text.includes(language);
  return entry[1].some((alias) => text.includes(alias));
}

function englishLevelScore(profile: CandidateProfile): number | null {
  const text = `${(profile.languages || []).join(" ")} ${profile.summary || ""}`.toLowerCase();
  if (/\b(c2|native|bilingual)\b/.test(text) && /english|английск/.test(text)) return 100;
  if (/\b(c1|fluent|advanced)\b/.test(text) && /english|английск/.test(text)) return 95;
  if (/\b(b2|upper[-\s]?intermediate)\b/.test(text) && /english|английск/.test(text)) return 85;
  if (/\b(b1|intermediate)\b/.test(text) && /english|английск/.test(text)) return 70;
  return null;
}

export function computeExplainableMatch(
  vacancy: Partial<Vacancy>,
  profile: CandidateProfile,
  queryCtx?: { role?: string; keywords?: string; searchMode?: SearchMode; workFormat?: string }
): MatchAnalysis {
  const title = String(vacancy.title || "").toLowerCase();
  const desc = String(vacancy.description || "").toLowerCase();
  const tags = (vacancy.tags || []).join(" ").toLowerCase();
  const reqs = (vacancy.keyRequirements || []).join(" ").toLowerCase();
  const company = String(vacancy.company || "").toLowerCase();
  const vacancyText = `${title} ${desc} ${tags} ${reqs} ${company}`.replace(/\s+/g, " ").trim();

  const strengths: MatchStrength[] = [];
  const warnings: MatchWarning[] = [];
  const addStrength = (icon: string, label: string, level: MatchStrength["level"], detail?: string) => {
    strengths.push({ icon, label, level, detail });
  };
  const addWarning = (icon: string, label: string, severity: MatchWarning["severity"], detail?: string) => {
    warnings.push({ icon, label, severity, detail });
  };

  // ---------------- skills ----------------
  const profileSkills = (profile.skills || []).map((s) => String(s).toLowerCase().trim()).filter(Boolean);
  const queryTerms = extractDomainTokens({
    role: queryCtx?.role || profile.targetTitle || "",
    keywords: queryCtx?.keywords || "",
    candidateSkills: profileSkills,
  });
  const candidateTerms = Array.from(new Set([...profileSkills, ...queryTerms]))
    .filter((term) => term.length >= 2 && !SKILL_STOPWORDS.has(term))
    .slice(0, 40);

  const matchedSkills = candidateTerms.filter((term) => termMatches(vacancyText, term));
  const hasVacancyContent = vacancyText.length >= 80;
  const skillsKnown = candidateTerms.length > 0 && hasVacancyContent;
  let skillsScore = 50;
  if (skillsKnown) {
    skillsScore = matchedSkills.length === 0 ? 20 : clampScore(45 + matchedSkills.length * 10);
    if (matchedSkills.length > 0) {
      addStrength(
        "⚡",
        `Совпало: ${matchedSkills.slice(0, 3).join(", ")}`,
        matchedSkills.length >= 3 ? "excellent" : "good",
        `Найдено ${matchedSkills.length} совпадений с вашим профилем`
      );
    } else {
      addWarning("⚠️", "Совпадений по навыкам не найдено", "warning", "Ни один навык из профиля не упомянут в тексте вакансии");
    }
  }

  // ---------------- domain ----------------
  const candidateDomainText = `${queryCtx?.role || ""} ${profile.targetTitle || ""} ${
    queryCtx?.keywords || ""
  } ${profileSkills.join(" ")} ${profile.summary || ""}`;
  const candidateGroups = detectDomainGroups(candidateDomainText);
  const vacancyGroups = detectDomainGroups(vacancyText);
  const roleGroups = detectDomainGroups(`${queryCtx?.role || profile.targetTitle || ""}`);
  const titleGroups = detectDomainGroups(` ${title} `);
  const roleAligned = roleGroups.size === 0 ? null : [...roleGroups].some((group) => titleGroups.has(group));
  const domainKnown = candidateGroups.size > 0;
  let domainScore = 50;
  const overlapGroups = [...candidateGroups].filter((group) => vacancyGroups.has(group));
  if (domainKnown) {
    const primaryGroups = roleGroups.size > 0 ? roleGroups : candidateGroups;
    const overlapPrimary = [...primaryGroups].filter((group) => vacancyGroups.has(group));
    if (overlapPrimary.length > 0) {
      domainScore = clampScore(85 + 15 * (overlapPrimary.length / primaryGroups.size));
    } else if (overlapGroups.length > 0) {
      domainScore = 55;
    } else {
      domainScore = 15;
    }
    if (roleAligned === false) {
      domainScore = Math.min(domainScore, 30);
    }
    if (overlapGroups.length > 0) {
      addStrength(
        "🎯",
        `Домен: ${overlapGroups.map((g) => DOMAIN_LABELS[g]).join(", ")}`,
        overlapGroups.length === candidateGroups.size ? "excellent" : "good",
        "Домен вакансии пересекается с вашим профилем"
      );
    } else {
      addWarning("⚠️", "Домен вакансии не совпадает с профилем", "warning", "В тексте вакансии нет ваших предметных областей");
    }
    if (roleAligned === false) {
      addWarning(
        "⚠️",
        "Название вакансии не совпадает с целевой ролью",
        "warning",
        "Проверьте, действительно ли эта позиция вам подходит"
      );
    }
  }

  // ---------------- experience ----------------
  const requiredYears = parseRequiredYears(vacancyText);
  const candidateYears = estimateCandidateYears(profile);
  const experienceKnown = requiredYears !== null && candidateYears !== null;
  let experienceScore = 50;
  if (experienceKnown) {
    experienceScore =
      candidateYears >= requiredYears
        ? 100
        : clampScore(100 - (requiredYears - candidateYears) * 18);
    if (candidateYears >= requiredYears) {
      addStrength("📈", `Опыт ~${candidateYears} лет при требовании ${requiredYears}+`, "good", "Требование по опыту выполнено");
    } else {
      addWarning(
        "⚠️",
        `Требуется ${requiredYears}+ лет опыта, в резюме ~${candidateYears}`,
        "warning",
        "Подчеркните релевантные проекты с датами"
      );
    }
  } else if (requiredYears !== null && (profile.experience || []).length > 0) {
    addWarning("⚠️", `Требуется ${requiredYears}+ лет опыта`, "warning", "Не удалось определить ваш стаж по датам в резюме");
  }

  // ---------------- language ----------------
  const languageText = `${vacancy.languageRequirements || ""} ${vacancy.languageRequirementsRu || ""} ${desc} ${reqs}`.toLowerCase();
  const localLanguage = detectRequiredLocalLanguage(languageText);
  const noLocalLanguageStated = /(local\s+language\s+(is\s+)?not\s+required|english\s+only|english\s+is\s+the\s+(company\s+)?working\s+language|no\s+(local|german|french|dutch|swedish)\s+required|местный\s+язык\s+не\s+требуется|немецкий\s+не\s+требуется)/i.test(languageText);
  const hasLanguageData = (profile.languages || []).some((l) => String(l).trim().length > 0);
  let languageKnown = false;
  let languageScore = 50;
  if (localLanguage) {
    if (!hasLanguageData) {
      addWarning("⚠️", `Требуется ${localLanguage.language} язык`, "warning", localLanguage.evidence);
    } else if (candidateHasLanguage(profile, localLanguage.language)) {
      languageKnown = true;
      languageScore = 100;
      addStrength("🗣️", `${localLanguage.language[0].toUpperCase()}${localLanguage.language.slice(1)} — есть в профиле`, "good", localLanguage.evidence);
    } else {
      languageKnown = true;
      languageScore = 20;
      addWarning("🚫", `Требуется ${localLanguage.language} язык`, "blocker", localLanguage.evidence);
    }
  } else if (/\benglish\b/i.test(languageText)) {
    const englishScore = englishLevelScore(profile);
    if (englishScore !== null) {
      languageKnown = true;
      languageScore = englishScore;
      addStrength("🇬🇧", "Английский — уровень подтверждён", "good", "В профиле указан уровень английского");
    }
  } else if (noLocalLanguageStated) {
    languageKnown = true;
    languageScore = 100;
    addStrength("🌐", "Местный язык не требуется", "excellent", "Рабочий язык вакансии — английский");
  }

  // ---------------- education ----------------
  const requiredEducation = requiredEducationLevel(vacancy);
  const candidateEducation = candidateEducationLevel(profile);
  const educationKnown = requiredEducation > 0 && candidateEducation > 0;
  let educationScore = 50;
  const educationLabel = requiredEducation === 3 ? "PhD" : requiredEducation === 2 ? "магистр" : "бакалавр";
  if (educationKnown) {
    educationScore =
      candidateEducation >= requiredEducation
        ? 100
        : candidateEducation + 1 === requiredEducation
        ? 55
        : 25;
    if (candidateEducation >= requiredEducation) {
      addStrength("🎓", `Образование соответствует (${educationLabel})`, "excellent", "Уровень образования в профиле не ниже требуемого");
    } else {
      addWarning(
        "⚠️",
        `Требуется ${educationLabel}`,
        (vacancy.positionType || "") === "postdoc" ? "blocker" : "warning",
        "В профиле указан более низкий уровень образования"
      );
    }
  } else if (requiredEducation > 0 && candidateEducation === 0) {
    addWarning("⚠️", `Требуется ${educationLabel}`, "warning", "Уровень образования в профиле не указан");
  }

  // ---------------- location / format ----------------
  const want = queryCtx?.workFormat || "all";
  const isRemote = vacancy.isRemote === true || vacancy.workFormat === "remote";
  const formatKnown = typeof vacancy.isRemote === "boolean" || Boolean(vacancy.workFormat);
  let locationScore = 50;
  if (formatKnown) {
    if (isRemote) {
      if (want === "onsite") {
        locationScore = 35;
        addWarning("⚠️", "Вакансия удалённая, вы ищете офис", "warning", "Проверьте формат перед откликом");
      } else {
        locationScore = 100;
        addStrength("🌍", "Удалённый формат", "excellent", "Работа не требует присутствия в офисе");
      }
    } else if (vacancy.workFormat === "hybrid") {
      locationScore = want === "remote" ? 50 : 80;
      if (want === "remote") {
        addWarning("⚠️", "Гибридный формат, вы ищете remote", "warning", "Уточните количество дней в офисе");
      } else {
        addStrength("🔄", "Гибридный формат", "good", "Офис совмещён с удалённой работой");
      }
    } else if (vacancy.hasRelocation === true) {
      locationScore = want === "remote" ? 55 : 80;
      if (want === "remote") {
        addWarning("⚠️", "Нужна релокация, вы ищете remote", "warning", "Уточните возможность удалённой работы");
      } else {
        addStrength("✈️", "Релокация указана в вакансии", "good", "Работодатель упоминает релокацию");
      }
    } else {
      locationScore = want === "remote" ? 30 : 60;
      addWarning("🏢", "Работа в офисе", "warning", `Локация: ${vacancy.location || "не указана"}`);
    }
  }

  // ---------------- weighted result ----------------
  const factors = [
    { score: skillsScore, known: skillsKnown, weight: SCORE_WEIGHTS.skills },
    { score: domainScore, known: domainKnown, weight: SCORE_WEIGHTS.domain },
    { score: experienceScore, known: experienceKnown, weight: SCORE_WEIGHTS.experience },
    { score: languageScore, known: languageKnown, weight: SCORE_WEIGHTS.language },
    { score: educationScore, known: educationKnown, weight: SCORE_WEIGHTS.education },
    { score: locationScore, known: formatKnown, weight: SCORE_WEIGHTS.locationFormat },
  ];
  const knownFactors = factors.filter((f) => f.known);
  const knownWeight = knownFactors.reduce((sum, f) => sum + f.weight, 0);
  let overallScore =
    knownWeight > 0
      ? clampScore(knownFactors.reduce((sum, f) => sum + f.score * f.weight, 0) / knownWeight)
      : 50;
  const roleFamily = detectWorkFamily(queryCtx?.role || profile.targetTitle || "");
  const jobFamily = detectWorkFamily(vacancy.title || "");
  if (roleFamily === "research" && jobFamily === "engineering") {
    overallScore = Math.min(overallScore, 45);
    warnings.unshift({
      icon: "🧭",
      label: "Другая функция: инженерная вакансия",
      severity: "warning",
      detail: "Целевая роль — исследовательская, а вакансия — инженерная",
    });
  }

  const confidence =
    knownFactors.length >= 4 && knownWeight >= 0.6
      ? "high"
      : knownFactors.length >= 2
      ? "medium"
      : "low";

  const summaryParts: string[] = [];
  if (matchedSkills.length > 0) summaryParts.push(`совпало навыков: ${matchedSkills.length}`);
  if (overlapGroups.length > 0) summaryParts.push(`домен: ${overlapGroups.map((g) => DOMAIN_LABELS[g]).join(", ")}`);
  if (warnings.length > 0) summaryParts.push(warnings[0].label);
  const summary =
    confidence === "low"
      ? "Мало данных для уверенной оценки: проверьте требования в карточке вакансии."
      : summaryParts.length > 0
      ? summaryParts.join("; ")
      : "Явных совпадений или явных блокеров не найдено.";

  return {
    overallScore,
    weightedScores: {
      skills: skillsScore,
      domain: domainScore,
      experience: experienceScore,
      locationFormat: locationScore,
      language: languageScore,
      education: educationScore,
    },
    strengths: strengths.slice(0, 5),
    warnings: warnings.slice(0, 3),
    knownFactors: knownFactors.length,
    confidence,
    summary,
  };
}