# Compex Solution — Account & Hosting Map

> Operational reference only. Never add passwords, OTPs, recovery codes, API keys, access tokens, session cookies, or payment details to this file or to Git.

Last verified: 2026-12-15 (Asia/Calcutta)

## Account ownership map

| Account / Chrome profile | Responsibility | Use it for |
| --- | --- | --- |
| `takshilprajapati2004@gmail.com` | Engineering and deployment | GitHub repository, Vercel project, Render API service |
| `info@compexsolution.com` | Business email | Google Workspace / company mailbox |
| `anilicengg@gmail.com` | Domain and legacy hosting owner | Hostinger web plan, old WordPress site, domain administration / GoDaddy access |

## Current production flow

1. Make code changes in `compex-frontend`.
2. Push the `master` branch to `github.com/taxilj/compex`.
3. Vercel project `compex-frontend` automatically builds and deploys the latest `master` commit.
4. Production preview URL: `https://compex-frontend.vercel.app`.
5. Main production domain target: `https://compexsolution.com`.

## Domain cutover status

- `compexsolution.com` and `www.compexsolution.com` have been added to the Vercel `compex-frontend` project.
- Latest verification on 15-Dec-2026: the Vercel Production deployment was **Ready** and `www.compexsolution.com` served the live Next.js website.
- If DNS is changed later, follow the current Vercel Domains instructions; do not rely on an old cached DNS value.
- Keep Google Workspace MX, SPF, DKIM, and DMARC records unchanged. Do not replace the whole DNS zone while connecting the website.
- The old WordPress/Hostinger site remains legacy and should stay available until the owner explicitly confirms it is no longer needed.

## Safe deployment rule

Future code changes only need a commit and push to `master`; Vercel handles the frontend build and Render auto-deploys the `compex-api` backend. Do not manually upload the frontend to Hostinger for normal releases.

## Recovery / troubleshooting

- If `compexsolution.com` shows the old WordPress site, check the authoritative DNS provider and the apex A record first.
- If mail stops working, restore the previously recorded Google Workspace MX/TXT records immediately; never change mail records as part of a website deployment.
- If Vercel shows `Invalid Configuration`, open the Vercel project Domains page and follow its current DNS instructions.
