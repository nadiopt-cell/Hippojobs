import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSearchVariants, stripSeniority } from "./searchVariants";
import { EMPTY_PROFILE } from "../data/defaultTemplates";
import { CandidateProfile } from "../types";

function profile(partial: Partial<CandidateProfile>): CandidateProfile {
  return { ...EMPTY_PROFILE, ...partial };
}

test("returns no variants for an empty profile", () => {
  assert.deepEqual(buildSearchVariants(EMPTY_PROFILE), []);
});

test("builds three distinct variants from an English CV", () => {
  const variants = buildSearchVariants(
    profile({
      targetTitle: "Lead Earth Observation & Forest GIS Scientist",
      location: "Europe / Remote",
      skills: ["Remote Sensing", "Forestry", "GIS", "Python", "PyTorch", "GDAL"],
    })
  );
  assert.equal(variants.length, 3);
  assert.equal(variants[0].role, "Lead Earth Observation & Forest GIS Scientist");
  assert.match(variants[1].role, /Earth Observation/);
  assert.match(variants[2].role, /Remote Sensing/);
  assert.ok(variants.every((v) => v.keywords.length > 0));
});

test("works for a Russian accountant profile", () => {
  const variants = buildSearchVariants(
    profile({ targetTitle: "Главный бухгалтер", skills: ["1С", "Excel", "Налоги"] })
  );
  assert.ok(variants.some((v) => /accountant/i.test(v.role)));
});

test("maps a Russian cartography title to a market role", () => {
  const variants = buildSearchVariants(
    profile({ targetTitle: "картографирование", skills: ["QGIS", "Python"] })
  );
  assert.ok(variants.some((v) => v.role === "GIS Analyst"));
});

test("does not inject a hard-coded domain into an unrelated profile", () => {
  const variants = buildSearchVariants(
    profile({ targetTitle: "Маркетолог", skills: ["SEO", "PPC", "Analytics"] })
  );
  const text = JSON.stringify(variants).toLowerCase();
  assert.ok(!text.includes("earth observation"));
  assert.ok(!text.includes("forest"));
  assert.ok(!text.includes("sentinel"));
});

test("strips seniority prefixes", () => {
  assert.equal(stripSeniority("Senior Backend Engineer"), "Backend Engineer");
  assert.equal(stripSeniority("Ведущий бухгалтер"), "бухгалтер");
});
