import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSearchRole } from "./termNormalization";

test("maps Russian cartography titles to an English search role", () => {
  assert.equal(normalizeSearchRole("картографирование"), "Cartography / GIS Specialist");
  assert.equal(normalizeSearchRole("Ведущий картограф"), "Cartography / GIS Specialist");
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
  assert.equal(normalizeSearchRole("эколог"), "Ecologist / GIS Specialist");
});