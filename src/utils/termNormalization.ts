/**
 * Normalises Russian job titles to English search queries.
 * The job sources and the matching engine are English-centric, so a Russian
 * role like "картографирование" would otherwise be sent as-is and match nothing.
 */
function hasWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-zа-яё0-9])${escaped}([^a-zа-яё0-9]|$)`, "i").test(text);
}

export function normalizeSearchRole(role: string): string {
  const text = String(role || "").trim();
  if (!text || !/[а-яё]/i.test(text)) return text;

  const domains = new Set<
    "cartography" | "gis" | "remote" | "forestry" | "ecology" | "geoscience" | "academic"
  >();

  if (/картограф|топограф|геодез/i.test(text)) {
    domains.add("cartography");
    domains.add("gis");
  }
  if (/геоинформатик|геоинформационн/i.test(text) || hasWord(text, "гис")) domains.add("gis");
  if (/дистанционн[а-яё]*\s+зондирован|спутников/i.test(text) || hasWord(text, "дзз")) domains.add("remote");
  if (/лесн|лесоводств/i.test(text)) domains.add("forestry");
  if (/эколог|природоохран/i.test(text)) domains.add("ecology");
  if (/геолог|геофизик/i.test(text)) domains.add("geoscience");
  if (/аспирант|докторант|постдок|исследовател/i.test(text)) domains.add("academic");

  if (domains.has("cartography")) domains.delete("gis");
  if (domains.has("forestry")) domains.delete("remote");

  const labels: Record<string, string> = {
    cartography: "GIS Analyst",
    gis: "GIS Specialist",
    remote: "Remote Sensing Specialist",
    forestry: "Forestry / Remote Sensing Specialist",
    ecology: "Ecologist / GIS Analyst",
    geoscience: "Geoscientist / GIS Specialist",
    academic: "Researcher / Academic",
  };

  const roles = [...domains].map((d) => labels[d]).filter(Boolean);
  return roles.length > 0 ? roles.slice(0, 2).join(" / ") : text;
}

/**
 * Domain keywords to add to the search query. A Russian title like
 * "картографирование" is a skill, not a marketable English job title, so we
 * search for a broad role (GIS Analyst) plus these keywords.
 */
export function getSearchDomainKeywords(role: string): string[] {
  const text = String(role || "").toLowerCase();
  const keywords = new Set<string>();

  if (/картограф|картографирован|топограф|cartograph/i.test(text)) {
    keywords.add("GIS");
    keywords.add("cartography");
    keywords.add("mapping");
    keywords.add("geospatial");
  }
  if (/геоинформатик|геоинформационн/i.test(text) || hasWord(text, "гис") || /(^|[^a-z])gis([^a-z]|$)/i.test(text)) {
    keywords.add("GIS");
    keywords.add("geospatial");
    keywords.add("spatial analysis");
  }
  if (/дистанционн[а-яё]*\s+зондирован/i.test(text) || hasWord(text, "дзз") || /remote\s*sensing/i.test(text)) {
    keywords.add("remote sensing");
    keywords.add("satellite");
    keywords.add("earth observation");
  }
  if (/лесн|лесоводств|forest/i.test(text)) {
    keywords.add("forestry");
    keywords.add("forest monitoring");
  }
  if (/эколог|ecolog/i.test(text)) {
    keywords.add("ecology");
    keywords.add("environmental");
  }
  if (/геодез|geodes/i.test(text)) {
    keywords.add("geodesy");
    keywords.add("surveying");
  }

  return Array.from(keywords).slice(0, 10);
}