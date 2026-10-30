import { jsPDF } from "jspdf";
import { Vacancy } from "../types";
import { getFormattedDate, getVacanciesExportFileName } from "./fileNaming";

export function downloadTextFile(content: string, fileName: string, mimeType = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateAndDownloadPdf(
  title: string,
  contentMarkdown: string,
  fileName: string,
  meta?: { candidateName?: string; subtitle?: string }
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const maxWidth = pageWidth - margin * 2;
  let cursorY = margin + 5;

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text(title.toUpperCase(), margin, cursorY);
  cursorY += 7;

  if (meta?.candidateName || meta?.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    const sub = [meta.candidateName, meta.subtitle].filter(Boolean).join(" | ");
    doc.text(sub, margin, cursorY);
    cursorY += 6;
  }

  // Decorative line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 8;

  // Process markdown/text content lines
  const rawLines = contentMarkdown.split("\n");
  doc.setFontSize(10);

  for (const line of rawLines) {
    const trimmed = line.trim();

    if (cursorY > 270) {
      doc.addPage();
      cursorY = margin + 5;
    }

    if (!trimmed) {
      cursorY += 4;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      cursorY += 2;
      const text = trimmed.replace(/^#\s+/, "");
      doc.text(text, margin, cursorY);
      cursorY += 6;
    } else if (trimmed.startsWith("## ")) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59);
      cursorY += 3;
      const text = trimmed.replace(/^##\s+/, "");
      doc.text(text, margin, cursorY);
      cursorY += 5;
    } else if (trimmed.startsWith("### ")) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      const text = trimmed.replace(/^###\s+/, "");
      doc.text(text, margin, cursorY);
      cursorY += 4.5;
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const text = trimmed.replace(/^[-*]\s+/, "");
      const wrapped = doc.splitTextToSize(`•  ${text}`, maxWidth - 4);
      doc.text(wrapped, margin + 3, cursorY);
      cursorY += wrapped.length * 4.5 + 1;
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      // Clean bold markers for pdf rendering
      const cleanText = trimmed.replace(/\*\*(.*?)\*\*/g, "$1");
      const wrapped = doc.splitTextToSize(cleanText, maxWidth);
      doc.text(wrapped, margin, cursorY);
      cursorY += wrapped.length * 4.5 + 1;
    }
  }

  doc.save(fileName);
}

export function exportVacanciesCsv(vacancies: Vacancy[], dateStr?: string) {
  const date = dateStr || getFormattedDate();
  const headers = [
    "Title",
    "Company",
    "Location",
    "Remote",
    "Deadline",
    "Language Requirements",
    "Salary",
    "Match Score",
    "Visa Sponsorship",
    "Source",
    "URL",
    "Match Reason",
  ];

  const escapeCsv = (val: any) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = vacancies.map((v) => [
    escapeCsv(v.title),
    escapeCsv(v.company),
    escapeCsv(v.location),
    escapeCsv(v.isRemote ? "Yes" : "No"),
    escapeCsv(v.deadline),
    escapeCsv(v.languageRequirements),
    escapeCsv(v.salaryRange || "N/A"),
    escapeCsv(v.matchScore + "%"),
    escapeCsv(v.visaSponsorship),
    escapeCsv(v.source),
    escapeCsv(v.url),
    escapeCsv(v.matchReason),
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const fileName = getVacanciesExportFileName(date);
  downloadTextFile(csvContent, fileName, "text/csv;charset=utf-8");
}

export function generateIcsCalendar(
  jobTitle: string,
  company: string,
  deadlineDateStr: string,
  jobUrl?: string,
  notes?: string
) {
  let targetDate = new Date(deadlineDateStr);
  if (isNaN(targetDate.getTime())) {
    // If deadline is text like "Open until filled", default to 14 days ahead
    targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 14);
  }

  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, "0");
  const day = String(targetDate.getDate()).padStart(2, "0");
  const icsDate = `${year}${month}${day}T120000Z`;
  const icsEndDate = `${year}${month}${day}T130000Z`;
  const nowIcs = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const eventSummary = `Deadline: Apply to ${jobTitle} at ${company}`;
  const description = `Application Deadline for ${jobTitle} at ${company}.\n\nJob Link: ${jobUrl || "N/A"}\n\nNotes: ${notes || "Submit tailored CV and Cover letter."}`;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Global AI Job Search//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:job-deadline-${Date.now()}@jobsearchai.app`,
    `DTSTAMP:${nowIcs}`,
    `DTSTART:${icsDate}`,
    `DTEND:${icsEndDate}`,
    `SUMMARY:${eventSummary}`,
    `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
    `URL:${jobUrl || ""}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: 1 day before application deadline for ${company}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const fileName = `deadline_${company.toLowerCase().replace(/[^a-z0-9]/g, "")}_${year}-${month}-${day}.ics`;
  downloadTextFile(icsContent, fileName, "text/calendar;charset=utf-8");
}

export function getGoogleCalendarUrl(
  jobTitle: string,
  company: string,
  deadlineDateStr: string,
  jobUrl?: string
): string {
  let targetDate = new Date(deadlineDateStr);
  if (isNaN(targetDate.getTime())) {
    targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 14);
  }

  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, "0");
  const day = String(targetDate.getDate()).padStart(2, "0");
  const dateVal = `${year}${month}${day}`;

  const text = encodeURIComponent(`Deadline: Apply for ${jobTitle} at ${company}`);
  const details = encodeURIComponent(`Application deadline for ${jobTitle} at ${company}.\nVacancy link: ${jobUrl || ""}`);
  
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dateVal}/${dateVal}&details=${details}`;
}
