import assert from "node:assert/strict";
import { test } from "node:test";

import { findJobs, fitSettings, fitTitle } from "../src/utils/publicJobs.js";

const jobs = [
  { title: "CPA Accountant", company: "RecruitGo", type: "Full-time", tags: ["Finance & Accounting"], skills: ["Xero"] },
  { title: "Support Agent", company: "Acme", type: "Part-time", location: "On-site · Cebu City, Philippines", tags: ["Customer Service"], skills: ["CRM"], expiresAt: 2000 },
  { title: "Untagged role", company: "Acme", type: "Contract", tags: [], skills: [] },
];
const titles = (filters, now = 1000) => findJobs(jobs, filters, now).map((job) => job.title);

test("settings only leave out jobs that say they don't fit", () => {
  const job = (title, setup, place, monthlyPesos) => ({ ...jobs[2], title, setup, location: `${setup} · ${place}`, monthlyPesos });
  const list = [
    job("Remote, no pay", "Remote", "Philippines"),
    job("Remote, low pay", "Remote", "Worldwide", 20000),
    job("Taguig", "On-site", "Taguig City, Philippines", 40000),
    job("Cebu", "Hybrid", "Cebu City, Philippines", 25000),
    job("No setup", "Not specified", "Makati, Philippines"),
  ];
  const fits = (settings) => fitSettings(list, { workSetup: "", preferredLocation: "", minimumSalary: 0, ...settings }).map(({ title }) => title);

  assert.equal(fits({}).length, 5);
  assert.deepEqual(fits({ workSetup: "Hybrid or Remote" }), ["Remote, no pay", "Remote, low pay", "Cebu", "No setup"]);
  assert.deepEqual(fits({ workSetup: "On-site" }), ["Taguig", "No setup"]);
  assert.deepEqual(fits({ preferredLocation: "Metro Manila" }), ["Remote, no pay", "Remote, low pay", "Taguig", "No setup"]);
  assert.deepEqual(fits({ preferredLocation: "Makati City or BGC" }), ["Remote, no pay", "Remote, low pay", "Taguig", "No setup"]);
  assert.deepEqual(fits({ preferredLocation: "Cebu Philippines" }), ["Remote, no pay", "Remote, low pay", "Cebu"]);
  for (const preferredLocation of ["Philippines", " Anywhere  in the Philippines ", "anywhere", ""]) assert.equal(fits({ preferredLocation }).length, 5);
  assert.deepEqual(fits({ minimumSalary: 30000 }), ["Remote, no pay", "Taguig", "No setup"]);
});

test("search needs every word, in any order and any part of the listing", () => {
  assert.deepEqual(titles({ query: "  xero ACCOUNTANT " }), ["CPA Accountant"]);
  assert.deepEqual(titles({ query: "accountant acme" }), []);
  assert.deepEqual(titles({ query: "cebu" }), ["Support Agent"]);
  assert.equal(titles({}).length, 3);
});

test("a field matches each source's own tag names", () => {
  assert.deepEqual(titles({ field: "Finance" }), ["CPA Accountant"]);
  assert.deepEqual(titles({ field: "Customer service", query: "part-time" }), ["Support Agent"]);
});

test("search ignores accents and hyphens", () => {
  const job = { ...jobs[2], location: "On-site · Parañaque" };
  assert.equal(findJobs([job], { query: "onsite paranaque" }).length, 1);
  assert.equal(findJobs([job], { query: "on-site Parañaque" }).length, 1);
});

test("a field also matches the job title", () => {
  assert.equal(findJobs([{ ...jobs[2], title: "Sales Associate" }], { field: "Sales" }).length, 1);
});

test("everyday words find the way listings write them", () => {
  const list = [
    { ...jobs[2], title: "Virtual Assistant", location: "Remote · Philippines" },
    { ...jobs[2], title: "Customer Service Associate", location: "On-site · Taguig City, Philippines" },
    { ...jobs[2], title: "Service Desk Analyst", location: "On-site · Cebu City, Philippines", type: "Part-time" },
    { ...jobs[2], title: "Value Engineer", location: "On-site · Quezon City, Philippines" },
  ];
  const find = (query) => findJobs(list, { query }).map((job) => job.title);

  assert.deepEqual(find("VA"), ["Virtual Assistant"]);
  for (const query of ["work from home", "home-based", "WFH"]) assert.deepEqual(find(query), ["Virtual Assistant"]);
  for (const query of ["csr", "call center agent", "BGC"]) assert.deepEqual(find(query), ["Customer Service Associate"]);
  for (const query of ["IT support", "part time"]) assert.deepEqual(find(query), ["Service Desk Analyst"]);
  assert.deepEqual(find("Manila"), ["Customer Service Associate", "Value Engineer"]);
  assert.deepEqual(find("jobs in the moon"), []);
  for (const query of ["jobs in Cebu City", "trabaho sa cebu"]) assert.deepEqual(find(query), ["Service Desk Analyst"]);
  assert.deepEqual(find("Bonifacio Global City"), ["Customer Service Associate"]);
});

test("plurals, and words as the listing writes them, find the job", () => {
  const list = ["Staff Accountant", "Customer Support Representative", "Legal Secretary", "Human Resources Generalist", "Full-Stack Programmer"]
    .map((title) => ({ ...jobs[2], title }));
  const find = (query) => findJobs(list, { query }).map((job) => job.title);

  assert.deepEqual(find("accountants"), ["Staff Accountant"]);
  for (const query of ["support", "customer sup", "customer support representatives"]) assert.deepEqual(find(query), ["Customer Support Representative"]);
  assert.deepEqual(find("secretaries"), ["Legal Secretary"]);
  for (const query of ["human", "resources", "HR"]) assert.deepEqual(find(query), ["Human Resources Generalist"]);
  for (const query of ["stack", "programmers", "software engineers"]) assert.deepEqual(find(query), ["Full-Stack Programmer"]);
});

test("a plural or half of a phrase doesn't find unrelated jobs", () => {
  const job = (title) => ({ ...jobs[2], title, type: "Full-time", location: "On-site · Cebu City, Philippines" });
  const list = ["Civil Engineer", "Site Engineer", "Patient Care Lead", "Car Wash Attendant", "Fitness Coach", "Virtual Assistant", "Facilities-Based Technician"].map(job);
  const find = (query) => findJobs(list, { query }).map(({ title }) => title);

  assert.deepEqual(find("site engineer"), ["Site Engineer"]);
  assert.deepEqual(find("time"), []);
  assert.deepEqual(find("cars"), ["Car Wash Attendant"]);
  assert.deepEqual(find("coaches"), ["Fitness Coach"]);
  assert.deepEqual(find("VAs"), ["Virtual Assistant"]);
  assert.deepEqual(find("facilities"), ["Facilities-Based Technician"]);
});

test("short and shared words find the right jobs", () => {
  const list = ["Italian Teacher", "Software Engineer", "Software Developer", "Help Desk Analyst", "Copywriter", "Paralegal"]
    .map((title) => ({ ...jobs[2], title, tags: title === "Paralegal" ? ["Night shift"] : [] }));
  const find = (query) => findJobs(list, { query }).map((job) => job.title);

  assert.deepEqual(find("IT jobs"), ["Software Engineer", "Software Developer", "Help Desk Analyst"]);
  for (const query of ["engineer", "programmer"]) assert.deepEqual(find(query), ["Software Engineer", "Software Developer"]);
  assert.deepEqual(find("writer"), ["Copywriter"]);
  for (const query of ["legal", "night shift", "graveyard shift"]) assert.deepEqual(find(query), ["Paralegal"]);
});

test("intern and fresh graduate don't find internal or international", () => {
  const list = ["Marketing Internship", "Admin Intern", "Internal Auditor", "International Sales Manager", "Junior Accountant"]
    .map((title) => ({ ...jobs[2], title }));
  const find = (query) => findJobs(list, { query }).map((job) => job.title);

  for (const query of ["intern", "internship", "OJT"]) assert.deepEqual(find(query), ["Marketing Internship", "Admin Intern"]);
  assert.deepEqual(find("fresh graduate"), ["Marketing Internship", "Admin Intern", "Junior Accountant"]);
  assert.equal(fitTitle("Admin Intern", ["Internship"]).role, "Internship");
});

test("a work setup only finds jobs that say so", () => {
  const list = [{ ...jobs[2], setup: "Remote" }, { ...jobs[2], setup: "Not specified" }];
  assert.equal(findJobs(list, { setup: "Remote" }).length, 1);
  assert.equal(findJobs(list, {}).length, 2);
});

test("jobs with the search in their title come first", () => {
  const inSkills = { ...jobs[2], title: "Office Clerk", skills: ["Sales"] };
  const inTitle = { ...jobs[2], title: "Sales Agent" };
  assert.deepEqual(findJobs([inSkills, inTitle], { query: "sales" }), [inTitle, inSkills]);
});

test("a wanted job fits a title only when all its telling words are there", () => {
  const fits = (title, ...roles) => fitTitle(title, roles).role;
  assert.equal(fits("General Virtual Assistant (Part-time)", "Bookkeeper", "VA"), "VA");
  assert.equal(fits("Customer Service Associate", "Call center agent"), "Call center agent");
  assert.equal(fits("Customer Service Representative II", "Customer support representative"), "Customer support representative");
  assert.equal(fits("Work-From-Home Administrative Assistant", "Admin assistant"), "Admin assistant");
  assert.equal(fits("Registered Nurse", "Nurses"), "Nurses");
  assert.equal(fits("Full Stack Developer", "Full-stack developer"), "Full-stack developer");
  assert.equal(fits("Sales Engineer", "Software engineer"), undefined);
  assert.equal(fits("Salesforce Administrator", "Sales"), undefined);
  assert.equal(fits("Online Tutor", "Online worker"), undefined);
});

test("a step up from the wanted job ranks next, but isn't said to fit", () => {
  assert.deepEqual(fitTitle("Warehouse Supervisor", ["Warehouse staff"]), { titleFit: 1 });
  assert.deepEqual(fitTitle("Senior Accountant", ["Accountant", "Senior accountant"]), { titleFit: 2, role: "Senior accountant" });
  assert.deepEqual(fitTitle("Lead Generation Specialist", ["Lead generation"]), { titleFit: 2, role: "Lead generation" });
  assert.deepEqual(fitTitle("Accountant", ["Senior accountant"]), { titleFit: 1 });
  assert.deepEqual(fitTitle("Welder", ["Accountant", "Senior"]), { titleFit: 0 });
});

test("expired jobs are hidden", () => {
  assert.deepEqual(titles({ query: "acme" }, 2000), ["Untagged role"]);
});
