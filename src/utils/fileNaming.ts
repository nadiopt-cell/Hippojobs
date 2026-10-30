/**
 * Utilities for strictly formatted Latin file and directory naming with YYYY-MM-DD dates
 */

export function getFormattedDate(d = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function slugifyLatin(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 35) || "job";
}

export function getJobFolderSlug(jobTitle: string, company: string, dateStr?: string): string {
  const date = dateStr || getFormattedDate();
  const slug = slugifyLatin(`${jobTitle}-${company}`);
  return `docs/${slug}_${date}`;
}

export function getResumeFileName(dateStr?: string, extension = "pdf"): string {
  const date = dateStr || getFormattedDate();
  return `resume_${date}.${extension}`;
}

export function getCoverLetterFileName(dateStr?: string, extension = "pdf"): string {
  const date = dateStr || getFormattedDate();
  return `cover_letter_${date}.${extension}`;
}

export function getNotesFileName(dateStr?: string): string {
  const date = dateStr || getFormattedDate();
  return `notes_${date}.md`;
}

export function getVacanciesExportFileName(dateStr?: string): string {
  const date = dateStr || getFormattedDate();
  return `vacancies_${date}.csv`;
}

export function getSearchReportFileName(dateStr?: string): string {
  const date = dateStr || getFormattedDate();
  return `search_report_${date}.md`;
}
