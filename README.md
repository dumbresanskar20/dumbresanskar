# Sanskar Dumbre · Portfolio

The Next.js App Router serves the portfolio at [localhost:3000](http://localhost:3000) and its private studio at [localhost:3000/admin](http://localhost:3000/admin). MySQL holds published content, drafts, relationships, enquiries, sessions and analytics. The initial site works with the bundled public media. Cloudinary becomes necessary when uploading new files. SMTP is optional.

Read [Assets and limitations](docs/ASSETS.md) before publishing. The [test report](docs/TESTING.md) records the actual checks and [deployment guide](docs/DEPLOY.md) covers GitHub, hosted MySQL, Cloudinary and Vercel.

## Local installation

1. Extract the ZIP into a short path, such as `C:\Projects\portfolio`. Open a terminal in the folder containing `package.json`. Use Node.js 24 LTS with npm and MySQL Community Server 8.4. The tested host used Node.js 26.2.0. Use the lockfile. On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks scripts.
2. Connect with a MySQL administrator and create an empty database and a dedicated account. Replace the example password before running the SQL. This local account includes permissions to install the schema. In production separate migration credentials from runtime access.

```sql
CREATE DATABASE portfolio CHARACTER SET utf8mb4;
CREATE USER 'portfolio'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_A_RANDOM_PASSWORD';
GRANT ALL PRIVILEGES ON portfolio.* TO 'portfolio'@'127.0.0.1';
```

3. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in a POSIX shell. Use the same file for Prisma, scripts and Next.js. Fill the following settings.

| Setting | Value |
| --- | --- |
| DATABASE_URL | `mysql://portfolio:ENCODED_PASSWORD@127.0.0.1:3306/portfolio` with URL-encoded credentials |
| DATABASE_POOL_SIZE | Start at 3 connections per application process |
| AUTH_SECRET | Generate with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` |
| AUTH_URL, NEXT_PUBLIC_SITE_URL | Both set to `http://localhost:3000` for the documented local URLs. Use the exact origin with no trailing slash |
| ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD | Temporary setup variables. Choose a private email and a unique password of at least 14 characters and at most 72 UTF-8 bytes |
| TRUST_PROXY | Leave false unless a trusted reverse proxy overwrites the incoming forwarded address. Vercel uses its platform header |
| E2E_WRITE_TESTS | False except for isolated automated testing |
| MYSQL_CA | Optional PEM certificate for hosted MySQL. Escaped newlines are supported |

4. Install, generate the client, deploy the included migration and seed. The install script also prepares the PDF.js worker from React-PDF's resolved dependency. A new checkout can regenerate these files.

```sh
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run admin:setup
```

The seed runs inside a transaction. A version marker protects later edits on repeat runs. Setup creates an administrator and refuses duplicate emails. Remove the two bootstrap variables from the environment after setup. The public application offers no account registration.

5. Start the development server with `npm run dev`. Visit the links above using the same hostname as AUTH_URL. Sign in and change the password under Account settings when needed. Saving a password invalidates that account's sessions. Use `npx prisma migrate dev --name descriptive_change` only while authoring a new migration against an isolated development database with a shadow database.

## Editing

* The public route resolver is in `app/(public)/[[...path]]/page.tsx`. It allowlists the public pages and resolves project slugs, returning a 404 for unknown or unpublished projects. Layout, animation, navigation and the visual system stay in code.
* Each module uses its own Prisma table. Nested writes maintain project technologies, ordered features and images. Editing a category name on an entry connects it to the existing or newly created category. Reassign each entry to rename a group. Service deletion preserves the service name for past enquiries.
* Use **Add record** or a row's pencil button. Save as DRAFT, PUBLISHED or ARCHIVED. Order numbers sort from low to high. Featured projects, credentials and skills appear on Home. Homepage content accepts hidden section names, one per line. Personal information controls the shared name and tagline. The public email requires the visibility toggle in Website settings.
* For photographs choose hero, closeup, about, work or contact. The first published photograph in each placement wins. The initial hero uses a custom contour. Replace it with a transparent WebP or PNG cutout. Add image descriptions. Upload a certificate thumbnail alongside its PDF for an illustrated card.
* Use lowercase hyphenated project slugs. Enter technologies, features, offerings and gallery URLs on separate lines. For device mockups supply a desktop capture first and a phone capture second. Optional fields can remain blank. The project image field holds the logo.
* In Resume, preview a public-safe PDF, set its update date, enable the download link if desired, then publish. The initial draft keeps the summary and experience visible without offering an unavailable download.
* The enquiry inbox supports search, status filters, read state, private notes, archive, removal and CSV export. Exports omit internal notes. Store exports securely.
* SEO settings accept a route path including a leading slash. The root record supplies defaults. Changes invalidate the public content cache. Refresh an already open page to see the latest data.

## Storage and notifications

Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server. Enable PDF delivery in the media account and check that the CDN allows cross-origin PDF reading from your site. Uploads pass through an authenticated endpoint. Use JPEG, PNG, WebP or unencrypted static PDF, each below 4 MB. Images are decoded and converted to WebP. Files live in the public Cloudinary portfolio folder. Existing bundled media uses `public/media`.

**Upload only material already approved for public viewing.** Public URLs can be accessed even when a content record is a draft. Removing a reference or disabling a download link does not revoke a known asset URL. Delete unused remote assets through Cloudinary after checking references and invalidate the CDN if necessary. Keep private originals outside the project.

For optional notifications set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and CONTACT_NOTIFICATION_EMAIL together. Use an authorized sender for SMTP_USER. Port 465 uses implicit TLS. Other ports require STARTTLS. The enquiry is saved first. Notification delivery failures leave the inbox record intact.

## Verification

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
npm start
```

Playwright starts a production server if the configured local origin is free. Stop development servers before testing. To use installed Chrome instead, set `PW_CHANNEL=chrome`. Most public checks assume the original seeded content. The tests that edit records require a fresh disposable database, its own bootstrap credentials and `E2E_WRITE_TESTS=true`. Keep SMTP off. Those tests temporarily change records including the resume, create traffic and audit entries, and submit contact information. Never enable them on a live site. Use a new database for repeated suites to avoid triggering persistent throttles. Playwright writes screenshots to test-results.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Database unavailable | Confirm MySQL is listening, URL encoding, hostname, port, grants and database name. Check TLS trust and provider allowlists for hosted servers. |
| Prisma migration error | Run `npx prisma migrate status`. Verify access to the intended schema. Back up existing data before reconciling schema drift. Use the included migration on an empty database. |
| Missing settings or startup error | Load the server variables from .env, use a secret of at least 32 characters and restart the process. |
| Sign-in loop or 403 | Open the exact AUTH_URL, verify the account was created in the same database, and serve hosted installations over HTTPS. Wait for the rate-limit window after repeated attempts. |
| Upload failure | Check Cloudinary credentials, PDF delivery, file type and size. Use a flattened public copy of interactive PDFs. |
| Blank PDF | Run `node scripts/worker.mjs`, rebuild and check the worker URL, CDN CORS and PDF response in the browser. |
| Build failure | Use the lockfile, install dev dependencies, regenerate Prisma and run type checking. Check Node compatibility and the Next.js build output. |

## Source map

`lib/forms.ts` defines editing fields and validation. `lib/content.ts` maps validated values to normalized database writes. `lib/security.ts` manages sessions, request boundaries and shared rate limits. `app/api` contains public and protected handlers. `components/frame.tsx` and `components/hero.tsx` own the motion timelines. `prisma/data.json` is the initial dataset. Subsequent changes belong in the studio.
