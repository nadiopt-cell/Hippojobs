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



