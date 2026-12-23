# Sources for local Philippine jobs

Checked on 23 December 2026 from each company's own pages unless noted. Terms change, so read them
again before connecting anything.

Tugma's current sources, Himalayas and Jobicy, list remote jobs only. No source below can be
connected without a partner account.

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
