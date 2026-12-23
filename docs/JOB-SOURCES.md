# Sources for local Philippine jobs

Checked on 23 December 2026 from each company's own pages unless noted. Terms change, so read them
again before connecting anything.

Tugma's sources are Himalayas and Jobicy (remote jobs) and Lever (employers' own feeds, including
on-site jobs). The Lever employers are listed in `convex/lib/jobSources.js`.

## Employers' own hiring feeds

Free and open without a key, one employer at a time. None of them gives written permission to
republish, so the safest basis is a short written OK from each employer.

| Feed | Philippine jobs seen | What its pages say |
| --- | --- | --- |
| [Lever](https://github.com/lever/postings-api/blob/master/README.md) | 67 from 8 employers in the last 90 days: 28 on-site, 20 hybrid, 19 remote | Published jobs are public and "may be scraped by third parties". Wait 1 second between calls |
| [Teamtailor RSS](https://support.teamtailor.com/en/articles/11171756-rss-feed-how-to-guide) | 88 recent from Satellite Office (Pasig, Taguig) | The employer may share the feed with other channels |
| Greenhouse, Ashby | About 180, mostly office and tech | Nothing about other sites showing the jobs |
| Workable | Unknown | One file for all its customers, meant for job boards. At most one download an hour |

Rules the Lever sync follows: only jobs with `country` = `PH`, none older than 90 days, a second
between calls, links to the original posting, and jobs that leave the feed are deleted. Pay marked
"semi-month" or "bi-month" isn't shown, because employers use those for monthly pay too. To remove an
employer who asks, delete its line.

## Ask for permission first

| Who | Why it's worth asking | What stands in the way |
| --- | --- | --- |
| [Manatal](https://www.manatal.com/careerspage-terms-privacy) | Hosts MR DIY (2,346 listings) and Jollibee (274) | Terms ban automated access |
| [SmartRecruiters](https://developers.smartrecruiters.com/docs/partners-job-board-api) | 682 jobs: hotels, food plants, call centers | Its robots.txt blocks ordinary bots. Job boards need a partner key |
| [Talent.com](https://www.talent.com/docs/talent-xml) | Store, clinic and sales jobs outside Manila. Pays per click | Partner approval. Ask for a Philippine count and the contract |
| [WhatJobs](https://www.whatjobs.com/info/legal/publisher-program-terms/) | 3,292 Philippine jobs | Partner approval, four refreshes a day, no AI use of the text |
| Mynimo, Kalibrr | Mynimo shows 1,096 Cebu jobs | No feed. Kalibrr requires written permission |
| PhilJobNet, Civil Service Commission | Widest local coverage | No public feed found |

Avoid sellers of copied LinkedIn or Indeed listings (Techmap, TheirStack, JSearch, SerpApi).

## Rules to check with a Philippine lawyer

- [RA 10911](https://lawphil.net/statutes/repacts/ra2016/ra_10911_2016.html) bans publishing job ads that suggest an age preference.
- Advertising overseas jobs without a license can count as illegal recruitment, so leave them out.
- Matching people to jobs may count as profiling, which must be registered with the privacy commission.

## Search partners checked earlier

| Source | What it offers | What stands in the way |
| --- | --- | --- |
| [Careerjet](https://www.careerjet.ph/partners/api) | Free search API that pays a revenue share. It has a Philippine site | Terms ban building your own job database, and fixed server addresses must be declared |
| [Jooble](https://ph.jooble.org/api/about) | Free API with one key per country, 100 requests a day | Its API pages don't cover storing listings or use in a matching app, and its site terms ban republishing site content without permission |
| [PhilJobNet](https://philjobnet.gov.ph/) | The labor department's own job board | No public API found |
| Adzuna | Job search API | The Philippines wasn't in any country list we found (from third-party pages) |

## Careerjet

- Every search must send the visitor's own IP address and browser name, so it has to run live when
  someone searches. It can't use Tugma's daily sync.
- Tugma would need a separate "search more jobs" view that sends people to Careerjet's links.
- Convex publishes its outgoing addresses, but they are shared with other Convex customers. Ask
  Careerjet whether that's acceptable.
- Its pages don't give the code for the Philippines or say whether results may sit behind sign-in.

## Jooble

Best first choice, because its key is free and its documented API asks for no visitor details. Ask for a key with
the form on its Philippine page, and get written answers to these before building:

1. May we store results and refresh them daily, and for how long?
2. May we show them in an app that scores jobs against a person's skills?
3. Do you require a logo or a link back?

## PhilJobNet

Ask the labor department (DOLE) whether it shares listings with other job services.
