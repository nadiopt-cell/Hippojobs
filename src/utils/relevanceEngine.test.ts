/**
 * Unit tests for the explainable matching engine.
 * Run with: npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeExplainableMatch, isUniversallyRelevantJob } from "./relevanceEngine";
import type { CandidateProfile, Vacancy } from "../types";

const gisProfile: CandidateProfile = {
  fullName: "Test GIS",
  targetTitle: "GIS Remote Sensing Engineer",
  summary: "Geospatial engineer working with satellite data and GIS pipelines.",
  email: "",
  phone: "",
  location: "Europe",
  skills: ["Python", "GIS", "Remote Sensing", "Earth Observation", "QGIS", "PostgreSQL"],
  experience: [{ role: "GIS Engineer", company: "GeoLab", period: "2019 - 2024", highlights: [] }],
  education: [{ degree: "MSc Geoinformatics", institution: "University", year: "2019" }],
  languages: ["English (C1)", "Russian (Native)"],
};

const emptyProfile: CandidateProfile = {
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

const eoJob: Partial<Vacancy> = {
  title: "Geospatial Software Engineer",
  company: "LiveEO",
  description:
    "Build Python and GIS pipelines for satellite earth observation products. Work with remote sensing data, QGIS and PostgreSQL. Hybrid role in Berlin.",
  tags: ["Earth Observation", "Engineering"],
  keyRequirements: ["Python", "GIS"],
  isRemote: false,
  workFormat: "hybrid",
  location: "Berlin",
  educationLevel: "master",
  positionType: "job",
};

test("strong domain match scores high and is explained by evidence", () => {
  const analysis = computeExplainableMatch(eoJob, gisProfile, {
    role: "GIS Remote Sensing Engineer",
    keywords: "Earth Observation",
    workFormat: "all",
  });
  assert.ok(analysis.overallScore >= 80, `expected >= 80, got ${analysis.overallScore}`);
  assert.ok(analysis.weightedScores.domain >= 85, `domain ${analysis.weightedScores.domain}`);
  assert.ok(analysis.strengths.some((s) => s.label.includes("GIS") || s.label.includes("Earth Observation")));
  assert.ok((analysis.knownFactors ?? 0) >= 3);
  assert.notEqual(analysis.confidence, "low");
});

test("mismatched title cannot win on skills alone", () => {
  const backendJob: Partial<Vacancy> = {
    ...eoJob,
    title: "Senior Backend Engineer",
    description: "Python PostgreSQL Docker AWS microservices backend platform.",
  };
  const analysis = computeExplainableMatch(backendJob, gisProfile, {
    role: "GIS Remote Sensing Engineer",
    workFormat: "all",
  });
  const eoAnalysis = computeExplainableMatch(eoJob, gisProfile, {
    role: "GIS Remote Sensing Engineer",
    workFormat: "all",
  });
  assert.ok(
    analysis.overallScore < eoAnalysis.overallScore,
    `backend ${analysis.overallScore} should be < eo ${eoAnalysis.overallScore}`
  );
  assert.ok(analysis.warnings.some((w) => w.label.includes("целевой ролью")));
});

test("unknown factors are not presented as strengths", () => {
  const analysis = computeExplainableMatch(
    { title: "Some Role", company: "X", description: "A short listing.", isRemote: true, workFormat: "remote" },
    emptyProfile,
    { role: "", workFormat: "all" }
  );
  assert.equal(analysis.confidence, "low");
  assert.ok(!analysis.strengths.some((s) => /Английский|Местный язык/.test(s.label)));
});

test("explicit local language requirement becomes a blocker when profile disagrees", () => {
  const job: Partial<Vacancy> = {
    ...eoJob,
    description: "Geospatial analyst. German C1 is required for this Berlin office role.",
    languageRequirements: "German C1 required",
  };
  const analysis = computeExplainableMatch(job, gisProfile, {
    role: "GIS Remote Sensing Engineer",
    workFormat: "all",
  });
  assert.ok(analysis.warnings.some((w) => w.severity === "blocker" && w.label.includes("немецкий")));
  assert.ok(analysis.weightedScores.language <= 30);
});

test("marketing and sales roles are excluded for an engineering query", () => {
  const ctx = { role: "GIS Remote Sensing Engineer", candidateSkills: "Python, GIS", searchMode: "jobs" as const };
  assert.equal(
    isUniversallyRelevantJob({ title: "Chief Revenue Officer", company: "LiveEO" }, ctx),
    false
  );
  assert.equal(
    isUniversallyRelevantJob({ title: "Content Marketing Manager", company: "Tanso" }, ctx),
    false
  );
  assert.equal(
    isUniversallyRelevantJob(
      { title: "Geospatial Software Engineer", company: "LiveEO", description: "GIS and remote sensing" },
      ctx
    ),
    true
  );
});