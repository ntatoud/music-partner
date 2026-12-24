# Production on Cloudflare

GitHub Actions runs the checks and builds the app. Void publishes the `app` Worker and its static assets to Workers Free. The public origin is `https://app.musicpartner.workers.dev`. Server code reads D1 through `env.DB`. Audio processing stays in the browser.

## Local development and CI

Use Vite+ and Node 24.22.3 or later in the 24.x line. Start in a fresh checkout.

```sh
cp env.example .env
vp install
vp dev
```

Keep an existing `.env` when updating a checkout. Void applies numbered SQL files from `db/migrations` to local D1 on startup. Each worktree has its own `.void` directory. Stop the other dev server before using port 3000. No Cloudflare login is needed. To check the local schema independently, run

```sh
vp exec void db migrate
vp exec void db execute "SELECT name FROM sqlite_master WHERE type='table'"
vp run ready
vp run e2e --project=chromium
```

The first migration creates user, session, account and verification. Add migrations in new numbered files. Keep the previous Worker compatible with the migrated schema because a publish can fail after a migration. Test on an empty database and on a local copy with representative synthetic data before changing populated tables.

## First publication or rebuilding in a new account

The account owner performs the first publication once, from one clean checkout of the reviewed revision. Obtain approval before publishing. Keep pushes to main on hold during setup. These steps create an empty schema. Recovering existing data requires a separate backup or access to the original D1 database.

1. Choose Workers Free and register a workers.dev subdomain in Cloudflare. Confirm that the Worker name is available. For a new account, move the tracked `void.lock.json` outside a dedicated checkout before connecting. Keep the original for recovery. Check the account and Worker name before making any change. An exported API token or global key overrides the interactive login.
2. Run `vp install` and `vp run ready`. Connect Void to the deployment account.

   ```sh
   vp exec void connect --platform cloudflare
   vp exec void cloudflare status
   ```

3. Set all four required values on the draft Worker. Generate a random 32-byte secret in a password manager and enter the full HTTPS origin at the second prompt. Keep recovery copies in the owner's password manager. Register `https://app.musicpartner.workers.dev/api/auth/callback/google` as a redirect URI for the Google web client. Enter its ID and secret at the last two prompts.

   ```sh
   vp exec void secret put BETTER_AUTH_SECRET
   vp exec void secret put BETTER_AUTH_URL
   vp exec void secret put GOOGLE_CLIENT_ID
   vp exec void secret put GOOGLE_CLIENT_SECRET
   vp exec void secret list
   ```

4. Publish using an owner session with Workers Admin and D1 edit access. Void provisions the DB binding, applies SQL migrations and records the resource identifiers in `void.lock.json`. Check the Worker binding against the D1 ID in the dashboard. Review and commit the regenerated lock on the setup branch. If provisioning partially succeeds, keep the lock and inspect existing resources before retrying.

   ```sh
   vp exec void deploy --platform cloudflare
   CLOUDFLARE_WORKERS_SUBDOMAIN=musicpartner bash .github/scripts/smoke.sh
   ```

5. In GitHub, create the `production` environment under Settings → Environments. Restrict deployments to the branch `main`. Leave manual approval off. Configure the following values before merging the workflow. Use the bare subdomain without the Worker name or domain suffix.

| Environment setting | Kind | Value |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Secret | Dedicated account-scoped deployment token with Workers Editor and D1 edit access |
| `CLOUDFLARE_WORKERS_SUBDOMAIN` | Variable | Bare label such as `musicpartner` |

The workflow sets `CLOUDFLARE_ACCOUNT_ID` from `resolved.account_id` in the checked-out `void.lock.json`. Review changes to the account, Worker and D1 identifiers before merging. Check the entire file, including the serialized configuration in `text`, for credentials before committing. Keep generated `.void-wrangler.jsonc` out of Git.

Keep application secrets in Cloudflare. Rotate a Worker secret with `vp exec void secret put NAME` and verify the app. To rotate the deployment token, replace the GitHub secret, verify a deployment, then revoke the old token.

## Every push to main

PRs run local migrations, build, checks, unit tests and Chromium/WebKit tests. After Ready succeeds on a push to main, `ci.yml` calls `deploy.yml` through `workflow_call` for the same commit. Ready compares the whole push. Changes confined to docs, root Markdown or agent skills skip publication. Production jobs queue one at a time. An older rerun cannot replace newer app code. The token is only passed to the Void deployment step.

The final step retries HTTPS checks for the redirect to `/login`, the Google sign-in button and `/api/health`. The latter checks the migrated user table without reading records. It returns a generic 503 on failure. A failed smoke test marks the run red and leaves the published version in place. Check the production job separately from Ready.

## Diagnose an incident

- **No publication** — Inspect the Actions run for a failed check, a newer revision, a documentation-only diff or a missing environment setting. After correcting configuration, rerun failed jobs for the current revision.
- **Deploy error** — Check token scope, account ID, remote secret names, workers.dev subdomain and lock. Inspect migration status before retrying. Never point production at an empty replacement DB to clear an error.
- **Unhealthy site** — Check the active version and Workers metrics for CPU limits and errors. Test the home page and health route separately. For a 503 check DB binding, schema and D1 quotas. Avoid logging credentials or user data. Pause merges while diagnosing and ship a reviewed correction through main.
- **Lost infrastructure** — Recover access and the saved resource references first. If rebuilding, repeat the bootstrap above, recover data separately, verify HTTPS and D1, then switch the GitHub environment. A new subdomain changes the public URL and BETTER_AUTH_URL. A fresh schema alone cannot recover user data. This procedure does not provide automatic failover.

Check current [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) before rebuilding. On Free, monitor the 10 ms CPU budget per request, 100,000 daily Worker requests, 500 MB per database and account-wide daily allowances of 5 million rows read and 100,000 written. [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) covers seven days on Free while the original database remains accessible.
