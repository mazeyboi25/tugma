import { test } from "node:test";
import assert from "node:assert/strict";

import { splitList } from "../convex/lib/limits.js";
import {
  formatEducationYears,
  getProfileChanges,
  toFormValues,
  validateProfileForm,
} from "../src/utils/profileForm.js";

const initial = toFormValues({
  headline: "Designer",
  location: "",
  about: "",
  education: { degree: "BS IT", school: "", startYear: 2020, endYear: "Present" },
  preferences: { roles: ["Designer", "Illustrator"] },
});

test("an unedited form saves nothing, even with an old 'Present' end year", () => {
  assert.equal(initial.educationEndYear, "");
  assert.deepEqual(getProfileChanges(initial, { ...initial, headline: " Designer " }), {});
});

test("only edited fields are sent, trimmed, and can be cleared", () => {
  const values = {
    ...initial,
    headline: "",
    location: " Cebu City ",
    educationStartYear: "",
    targetRoles: "Editor\n\n editor \nWriter",
  };
  assert.deepEqual(getProfileChanges(initial, values), {
    headline: "",
    location: "Cebu City",
    educationStartYear: null,
    targetRoles: ["Editor", "Writer"],
  });
});

test("years are validated", () => {
  const check = (educationStartYear, educationEndYear) =>
    Object.keys(validateProfileForm({ ...initial, educationStartYear, educationEndYear }, 2026));
  assert.deepEqual(check("", ""), []);
  assert.deepEqual(check("2020", "2028"), []);
  assert.deepEqual(check("20", ""), ["educationStartYear"]);
  assert.deepEqual(check("2027", ""), ["educationStartYear"]);
  assert.deepEqual(check("2020", "2040"), ["educationEndYear"]);
  assert.deepEqual(check("2020", "2019"), ["educationEndYear"]);
});

test("target roles are capped", () => {
  const check = (targetRoles) => validateProfileForm({ ...initial, targetRoles }, 2026).targetRoles;
  assert.equal(check("Virtual Assistant"), undefined);
  assert.match(check("x".repeat(81)), /80 characters/);
  assert.match(check(Array.from({ length: 51 }, (_, i) => `Role ${i}`).join("\n")), /50 roles/);
});

test("a typed list splits at commas, but not inside brackets, and never repeats", () => {
  assert.deepEqual(splitList(" Excel, data entry;Excel\nMS Office (Word, PowerPoint), "), ["Excel", "data entry", "MS Office (Word, PowerPoint)"]);
  assert.deepEqual(splitList("excel, Canva", ["Excel"]), ["Excel", "Canva"]);
  assert.deepEqual(splitList(" , "), []);
});

test("education years read naturally", () => {
  assert.equal(formatEducationYears({ startYear: 2020, endYear: "" }), "2020 to present");
  assert.equal(formatEducationYears({ startYear: 2020, endYear: "2024" }), "2020 to 2024");
  assert.equal(formatEducationYears({ startYear: 2020, endYear: "Present" }), "2020 to present");
  assert.equal(formatEducationYears({ startYear: null, endYear: "Present" }), "");
  assert.equal(formatEducationYears({ startYear: null, endYear: "2024" }), "2024");
  assert.equal(formatEducationYears({ startYear: null, endYear: "" }), "");
});
