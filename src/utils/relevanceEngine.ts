/**
 * Universal Relevance & Job Matching Engine
 * Dynamically categorizes career tracks, matches domain specialties, and eliminates non-relevant listings for ANY tech/engineering/product profession.
 */

export interface CandidateQueryContext {
  role: string;
  keywords?: string;
  candidateSkills?: string | string[];
}

export type JobTrack =
  | "TECH_RND"
  | "SALES_COMMERCIAL"
  | "PRODUCT_DESIGN"
  | "LEGAL_COMPLIANCE"
  | "PEOPLE_HR"
  | "OPERATIONS_ADMIN"
  | "GENERAL_SERVICE";

// Detect the candidate's intended track dynamically from their role/skills
export function detectCandidateTrack(ctx: CandidateQueryContext): Set<JobTrack> {
  const skillsStr = Array.isArray(ctx.candidateSkills)
    ? ctx.candidateSkills.join(" ")
    : ctx.candidateSkills || "";
  const text = `${ctx.role || ""} ${ctx.keywords || ""} ${skillsStr}`.toLowerCase();

  const tracks = new Set<JobTrack>();

  const isSalesIntent = /\b(sales|account\s*executive|bdr|sdr|business\s*development|pre-sales|presales|sales\s*engineer|commercial\s*director|key\s*account)\b/i.test(text);
  const isLegalIntent = /\b(lawyer|legal|counsel|attorney|paralegal|jurist|datenschutz|compliance)\b/i.test(text);
  const isHRIntent = /\b(human\s*resources|recruiter|recruiting|talent\s*acquisition|people\s*operations|payroll|hr\s*manager)\b/i.test(text);
  const isProductDesignIntent = /\b(product\s*manager|product\s*owner|ux|ui|designer|ux\/ui|design\s*system|figma|ux\s*researcher)\b/i.test(text);
  const isOperationsIntent = /\b(facility|ohs|ehs|occupational\s*health|safety\s*officer|procurement|supply\s*chain|logistics|purchasing)\b/i.test(text);

  if (isSalesIntent) tracks.add("SALES_COMMERCIAL");
  if (isLegalIntent) tracks.add("LEGAL_COMPLIANCE");
  if (isHRIntent) tracks.add("PEOPLE_HR");
  if (isProductDesignIntent) tracks.add("PRODUCT_DESIGN");
  if (isOperationsIntent) tracks.add("OPERATIONS_ADMIN");

  // Default / Primary Tech track if not solely searching for sales/HR/legal/ops
  if (tracks.size === 0 || /\b(engineer|developer|scientist|analyst|architect|specialist|devops|programmer|tech|data|gis|cloud|qa|fullstack|backend|frontend|ios|android|ml|ai|vision|remote\s*sensing)\b/i.test(text)) {
    tracks.add("TECH_RND");
  }

  return tracks;
}

// Detect the job's track from its title and description
export function detectJobTrack(title: string, tags: string[] = [], description: string = ""): JobTrack {
  const jobText = `${title} ${tags.join(" ")} ${description.slice(0, 300)}`.toLowerCase();

  // 1. Sales & Commercial (Sales Engineering, Pre-Sales, Account Executive, Sales Director)
  if (
    /\b(sales\s*engineer|sales\s*engineering|director\s*sales|sales\s*director|pre-sales|presales|solution\s*sales|account\s*executive|bdr|sdr|business\s*development\s*representative|inside\s*sales|sales\s*manager|sales\s*rep|sales\s*compensation|enterprise\s*sales|channel\s*sales|telemarketer|cold\s*caller)\b/i.test(jobText)
  ) {
    return "SALES_COMMERCIAL";
  }

  // 2. Legal & Compliance
  if (
    /\b(lawyer|legal\s*counsel|counsel|attorney|paralegal|jurist|juristin|rechtsanwalt|notar|datenschutzbeauftragter|privacy\s*counsel|data\s*privacy\s*lawyer)\b/i.test(jobText)
  ) {
    return "LEGAL_COMPLIANCE";
  }

  // 3. HR & People Ops
  if (
    /\b(human\s*resources|recruiter|recruiting|talent\s*acquisition|payroll|people\s*operations|hr\s*manager|hr\s*specialist|hr\s*generalist|people\s*partner)\b/i.test(jobText)
  ) {
    return "PEOPLE_HR";
  }

  // 4. Operations, Facilities, OHS, Purchasing, Logistics
  if (
    /\b(ohs|ehs|occupational\s*health|safety\s*officer|safety\s*specialist|contract\s*management|contract\s*manager|contracts\s*specialist|procurement|supply\s*chain|logistics|purchasing|facility\s*manager|facility\s*management|workforce\s*optimization|workforce\s*management|solution\s*manager|customer\s*developer\s*experience|customer\s*experience\s*manager|cx\s*manager)\b/i.test(jobText)
  ) {
    return "OPERATIONS_ADMIN";
  }

  // 5. General Non-Tech / Physical / Medical / Clerical
  if (
    /\b(pharma|pharmazie|pharmaziepraktikant|apotheke|apotheker|pta|pka|pflege|pfleger|krankenpflege|nursing|nurse|dental|dentist|zahnarzt|arzt|ärztin|medical\s*doctor|physician|therapist|hebamme|office\s*assistant|receptionist|patient\s*care|data\s*entry|clerk|cashier|cook|barista|driver|fahrer|lagerist|warehouse|schlosser|handwerker|cleaner|reinigungskraft|security\s*guard|sicherheitsdienst|waiter|waitress|kellner|bäckerei|verkäufer|verkäuferin)\b/i.test(jobText)
  ) {
    return "GENERAL_SERVICE";
  }

  // 6. Product & Design
  if (
    /\b(product\s*manager|product\s*owner|ux\s*designer|ui\s*designer|ux\/ui|product\s*designer|ux\s*researcher|lead\s*designer)\b/i.test(jobText)
  ) {
    return "PRODUCT_DESIGN";
  }

  return "TECH_RND";
}

// Substantive domain stop-words (generic modifiers that don't specify a technical field)
const GENERIC_MODIFIERS = new Set([
  "senior", "lead", "junior", "middle", "principal", "staff", "head", "director", "expert",
  "specialist", "engineer", "developer", "manager", "architect", "consultant", "intern",
  "full", "stack", "fullstack", "part", "time", "remote", "global", "worldwide", "officer",
  "team", "level", "tech", "technology", "solutions", "solution", "services", "service", "oder", "und", "with",
  "and", "for", "the", "in", "at", "to", "of", "m/w/d", "f/m/d", "f/m/x", "m/f/d", "de", "en", "data", "experience",
  "lifecycle", "contract", "management", "customer", "group", "holding", "company", "center", "centre"
]);

// Extract meaningful technical domain tokens from search query
export function extractDomainTokens(ctx: CandidateQueryContext): string[] {
  const skillsStr = Array.isArray(ctx.candidateSkills)
    ? ctx.candidateSkills.join(" ")
    : ctx.candidateSkills || "";
  const combined = `${ctx.role || ""} ${ctx.keywords || ""} ${skillsStr}`.toLowerCase();

  const words = combined
    .replace(/[^\w\sа-яё-]/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !GENERIC_MODIFIERS.has(w));

  // Multi-word domain compounds
  const compounds: string[] = [];
  if (/earth\s*observation/i.test(combined)) compounds.push("earth observation");
  if (/remote\s*sensing/i.test(combined)) compounds.push("remote sensing");
  if (/computer\s*vision/i.test(combined)) compounds.push("computer vision");
  if (/machine\s*learning/i.test(combined)) compounds.push("machine learning");
  if (/deep\s*learning/i.test(combined)) compounds.push("deep learning");
  if (/data\s*science|data\s*scientist/i.test(combined)) compounds.push("data science", "data scientist");
  if (/full\s*stack/i.test(combined)) compounds.push("full stack");
  if (/cloud\s*infrastructure/i.test(combined)) compounds.push("cloud infrastructure");
  if (/product\s*design/i.test(combined)) compounds.push("product design");
  if (/ux\s*ui|ui\s*ux/i.test(combined)) compounds.push("ux", "ui");

  return Array.from(new Set([...compounds, ...words]));
}

/**
 * Universal Relevancy Filter for Job Listings
 * Returns TRUE if the vacancy genuinely matches the candidate's field and profession.
 */
export function isUniversallyRelevantJob(
  job: {
    title: string;
    keyRequirements?: string[];
    company?: string;
    description?: string;
  },
  ctx: CandidateQueryContext
): boolean {
  const jobTitle = (job.title || "").trim();
  const jobReqs = job.keyRequirements || [];
  const jobCompany = job.company || "";
  const jobDesc = job.description || "";

  // 1. Detect candidate desired tracks
  const candidateTracks = detectCandidateTrack(ctx);
  // 2. Detect job track
  const jobTrack = detectJobTrack(jobTitle, jobReqs, jobDesc);

  // If candidate is NOT seeking Sales/Commercial, reject all Sales/Commercial roles (e.g. Director Sales Engineering)
  if (!candidateTracks.has("SALES_COMMERCIAL") && jobTrack === "SALES_COMMERCIAL") {
    return false;
  }

  // Reject Legal, HR, Operations/OHS, General Service if not in candidate tracks
  if (!candidateTracks.has("LEGAL_COMPLIANCE") && jobTrack === "LEGAL_COMPLIANCE") return false;
  if (!candidateTracks.has("PEOPLE_HR") && jobTrack === "PEOPLE_HR") return false;
  if (!candidateTracks.has("OPERATIONS_ADMIN") && jobTrack === "OPERATIONS_ADMIN") return false;
  if (!candidateTracks.has("GENERAL_SERVICE") && jobTrack === "GENERAL_SERVICE") return false;

  // 3. Outdated or incompatible legacy enterprise middleware check (unless candidate explicitly asked for it)
  const queryStr = `${ctx.role || ""} ${ctx.keywords || ""}`.toLowerCase();
  const legacyStack = /\b(webmethods|tibco|biztalk|siebel|as400|mainframe|cobol|sap\s*abap)\b/i;
  if (legacyStack.test(jobTitle) && !legacyStack.test(queryStr)) {
    return false;
  }

  // 3.1 Exclude strict US-only / ITAR / US Security Clearance jobs if candidate did not explicitly target US
  const isCandidateExplicitUS = /\b(usa|united\s*states|сша|us\s*only)\b/i.test(queryStr);
  const isStrictUSClearance = /\b(itar\s*restricted|us\s*citizenship\s*required|active\s*security\s*clearance|ts\/sci|top\s*secret\s*clearance|dod\s*secret|us\s*person\s*only|secret\s*clearance)\b/i.test(
    `${jobTitle} ${jobReqs.join(" ")} ${jobDesc}`
  );
  if (isStrictUSClearance && !isCandidateExplicitUS) {
    return false;
  }

  // 4. Domain & Specialty Relevance Check
  const domainTokens = extractDomainTokens(ctx);
  if (domainTokens.length === 0) {
    return true; // General search
  }

  const jobText = `${jobTitle} ${jobReqs.join(" ")} ${jobCompany} ${jobDesc.slice(0, 500)}`.toLowerCase();

  // Check if job text matches domain tokens
  let hasDomainOverlap = domainTokens.some((tok) => jobText.includes(tok));

  // Specialized Earth Observation / Remote Sensing check
  const isEOCandidate = domainTokens.some((t) =>
    ["earth observation", "remote sensing", "gis", "geospatial", "satellite", "sar", "sentinel", "gdal", "qgis"].includes(t)
  );

  if (isEOCandidate) {
    const isEOJob =
      /\b(earth\s*observation|remote\s*sensing|gis|geospatial|satellite|sar|sentinel|landsat|gdal|rasterio|geodata|spatial|photogrammetry|cartography|mapping|space|orbit|planetary|geodesy|qgis|arcgis|esri|mapbox|carto|planet|up42|liveeo|eomap|iceye|spire|kayrros|satellogic|maxar|esa|dlr|blacksky|capella|pixxel|planetek|telespazio|fugro|woolpert|nv5|gaf|orbica)\b/i.test(
        jobText
      );
    if (!isEOJob) return false;
  }

  // Specialized Mobile / iOS / Android check
  const isMobileCandidate = domainTokens.some((t) => ["ios", "swift", "android", "kotlin", "flutter", "react native"].includes(t));
  if (isMobileCandidate && !isEOCandidate) {
    const isMobileJob = /\b(ios|swift|swiftui|android|kotlin|mobile|flutter|react\s*native)\b/i.test(jobText);
    if (!isMobileJob && !hasDomainOverlap) return false;
  }

  return hasDomainOverlap || jobTrack === "TECH_RND";
}
