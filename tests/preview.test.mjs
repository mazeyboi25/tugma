import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { GET, withJob } from "../api/preview.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const job = { title: "Barista", company: "Kape", location: "Cebu City, Philippines", type: "Full-time", salary: "Salary not listed" };
const tag = (page, name) => page.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))[1];

test("a shared job link shows that job", () => {
  const page = withJob(html, { ...job, salary: "₱18K – ₱20K/mo" });
  assert.equal(tag(page, "title"), "Barista at Kape");
  assert.equal(tag(page, "description"), "Cebu City, Philippines · Full-time · ₱18K – ₱20K/mo. See the job on Tugma, no account needed.");
  assert.equal(tag(page, "image"), tag(html, "image"));
  assert.doesNotMatch(tag(withJob(html, job), "description"), /Salary/);
});

test("a job title can't add anything to the page", () => {
  const page = withJob(html, { ...job, title: '"><script>alert(1)</script>$& $1' });
  assert.equal(tag(page, "title"), "&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;$&amp; $1 at Kape");
  assert.equal(page.match(/<script/g).length, html.match(/<script/g).length);
});

test("without an answer from the backend, a job link shows Tugma's own preview", async (t) => {
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (url) => {
    if (String(url).endsWith("/index.html")) return new Response(html);
    throw new Error("no answer");
  });
  const { VITE_CONVEX_URL } = process.env;
  for (const address of ["https://example.convex.cloud", undefined]) {
    if (address) process.env.VITE_CONVEX_URL = address; else delete process.env.VITE_CONVEX_URL;
    const response = await GET(new Request("https://example.com/jobs/1?id=1"));
    assert.equal(response.status, 200);
    assert.equal(await response.text(), html);
  }
  if (VITE_CONVEX_URL) process.env.VITE_CONVEX_URL = VITE_CONVEX_URL;
});
