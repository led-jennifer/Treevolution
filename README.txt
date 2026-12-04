Treevolution website: static files, ready for Vercel.

DEPLOY
1. Unzip this folder.
2. In Vercel: Add New > Project, then drag this folder in (or push it to a GitHub repo and import it).
3. Framework preset: "Other". No build command. Output directory: leave as the root.

BEFORE GOING LIVE, replace these placeholders in every .html file (search for "["):
- [Customer review ...], [Customer name], [Town]: real reviews only

FORMS
All quote forms post to /api/enquiry (api/enquiry.js), which emails them through Resend
from forms@mail.leadseveryday.co.uk to admin@treevolutionservices.co.uk and leads@leadseveryday.co.uk.
The Vercel project needs the environment variable RESEND_API_KEY (Production) for this to work.
Replying to an enquiry email replies to the customer.

IMAGES
The client's own job photos are in /images/work and are used for the service cards, service pages and the "Our work" gallery.
Still stock (check licences or replace): images/tree-pruning.jpg (homepage banner) and images/tree-health.jpg (tree health card and page).
The homepage banner needs a large landscape photo (at least 1600px wide); the client photos are 600px square, which is too small for it.

COOKIES / GOOGLE CONSENT MODE
consent.js shows a UK-compliant cookie banner (Accept all / Reject all / Manage) and sets
Google Consent Mode v2 to "denied" by default. Google tags only load after the visitor opts in.
To add tracking, open consent.js and paste your Google Analytics ID into GA4_ID ('G-...')
or your Tag Manager ID into GTM_ID ('GTM-...'). Do not add Google tag snippets to the HTML
pages directly, or they will run before consent.
