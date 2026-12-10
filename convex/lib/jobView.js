// Shared by jobs.js and applications.js: turns a stored job into what the UI shows,
// with the match score computed from the candidate's real profile skills.

export async function getProfileSkills(ctx, userId) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .unique();

  return profile?.skills ?? [];
}

export function formatSalary(min, max) {
  const peso = (amount) =>
    amount >= 1000 ? `₱${Math.round(amount / 1000)}K` : `₱${amount}`;

  return min === max ? peso(min) : `${peso(min)} – ${peso(max)}`;
}

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export function toJobView(job, employer, profileSkills) {
  const have = new Set(
    profileSkills.map((skill) => skill.toLowerCase())
  );

  const matchedSkills = job.skills.filter((skill) =>
    have.has(skill.toLowerCase())
  );

  const missingSkills = job.skills.filter(
    (skill) => !have.has(skill.toLowerCase())
  );

  return {
    id: job._id,
    title: job.title,
    description: job.description,
    company: employer.name,
    companyInitials: initialsOf(employer.name),
    location: job.location,
    setup: job.setup,
    type: job.type,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salary: formatSalary(job.salaryMin, job.salaryMax),
    skills: job.skills,
    matchedSkills,
    missingSkills,
    match: job.skills.length
      ? Math.round((matchedSkills.length / job.skills.length) * 100)
      : 0,
    postedAt: job.postedAt,
  };
}
