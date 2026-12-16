# Restometry Web Platform (`restometry.com`)

Market-validation, SEO, and lead-qualification website for **Restometry** — Workforce & Payroll Management Software Built for Restaurants.

## Architecture & Routes

Built with Next.js 16.5 (App Router, `output: "standalone"`), React 19, Tailwind CSS v4, and TypeScript.

### Public Pages
- `/` — Problem-centric homepage showing the operational pain points Restometry solves, an interactive "Today vs. Solved" transformation showcase, live Concept Preview, Telegram & AI assistant (MCP-ready) preview, latest SQLite-tracked articles, Waitlist & Founding Restaurant Program form, and FAQ accordion (`Organization`, `WebSite`, `FAQPage` JSON-LD).
- `/restaurant-payroll-software-philippines` — Dedicated Philippines restaurant payroll SEO landing page.
- `/articles`, `/articles/[slug]`, `/articles/topic/[topic]` — SEO-ready articles framework with author profiles, topic archives, published dates, `Article` JSON-LD, and server-side SQLite view counter.
- `/who-its-for` — Buyer segments (multi-branch owners, restaurant groups, franchises, QSR, full-service, ops directors, HR/payroll managers) and positioning clarity.
- `/free-tools` — Scalable hub for 6 upcoming operational calculators (Labor Cost, Manpower Requirements, Service Charge, Overtime, Payroll, Prime Cost).
- `/about` — Brand mission, product stage transparency, and principles.
- `/waitlist` — Dedicated 2-step Waitlist & Founding Client application page (supports `?interest=<feature-key>` pre-selection).
- `/privacy` — Plain-language Privacy Policy linked from form consent.

### SEO & Technical Endpoints
- `/sitemap.xml` — Dynamically generated XML sitemap of all public routes.
- `/robots.txt` — Crawler rules allowing public routes, disallowing `/api/`, and pointing to `sitemap.xml`.
- `/opengraph-image` & `/twitter-image` — Dynamically generated 1200x630 brand social sharing cards.
- Redirects configured in `package/next.config.ts`: `/early-access` -> `/waitlist`, `/solutions` and `/solutions/:path*` -> `/#before-after`, `/features` -> `/#before-after`, `/pricing` -> `/waitlist`.

### Waitlist Lead Persistence (`POST /api/waitlist`, alias `POST /api/early-access`)
- Validates all 12 required qualification fields plus privacy consent.
- Includes honeypot spam check, minimum fill-time bot guard, IP rate limiting, and duplicate business-email / idempotency-token protection.
- Captures session attribution (`landingPage`, `referrerHost`, `utm_*`, `submittedFromPath`) without sending any PII to analytics platforms.
- Never reports success unless persistence is confirmed:
  - **Firebase Cloud Firestore (Recommended):** Set `FIREBASE_SERVICE_ACCOUNT_JSON` (raw JSON or base64-encoded service account key), or set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`. Writes server-side via the official Firestore REST API v1 with atomic duplicate-email detection (`409 ALREADY_EXISTS` keyed by SHA-256 of normalized email), so your Firestore security rules can stay completely closed (`allow read, write: if false;`).
  - **Optional Webhook:** Set `EARLY_ACCESS_WEBHOOK_URL` (and optional `EARLY_ACCESS_WEBHOOK_SECRET` bearer token) to also forward confirmed submissions to Telegram/Slack/CRM.
  - **Local Fallback Store:** When Firebase and webhook env vars are not set, persists NDJSON records to `EARLY_ACCESS_DATA_FILE` (default `/app/data/early-access-applications.jsonl` in Docker, `package/data/early-access-applications.jsonl` locally).

### PII-Free Analytics Events
Uses existing `NEXT_PUBLIC_GOOGLE_TAG_ID` (Google Analytics `gtag`) and dispatches `restometry:analytics` browser events with zero PII:
- `early_access_cta_clicked`
- `early_access_application_started`
- `early_access_application_completed`
- `solution_page_visited`
- `feature_interest_selected`
- `paid_pilot_interest_indicated`

## Local Development & Verification

```sh
cd package
npm ci
npm run dev
```

Run checks:

```sh
cd package
npx tsc --noEmit
npm run lint
npm test
```

Run deployment script test from repo root:

```sh
sh tests/deploy-remote.test.sh
```

## Deployment

Deployments run only for direct branch builds of `deploy/<environment>`. Jenkins does not deploy pull-request builds, including pull requests whose source branch is a deploy branch. A merged pull request deploys when its merge reaches the corresponding deploy branch.

Jenkins requires only Git, an SSH client/agent, and rsync. Install these Jenkins plugins: Pipeline, Git, SSH Agent, Pipeline Utility Steps, AnsiColor, Timestamper, and Workspace Cleanup. Configure the SSH private-key credential `dev0-deploy-key`, or select another credential through the `SSH_CREDENTIALS_ID` build parameter.

The deployment host requires Docker Engine, Docker Compose v2 (`docker compose`), SSH access, and Docker permissions for the deployment user. Jenkins does not run Node, npm, Docker, or Docker Compose; Docker builds the application on the deployment host.

Each branch environment has a `deploy/<environment>.yml` file with these values:

```yaml
deploy_hostname: deploy.example.com
deploy_username: deploy
deploy_workspace: /srv/restometry-landing
deploy_project: restometry-landing
env_file: .env
```

Provision the persistent remote files manually before the first deployment. The pipeline and deployment script never create, delete, or replace `common/`:

```sh
export DEPLOY_WORKSPACE=/path/from/deploy-config
mkdir -p "$DEPLOY_WORKSPACE/common/data" "$DEPLOY_WORKSPACE/common/public" "$DEPLOY_WORKSPACE/common/secrets"
# Ensure the non-root container user (UID 1001) can write SQLite article views and fallback logs to common/data:
sudo chown -R 1001:1001 "$DEPLOY_WORKSPACE/common/data"
cp /path/to/production.env "$DEPLOY_WORKSPACE/common/.env"
chmod 600 "$DEPLOY_WORKSPACE/common/.env"
cp /path/to/restometry-landingpage-firebase-adminsdk.json "$DEPLOY_WORKSPACE/common/secrets/"
# Ensure the non-root container user (UID 1001) can read the mounted service account key:
sudo chown 1001:1001 "$DEPLOY_WORKSPACE/common/secrets/restometry-landingpage-firebase-adminsdk.json"
sudo chmod 600 "$DEPLOY_WORKSPACE/common/secrets/restometry-landingpage-firebase-adminsdk.json"
```

### Production Environment Variables (`common/.env`)

- `APP_PORT` — Host port mapped to container port 3000 (default `3000`).
- `NEXT_PUBLIC_SITE_URL` — Canonical site origin (e.g., `https://restometry.com`).
- `NEXT_PUBLIC_GOOGLE_TAG_ID` — Optional Google Analytics measurement ID (e.g., `G-XXXXXXXXXX`).
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` — Cloudflare Turnstile site key (inlined at build time for the Waitlist form widget).
- `TURNSTILE_SECRET_KEY` — Cloudflare Turnstile secret key used server-side by `POST /api/waitlist` to verify tokens against `challenges.cloudflare.com/turnstile/v0/siteverify`.
- `FIREBASE_SERVICE_ACCOUNT_JSON` — Firebase Service Account JSON filename inside `common/secrets/` (e.g., `restometry-landingpage-firebase-adminsdk-fbsvc-709a049515.json`, mounted read-only at `/app/secrets`), or raw / base64-encoded JSON. Alternatively provide `GOOGLE_APPLICATION_CREDENTIALS` or `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` (`\n`-escaped).
- `FIREBASE_WAITLIST_COLLECTION` — Optional Firestore collection name (defaults to `waitlist_applications`).
- `FIREBASE_DATABASE_ID` — Optional Firestore database ID (defaults to `(default)`).
- `EARLY_ACCESS_DATA_FILE` — Optional local JSONL fallback path inside the container when Firebase is not configured (defaults to `/app/data/early-access-applications.jsonl`, mounted from `common/data`). Ensure `common/data` is writable by container UID `1001` (`chown 1001:1001 "$DEPLOY_WORKSPACE/common/data"`).
- `ARTICLE_VIEWS_DB_FILE` — Optional override for the SQLite article view counter database path (defaults to `/app/data/restometry-articles.sqlite`, persisted in `common/data`).
- `EARLY_ACCESS_WEBHOOK_URL` — Optional HTTPS webhook URL to receive early access submissions.
- `EARLY_ACCESS_WEBHOOK_SECRET` — Optional bearer secret sent in `Authorization: Bearer <secret>` header to the webhook.

The remote layout is:

```text
<deploy_workspace>/
  common/
    .env
    data/
    public/
    secrets/
      restometry-landingpage-firebase-adminsdk-*.json
  build/
  current/
  previous/
```

`build/`, `current/`, and `previous/` are release directories. `common/.env`, `common/data/`, `common/public/`, and `common/secrets/` are persistent. `common/secrets/` is mounted read-only at `/app/secrets:ro` inside the container, and `scripts/deploy-remote.sh` fails fast before switching releases if `FIREBASE_SERVICE_ACCOUNT_JSON` or `GOOGLE_APPLICATION_CREDENTIALS` references a `.json` file missing from `common/secrets/`. Non-secret Firebase CLI config files (`firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json`) remain tracked in Git and are excluded from the Docker image via `.dockerignore`. Files in `common/public/` (such as `restometry-logo.png` and `favicon.svg`) are copied into the Next.js image during deployment, while editorial photography imported from `package/src/assets/` and generated Open Graph images are bundled directly into the Next.js build.
