---
name: convex-fn
description: Add or change a Convex query, mutation or action in tugma following its auth, ownership and schema conventions. Use when writing anything in convex/.
---

# Adding a Convex function in tugma

1. **Schema first.** If the function touches a new table or field, update `convex/schema.js`. Every table holding user data has `userId: v.id("users")` and a `by_user_id` index (plus compound indexes like `by_user_job` for lookups).
2. **Resolve the caller.** Copy the `getCurrentUser(ctx)` helper pattern from `convex/savedJobs.js`:
   - `ctx.auth.getUserIdentity()` → look up `users` with `.withIndex("by_clerk_id", q => q.eq("clerkId", identity.subject)).unique()`.
   - Mutations/actions: throw `"Not authenticated"` / `"User has not been synced yet"`.
   - Queries: return `null` or `[]` when signed out, so the UI renders without errors.
3. **Ownership.** Every read, patch or delete of an existing doc must confirm `doc.userId === user._id` before acting; throw `"Not authorized ..."` otherwise. Query lists through `withIndex("by_user_id", ...)`, never `.filter()`.
4. **Validate args** with `v.*`. IDs coming from the client use `v.id("table")`, not `v.string()`.
5. **Node-only code** (AWS SDK) goes in a `"use node"` file as an `action`, and actions reach the DB only via `ctx.runQuery`/`ctx.runMutation` on internal functions.
6. **Timestamps:** `createdAt: Date.now()` on insert, `updatedAt` on patch where the table has it.
7. **Wire the frontend** through the matching provider in `src/context/` (e.g. `useSavedJobs`) using `useQuery`/`useMutation` from `convex/react` and `api` from `convex/_generated/api`.
8. Run `npm run lint`. With `npx convex dev` running, confirm it deploys without schema errors.
