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
    cartography: "Cartography / GIS Specialist",
    gis: "GIS Specialist",
    remote: "Remote Sensing Specialist",
    forestry: "Forestry / Remote Sensing Specialist",
    ecology: "Ecologist / GIS Specialist",
    geoscience: "Geoscientist / GIS Specialist",
    academic: "Researcher / Academic",
  };

  const roles = [...domains].map((d) => labels[d]).filter(Boolean);
  return roles.length > 0 ? roles.slice(0, 2).join(" / ") : text;
}