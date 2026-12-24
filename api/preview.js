// The page chat apps and social sites read when someone shares a job link (see vercel.json).
// They don't run the site's scripts, so the job's title and company have to be in the HTML.
import { ConvexHttpClient } from "convex/browser";

import { api } from "../convex/_generated/api.js";

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

function describe(job) {
  const salary = job.salary === "Salary not listed" ? [] : [job.salary];
  return {
    title: `${job.title} at ${job.company}`,
    description: `${[job.location, job.type, ...salary].join(" · ")}. See the job on Tugma, no account needed.`,
  };
}

export function withJob(html, job) {
  // Titles and companies come from other sites, so they are escaped.
  return Object.entries(describe(job)).reduce((page, [name, text]) => {
    const safe = text.replace(/[&<>"]/g, (character) => ESCAPES[character]);
    return page.replace(new RegExp(`(<meta property="og:${name}" content=")[^"]*`), (_, start) => start + safe);
  }, html);
}

async function findJob(id) {
  // Link readers give up after a few seconds.
  const quick = (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(3000) });
  return await new ConvexHttpClient(process.env.VITE_CONVEX_URL, { fetch: quick }).query(api.jobs.get, { id });
}

export async function GET(request) {
  const url = new URL(request.url);
  const page = await fetch(new URL("/index.html", url));
  const html = await page.text();

  // A closed job, or a backend that doesn't answer, still gets Tugma's own preview.
  const job = await findJob(url.searchParams.get("id") ?? "")
    .catch((error) => console.error("No job for the preview:", error));

  return new Response(job ? withJob(html, job) : html, {
    status: page.status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
