// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";

import { dedupeJobs, htmlToText, normalizeHimalayas, normalizeJobicy, normalizeLever } from "../convex/lib/jobSources.js";
import { matchJob, recognisedSkills } from "../convex/lib/matching.js";
import { SKILL_VOCABULARY, detectJobSkills, detectSkills } from "../convex/lib/skills.js";
import { formatSalary, toJobView } from "../convex/lib/jobView.js";

test("htmlToText strips tags, keeps structure, decodes entities", () => {
  const text = htmlToText(
    "<p><strong>About</strong> us &amp; you</p><ul><li>Excel</li><li>Fluent&nbsp;English</li></ul><script>alert(1)</script>&#8217;s &#x27;ok&#x27; &bogus;"
  );
  assert.equal(text, "About us & you\n\n• Excel\n• Fluent English\n’s 'ok' &bogus;");
});

test("htmlToText keeps a bullet and its paragraph on one line, and a list together", () => {
  assert.equal(
    htmlToText("<p>Duties</p>\r\n<ul><li>\r\n<p>Encode reports</p>\r\n</li>\r\n<li><p>File them</p></li></ul><p>Apply now</p>"),
    "Duties\n\n• Encode reports\n• File them\n\nApply now"
  );
});

test("skills match whole words only, including symbol names", () => {
  assert.deepEqual(detectSkills("we use c++ and .net daily"), [".NET", "C++"]);
  assert.deepEqual(detectSkills("javascript developer"), ["JavaScript"]);
  assert.deepEqual(detectSkills("salesforce admin"), ["Salesforce"]);
  assert.deepEqual(detectSkills("React + Node.js engineer, SQL a plus"), ["React", "Node.js", "SQL"]);
});

const himalayasRaw = {
  title: "Patient Intake Coordinator",
  companyName: "Acme Health",
  companyLogo: "https://cdn.example/logo.png",
  employmentType: "Contractor",
  minSalary: 6,
  maxSalary: 7,
  currency: "USD",
  salaryPeriod: "hourly",
  locationRestrictions: ["Philippines"],
  parentCategories: ["Healthcare"],
  description: "<p>Handle <b>scheduling</b> and customer service in English.</p>",
  pubDate: 1796167736,
  expiryDate: 1798095360,
  applicationLink: "https://himalayas.app/companies/acme/jobs/intake?utm_source=api",
  guid: "https://himalayas.app/companies/acme/jobs/intake",
};

test("normalizeHimalayas maps fields and keeps applicationLink unchanged", () => {
  const job = normalizeHimalayas(himalayasRaw);
  assert.equal(job.source, "himalayas");
  assert.equal(job.externalId, himalayasRaw.guid);
  assert.equal(job.applyUrl, himalayasRaw.applicationLink);
  assert.equal(job.sourceUrl, himalayasRaw.guid);
  assert.equal(job.location, "Remote · Philippines");
  assert.equal(job.type, "Contract");
  assert.equal(job.salaryPeriod, "hour");
  assert.equal(job.postedAt, 1796167736000);
  assert.deepEqual(job.skills, ["Customer service", "Scheduling"]);
  assert.equal(normalizeHimalayas({ ...himalayasRaw, applicationLink: "" }), null);
  assert.equal(normalizeHimalayas({ ...himalayasRaw, employmentType: "Volunteer" }), null);
});

test("normalizeJobicy maps fields, multi-country location and yearly salary", () => {
  const job = normalizeJobicy({
    id: 168369,
    url: "https://jobicy.com/jobs/168369-tech-support-specialist",
    jobTitle: "Tech Support &amp; Help Desk",
    companyName: "Palmetto",
    jobIndustry: ["Technical Support"],
    jobType: ["Full-Time"],
    jobGeo: "APAC,  Philippines,  USA",
    jobDescription: "<p>Zendesk experience required.</p>",
    pubDate: "2026-12-10T12:49:15+00:00",
    expiryDate: "2027-01-09T23:59:59+00:00",
    salaryMin: 7500,
    salaryMax: 9000,
    salaryCurrency: "USD",
    salaryPeriod: "yearly",
  });
  assert.equal(job.title, "Tech Support & Help Desk");
  assert.equal(job.location, "Remote · Philippines + 2 more");
  assert.equal(job.type, "Full-time");
  assert.equal(job.applyUrl, job.sourceUrl);
  assert.equal(formatSalary(job), "$7.5K – $9K/yr");
  assert.ok(job.skills.includes("Zendesk") && job.skills.includes("Help desk"));
});

const leverRaw = {
  id: "abc",
  text: "Warehouse Supervisor",
  country: "PH",
  workplaceType: "onsite",
  createdAt: 1796870740472,
  categories: { commitment: "Permanent, Full-time", department: "Logistics", team: "Logistics", location: "Cebu City" },
  description: "<div>About us</div>",
  lists: [{ text: "Duties", content: "<li>Inventory</li>" }],
  additional: "<div>Apply soon</div>",
  salaryRange: { min: 30000, max: 40000, currency: "PHP", interval: "per-month-salary" },
  hostedUrl: "https://jobs.lever.co/acme/abc",
  applyUrl: "https://jobs.lever.co/acme/abc/apply",
};

test("normalizeLever maps an on-site job and joins its description sections", () => {
  const job = normalizeLever(leverRaw, "Acme");
  assert.equal(job.location, "On-site · Cebu City, Philippines");
  assert.equal(job.setup, "On-site");
  assert.equal(job.type, "Full-time");
  assert.equal(job.description, "About us\n\nDuties\n\n• Inventory\n\nApply soon");
  assert.equal(formatSalary(job), "₱30K – ₱40K/mo");
  assert.deepEqual(job.tags, ["Logistics"]);
  assert.equal(job.expiresAt - job.postedAt, 90 * 24 * 60 * 60 * 1000);
});

test("normalizeLever skips jobs outside the Philippines and pay with an unclear period", () => {
  assert.equal(normalizeLever({ ...leverRaw, country: "SG" }, "Acme"), null);
  const unclear = normalizeLever({ ...leverRaw, salaryRange: { ...leverRaw.salaryRange, interval: "semi-month-salary" } }, "Acme");
  assert.equal(formatSalary(unclear), "Salary not listed");
  const bare = normalizeLever({ ...leverRaw, workplaceType: "unspecified", salaryRange: undefined, lists: undefined }, "Acme");
  assert.equal(bare.location, "Cebu City, Philippines");
});

test("normalizeLever keeps duties written in the salary note, but not a repeat of the main text", () => {
  const withNote = (salaryDescription) => normalizeLever({ ...leverRaw, salaryDescription }, "Acme").description;
  assert.equal(withNote("<div>HMO included</div>"), "About us\n\nDuties\n\n• Inventory\n\nHMO included\n\nApply soon");
  assert.equal(withNote("<p>Duties</p><li>Inventory</li>"), withNote(undefined));
});

test("regional jobs that ask people to live elsewhere are skipped", () => {
  const listed = (description, jobGeo = "APAC", jobTitle = "Engineer") => normalizeJobicy({
    id: 1, url: "https://jobicy.com/jobs/1", jobTitle, companyName: "Acme", jobGeo, jobDescription: `<p>${description}</p>`,
    pubDate: "2026-12-10T12:49:15+00:00", expiryDate: "2027-01-09T23:59:59+00:00",
  });
  assert.equal(listed("Reside in Singapore and are eligible to work without sponsorship."), null);
  assert.equal(listed("Location: Home-based in Singapore."), null);
  assert.equal(listed("Great team.", "APAC", "Legal Consultant (to be based in Hong Kong)"), null);
  assert.ok(listed("Ideally located in Japan, but location is flexible. We are based in Singapore."));
  assert.ok(listed("Must be based in India or the Philippines."));
  assert.ok(listed("Relocate to Singapore or work from home.", "Philippines, Singapore"));
  assert.deepEqual(listed("Able to work on a graveyard shift.").tags, ["Night shift"]);
  assert.equal(listed("Great team.", "APAC", "  "), null);
});

test("a listing whose link isn't a web address is skipped", () => {
  const listed = (applicationLink) => normalizeHimalayas({ guid: "https://himalayas.app/jobs/1", title: "Clerk", companyName: "Acme", applicationLink });
  assert.ok(listed("https://himalayas.app/apply/1"));
  assert.equal(listed("javascript:alert(1)"), null);
});

test("dedupeJobs keeps the same on-site title in two cities", () => {
  const cebu = normalizeLever(leverRaw, "Acme");
  const davao = normalizeLever({ ...leverRaw, id: "def", categories: { ...leverRaw.categories, location: "Davao City" } }, "Acme");
  assert.equal(dedupeJobs([cebu, davao, cebu]).length, 2);
});

test("peso pay too low to be true is not shown, real peso pay is", () => {
  const peso = (salaryMin, salaryMax, salaryPeriod) => formatSalary({ salaryMin, salaryMax, salaryPeriod, salaryCurrency: "PHP" });
  assert.equal(peso(90000, 100000, "year"), "Salary not listed");
  assert.equal(peso(1800, 1800, "month"), "Salary not listed");
  assert.equal(peso(800000, 850000, "year"), "₱800K – ₱850K/yr");
  assert.equal(peso(20000, 30000, "month"), "₱20K – ₱30K/mo");
});

test("formatSalary handles missing salary", () => {
  assert.equal(formatSalary({}), "Salary not listed");
});

test("toJobView scores profile skills against job text", () => {
  const job = { ...normalizeHimalayas(himalayasRaw), _id: "j1" };
  const view = toJobView(job, ["english", "scheduling", "Python"]);
  assert.deepEqual(view.matchedSkills, ["Scheduling"]);
  assert.deepEqual(view.missingSkills, ["Customer service"]);
  assert.equal(view.match, 33);
  assert.equal(view.sourceLabel, "Himalayas");
});

test("dedupeJobs drops the same opening from a second source", () => {
  const a = { company: "Acme", title: "Support Agent" };
  const b = { company: "acme", title: "Support  Agent" };
  assert.equal(dedupeJobs([a, b]).length, 1);
});

test("htmlToText breaks lines at opening block tags too", () => {
  assert.equal(htmlToText("Salary: Experience-based<p>Originally posted"), "Salary: Experience-based\nOriginally posted");
});

test("everyday spellings on a profile count as the skill", () => {
  const found = (...skills) => [...recognisedSkills(skills)];
  assert.deepEqual(found("MS Office", "photoshop", "reactjs"), ["React", "Adobe Photoshop", "Microsoft Office"]);
  assert.deepEqual(found("VA", "CSR", "data encoder", "Tagalog"), ["Customer service", "Virtual assistant", "Data entry", "Filipino"]);
  assert.deepEqual(found("hardworking", "English", "vanilla", "cashier"), []);
  for (const skill of SKILL_VOCABULARY) assert.ok(found(skill).includes(skill), skill);
});

test("a high score needs at least three skills to compare", () => {
  const score = (listed, ...have) => matchJob(listed, new Set(have)).match;
  assert.equal(score(["Sales"], "Sales"), 33);
  assert.equal(score(["Sales", "CRM"], "Sales", "CRM"), 67);
  assert.equal(score(["Sales", "CRM", "Excel"], "Sales", "CRM", "Excel"), 100);
  assert.equal(score([], "Sales"), 0);
});

test("peso amounts are not the PHP language", () => {
  assert.deepEqual(detectSkills("Service fee: 50,000–85,000 PHP per month, or PHP 60k"), []);
  assert.deepEqual(detectJobSkills("Role", "Compensation in PHP"), []);
  assert.ok(detectSkills("Build APIs in PHP 8 and Laravel").includes("PHP"));
});

test("boilerplate words count only when in the title or tags", () => {
  const skills = detectJobSkills("SDK Engineer\nEngineering", "Python. We offer health insurance. Beware of recruitment scams.");
  assert.ok(skills.includes("Python"));
  assert.ok(!skills.includes("Insurance"));
  assert.ok(!skills.includes("Recruitment"));
  assert.ok(detectJobSkills("Insurance Sales Agent", "").includes("Insurance"));
});

test("phrases that only contain a skill's name don't count", () => {
  const found = (text) => detectJobSkills("Role", text);
  assert.deepEqual(found("Swift execution? No: swift execution, foreign currency translation, Filipino candidates"), ["Swift"]);
  assert.deepEqual(found("A leading BPO where you excel in an agile team with our VA staff"), []);
  assert.deepEqual(found("Excel and Agile experience"), ["Agile", "Excel"]);
  assert.deepEqual(detectJobSkills("VA for a US clinic", ""), ["Virtual assistant"]);
  assert.ok(found("Fluent in English and Filipino").includes("Filipino"));
});

test("match ignores free-text hits and maps phrasings onto the vocabulary", () => {
  const job = { ...normalizeHimalayas(himalayasRaw), _id: "j1" };
  // "Teamwork" appearing in the text must not lift the score; "MS Excel"-style phrasing must still count.
  const unrelated = toJobView({ ...job, description: job.description + " teamwork" }, ["Teamwork"]);
  assert.equal(unrelated.match, 0);
  const phrased = toJobView(job, ["Customer service representative"]);
  assert.ok(phrased.matchedSkills.includes("Customer service"));
});
