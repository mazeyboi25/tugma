export const careerTracks = [
  {
    id: "frontend",
    title: "Front-End Developer",
    description: "Build accessible, responsive interfaces for web products.",
    coreSkills: ["JavaScript", "HTML/CSS", "Git"],
    growthSkills: ["React", "TypeScript", "REST APIs"],
    roleLift: 12,
  },
  {
    id: "web",
    title: "Junior Web Developer",
    description: "Work across browser UI, APIs and practical database-backed features.",
    coreSkills: ["JavaScript", "HTML/CSS", "MySQL"],
    growthSkills: ["React", "REST APIs", "Node.js"],
    roleLift: 9,
  },
  {
    id: "software",
    title: "Software Developer",
    description: "Grow toward broader application and backend engineering work.",
    coreSkills: ["Java", "C++", "MySQL"],
    growthSkills: ["Spring Boot", "REST APIs", "Testing"],
    roleLift: 7,
  },
];

export const learningCatalog = {
  React: { level: "High impact", estimate: "2 to 4 weeks", unlocks: "More front-end roles" },
  TypeScript: { level: "High impact", estimate: "1 to 2 weeks", unlocks: "Modern JS teams" },
  "REST APIs": { level: "High impact", estimate: "1 to 2 weeks", unlocks: "Web + software roles" },
  "Node.js": { level: "Medium impact", estimate: "3 to 5 weeks", unlocks: "Full-stack roles" },
  "Spring Boot": { level: "Medium impact", estimate: "4 to 6 weeks", unlocks: "Java backend roles" },
  Testing: { level: "Medium impact", estimate: "1 to 2 weeks", unlocks: "Stronger engineering signal" },
};
