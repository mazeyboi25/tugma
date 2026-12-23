// Skills Tugma looks for in job text. Job APIs don't return a skills field, so each
// listing's "required skills" are the ones from this list that its title/description mention.
// Ambiguous one-letter or common-word names (C, R, Go, Rust…) are left out to avoid false matches.
export const SKILL_VOCABULARY = [
  // Software and IT
  "JavaScript", "TypeScript", "HTML", "CSS", "React", "Angular", "Vue", "Next.js", "Node.js",
  "Python", "Java", "C#", ".NET", "C++", "PHP", "Laravel", "Ruby on Rails", "Kotlin", "Swift",
  "Flutter", "React Native", "SQL", "MySQL", "PostgreSQL", "MongoDB", "GraphQL", "REST API",
  "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Linux", "DevOps", "CI/CD",
  "Terraform", "Selenium", "Cypress", "QA testing", "Salesforce", "SAP", "ServiceNow",
  "WordPress", "Shopify", "Webflow", "Power BI", "Tableau", "Excel", "Google Sheets",
  "Data analysis", "Machine learning", "Cybersecurity", "Networking", "Technical support",
  "Help desk", "Zendesk", "Jira",

  // Design and content
  "Figma", "Adobe Photoshop", "Adobe Illustrator", "Adobe Premiere", "After Effects", "Canva",
  "UI design", "UX design", "Graphic design", "Video editing", "Copywriting", "Content writing",
  "Technical writing", "Proofreading", "Translation",

  // Marketing and sales
  "SEO", "Google Ads", "Facebook Ads", "Social media", "Email marketing", "HubSpot",
  "Digital marketing", "Lead generation", "Cold calling", "Sales", "Account management",
  "CRM",

  // Customer service, BPO and admin
  "Customer service", "Customer support", "Chat support", "Email support", "Phone support",
  "Call center", "Virtual assistant", "Data entry", "Scheduling", "Calendar management",
  "Appointment setting", "Administrative support", "Project management", "Microsoft Office",
  "Google Workspace", "Slack", "Asana", "Trello",

  // Finance, HR and specialised
  "Bookkeeping", "Accounting", "QuickBooks", "Xero", "Payroll", "Accounts payable",
  "Accounts receivable", "Financial analysis", "Recruitment", "Human resources",
  "Medical billing", "Medical coding", "Medical transcription", "Insurance", "Real estate",
  "Legal research", "E-commerce", "Amazon seller", "Logistics", "Supply chain",

  // Languages
  "English", "Filipino", "Tagalog", "Japanese", "Mandarin", "Korean", "Spanish",
];

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Whole-word, case-insensitive match that also works for names like C++, C#, .NET and Node.js.
export function mentionsSkill(textLower, skill) {
  const pattern = new RegExp(
    `(?<![a-z0-9])${escapeRegExp(skill.toLowerCase())}(?![a-z0-9])`
  );
  return pattern.test(textLower);
}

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
  return SKILL_VOCABULARY.filter((skill) => mentionsSkill(lower, skill));
}

// Everyday words that job boilerplate uses in other senses ("recruitment scams",
// "health insurance", "excel at closing"): only trust them in the title or categories.
const TITLE_ONLY = new Set([
  "Recruitment", "Insurance", "Payroll", "Sales", "Accounting", "Logistics", "Excel", "Real estate",
]);

// Phrases that contain a skill's name but don't ask for it: "swift execution", "currency
// translation", "Filipino candidates".
const NOT_SKILLS = /\bswift\b|[Cc]urrency translation|Filipino (?:national|candidate|user|professional|audience|talent|online communit)/g;

export function detectJobSkills(titleAndTags, description) {
  const fromTitle = detectSkills(titleAndTags);
  const fromBody = detectSkills(description.replace(NOT_SKILLS, " ")).filter((skill) => !TITLE_ONLY.has(skill));
  return SKILL_VOCABULARY.filter((skill) => fromTitle.includes(skill) || fromBody.includes(skill));
}
