# Compex Solution — Deployment Routing

This repository is connected to the production Vercel project `compex-frontend`.

## Release path

1. Update the frontend in `compex-frontend`.
2. Push the `master` branch to `github.com/taxilj/compex`.
3. Vercel automatically builds the frontend and promotes the successful deployment to Production.
4. The production domain is `https://compexsolution.com` once its DNS configuration is valid.

## Production domain requirements

- Vercel project domains: `compexsolution.com` and `www.compexsolution.com`.
- Apex website record required by Vercel: `A @ 216.198.79.1`.
- Preserve Google Workspace MX, SPF, DKIM, and DMARC records during website DNS changes.
- The old WordPress/Hostinger website should be kept available until the DNS cutover is verified.

Do not store account passwords, OTPs, recovery codes, API keys, access tokens, or session cookies in this repository. Account ownership details are kept in the local operational note `docs/ACCOUNT-HOSTING-MAP.md` and should not be published.
