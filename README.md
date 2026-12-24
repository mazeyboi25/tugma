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

Until this is done, the live site and local development share one Convex deployment, so anything
`npx convex dev` uploads is live at once. It needs no domain.

1. **Create it.** Add a production deployment to the project in the Convex dashboard. Its region
   can't be changed later: Sydney is the closest to the Philippines, US East the cheapest.
2. **Settings.** Add the settings above to it with `--prod`, with the same Clerk address as now.
3. **Make the key.** Generate a production deploy key with the `deployment:deploy` permission. Don't
   add it to Vercel yet.
4. **Copy the data**, so job links, profiles and saved jobs keep working. Do steps 4 to 6 in one go at
   a quiet time: anything saved on the site in between stays in the old deployment. The file holds
   people's details, so keep it out of this folder and delete it afterwards.

   ```sh
   npx convex export --path ../tugma-backup.zip
   npx convex import --prod ../tugma-backup.zip
   ```

5. **Connect Vercel.** Add the key as `CONVEX_DEPLOY_KEY`, for Production only. Set
   `VITE_CONVEX_URL` for Production to the new deployment's address too: previews of shared job
   links read it.
6. **Redeploy.** The build command in [vercel.json](vercel.json) sees the key, publishes the backend
   and points the site at it. From then on, merging to `main` updates both together.
7. **Check** that listings appear and that an existing account still has its saved jobs. To go back,
   remove `CONVEX_DEPLOY_KEY` and redeploy. Anything saved since then stays in the production
   deployment.
8. **Clear people's details from the old deployment** within a few days, in its dashboard: every table
   except `jobs` and `jobDescriptions`. Otherwise "Delete my account" leaves a copy there. Don't use that button for this: both deployments
   share the same files and sign-ins.

Previews and local development keep using the development deployment. Both count towards the same
free limits and update their job list daily, so pause it in the dashboard while you aren't using it.

## Move to your own domain

Clerk's test mode stops at 100 accounts, and its production mode doesn't accept `vercel.app`
addresses. Accounts don't carry over, so ask anyone who has one to delete it in Settings first.

1. **Domain.** Add it to the Vercel project. Redirect the old addresses to it in
   [vercel.json](vercel.json), and update the picture address in [index.html](index.html).
2. **Clerk.** Create a production instance for the domain and add the DNS records it lists, which can
   take up to 48 hours. Then deploy its certificates and turn on the Convex integration. Keep "Allow
   users to delete their accounts" on: the button in Settings needs it. Google sign-in needs your own
   Google credentials.
3. **S3.** Create a separate private bucket. Allow `PUT` from the new domain in its CORS rules, and
   use an access key that can only put, get and delete objects in that bucket.
4. **New values.** Change `CLERK_JWT_ISSUER_DOMAIN` and the AWS settings on the production deployment,
   set `VITE_CLERK_PUBLISHABLE_KEY` in Vercel for Production only, then redeploy.
5. **Check** sign-up, resume upload and account deletion on a phone.

## Free plan limits

- **Convex:** 1 GB of database reads and writes a month, for all deployments together. The job list is
  most of it: about 0.4 MB each time it is read, then shared by everyone until it changes.
- **Vercel:** the free plan is for non-commercial use. Upgrade before charging anyone.

## Job listings

Listings come from Himalayas, Jobicy and employers' own Lever pages, once a day at about 3 AM
Philippine time ([convex/jobSync.js](convex/jobSync.js)). To update them by hand, run
`npx convex run jobSync:syncAll` (add `--prod` for production).

Tugma never makes up listings or scrapes sites that don't allow it. Sources we looked at for local
jobs are in [docs/JOB-SOURCES.md](docs/JOB-SOURCES.md).
