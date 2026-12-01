import { CandidateProfile, SavedSearchPreset } from "../types";

export const EMPTY_PROFILE: CandidateProfile = {
  fullName: "",
  targetTitle: "",
  summary: "",
  email: "",
  phone: "",
  location: "",
  skills: [],
  experience: [],
  education: [],
  languages: [],
};

export const DEMO_PROFILES: Record<string, CandidateProfile> = {
  "eo-forestry-gis": {
    fullName: "Nadezhda Sokolova",
    targetTitle: "Lead Earth Observation & Forest GIS Scientist",
    summary:
      "Geospatial & Remote Sensing Researcher with 6+ years of experience in satellite monitoring of forest ecosystems (Sentinel-1 SAR, Sentinel-2, Landsat, LiDAR), spatial modeling, and machine learning (Python, PyTorch, GDAL, Google Earth Engine).",
    email: "n.sokolova.gis@example.com",
    phone: "+49 152 98765432",
    location: "Europe / Remote Worldwide",
    skills: [
      "Remote Sensing",
      "Forestry",
      "GIS",
      "Python",
      "Sentinel-1 SAR",
      "Sentinel-2",
      "Google Earth Engine",
      "GDAL / Rasterio",
      "QGIS / ArcGIS",
      "PyTorch",
      "LiDAR",
      "Carbon & Biomass Modeling",
    ],
    experience: [
      {
        role: "Senior Earth Observation & GIS Specialist",
        company: "GeoForestry Analytics Lab",
        period: "2022 - Present",
        highlights: [
          "Developed automated forest disturbance and canopy height mapping pipelines across 12M hectares using Sentinel-2 and GEDI LiDAR.",
          "Built cloud-native geospatial workflows in Python, Xarray, STAC, and Google Earth Engine.",
          "Collaborated with international environmental and academic consortia in Europe.",
        ],
      },
      {
        role: "GIS & Remote Sensing Researcher",
        company: "Environmental Monitoring Institute",
        period: "2019 - 2022",
        highlights: [
          "Performed multi-temporal SAR and optical satellite analysis for wildfire risk and deforestation tracking.",
          "Published 4 peer-reviewed papers on remote sensing of boreal and temperate forests.",
        ],
      },
    ],
    education: [
      {
        degree: "M.Sc. in Geoinformatics, Remote Sensing & Forestry",
        institution: "University of Environmental & Forest Sciences",
        year: "2019",
      },
    ],
    languages: ["English (C1 - Fluent Academic & Professional)", "Russian (Native)", "German (A2)"],
  },

  "academic-researcher": {
    fullName: "Dr. Elena Volkova",
    targetTitle: "Postdoctoral / Doctoral Researcher in Remote Sensing & Forest Ecology",
    summary:
      "Environmental scientist specializing in satellite Earth Observation, quantitative forest ecology, and deep learning for ecosystem monitoring. Experienced in EU Horizon projects, scientific publishing, and open-source geospatial software.",
    email: "e.volkova.research@example.com",
    phone: "+41 79 1234567",
    location: "Zurich / Munich / Wageningen / EU",
    skills: [
      "Earth Observation",
      "Forest Ecology",
      "Remote Sensing",
      "GIS",
      "Python",
      "R",
      "PyTorch",
      "SAR & LiDAR",
      "Scientific Writing",
      "Google Earth Engine",
    ],
    experience: [
      {
        role: "Doctoral Researcher in Forest Remote Sensing",
        company: "European Institute of Ecosystem Research",
        period: "2021 - Present",
        highlights: [
          "Investigated drought-induced forest mortality using multi-sensor satellite time series and deep learning.",
          "Co-authored grant proposals and presented findings at EGU and ESA Living Planet Symposium.",
        ],
      },
    ],
    education: [
      {
        degree: "PhD / MSc in Earth Observation & Forest Sciences",
        institution: "European Research University",
        year: "2024",
      },
    ],
    languages: ["English (C1/C2 - Academic Fluent)", "Russian (Native)"],
  },

  "fullstack-engineer": {
    fullName: "Alexey Smirnov",
    targetTitle: "Senior Full-Stack Engineer / Tech Lead",
    summary:
      "Full-stack engineer with 7+ years of experience designing scalable distributed web applications, microservices, and reactive frontends. Extensive background in TypeScript, React, Node.js, Python, PostgreSQL, and AWS/GCP cloud architectures.",
    email: "alex.smirnov.dev@example.com",
    phone: "+49 152 12345678",
    location: "Worldwide Remote / Global",
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "Python",
      "PostgreSQL",
      "Docker",
      "Kubernetes",
      "AWS",
      "REST & GraphQL",
      "CI/CD",
      "System Architecture",
    ],
    experience: [
      {
        role: "Senior Full-Stack Engineer",
        company: "GlobalFintech Solutions",
        period: "2022 - Present",
        highlights: [
          "Architected real-time payment processing dashboard handling over 500k daily transactions.",
          "Migrated legacy monolithic frontend to modular React + Tailwind architecture, cutting bundle load time by 42%.",
          "Mentored 6 junior/mid engineers and established automated CI/CD deployment pipelines on Kubernetes.",
        ],
      },
      {
        role: "Full-Stack Developer",
        company: "CloudScale SaaS",
        period: "2019 - 2022",
        highlights: [
          "Developed core features for multi-tenant analytics platform using Node.js, PostgreSQL, and React.",
          "Designed robust REST and GraphQL APIs consumed by web and mobile client applications.",
        ],
      },
    ],
    education: [
      {
        degree: "B.S. in Computer Science & Information Systems",
        institution: "State Technical University",
        year: "2018",
      },
    ],
    languages: ["English (C1 - Full Professional)", "Russian (Native)"],
  },

  "product-manager": {
    fullName: "Elena Petrova",
    targetTitle: "Senior Product Manager (B2B SaaS / Growth)",
    summary:
      "Data-driven Product Manager with 6+ years driving 0-to-1 product launches and scaling B2B SaaS solutions. Proven track record in user research, metric-led prioritization, roadmap execution, and leading cross-functional agile squads in global tech companies.",
    email: "elena.petrova.pm@example.com",
    phone: "+31 6 98765432",
    location: "Amsterdam / Remote Worldwide",
    skills: [
      "Product Strategy",
      "Product-Led Growth",
      "Agile & Scrum",
      "SQL & Data Analytics",
      "User Research",
      "A/B Testing",
      "Figma & Prototyping",
      "Go-To-Market",
    ],
    experience: [
      {
        role: "Lead Product Manager",
        company: "StreamlineHQ",
        period: "2023 - Present",
        highlights: [
          "Owned core enterprise collaboration workflow, increasing monthly active teams by 35% within 9 months.",
          "Spearheaded redesign of onboarding funnel leading to a 22% conversion lift.",
        ],
      },
    ],
    education: [
      {
        degree: "M.S. in Management & Technology",
        institution: "International Business Academy",
        year: "2019",
      },
    ],
    languages: ["English (Fluent / C2)", "Russian (Native)"],
  },
};

export const DEFAULT_SAVED_SEARCHES: SavedSearchPreset[] = [
  {
    id: "saved-gis-remote-eu",
    name: "GIS / Remote / Europe / English",
    icon: "🌲",
    searchMode: "jobs",
    role: "GIS & Remote Sensing Specialist",
    locations: "Europe / EU Relocation / Remote",
    experienceLevel: "Mid-Level (3-5 years)",
    workFormat: "remote",
    keywords: "GIS, Remote Sensing, Forestry, Sentinel-2, Python, GDAL, QGIS",
    regionFilter: "europe",
    languageFilter: "english_only",
    educationFilter: "all",
    lastCount: 8,
    createdAt: "2026-10-30",
  },
  {
    id: "saved-phd-forestry-eu",
    name: "PhD / Forestry & EO / Europe / English",
    icon: "🎓",
    searchMode: "phd",
    role: "PhD Candidate in Forest Remote Sensing & Ecosystem Monitoring",
    locations: "Europe (ETH Zurich, Wageningen, TUM, SLU Sweden, Finland)",
    experienceLevel: "Junior / Entry",
    workFormat: "all",
    keywords: "PhD, Doctoral Researcher, Forestry, Remote Sensing, Earth Observation, LiDAR, SAR, Python",
    regionFilter: "europe",
    languageFilter: "english_only",
    educationFilter: "master",
    lastCount: 5,
    createdAt: "2026-10-30",
  },
  {
    id: "saved-postdoc-eo-eu",
    name: "Postdoc / Remote Sensing / Research / EU",
    icon: "🛰",
    searchMode: "postdoc",
    role: "Postdoctoral Researcher in Earth Observation & Climate",
    locations: "Europe / Germany / Switzerland / Netherlands / Sweden",
    experienceLevel: "Senior (5+ years)",
    workFormat: "all",
    keywords: "Postdoc, Postdoctoral, Earth Observation, SAR, Sentinel, Forest Carbon, Deep Learning",
    regionFilter: "europe",
    languageFilter: "english_only",
    educationFilter: "phd",
    lastCount: 4,
    createdAt: "2026-10-30",
  },
  {
    id: "saved-fullstack-global",
    name: "Full-Stack / Remote / Global / English",
    icon: "💻",
    searchMode: "jobs",
    role: "Senior Full-Stack Engineer",
    locations: "Worldwide Remote (Global excl. US)",
    experienceLevel: "Senior (5+ years)",
    workFormat: "remote",
    keywords: "TypeScript, React, Node.js, PostgreSQL, Docker, AWS",
    regionFilter: "worldwide",
    languageFilter: "english_only",
    educationFilter: "all",
    lastCount: 10,
    createdAt: "2026-10-30",
  },
];
