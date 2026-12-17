# Content, media and implementation notes

## Ready for review

The initial dataset contains six projects, three internships, three education records, 42 skills, six certifications, three achievements and eight services. The eight service descriptions and project facts follow the brief. The career objective and development philosophy are editable summaries drafted from the professional interests. The internship marked current remains current until changed in the studio.

The five supplied photographs are encoded as WebP. The chest-up image has a visible checkerboard in its source pixels. An SVG contour masks it in the hero and creates the ivory silhouette. This keeps the reveal and the final pose aligned. The close-up appears on the resume page, the full-length portrait on About, the laptop portrait in the home introduction and the three-quarter portrait on Contact. The optional replacement hero should contain real transparency.

Each public certificate uses a flattened, single-page PDF and an aspect-preserving thumbnail. Only page four of the four-page SRUJAN document was rendered. The SkillFied and Sumago certificate identifiers were removed from the public raster before PDF creation. Source documents, unrelated pages and reference videos stay outside the distribution. Scanned text and signatures retain the source composition. The right edge of the SkillFied source contains a clipped line. The previews preserve that original edge. Any public preview can be saved by a visitor.

## Open items

| Item | Current behavior |
| --- | --- |
| Resume | No approved PDF was supplied. The draft has no PDF or download link. The public page provides an experience and education summary and an enquiry link. |
| FitPulse | Actual desktop and phone views of the public landing page were captured. Only the confirmed backend role and project scope are described. |
| Other project galleries | MealBook, Bunnyland, IntellxSkill, The Janta Journal and Dynamic Website Portal returned verification pages during screenshot capture. These cards use neutral typography. Add authorized screenshots in Projects. |
| Logos and source links | No invented repository links or project logos. The social links are the approved profiles. |
| Dynamic Website Portal | The school portal is live. College NAAC, NBA, business and broader MySQL plans remain labeled as planned. |
| Credentials | The V2V year and specialization, incubation date and unconfirmed competition positions remain unspecified. The extra internship certificate does not increase the experience count. |
| Hosted services | External MySQL, Cloudinary, outbound SMTP, domain and Vercel settings need deployment credentials. No remote account was modified. |

## Motion reference and adaptations

The recording ending in 46 shows a progressive letter reveal around 0–3 seconds, a white silhouette at about 3.27 seconds, a real portrait by 3.6 seconds and a sweep followed by staggered branding. Later sections slide collections of media into place. The recording ending in 52 shows a traveling highlight around 2–3.3 seconds, a portrait rising around 3.6–4 seconds, a full-frame upward wipe around 11.5–12 seconds and angled cards entering around 15–16 seconds.

The site combines these patterns using the approved gold palette. The browser timeline starts after essential asset readiness or a bounded wait. It compresses the opening to about three seconds, gives the visitor a skip control, and plays once per browser tab. GSAP draws the underline and masks the lettering and portrait. The route layer rises in roughly 0.42 seconds and exits in 0.48 seconds. ScrollTrigger starts section and project motion. Flip animates category changes. Lenis shares the GSAP ticker. The desktop pointer adds small tilts and magnetic button movement. Reduced motion uses static layouts and native scrolling.

The mobile composition centers the portrait and actions, moves social links beside the portrait and condenses the tagline on small screens. The references are screen recordings, so their underlying easing functions, hover events, keyboard handling and full responsive rules cannot be recovered. The implementation is a visual interpretation. Browser checks confirm behavior without claiming frame equivalence.

## Operational limits

- Large projects use newline-separated feature, technology and gallery fields with normalized records in MySQL. Category creation happens while editing a record. Unused categories can remain in the database.
- Personal, home, about, website and resume settings are single records. Replacing public media changes the reference. The system retains original bundled files and remote assets until removed separately.
- Only aggregate visit data from consenting browsers appears in traffic charts. Visitor estimates are per browser session. Contact totals count stored enquiries. No fingerprint or raw IP address is written to analytics. An address may be processed transiently by the request limiter, which stores keyed hashes.
- PDF upload checks reject malformed files, active document features and oversized inputs. Only trusted administrators should upload reviewed public copies. Disabling a download button cannot prevent copying a document already displayed in the browser.
- Enquiry, media and audit retention should follow the operator's privacy policy. No automated deletion period has been assumed.
