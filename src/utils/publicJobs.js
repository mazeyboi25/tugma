import { dedupeJobs } from "../../convex/lib/jobSources.js";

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

export const JOB_SETUPS = ["Remote", "Hybrid", "On-site"];

// For regional listings ("APAC") that never say the Philippines is included.
export function locationWarning({ location }) {
  if (/Philippines|Worldwide/.test(location)) return "";
  return "This listing doesn't name the Philippines. Check its location rules before you apply.";
}

// So "paranaque" finds Parañaque and "onsite" finds on-site.
export function searchable(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f-]/g, "");
}

// The same thing written in different ways, in listings and in what people type.
const SAME_THING = [
  [/\b(part|full|on|front|back|e|night|day) (time|stack|site|end|commerce|shift)\b/g, "$1$2"],
  [/\bgraveyard shift\b/g, "nightshift"],
  [/\bbook keep/g, "bookkeep"],
  [/\bbonifacio global city\b/g, "bgc"],
  [/\bquezon city\b/g, "quezoncity"], // Quezon is also a province
  [/ city\b/g, ""],
  [/\bsr\b/g, "senior"],
  [/\bjr\b/g, "junior"],
  [/\bvas?\b/g, "virtual assistant"],
  [/\bcsr\b|\bcustomer (?:support|care)\b/g, "customer service"],
  [/\bhuman resources?\b/g, "hr"],
  [/\badministrative\b/g, "admin"],
  [/\bgraphics? artist\b/g, "graphic designer"],
  [/\bsoftware (?:engineer|developer)\b|\bprogrammer\b/g, "software engineer developer"],
  [/\bleads? gen(?:eration)?\b/g, "leadgen"],
  [/\bcall cent(?:er|re)\b/g, "callcenter"],
  [/\b(?:it|tech(?:nical)?) support\b|\b(?:help|service) ?desk\b/g, "techsupport"],
  [/\bwork(?:ing)? (?:from|at) home\b|\bhome ?based\b/g, "wfh"],
  [/\bmetro manila\b/g, "ncr"],
  [/\bfresh grad(?:uate)?s?\b|\bno experience\b|\bentry ?level\b/g, "entrylevel"],
  [/\binterns(?:hips?)?\b/g, "intern"],
];

const METRO_MANILA = [
  "manila", "caloocan", "las pinas", "makati", "malabon", "mandaluyong", "marikina", "muntinlupa", "navotas",
  "ncr", "paranaque", "pasay", "pasig", "pateros", "quezoncity", "san juan", "taguig", "valenzuela",
];

// Words that also find listings that say something else. In a wanted job, the first one replaces the word.
const ALSO_FINDS = new Map(Object.entries({
  callcenter: ["customer service"],
  contractual: ["contract"],
  encoder: ["data entry"],
  intern: [],
  it: ["it", "techsupport", "software", "developer", "devops"],
  legal: ["legal", "paralegal"],
  ojt: ["intern"],
  entrylevel: ["junior", "intern", "trainee", "graduate"],
  online: ["remote", "online"],
  wfh: ["remote"],
  writer: ["writer", "copywriter"],
  bgc: ["taguig"],
  manila: METRO_MANILA,
  ncr: METRO_MANILA,
}));

// "accountants" becomes "accountant", "secretaries" "secretary" and "coaches" "coach".
function singular(text) {
  return text
    .replace(/\b([a-z]{3,})ies\b/g, "$1y")
    .replace(/\b([a-z]+(?:ch|sh|ss|x))es\b/g, "$1")
    .replace(/\b([a-z]{2,}[a-rt-z])s\b/g, "$1");
}

function plain(text) {
  return SAME_THING.reduce((result, [from, to]) => result.replace(from, to), singular(searchable(text)));
}

function wordsIn(text) {
  return plain(text).split(/[^a-z0-9+#.]+/).filter(Boolean);
}

// Words people add to a search that listings leave out.
const FILLER = [
  "agent", "at", "for", "hiring", "in", "job", "jobs", "near", "of", "sa", "staff", "the", "trabaho", "vacancy", "with",
  "work", "worker",
];

// The words as a listing writes them: "customer support" still has "support" here, and "full-stack" has "stack".
// "On-site" and "full-time" stay whole, or "site engineer" would find every on-site engineer.
function asWritten(text) {
  return searchable(text.replace(/\b(on|full|part)[- ](site|time)\b/gi, "$1$2").replaceAll("-", " "));
}

// One pattern per word typed: the start of a word in the listing, or another name for it.
function searchPatterns(query) {
  const words = wordsIn(query);
  const plurals = new Map((searchable(query).match(/[a-z]+/g) ?? []).map((word) => [singular(word), word]));
  const telling = words.filter((word) => !FILLER.includes(word));

  return (telling.length ? telling : words).map((word) => {
    // These find whole words only: "intern" isn't "internal".
    if (ALSO_FINDS.has(word)) {
      return new RegExp(`(?:^|[^a-z0-9])(?:${[word, ...ALSO_FINDS.get(word)].join("|")})s?(?![a-z0-9])`);
    }
    // "cars" finds "car", but not "care".
    const typed = plurals.get(word) ?? word;
    const spellings = typed === word ? word.replace(/[.+]/g, "\\$&") : `(?:${typed}|${word}(?![a-z0-9]))`;
    return new RegExp(`(?:^|[^a-z0-9])${spellings}`);
  });
}

// Unexpired jobs in the field and setup whose title, company, location, tags or skills contain every word
// typed. Jobs with all of them in the title come first; otherwise the order stays as given.
export function findJobs(jobs, { query = "", field = "", setup = "" } = {}, now = Date.now()) {
  const patterns = searchPatterns(query);
  const words = JOB_FIELDS.find(({ label }) => label === field)?.words;
  const found = (text) => {
    const searched = `${asWritten(text)} ${plain(text)}`;
    return patterns.every((pattern) => pattern.test(searched));
  };

  // Duplicates go last: an expired copy must not hide one that is still open.
  const open = dedupeJobs(jobs.filter((job) => {
    if (job.expiresAt && job.expiresAt <= now) return false;
    if (setup && job.setup !== setup) return false;
    return !words || [job.title, ...job.tags].some((text) => words.test(text));
  }));
  if (!patterns.length) return open;

  const inTitle = new Set(open.filter((job) => found(job.title)));
  return [
    ...inTitle,
    ...open.filter((job) => !inTitle.has(job)
      && found([job.title, job.company, job.location, job.type, ...job.tags, ...job.skills].join(" "))),
  ];
}

// The jobs that fit someone's choices in Settings. What a listing leaves out never counts against it.
export function fitSettings(jobs, { workSetup, preferredLocation, minimumSalary }) {
  // "Makati or Cebu" means either; "Anywhere in the Philippines" means no preference.
  const places = preferredLocation.replace(/\s+/g, " ").split(/[,/;&]|\bor\b|\band\b/i)
    .filter((place) => !/^(?:anywhere)?(?: ?in)?(?: ?the)?(?: ?philippines)?$/i.test(place.trim()));
  const nearby = new Set((places.length ? places : [""]).flatMap((query) => findJobs(jobs, { query })));
  return jobs.filter((job) =>
    (!workSetup || job.setup === "Not specified" || workSetup.includes(job.setup)) &&
    (job.setup === "Remote" || nearby.has(job)) &&
    !(job.monthlyPesos < minimumSalary));
}

// Words in a job title that say nothing about the kind of work.
const GENERIC = new Set([
  ...FILLER, "associate", "attendant", "based", "clerk", "crew", "experienced", "freelance", "fulltime", "home",
  "junior", "officer", "online", "parttime", "personnel", "remote", "rep", "representative", "specialist",
]);

// Steps up that people name when they want them: "Accountant" isn't asking for "Accounting Manager".
const STEPS_UP = ["chief", "director", "head", "lead", "leader", "manager", "principal", "senior", "supervisor"];

function titleWords(title) {
  return wordsIn(title.replaceAll("-", " "))
    .flatMap((word) => ALSO_FINDS.get(word)?.[0]?.split(" ") ?? word)
    .filter((word) => !GENERIC.has(word))
    .map((word) => word.replace(/s$/, ""));
}

// Whether a job title names a role someone wants (2, with that role), is a step up or down from one (1) or neither (0).
export function fitTitle(title, roles) {
  const inTitle = new Set(titleWords(title));
  const stepsUp = STEPS_UP.filter((word) => inTitle.has(word));
  let titleFit = 0;

  for (const role of roles) {
    const words = titleWords(role);
    const kind = words.filter((word) => word !== "senior"); // the same job without it comes close
    if (kind.length === 0 || !kind.every((word) => inTitle.has(word))) continue;
    if ([...stepsUp, ...words].every((word) => words.includes(word) && inTitle.has(word))) return { titleFit: 2, role };
    titleFit = 1;
  }
  return { titleFit };
}
