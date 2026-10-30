/**
 * Utility functions for generating direct, accurate vacancy links,
 * official company career portals, and precise search URLs across all job services.
 */

// Known official career boards for top IT, Space, Geospatial, Earth Observation & Tech employers
const KNOWN_COMPANY_CAREERS: Record<string, string> = {
  // Earth Observation, Space, Geospatial, Remote Sensing
  liveeo: "https://www.welcometothejungle.com/en/companies/liveeo",
  "live-eo": "https://www.welcometothejungle.com/en/companies/liveeo",
  up42: "https://jobs.lever.co/up42",
  planet: "https://www.planet.com/careers/",
  "planet labs": "https://www.planet.com/careers/",
  eomap: "https://www.eomap.com/careers/",
  iceye: "https://www.iceye.com/careers",
  spire: "https://spire.com/careers/",
  "spire global": "https://spire.com/careers/",
  kayrros: "https://www.kayrros.com/careers/",
  satellogic: "https://satellogic.com/careers/",
  dlr: "https://www.dlr.de/en/career",
  esa: "https://jobs.esa.int/",
  "european space agency": "https://jobs.esa.int/",
  airbus: "https://www.airbus.com/en/careers",
  "airbus defence": "https://www.airbus.com/en/careers",
  "airbus ds": "https://www.airbus.com/en/careers",
  maxar: "https://www.maxar.com/careers",
  esri: "https://www.esri.com/en-us/about/careers/job-search",
  descartes: "https://descarteslabs.com/careers/",
  "descartes labs": "https://descarteslabs.com/careers/",
  picterra: "https://picterra.ch/careers/",
  sinergise: "https://www.sinergise.com/careers/",
  "sentinel hub": "https://www.sinergise.com/careers/",
  ghgsat: "https://apply.workable.com/ghgsat/",
  earthdaily: "https://earthdaily.com/careers/",
  "earthdaily analytics": "https://earthdaily.com/careers/",
  mda: "https://mda.space/en/careers/",
  "mda space": "https://mda.space/en/careers/",
  teledyne: "https://www.teledyne.com/en-us/careers",
  "teledyne geospatial": "https://teledyneoptech.com/en/careers/",
  blacksky: "https://www.blacksky.com/careers/",
  capella: "https://www.capellaspace.com/careers/",
  "capella space": "https://www.capellaspace.com/careers/",
  "orbital insight": "https://orbitalinsight.com/company/careers",
  he360: "https://www.he360.com/careers/",
  "hawkeye 360": "https://www.he360.com/careers/",
  "tomorrow.io": "https://www.tomorrow.io/careers/",
  pixxel: "https://www.pixxel.space/careers",
  synspective: "https://synspective.com/recruit/",
  axelspace: "https://axelspace.com/careers/",
  bayanat: "https://www.space42.ai/careers",
  space42: "https://www.space42.ai/careers",
  planetek: "https://www.planetek.it/eng/careers",
  telespazio: "https://www.telespazio.com/en/careers",
  "telespazio vega": "https://www.telespazio-vega.de/career",
  cgi: "https://www.cgi.com/en/careers",
  fugro: "https://www.fugro.com/careers",
  woolpert: "https://woolpert.com/careers/",
  nv5: "https://www.nv5.com/careers/",
  "nv5 geospatial": "https://www.nv5.com/careers/",
  mapbox: "https://www.mapbox.com/careers",
  carto: "https://carto.com/careers/",
  eox: "https://eox.at/jobs/",
  gaf: "https://www.gaf.de/career",
  "gaf ag": "https://www.gaf.de/career",
  cloudeo: "https://www.cloudeo.group/careers",
  spaceknow: "https://spaceknow.com/careers/",
  orbica: "https://orbica.com/careers/",
  geocento: "https://geocento.com/careers/",
  capgemini: "https://www.capgemini.com/careers/",
  siemens: "https://www.siemens.com/global/en/company/jobs.html",

  // Specialized Job Boards & Space Networks
  "space careers": "https://space-careers.com",
  "space crew": "https://spacecrew.com",
  "gisjobs": "https://www.gisjobs.com",
  "wellfound": "https://wellfound.com/jobs",
  "himalayas": "https://himalayas.app/jobs",
  "we work remotely": "https://weworkremotely.com",

  // German / Berlin Tech Hub
  zalando: "https://jobs.zalando.com/",
  "delivery hero": "https://careers.deliveryhero.com/",
  n26: "https://n26.com/en-eu/careers",
  hellofresh: "https://careers.hellofresh.com/",
  tier: "https://www.tier.app/careers",
  "tier mobility": "https://www.tier.app/careers",
  personio: "https://www.personio.com/careers/",
  contentful: "https://www.contentful.com/careers/",
  getyourguide: "https://careers.getyourguide.com/",

  // Kazakhstan & CIS Tech
  kaspi: "https://jobs.kaspi.kz",
  "kaspi.kz": "https://jobs.kaspi.kz",
  kolesa: "https://kolesa.group/vacancies",
  "kolesa group": "https://kolesa.group/vacancies",
  yandex: "https://yandex.ru/jobs/vacancies",
  яндекс: "https://yandex.ru/jobs/vacancies",
  "t-bank": "https://www.tbank.ru/career/it/",
  "т-банк": "https://www.tbank.ru/career/it/",
  тинькофф: "https://www.tbank.ru/career/it/",
  tinkoff: "https://www.tbank.ru/career/it/",
  indrive: "https://careers.indrive.com",
  freedom: "https://ffin.kz/career",
  "freedom holding": "https://ffin.kz/career",
  jusan: "https://jusan.kz/career",
  halyk: "https://halykbank.kz/about/career",
  epam: "https://www.epam.com/careers",
  "epam systems": "https://www.epam.com/careers",

  // Global Remote & Tech Giants
  gitlab: "https://about.gitlab.com/jobs/all-jobs/",
  automattic: "https://automattic.com/work-with-us/",
  spotify: "https://www.lifeatspotify.com/jobs",
  stripe: "https://stripe.com/jobs/search",
  klarna: "https://jobs.klarna.com/",
  booking: "https://careers.booking.com/",
  "booking.com": "https://careers.booking.com/",
  revolut: "https://www.revolut.com/careers/",
  uber: "https://www.uber.com/careers/",
  bolt: "https://bolt.eu/careers/",
  datadog: "https://www.datadoghq.com/careers/",
  grafana: "https://grafana.com/about/careers/",
  elastic: "https://www.elastic.co/about/careers/",
  hashicorp: "https://www.hashicorp.com/careers",
  canonical: "https://canonical.com/careers",
};

export function getCompanyCareersUrl(companyName: string = ""): string | null {
  if (!companyName) return null;
  const clean = companyName.toLowerCase().trim();
  for (const [key, url] of Object.entries(KNOWN_COMPANY_CAREERS)) {
    if (clean === key || clean.includes(key) || key.includes(clean)) {
      return url;
    }
  }
  return null;
}

export function sanitizeVacancyUrl(
  url: string | undefined | null,
  title: string = "",
  company: string = "",
  source: string = ""
): string {
  const cleanTitle = (title || "Software Engineer").trim();
  const cleanCompany = (company || "").trim();
  const lowerCompany = cleanCompany.toLowerCase();
  const query = encodeURIComponent(`${cleanTitle} ${cleanCompany}`.trim());
  const titleQuery = encodeURIComponent(cleanTitle);
  const lowerSource = (source || "").toLowerCase();

  // If already a direct link to an authentic vacancy or careers page
  if (url && typeof url === "string" && url.trim().length > 0 && !url.includes("example.com")) {
    let directUrl = url.trim();

    // Ensure valid protocol
    if (!directUrl.startsWith("http://") && !directUrl.startsWith("https://")) {
      directUrl = `https://${directUrl}`;
    }

    // Fix legacy broken Personio subdomains or invalid subpaths for LiveEO
    if (
      directUrl.includes("live-eo.jobs.personio.de") ||
      directUrl.includes("liveeo.jobs.personio.de") ||
      directUrl.includes("welcometothejungle.com/en/companies/liveeo/jobs")
    ) {
      return "https://www.welcometothejungle.com/en/companies/liveeo";
    }

    // Return the exact direct vacancy URL without transforming it into a search form!
    return directUrl;
  }

  // If URL is missing, invalid or empty, construct the most relevant destination
  const knownCareer = getCompanyCareersUrl(cleanCompany);
  if (knownCareer) return knownCareer;

  if (lowerSource.includes("hh.kz") || lowerSource.includes("казахстан")) {
    return `https://hh.kz/search/vacancy?text=${query}&search_field=name&search_field=company_name&order_by=relevance`;
  }
  if (lowerSource.includes("hh.ru") || lowerSource.includes("россия") || lowerSource.includes("headhunter")) {
    return `https://hh.ru/search/vacancy?text=${query}&search_field=name&search_field=company_name&order_by=relevance`;
  }
  if (lowerSource.includes("habr") || lowerSource.includes("хабр")) {
    return `https://career.habr.com/vacancies?q=${titleQuery}`;
  }
  if (lowerSource.includes("arbeitnow")) {
    return `https://www.arbeitnow.com/jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("remotive")) {
    return `https://remotive.com/remote-jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("jobicy")) {
    return `https://jobicy.com/jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("linkedin")) {
    return `https://www.linkedin.com/jobs/search/?keywords=${query}`;
  }
  if (lowerSource.includes("remoteok")) {
    return `https://remoteok.com/remote-jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("relocate")) {
    return `https://relocate.me/search?query=${titleQuery}`;
  }
  return `https://www.linkedin.com/jobs/search/?keywords=${query}`;
}

/**
 * Generates a targeted Google Search query designed to find the exact direct vacancy page.
 * For example: site:hh.kz/vacancy "Frontend Developer" "Kaspi"
 */
export function getExactVacancyGoogleUrl(
  title: string = "",
  company: string = "",
  source: string = ""
): string {
  const cleanTitle = title.trim();
  const cleanCompany = company.trim();
  const lowerSource = source.toLowerCase();

  let siteFilter = "";
  if (lowerSource.includes("hh.kz") || lowerSource.includes("казахстан")) {
    siteFilter = "site:hh.kz/vacancy";
  } else if (lowerSource.includes("hh.ru") || lowerSource.includes("россия") || lowerSource.includes("headhunter")) {
    siteFilter = "site:hh.ru/vacancy";
  } else if (lowerSource.includes("linkedin")) {
    siteFilter = "site:linkedin.com/jobs/view";
  } else if (lowerSource.includes("habr") || lowerSource.includes("хабр")) {
    siteFilter = "site:career.habr.com/vacancies";
  } else if (lowerSource.includes("arbeitnow")) {
    siteFilter = "site:arbeitnow.com";
  } else if (lowerSource.includes("remotive")) {
    siteFilter = "site:remotive.com";
  } else if (lowerSource.includes("jobicy")) {
    siteFilter = "site:jobicy.com";
  } else if (lowerSource.includes("remoteok")) {
    siteFilter = "site:remoteok.com";
  } else if (lowerSource.includes("relocate")) {
    siteFilter = "site:relocate.me";
  }

  const query = `${siteFilter} ${cleanTitle} ${cleanCompany} вакансия job`.trim();
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function getLinkedInDirectSearchUrl(title: string = "", company: string = ""): string {
  const cleanTitle = (title || "").trim();
  const cleanCompany = (company || "").trim();
  const query = encodeURIComponent(`${cleanTitle} ${cleanCompany}`.trim());
  return `https://www.linkedin.com/jobs/search/?keywords=${query}`;
}

export function getSourceLabel(source: string = "", url: string = ""): string {
  const lowerSource = (source || "").toLowerCase();
  const lowerUrl = (url || "").toLowerCase();

  if (lowerUrl.includes("hh.kz") || lowerSource.includes("hh.kz")) {
    return "Открыть на hh.kz (Прямая ссылка)";
  }
  if (lowerUrl.includes("hh.ru") || lowerSource.includes("hh.ru")) {
    return "Открыть на hh.ru (Прямая ссылка)";
  }
  if (lowerSource.includes("arbeitnow") || lowerUrl.includes("arbeitnow.com")) {
    return "Открыть на Arbeitnow (Прямая ссылка)";
  }
  if (lowerSource.includes("remotive") || lowerUrl.includes("remotive.com")) {
    return "Открыть на Remotive (Прямой отклик)";
  }
  if (lowerSource.includes("jobicy") || lowerUrl.includes("jobicy.com")) {
    return "Открыть на Jobicy (Прямая ссылка)";
  }
  if (lowerUrl.includes("welcometothejungle.com")) {
    return "Открыть на Welcome to the Jungle";
  }
  if (lowerUrl.includes("lever.co") || lowerUrl.includes("greenhouse.io") || lowerUrl.includes("workable.com") || lowerUrl.includes("ashbyhq.com")) {
    return "Открыть форму отклика (ATS Direct)";
  }
  if (lowerSource.includes("careers") || lowerSource.includes("portal") || lowerUrl.includes("/careers") || lowerUrl.includes("/jobs")) {
    return "Официальный карьерный портал";
  }
  if (lowerSource.includes("linkedin") || lowerUrl.includes("linkedin.com")) {
    return "Открыть в LinkedIn";
  }
  if (lowerSource.includes("habr") || lowerUrl.includes("habr.com")) {
    return "Открыть на Хабр Карьере";
  }
  if (lowerSource.includes("remoteok") || lowerUrl.includes("remoteok.com")) {
    return "Открыть на RemoteOK";
  }
  if (lowerSource.includes("relocate") || lowerUrl.includes("relocate.me")) {
    return "Открыть на Relocate.me";
  }
  if (lowerSource.includes("wellfound") || lowerUrl.includes("wellfound.com")) {
    return "Открыть на Wellfound";
  }
  return "Перейти к вакансии (Прямая ссылка)";
}
