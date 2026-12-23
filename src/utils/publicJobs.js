// Job sources name the same field in different ways, and some employers use internal team names,
// so each field lists words to look for in a job's tags and title.
export const JOB_FIELDS = [
  { label: "Customer service", words: /customer|support/i },
  { label: "Sales", words: /sales|business development/i },
  { label: "Marketing and content", words: /marketing|growth|content|social media/i },
  { label: "Finance", words: /financ|accounting/i },
  { label: "Operations and admin", words: /operations|logistics|admin|management/i },
  { label: "Human resources", words: /human resources|\bhr\b|talent acquisition/i },
  { label: "IT and software", words: /developer|software|devops|engineer\b|\bqa\b|security/i },
  { label: "Data", words: /\bdata\b/i },
  { label: "Healthcare", words: /health|medical/i },
  { label: "Design", words: /design|creative|\bux\b/i },
  { label: "Legal", words: /legal/i },
  { label: "Education", words: /education/i },
];

// So "paranaque" finds Parañaque and "onsite" finds on-site.
export function searchable(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f-]/g, "");
}

// Unexpired jobs in the field whose title, company, location, tags or skills contain every word typed.
export function findJobs(jobs, { query = "", field = "" } = {}, now = Date.now()) {
  const typed = searchable(query).split(/\s+/).filter(Boolean);
  const words = JOB_FIELDS.find(({ label }) => label === field)?.words;

  return jobs.filter((job) => {
    if (job.expiresAt && job.expiresAt <= now) return false;
    if (words && ![job.title, ...job.tags].some((text) => words.test(text))) return false;
    const text = searchable([job.title, job.company, job.location, job.type, ...job.tags, ...job.skills].join(" "));
    return typed.every((word) => text.includes(word));
  });
}
