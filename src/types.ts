export type PositionType = "job" | "phd" | "postdoc" | "researcher" | "internship";

export type SearchMode = "jobs" | "phd" | "postdoc" | "academic_all";

export interface AcademicDetails {
  researchField?: string;
  university?: string;
  supervisor?: string;
  funding?: string;
  contractDuration?: string;
  requiredDegree?: string;
  researchTopic?: string;
}

export interface MatchStrength {
  icon: string;
  label: string;
  level: "excellent" | "good" | "meets";
  detail?: string;
}

export interface MatchWarning {
  icon: string;
  label: string;
  severity: "warning" | "blocker";
  detail?: string;
}

export interface MatchAnalysis {
  overallScore: number;
  weightedScores: {
    skills: number;
    domain: number;
    experience: number;
    locationFormat: number;
    language: number;
    education: number;
  };
  strengths: MatchStrength[];
  warnings: MatchWarning[];
  /** How many of the six factors had enough real data to be scored. */
  knownFactors?: number;
  confidence?: "high" | "medium" | "low";
  /** One-line evidence-based explanation, safe to show to the user. */
  summary?: string;
}

export interface SavedSearchPreset {
  id: string;
  name: string;
  icon: string;
  searchMode: SearchMode;
  role: string;
  locations: string;
  experienceLevel: string;
  workFormat: "all" | "remote" | "onsite" | "hybrid";
  keywords: string;
  includeKeywords?: string;
  excludeKeywords?: string;
  regionFilter?: string;
  languageFilter?: string;
  educationFilter?: string;
  lastCount?: number;
  lastCheckedAt?: string;
  createdAt: string;
}

export interface AlertNotificationItem {
  id: string;
  presetId: string;
  presetName: string;
  presetIcon: string;
  timestamp: string;
  totalFound: number;
  newJobsCount: number;
  newPhdCount: number;
  newPostdocCount: number;
  sourcesCount: number;
  topMatches: {
    id: string;
    title: string;
    company: string;
    url: string;
    matchScore: number;
    positionType?: PositionType;
  }[];
  read: boolean;
}


export interface Vacancy {
  id: string;
  title: string;
  titleRu?: string;
  company: string;
  location: string;
  locationRu?: string;
  isRemote: boolean;
  workFormat?: "remote" | "onsite" | "hybrid";
  visaSponsorship: string;
  visaSponsorshipRu?: string;
  hasRelocation?: boolean;
  region?: "worldwide" | "europe" | "north_america" | "cis" | "asia" | "latam" | "other";
  url: string;
  urlIsPlaceholder?: boolean;
  deadline: string;
  languageRequirements: string;
  languageRequirementsRu?: string;
  localLanguageRequired?: boolean;
  educationLevel?: "any" | "bachelor" | "master" | "phd";
  educationLevelRu?: string;
  salaryRange?: string;
  salaryRangeRu?: string;
  keyRequirements: string[];
  keyRequirementsRu?: string[];
  matchScore: number;
  matchReason: string;
  matchAnalysis?: MatchAnalysis;
  /** Real metadata supplied by the source (department, company domain, categories). Not user requirements. */
  tags?: string[];
  positionType?: PositionType;
  academicDetails?: AcademicDetails;
  source: string;
  description: string;
  descriptionRu?: string;
  status?: "new" | "saved" | "to_apply" | "applied" | "interviewing" | "offer" | "rejected";
}

export interface CandidateExperience {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface CandidateEducation {
  degree: string;
  institution: string;
  year?: string;
}

export interface CandidateProfile {
  fullName: string;
  targetTitle: string;
  summary: string;
  email: string;
  phone: string;
  location: string;
  skills: string[];
  experience: CandidateExperience[];
  education: CandidateEducation[];
  languages: string[];
}

export interface TailoredPackage {
  id: string;
  vacancyId?: string;
  jobTitle: string;
  company: string;
  date: string; // YYYY-MM-DD
  folderName: string; // docs/<job_company_YYYY-MM-DD>
  resumeFileName: string; // resume_YYYY-MM-DD.pdf
  coverLetterFileName: string; // cover_letter_YYYY-MM-DD.pdf
  notesFileName: string; // notes_YYYY-MM-DD.md
  tailoredResumeMarkdown: string;
  coverLetterMarkdown: string;
  notesMarkdown: string;
  atsKeywords: string[];
  customizationSummary: string;
  suggestedDeadline: string;
  applicationMode?: "industry" | "academic";
}

export interface JobTrackerItem {
  id: string;
  vacancyId?: string;
  title: string;
  company: string;
  location: string;
  url: string;
  deadline: string;
  status: "to_apply" | "applied" | "interviewing" | "offer" | "rejected";
  dateAdded: string; // YYYY-MM-DD
  notes: string;
  packageId?: string;
}

export interface StrictFilters {
  excludeExpired: boolean;
  excludeLocalLanguage: boolean;
  excludePostdoc: boolean;
}
