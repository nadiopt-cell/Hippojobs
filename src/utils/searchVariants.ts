/**
 * Builds domain-agnostic search variants from the candidate profile.
 * Nothing about a specific profession is hard-coded here: every variant is
 * derived from the parsed CV (target title, skills and location).
 */
import { CandidateProfile } from "../types";
import { getSearchDomainKeywords, normalizeSearchRole } from "./termNormalization";

export type SearchVariantId = "target" | "broad" | "skills";

export interface SearchVariant {
  id: SearchVariantId;
  label: string;
  hint: string;
  icon: string;
  role: string;
  keywords: string;
}

const LEVEL_PREFIX =
  /^(senior|lead|principal|staff|chief|head of|junior|mid-level|junior\/mid|ведущий|старший|главный|младший)\s+/i;

export function stripSeniority(role: string): string {
  const text = String(role || "").trim();
  const stripped = text.replace(LEVEL_PREFIX, "").replace(/\s{2,}/g, " ").trim();
  return stripped || text;
}

function cleanSkills(skills?: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of skills || []) {
    const skill = String(raw || "").trim();
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(skill);
  }
  return out;
}

function uniqueKeywords(...groups: string[][]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const group of groups) {
    for (const raw of group) {
      const item = String(raw || "").trim();
      if (!item) continue;
      const key = item.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

const joinKeywords = (items: string[], limit = 8) => items.slice(0, limit).join(", ");

export function buildSearchVariants(profile: CandidateProfile, limit = 3): SearchVariant[] {
  const title = String(profile?.targetTitle || "").trim();
  const skills = cleanSkills(profile?.skills);
  if (!title && skills.length === 0) return [];

  const baseRole = title || skills.slice(0, 2).join(" / ");
  const broadRole = normalizeSearchRole(stripSeniority(baseRole));
  const domainKeywords = getSearchDomainKeywords(baseRole);

  const candidates: SearchVariant[] = [
    {
      id: "target",
      label: "Целевая роль",
      hint: "Название из резюме — самый точный запрос",
      icon: "🎯",
      role: baseRole,
      keywords: joinKeywords(skills, 6),
    },
    {
      id: "broad",
      label: "Без уровня",
      hint: "Убирает Senior/Lead и добавляет смежные термины",
      icon: "🧭",
      role: broadRole || stripSeniority(baseRole),
      keywords: joinKeywords(uniqueKeywords(skills, domainKeywords), 8),
    },
    {
      id: "skills",
      label: "По навыкам",
      hint: "Помогает, если название роли слишком узкое",
      icon: "🧩",
      role: skills.slice(0, 3).join(" / ") || stripSeniority(baseRole),
      keywords: joinKeywords(skills, 8),
    },
  ];

  const seen = new Set<string>();
  const variants: SearchVariant[] = [];
  for (const variant of candidates) {
    const role = variant.role.trim();
    if (!role) continue;
    const key = `${role.toLowerCase()}|${variant.keywords.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    variants.push({ ...variant, role });
  }
  return variants.slice(0, Math.max(1, limit));
}
