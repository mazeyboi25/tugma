# Tugma

Job matching for people looking for work in the Philippines. Tugma scores real listings against a
person's skills, and keeps their saved jobs, applications, resume and proof of skills in one place.

React and Vite on the front, [Convex](https://convex.dev) for the backend,
[Clerk](https://clerk.com) for sign-in, AWS S3 for resume files, and Vercel for hosting.

## Run it locally

1. `npm install`
2. Create `.env.local` with `VITE_CLERK_PUBLISHABLE_KEY`. `npx convex dev` adds the Convex values.
3. `npx convex dev` in one terminal, `npm run dev` in another.

Checks, also run on every pull request: `npm run lint`, `npm test`, `npm run build`.

## Backend settings

Set these on the Convex deployment with `npx convex env set NAME value` (add `--prod` for production).

| Name | Needed for |
| --- | --- |
| `CLERK_JWT_ISSUER_DOMAIN` | Sign-in. Clerk's Frontend API URL |
| `AWS_REGION`, `AWS_S3_RESUME_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Resume files |
| `ANTHROPIC_API_KEY` | The resume improver. It stays hidden until this is set |

The improver's trial length, number of tries and AI model are in
[convex/lib/improver.js](convex/lib/improver.js). Each try is a paid request, so set a monthly
spending limit in the Claude Console before adding the key.

## Give the live site its own backend

Until this is done, the live site and local development share one Convex deployment, so a backend
change made while developing is live at once.

1. **Domain.** Add a custom domain to the Vercel project. Clerk's production mode doesn't accept
   `vercel.app` addresses.
2. **Clerk.** Create a production instance for that domain, turn on its Convex integration, and set
   up your own Google (or other) sign-in credentials. Accounts from the development instance don't
   carry over.
3. **S3.** Create a separate private bucket. Allow `PUT` from the new domain in its CORS rules, and
   use an access key limited to that bucket.
4. **Convex.** Create the production deployment in the dashboard, then add the settings above to it.
5. **Vercel, Production environment only.** Set `VITE_CLERK_PUBLISHABLE_KEY` to the production
   Clerk key, and `CONVEX_DEPLOY_KEY` to a Convex production deploy key.
6. **Redeploy.** The build command in [vercel.json](vercel.json) sees the deploy key, publishes the
   backend and points the site at it. The first job sync starts by itself.

Then sign up, upload a resume and check that listings appear. To go back, remove
`CONVEX_DEPLOY_KEY`, restore the old Clerk key and redeploy.

Previews and local development keep using the development backend.

## Job listings

Listings come from Himalayas and Jobicy once a day ([convex/jobSync.js](convex/jobSync.js)). Tugma
never makes up listings or scrapes sites that don't allow it. Sources we looked at for local jobs
are in [docs/JOB-SOURCES.md](docs/JOB-SOURCES.md).
