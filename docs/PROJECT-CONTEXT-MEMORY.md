# Compex Solution — Project Context Memory

> Laptop handoff document for continuing the Compex Solution project without repeating the original setup. This file is safe to keep in Git: it contains no passwords, OTPs, recovery codes, API keys, access tokens, session cookies, or payment details.

**Last updated:** 15-Dec-2026 (Asia/Calcutta)  
**Coverage:** All project work and verified deployment state available in the current project history through this date.

## 1. Start here on another laptop

Install Git and Node.js 20.9+ (current Node LTS is preferred), then clone the connected repository:

~~~powershell
git clone https://github.com/taxilj/compex.git
cd compex

cd compex-frontend
npm ci

cd ../compex-api
npm ci
~~~

The repository contains the complete source. Do not copy node_modules, .next, or local .env files from the old laptop; regenerate dependencies with npm ci and create local environment files from the examples.

Run locally in two terminals:

~~~powershell
# Terminal 1
cd compex-api
npm run dev

# Terminal 2
cd compex-frontend
npm run dev
~~~

Frontend: http://localhost:3000  
Backend health: http://localhost:4000/health

Local backend development requires PostgreSQL and Redis. Production database, Redis, storage, email, and distributor credentials stay in Render environment variables; do not invent or commit replacements.

## 2. Repository and application map

| Area | Location / service | Purpose |
| --- | --- | --- |
| Frontend | compex-frontend | Next.js 16.4.6 + React 19 + TypeScript public website, admin UI, customer portal |
| Backend | compex-api | Fastify + Prisma + PostgreSQL API, authentication, leads, catalogue, email, BOM processing |
| Public assets | compex-frontend/public | Company logo, robotics images, industry/product imagery |
| Project docs | docs | Deployment, account map, import, QA, security and this handoff context |
| GitHub | https://github.com/taxilj/compex | Source of truth; production branch is master |

The old PC used C:/Users/ADMIN/Videos/compex-master as the source workspace and a local .git-push-temp mirror because the source workspace itself was not the Git checkout. On a new laptop, a normal clone of taxilj/compex is the preferred working copy; the mirror is not required.

## 3. Account and hosting ownership

| Account / Chrome profile | Responsibility | Use it for |
| --- | --- | --- |
| takshilprajapati2004@gmail.com / Chrome profile takshil | Engineering and deployment | GitHub, Vercel project, Render API service |
| info@compexsolution.com | Business mailbox | Google Workspace, company mail, sales@compexsolution.com workflow |
| anilicengg@gmail.com | Domain and legacy hosting owner | Hostinger plan, old WordPress site, domain/DNS administration / GoDaddy access |

Never store the passwords for these accounts in this file or in Git. Sign in on the new laptop using the owner’s normal password manager or account recovery process.

## 4. Production deployment routing

~~~text
GitHub master
   ├──> Vercel project: compex-frontend ──> https://www.compexsolution.com
   └──> Render service: compex-api ───────> https://compex-api.onrender.com
~~~

- Frontend project: compex-frontend under Takshil’s Vercel team.
- Backend service: compex-api, Render service ID srv-da4nvajm8hqs73d1dqd0, root directory compex-api.
- Render auto-deploy is enabled from the master branch.
- Production website: https://compexsolution.com / https://www.compexsolution.com.
- Frontend production preview: https://compex-frontend.vercel.app.
- Backend health endpoint: https://compex-api.onrender.com/health.
- The old WordPress/Hostinger site is legacy. Do not manually upload the Next.js frontend to Hostinger for normal releases.
- Preserve Google Workspace MX, SPF, DKIM and DMARC DNS records during any domain change.

Normal release flow:

~~~powershell
git status
git add .
git commit -m "describe the change"
git push origin master
~~~

Vercel builds/promotes the frontend and Render deploys the API from the pushed commit. Always verify both deployment dashboards and the live domain after a meaningful release.

## 5. Completed work in this project

### Public website and UX

- Reworked the public Compex Solution website into a professional electronic-component sourcing experience.
- Added responsive navigation, search/category controls, enquiry/quote CTAs, public catalogue pages, industry pages, legal pages and customer-facing layouts.
- Added animation/interaction polish while keeping the UI responsive and accessible.
- Company logo is compex-frontend/public/compex-logo.jpeg.

### Motion and interaction system

- Public pages use a reusable `ScrollProgress` client component for a requestAnimationFrame-coalesced scroll progress bar and accessible back-to-top control.
- The public header adds a low-cost scroll-state shadow/backdrop transition; `Reveal` handles viewport-based section/card entrances with reduced-motion support.
- Global motion utilities in `compex-frontend/src/app/globals.css` provide smooth anchor scrolling, card sheen/hover depth, hero motion and `prefers-reduced-motion` fallbacks.
- Product, category and Robotics cards use the shared motion layer; Robotics catalogue items also use staggered viewport reveals.
- `AmbientMotion` adds pointer-reactive ambient orbs, an animated technical grid, page entrance motion and animated desktop navigation underlines without a new runtime dependency.
- `CursorEffect` adds a desktop fine-pointer glow ring/dot with hover expansion and click pulse; the native cursor remains visible, and touch/reduced-motion users get no custom cursor layer.

### Robotics catalogue

- Robotics industry page is live at /industries/robotics.
- Public catalogue currently contains 25 approved models:
  - Gausium: 7
  - KEENON: 18
- PUDU Robotics' 26 prepared models remain in the source data but are intentionally hidden from the public catalogue until the owner requests re-enablement.
- Each public model has its own image, product description, operating capacity, best-fit use case, technical specifications and manufacturer/category data.
- Manufacturer tabs, search, category filters and product visuals are implemented.
- Every robotics Get a quote action now passes product name, manufacturer, category, description, capacity, best fit, specifications and image to the quote page.
- The quote page shows a selected robotics product card and auto-fills the line item with product name, manufacturer, quantity 1, and full sourcing details.
- The enquiry subject identifies the selected robotics model, and the sales email displays the item description/details.

### Enquiry and email flow

- Public enquiries send a notification to sales@compexsolution.com and an acknowledgement to the visitor when enabled.
- Production email sender is configured as info@compexsolution.com through Render environment variables.
- Enquiry email templates use the real logo through the absolute HTTPS URL:
  https://www.compexsolution.com/compex-logo.jpeg
- If an email client blocks remote images, the text branding/alt text remains as a fallback.

### Catalogue and sourcing

- DigiKey/RF catalogue CSV import support was added, including the RF Transceiver Modules & Modems data workflow.
- Mouser, DigiKey and Element14 provider integration boundaries are server-side; distributor credentials must never be exposed to the frontend.
- Admin, customer registration/login, portal, lead/enquiry, quotation and BOM workflows are part of the existing application.

### Security and reliability posture

- Backend uses Fastify security middleware, CORS, rate limiting, validation and authenticated admin/customer routes already present in the codebase.
- Frontend security headers/CSP and no-index handling for admin/portal routes are configured in compex-frontend/next.config.ts.
- Node.js runtime hardening: the project is pinned to Node 24.24.0 through `.node-version`, both app `package.json` engine declarations, and `render.yaml` `NODE_VERSION`. This keeps the API and frontend off the affected Node.js 26 line for CVE-2026-143945 (`JSON.parse()` memory corruption).
- The only explicit `JSON.parse()` in the backend is the Redis cache decoder (`compex-api/src/lib/cache.ts`); public request bodies are parsed by Fastify and validated with Zod. Do not move the service to Node 26.0.0–26.15.0; if the runtime is changed later, re-check the Node.js security advisories first.
- CI/CD hardening: GitHub Actions now runs on Node 24.24.0, executes frontend unit tests, and reviews dependency changes on pull requests. Dependabot is configured for both npm applications and GitHub Actions.
- Production CORS hardening: explicit origins are required; wildcard, malformed, credential-bearing, path-bearing, and non-HTTPS production origins are rejected at API startup.
- SEO canonical hardening: when `NEXT_PUBLIC_SITE_URL` is absent, public metadata and sitemap URLs default to `https://www.compexsolution.com`, never a Vercel preview hostname.
- No website can honestly be guaranteed “unhackable”; continue dependency updates, secret rotation and production monitoring.

## 6. Important files to know

| File | Why it matters |
| --- | --- |
| compex-frontend/src/app/(public)/industries/robotics/robotics-data.ts | Robotics catalogue models, descriptions, capacities, specifications and image mapping |
| compex-frontend/src/app/(public)/industries/robotics/RoboticsCatalogue.tsx | Robotics tabs, filters, product cards and quote-link data handoff |
| compex-frontend/src/app/(public)/request-quote/page.tsx | Public quote form and robotics auto-prefill logic |
| compex-frontend/src/app/(public)/request-quote/page.test.tsx | Quote form regression tests, including robotics prefill |
| compex-api/src/lib/email.ts | Email transport and enquiry/customer/sales HTML templates |
| compex-api/src/modules/leads/website-enquiries.service.ts | Public enquiry persistence, notification and acknowledgement flow |
| compex-api/src/config/env.ts | Backend environment schema and production safety checks |
| compex-frontend/next.config.ts | API rewrite, CSP and production security headers |
| render.yaml | Render backend build/start and environment-variable routing |
| docs/ACCOUNT-HOSTING-MAP.md | Account ownership reference; secrets are intentionally excluded |
| docs/DEPLOYMENT-ROUTING.md | GitHub to Vercel production routing |

## 7. Latest verified commits and deployments

- f5c308e — feat(robotics): prefill quote enquiries with product details (latest)
- c30be27 — fix(email): use company logo in enquiry templates
- 9946956 — feat(robotics): add model-specific capacity and specifications
- Earlier robotics image/catalogue commits include a39b7c1, 2d6f47b, and ffcd723.
- origin/master was clean and pointed to f5c308e after the latest release.
- Vercel deployment for f5c308e reported Ready on Production and included www.compexsolution.com.
- Render deployment for f5c308e reported Live; /health returned {"status":"ok"}.
- Live browser verification confirmed clicking a robotics product’s quote button opens the quote form with the model, manufacturer, image, capacity, best fit, specifications and description populated.

## 8. Environment setup notes

### Frontend

NEXT_PUBLIC_API_URL is optional for normal local development and defaults to http://localhost:4000/api/v1 through next.config.ts. Production uses the Vercel project environment configuration. NEXT_PUBLIC_SITE_URL can be set to https://www.compexsolution.com for canonical metadata.

### Backend

Start from compex-api/.env.example. The schema covers:

- PostgreSQL: DATABASE_URL
- Auth: JWT_SECRET, JWT_REFRESH_SECRET and expiry values
- Redis: REDIS_URL
- Storage: STORAGE_PROVIDER, local path or S3/R2 values
- Mail: EMAIL_PROVIDER, EMAIL_FROM, ENQUIRY_NOTIFICATION_TO, SMTP/Resend values
- Catalogue providers: Mouser, Element14 and DigiKey values
- Server/CORS: PORT, HOST, NODE_ENV, CORS_ORIGIN

Use local placeholder/test values only for local development. Production values are maintained in Render, not in this repository.

## 9. Verification checklist for the next laptop

~~~powershell
cd compex-frontend
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js "src/app/(public)/industries/robotics/RoboticsCatalogue.tsx" "src/app/(public)/request-quote/page.tsx"
node node_modules/vitest/vitest.mjs run "src/app/(public)/request-quote/page.test.tsx"
node node_modules/next/dist/bin/next build

cd ../compex-api
node node_modules/typescript/bin/tsc --noEmit
~~~

Then check:

1. https://www.compexsolution.com/industries/robotics
2. Click any Get a quote button.
3. Confirm the selected product card and form row are populated.
4. Confirm https://compex-api.onrender.com/health returns {"status":"ok"}.
5. After a real test enquiry, confirm the visitor acknowledgement and sales notification without exposing the test customer’s private data in logs or Git.

## 10. Rules for future work

- Work from the GitHub clone and keep master deployable.
- Never commit .env, .env.local, credentials, API keys, OTPs, cookies or private customer data.
- Preserve user changes and inspect git status before editing.
- Keep frontend and backend changes together when a form/API/email contract changes.
- Run typecheck, lint, relevant tests and a production build before pushing.
- Keep the Hostinger WordPress site and Google Workspace mail records separate from normal Vercel/Render releases.
- If the live site appears old, check the latest Vercel production deployment and DNS/CDN state before changing code.

