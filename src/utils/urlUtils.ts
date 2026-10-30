/**
 * Utility functions for generating direct, accurate vacancy links,
 * official company career portals, and precise search URLs across all job services.
 */

// Known official career boards for top IT, Space, Geospatial, Earth Observation, Academic & Tech employers
export const KNOWN_COMPANY_CAREERS: Record<string, string> = {
  // Earth Observation, Space, Geospatial, Remote Sensing, Forestry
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

  // Leading Universities & Research Institutes (PhD / Postdoc / Academic Mode)
  "eth zurich": "https://jobs.ethz.ch/",
  ethz: "https://jobs.ethz.ch/",
  "tu munich": "https://portal.mytum.de/jobs/",
  "technical university of munich": "https://portal.mytum.de/jobs/",
  tum: "https://portal.mytum.de/jobs/",
  wageningen: "https://www.wur.nl/en/vacancy.htm",
  "wageningen university": "https://www.wur.nl/en/vacancy.htm",
  "helsinki university": "https://www.helsinki.fi/en/about-us/careers/open-positions",
  "university of helsinki": "https://www.helsinki.fi/en/about-us/careers/open-positions",
  "lund university": "https://www.lunduniversity.lu.se/vacancies",
  slu: "https://www.slu.se/en/about-slu/work-at-slu/jobs-vacancies/",
  "swedish university of agricultural sciences": "https://www.slu.se/en/about-slu/work-at-slu/jobs-vacancies/",
  "university of copenhagen": "https://employment.ku.dk/",
  "max planck": "https://www.mpg.de/jobboard",
  "max planck institute": "https://www.mpg.de/jobboard",
  fraunhofer: "https://jobs.fraunhofer.de/",
  "helmholtz": "https://www.helmholtz.de/en/jobs-talent/",
  "ufz": "https://www.ufz.de/index.php?en=36295",
  "gfz": "https://www.gfz-potsdam.de/en/career/job-offers",
  "iiasa": "https://iiasa.ac.at/employment",
  "efi": "https://efi.int/careers",
  "european forest institute": "https://efi.int/careers",
  "cifor": "https://www.cifor-icraf.org/about/work-with-us/",
  "fao": "https://jobs.fao.org/",
  "euraxess": "https://euraxess.ec.europa.eu/jobs/search",

  // Specialized Job Boards & Space Networks
  "space careers": "https://space-careers.com",
  "space crew": "https://spacecrew.com",
  gisjobs: "https://www.gisjobs.com",
  wellfound: "https://wellfound.com/jobs",
  himalayas: "https://himalayas.app/jobs",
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
  const query = encodeURIComponent(`${cleanTitle} ${cleanCompany}`.trim());
  const titleQuery = encodeURIComponent(cleanTitle);
  const lowerSource = (source || "").toLowerCase();

  // If already a direct link to an authentic vacancy or careers page
  if (url && typeof url === "string" && url.trim().length > 0 && !url.includes("example.com")) {
    let directUrl = url.trim();

    if (!directUrl.startsWith("http://") && !directUrl.startsWith("https://")) {
      directUrl = `https://${directUrl}`;
    }

    if (
      (directUrl.includes("live-eo.jobs.personio.de") ||
        directUrl.includes("liveeo.jobs.personio.de")) &&
      !directUrl.includes("liveeo-gmbh.jobs.personio.de/job/")
    ) {
      return "https://www.welcometothejungle.com/en/companies/liveeo";
    }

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
  if (lowerSource.includes("arbetsformedlingen") || lowerSource.includes("jobtech") || lowerSource.includes("sweden")) {
    return `https://arbetsformedlingen.se/platsbanken/annonser?q=${titleQuery}`;
  }
  if (lowerSource.includes("euraxess") || lowerSource.includes("academic") || lowerSource.includes("phd")) {
    return `https://euraxess.ec.europa.eu/jobs/search?keywords=${titleQuery}`;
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
  if (lowerSource.includes("remoteok")) {
    return `https://remoteok.com/remote-jobs?search=${titleQuery}`;
  }
  if (lowerSource.includes("himalayas")) {
    return `https://himalayas.app/jobs?q=${titleQuery}`;
  }
  if (lowerSource.includes("muse")) {
    return `https://www.themuse.com/search/keyword/${titleQuery}`;
  }
  return `https://www.google.com/search?q=${query}`;
}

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
  } else if (lowerSource.includes("greenhouse")) {
    siteFilter = "site:greenhouse.io";
  } else if (lowerSource.includes("lever")) {
    siteFilter = "site:jobs.lever.co";
  } else if (lowerSource.includes("ashby")) {
    siteFilter = "site:jobs.ashbyhq.com";
  } else if (lowerSource.includes("personio")) {
    siteFilter = "site:jobs.personio.de";
  } else if (lowerSource.includes("workable")) {
    siteFilter = "site:apply.workable.com";
  } else if (lowerSource.includes("smartrecruiters")) {
    siteFilter = "site:jobs.smartrecruiters.com";
  } else if (lowerSource.includes("euraxess")) {
    siteFilter = "site:euraxess.ec.europa.eu";
  } else if (lowerSource.includes("arbeitnow")) {
    siteFilter = "site:arbeitnow.com";
  } else if (lowerSource.includes("remotive")) {
    siteFilter = "site:remotive.com";
  } else if (lowerSource.includes("jobicy")) {
    siteFilter = "site:jobicy.com";
  } else if (lowerSource.includes("remoteok")) {
    siteFilter = "site:remoteok.com";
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
  if (lowerSource.includes("greenhouse") || lowerUrl.includes("greenhouse.io")) {
    return "Открыть в Greenhouse ATS";
  }
  if (lowerSource.includes("lever") || lowerUrl.includes("lever.co")) {
    return "Открыть в Lever ATS";
  }
  if (lowerSource.includes("ashby") || lowerUrl.includes("ashbyhq.com")) {
    return "Открыть в Ashby ATS";
  }
  if (lowerSource.includes("personio") || lowerUrl.includes("personio.de")) {
    return "Открыть в Personio ATS";
  }
  if (lowerSource.includes("workable") || lowerUrl.includes("workable.com")) {
    return "Открыть в Workable ATS";
  }
  if (lowerSource.includes("smartrecruiters") || lowerUrl.includes("smartrecruiters.com")) {
    return "Открыть в SmartRecruiters ATS";
  }
  if (lowerSource.includes("recruitee") || lowerUrl.includes("recruitee.com")) {
    return "Открыть в Recruitee ATS";
  }
  if (lowerSource.includes("arbetsformedlingen") || lowerSource.includes("jobtech") || lowerUrl.includes("arbetsformedlingen.se")) {
    return "Открыть Platsbanken SE (Gov API)";
  }
  if (lowerSource.includes("euraxess") || lowerUrl.includes("euraxess")) {
    return "Открыть на EURAXESS (EU Research)";
  }
  if (lowerSource.includes("himalayas") || lowerUrl.includes("himalayas.app")) {
    return "Открыть на Himalayas (Прямая ссылка)";
  }
  if (lowerSource.includes("muse") || lowerUrl.includes("themuse.com")) {
    return "Открыть на The Muse (Прямая ссылка)";
  }
  if (lowerSource.includes("usajobs") || lowerUrl.includes("usajobs.gov")) {
    return "Открыть на USAJobs (US Gov)";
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
  if (lowerSource.includes("remoteok") || lowerUrl.includes("remoteok.com")) {
    return "Открыть на RemoteOK (Прямая ссылка)";
  }
  if (lowerUrl.includes("welcometothejungle.com")) {
    return "Открыть на Welcome to the Jungle";
  }
  if (lowerSource.includes("careers") || lowerSource.includes("portal") || lowerUrl.includes("/careers") || lowerUrl.includes("/jobs")) {
    return "Официальный карьерный портал";
  }
  return "Перейти к вакансии (Прямая ссылка)";
}
