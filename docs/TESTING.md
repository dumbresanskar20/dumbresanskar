# Verification report · 16 December 2026

## Environment and results

Tests ran on Windows with Node.js 26.2.0, Next.js 16.5.2, React 19.3.1, Prisma 7.10.1 and an isolated MySQL Community Server 8.4.13 instance. Browser checks used Playwright and installed Google Chrome with the production application on loopback.

| Check | Result |
| --- | --- |
| Prisma client generation and migration | Passed on a new MySQL schema |
| Initial seed and repeat run | Passed. Second run reported an existing seed with no changes |
| Admin setup | Passed with private temporary credentials |
| npm run lint | Passed with zero warnings or errors |
| npm run typecheck | Passed |
| npm run test | 9 passed across unit and database integration suites |
| npm run build | Passed with production compilation, TypeScript, route generation and tracing |
| npm run test:e2e | 8 passed in the final production run |
| Automated accessibility | No violations in the selected axe WCAG A/AA rule sets on Home, Projects, Contact and Admin login |

## Browser coverage

- Verified the introduction, skip control, visible portrait and name, keyboard dismissal of the menu, project filter, page transition and browser history. Inspected a frame of the actual silhouette and the finished page against the footage.
- Loaded every public route and all six project detail URLs. Checked document overflow at 360, 390, 768, 1024, 1440 and 1920 pixels. The route sweep recorded no page exceptions, console errors or HTTP error responses. Captured mobile, tablet and desktop screenshots.
- Verified the skills and certificate filters, embedded PDF rendering, zoom and Escape, enlarged project images and keyboard navigation. Confirmed that the unconfigured public resume hides downloads. Tested replacement, viewing and download with a temporary public document in the disposable schema, then restored the draft.
- Verified signed-out redirects, protected API rejection, rejected cross-origin mutations, invalid credentials, successful login, dashboard statistics, chart loading, mobile sidebar and logout. Created, edited and deleted a project through the UI.
- Tested authenticated create, update, archive and deletion through the API for skills, projects, certificates, achievements, services, experience, education, photographs and social profiles. Saved website settings and verified published versus draft visibility.
- Submitted the contact form, retrieved its MySQL record, marked it read and archived, added a note, exported CSV and removed the test enquiry. Verified opt-in page-view and download counts.
- Checked URL restrictions, consent, the spam trap, password byte limits, formula-safe CSV encoding, validated PDF and image processing, malformed upload rejection and cascading child deletion.

## Issues corrected

The first preview exposed checkerboard pixels along the portrait edge. The mask now follows the silhouette more tightly. A transition originally retained a vertical CSS offset, leaving a cover over the destination. It now explicitly resets its transform and visibility. A login test also needed to distinguish its error message from the Next.js route announcer. The focused tests passed after these changes and the full browser suite was rerun.

## Limits

The run did not include real Cloudinary delivery, SMTP delivery, hosted database TLS, Vercel, DNS, Firefox, Safari, screen-reader testing, a penetration test, or a Lighthouse audit. Upload validation was exercised locally. External project links were inspected separately from the route sweep. Five sites presented verification screens. The test database and its audit and analytics records are outside the distributed source.
