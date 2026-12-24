// Skills Tugma looks for in job text. Job APIs don't return a skills field, so each
// listing's "required skills" are the ones from this list that its title/description mention.
// Ambiguous one-letter or common-word names (C, R, Go, Rust…) are left out to avoid false matches.
export const SKILL_VOCABULARY = [
  // Software and IT
  "JavaScript", "TypeScript", "HTML", "CSS", "React", "Angular", "Vue", "Next.js", "Node.js",
  "Python", "Java", "C#", ".NET", "C++", "PHP", "Laravel", "Ruby on Rails", "Kotlin", "Swift",
  "Flutter", "React Native", "SQL", "MySQL", "PostgreSQL", "MongoDB", "GraphQL", "REST API",
  "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Linux", "DevOps", "CI/CD",
  "Terraform", "Jenkins", "Selenium", "Cypress", "QA testing", "Agile", "Salesforce", "SAP",
  "ServiceNow", "WordPress", "Shopify", "Webflow", "Power BI", "Tableau", "Excel",
  "Google Sheets", "Data analysis", "Machine learning", "AI tools", "Cybersecurity",
  "Networking", "Technical support", "Help desk", "Zendesk", "Jira",

  // Design and content
  "Figma", "Adobe Photoshop", "Adobe Illustrator", "Adobe Premiere", "After Effects", "Canva",
  "UI design", "UX design", "Graphic design", "Branding", "Video editing", "Content creation",
  "Copywriting", "Content writing", "Technical writing", "Proofreading", "Translation",

  // Marketing and sales
  "SEO", "Google Ads", "Google Analytics", "Facebook Ads", "Social media", "Email marketing",
  "HubSpot", "GoHighLevel", "Digital marketing", "Market research", "Lead generation",
  "Cold calling", "Sales", "Business development", "Account management", "Customer success",
  "CRM",

  // Customer service, BPO and admin
  "Customer service", "Chat support", "Email support", "Phone support",
  "Call center", "Virtual assistant", "Executive assistant", "Data entry", "Scheduling",
  "Calendar management", "Appointment setting", "Administrative support", "Reception",
  "Project management", "Microsoft Office", "Google Workspace", "Slack", "Asana", "Trello",
  "ClickUp", "Notion",

  // Finance, HR and specialised
  "Bookkeeping", "Accounting", "QuickBooks", "Xero", "MYOB", "NetSuite", "Payroll",
  "Accounts payable", "Accounts receivable", "Reconciliation", "Invoicing", "Tax", "Auditing",
  "Financial reporting", "Financial analysis", "Compliance", "Recruitment", "Human resources",
  "Nursing", "Patient care", "Medical billing", "Medical coding", "Medical transcription",
  "Teaching", "Insurance", "Real estate", "Legal research", "Paralegal", "E-commerce",
  "Property management", "Collections", "HIPAA", "AutoCAD", "Amazon seller", "Procurement", "Inventory", "Warehousing", "Logistics", "Supply chain",

  // Languages. English is left out: most listings ask for it, so it can't tell one job from another.
  "Filipino", "Japanese", "Mandarin", "Korean", "Spanish", "Interpreting",
];

// Everyday ways to write those names, on profiles and in listings.
const ALSO_WRITTEN = {
  "JavaScript": ["js"],
  "HTML": ["html5"],
  "CSS": ["css3"],
  "React": ["reactjs", "react.js"],
  "Angular": ["angularjs"],
  "Vue": ["vuejs", "vue.js"],
  "Next.js": ["nextjs"],
  "Node.js": ["nodejs", "node js"],
  ".NET": ["asp.net", "dotnet"],
  "PostgreSQL": ["postgres"],
  "REST API": ["rest apis", "restful api", "restful apis"],
  "Git": ["github", "gitlab"],
  "Google Cloud": ["gcp"],
  "QA testing": ["software testing", "manual testing", "test automation"],
  "Agile": ["scrum"],
  "Google Sheets": ["google sheet"],
  "AI tools": ["ai tool", "chatgpt", "claude", "prompt engineering"],
  "Technical support": ["tech support", "it support"],
  "Help desk": ["helpdesk", "service desk"],
  "Adobe Photoshop": ["photoshop"],
  "Adobe Illustrator": ["illustrator"],
  "Adobe Premiere": ["premiere pro"],
  "UI design": ["ui/ux", "ux/ui"],
  "UX design": ["ui/ux", "ux/ui"],
  "Graphic design": ["graphic designer", "graphics design"],
  "Branding": ["brand identity", "logo design"],
  "Video editing": ["video editor", "capcut", "davinci resolve"],
  "Content creation": ["content creator"],
  "Copywriting": ["copywriter"],
  "Content writing": ["content writer"],
  "Google Analytics": ["ga4"],
  "Facebook Ads": ["meta ads", "fb ads"],
  "GoHighLevel": ["ghl", "go high level"],
  "Cold calling": ["cold calls", "outbound calls", "outbound calling", "telemarketing", "telemarketer"],
  "Customer service": ["csr", "customer care", "customer support"],
  "Chat support": ["live chat"],
  "Phone support": ["inbound calls", "inbound calling"],
  "Call center": ["call centre", "contact center", "contact centre", "bpo"],
  "Virtual assistant": ["va"],
  "Data entry": ["data encoder", "data encoding"],
  "Appointment setting": ["appointment setter"],
  "Administrative support": ["admin support", "admin assistant", "administrative assistant"],
  "Reception": ["receptionist", "front desk"],
  "Project management": ["project manager"],
  "Microsoft Office": ["ms office", "microsoft word", "ms word", "powerpoint", "microsoft 365", "office 365"],
  "Google Workspace": ["g suite", "g-suite", "gsuite", "google drive", "google docs"],
  "Data analysis": ["data analytics"],
  "QuickBooks": ["qbo"],
  "Medical coding": ["icd-10", "cpt coding"],
  "Mandarin": ["chinese"],
  "Bookkeeping": ["bookkeeper"],
  "Accounting": ["accountant", "general ledger"],
  "Accounts payable": ["ap/ar", "ar/ap"],
  "Accounts receivable": ["ap/ar", "ar/ap"],
  "Reconciliation": ["reconciliations", "reconcile", "reconciling", "bank recon"],
  "Tax": ["bir"],
  "Auditing": ["audit", "auditor"],
  "Financial reporting": ["financial statement", "financial statements", "financial reports"],
  "Financial analysis": ["financial analyst"],
  "Recruitment": ["recruiter", "recruiting", "talent acquisition"],
  "Human resources": ["hr"],
  "Nursing": ["nurse", "nurses", "usrn"],
  "Teaching": ["teacher", "teachers", "tutor", "tutors", "tutoring", "lesson planning"],
  "Paralegal": ["paralegals"],
  "E-commerce": ["ecommerce"],
  "Amazon seller": ["seller central", "amazon fba"],
  "Procurement": ["purchasing"],
  "Warehousing": ["warehouse"],
  "Filipino": ["tagalog"],
  "Interpreting": ["interpreter"],
};

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Each skill's spellings as whole words, which also works for names like C++, C#, .NET and Node.js.
// A dot before a name is part of a longer one: "Node.js" isn't "js". No lookbehind: this runs
// on phones too, and Safari before 16.4 can't read one.
const PATTERNS = SKILL_VOCABULARY.map((skill) => {
  const names = [skill, ...(ALSO_WRITTEN[skill] ?? [])].map((name) => escapeRegExp(name.toLowerCase()));
  return [skill, new RegExp(`(?:^|[^a-z0-9.])(?:${names.join("|")})(?![a-z0-9])`)];
});

// "50,000–85,000 PHP" is pesos, not the PHP language: drop money amounts before matching.
// An amount needs 3+ digits, thousands commas or a k/m suffix, so "PHP 8" stays a version.
const AMOUNT = String.raw`(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d{3,}(?:\.\d+)?|\d+(?:\.\d+)?\s?[km])`;
const PESO_AMOUNT = new RegExp(
  String.raw`\bphp\s?${AMOUNT}\b|${AMOUNT}(?:\s?[-–]\s?${AMOUNT})?\s?php\b`,
  "gi"
);

export function stripMoney(text) {
  return text.replace(PESO_AMOUNT, " ");
}

export function detectSkills(text) {
  const lower = stripMoney(text).toLowerCase();
  return PATTERNS.filter(([, pattern]) => pattern.test(lower)).map(([skill]) => skill);
}

// Everyday words that job boilerplate uses in other senses ("recruitment scams",
// "health insurance", "data warehouse"): only trust them in the title or categories.
const TITLE_ONLY = new Set([
  "Recruitment", "Human resources", "Insurance", "Payroll", "Sales", "Business development",
  "Customer success", "Accounting", "Tax", "Auditing", "Compliance", "Procurement",
  "Warehousing", "Logistics", "Real estate", "Collections",
]);

// Phrases that contain a skill's name but don't ask for it: "swift execution", "an agile team",
// "you excel at", "paid in PHP", "Filipino candidates", "we are a BPO", "our VA team".
const NOT_SKILLS = new RegExp([
  String.raw`\b(?:swift|agile|BPO|VA)\b`,
  String.raw`\b(?:to|[Yy]ou|could) excel\b`,
  String.raw`\b(?:[Cc]ompensation|[Ss]alary|[Pp]aid|[Pp]ay|[Rr]ate) in PHP\b`,
  "[Cc]urrency translation",
  "[Pp]roperty [Mm]anagement (?:[Ss]ystem|[Ss]oftware|[Cc]ompany)",
  "Filipino (?:national|candidate|user|professional|audience|talent|online communit)",
].join("|"), "g");

export function detectJobSkills(titleAndTags, description) {
  const fromTitle = detectSkills(titleAndTags);
  const fromBody = detectSkills(description.replace(NOT_SKILLS, " ")).filter((skill) => !TITLE_ONLY.has(skill));
  return SKILL_VOCABULARY.filter((skill) => fromTitle.includes(skill) || fromBody.includes(skill));
}
