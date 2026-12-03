import { test } from "node:test";
import assert from "node:assert/strict";
import { getSearchDomainKeywords, normalizeSearchRole } from "./termNormalization";

test("maps Russian cartography titles to an English search role", () => {
  assert.equal(normalizeSearchRole("картографирование"), "GIS Analyst");
  assert.equal(normalizeSearchRole("Ведущий картограф"), "GIS Analyst");
});

test("maps Russian GIS and remote sensing titles", () => {
  assert.equal(normalizeSearchRole("ГИС-инженер"), "GIS Specialist");
  assert.equal(normalizeSearchRole("специалист по геоинформатике"), "GIS Specialist");
  assert.equal(normalizeSearchRole("дистанционное зондирование"), "Remote Sensing Specialist");
});

test("keeps English roles unchanged", () => {
  assert.equal(normalizeSearchRole("Senior Backend Engineer"), "Senior Backend Engineer");
});

test("forestry and ecology get domain-specific English roles", () => {
  assert.equal(normalizeSearchRole("лесной инженер"), "Forestry / Remote Sensing Specialist");
  assert.equal(normalizeSearchRole("эколог"), "Ecologist / GIS Analyst");
});

test("adds marketable domain keywords for cartography", () => {
  const keywords = getSearchDomainKeywords("картографирование");
  assert.ok(keywords.includes("GIS"));
  assert.ok(keywords.includes("cartography"));
  assert.ok(keywords.includes("geospatial"));
});
test("maps common Russian professions to English market titles", () => {
  assert.equal(normalizeSearchRole("Главный бухгалтер"), "Accountant");
  assert.equal(normalizeSearchRole("сварщик"), "Welder");
  assert.equal(normalizeSearchRole("маркетолог"), "Marketing Manager");
  assert.equal(normalizeSearchRole("системный администратор"), "System Administrator");
});
