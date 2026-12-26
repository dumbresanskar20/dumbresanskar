# Deployment runbook

## Prepare the repository

Create an empty private repository in the intended GitHub account and review the media and documents before sharing access. Extract the project and run these commands from its root. Skip initialization and the initial commit if the local checkout already has Git history.

```sh
git init -b main
git add .
git status --short
git diff --cached --stat
git commit -m "Build portfolio and MySQL content studio"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Review staged files before committing. Keep environment files, test reports containing personal data, uploaded originals and credentials outside Git. Only the empty template should appear among environment files.

## Provision services

1. Create a hosted MySQL 8.4 database near the Vercel runtime region. Enable backups and TLS. Create a migration account scoped to that database, plus a runtime account with SELECT, INSERT, UPDATE and DELETE. Use the provider's pooled endpoint if it supports the driver. Start with DATABASE_POOL_SIZE set to 3, then adjust for the provider's connection budget and deployment concurrency. The app reuses one Prisma client per warm process and verifies hosted TLS certificates. Supply MYSQL_CA when the provider uses a private CA.
2. Configure Cloudinary as in the README. Enable PDF delivery. Test a non-confidential image and PDF on a protected staging deployment. Keep API secrets server-side.
3. Choose a canonical HTTPS origin. Use that origin for both AUTH_URL and NEXT_PUBLIC_SITE_URL. Generate a fresh AUTH_SECRET per environment. Configure separate staging secrets, storage and database. Preview URLs need their own matching origin for mutations. Keep preview deployments access-controlled.
4. From a secure workstation or release job, install dependencies with `npm ci` and set DATABASE_URL to the hosted migration account. Back up an existing database first. Apply the migrations once per release, outside individual Vercel build jobs.

```sh
npx prisma migrate status
npx prisma migrate deploy
npx prisma migrate status
```

5. For the first installation, run `npm run db:seed` against the intended empty database. Set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD temporarily and run `npm run admin:setup` once. Clear those two variables. Switch back to runtime credentials. Keep `E2E_WRITE_TESTS` false. Never run migrate dev or reset against production.

## Release

Run `npm run db:check` with the intended runtime environment before deploying.
It uses the app's database client to read published profile, settings and project
counts. A successful build alone does not verify dynamic pages. Use a dedicated
application database in `DATABASE_URL`, never a system schema such as `sys`.
When rotating a CA, update `MYSQL_CA` in Vercel as well as locally. Paste the PEM
without surrounding quotes in Vercel. Keep the certificate and credentials out of Git.

Import the repository through the Vercel GitHub integration. Choose the Next.js preset, Node.js 24, the directory containing package.json, `npm ci` and `npm run build`. Use the normal Next.js output. Configure the runtime MySQL URL, pool size, optional CA, both origins, auth secret, Cloudinary variables and any SMTP values under project environment settings. Set the correct scope for each value. Avoid copying local test or administrator setup credentials into the deployment.

When authorized, deploy the main branch. Under project domain settings, add the custom domain, copy the DNS records shown by Vercel into the DNS provider and wait for verification and HTTPS. Redirect alternate hostnames to the canonical hostname. Rebuild after changing origins, especially the public site URL.

## Acceptance

- Open Home on desktop and mobile, check the intro and reduced motion. Verify project links, the gallery, media, canonical URLs, sitemap and robots file.
- Confirm signed-out administrator access redirects to login. Check authenticated editing, publication, cache refresh, logout and session revocation.
- Send an authorized smoke-test enquiry, confirm inbox storage and verify mail only if configured. Check opt-in analytics with consent enabled and disabled.
- Check a published public-safe PDF and an uploaded image after a second deployment. Remove staging files. Review logs for connection exhaustion, server errors and slow responses.
- Roll back application code through the deployment platform when necessary. Review migration compatibility before rollback. Restore database changes from a verified backup or a reviewed forward migration.

Reference guides include [Prisma production migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production), [Vercel GitHub integration](https://vercel.com/docs/deployments/git/vercel-for-github), [environment variables](https://vercel.com/docs/environment-variables), [custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain) and [Cloudinary uploads](https://cloudinary.com/documentation/upload_parameters).
