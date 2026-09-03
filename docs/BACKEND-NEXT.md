# Tugma backend handoff

The desktop prototype currently keeps candidate state locally so the UI can be developed without blocking on infrastructure.

## Convex
Use Convex for profiles, jobs, saved jobs, applications, evidence metadata, messaging metadata, and matching inputs. The contract names live in `src/lib/backend/contracts.js` so the React UI does not need to know database table details.

## AWS
Use S3 for resume PDFs, certificate files, and optional project attachments. Store only file metadata and object keys in Convex. Add presigned upload URLs instead of exposing AWS credentials in the browser.

## Migration order
1. Candidate profile and skills
2. Job listings and saved jobs
3. Applications
4. Evidence metadata
5. Resume uploads to S3
6. Messaging and notifications
7. Server-side matching / AI resume parsing

Local storage is a prototype fallback and should be removed once authenticated Convex queries are wired in.
