# Excellent Villas Owner Hub (demo by Codzo)

Working demo of an owner-lead system. No build step, no dependencies: static HTML/CSS/JS.

- **Owner website** (`#/`): income estimator, fee explainer, town owner guides (`#/owners/ferragudo`), FAQ with schema markup, 3-step enquiry form, EN/NL.
- **Owner portal** (`#/portal`): overview, calendar with own-stay blocking, bookings + CSV export, monthly statements, documents, maintenance requests.
- **Manager console** (`#/console`): dashboard, drag-and-drop pipeline with lead scoring, EN/NL reply drafts (copy, WhatsApp, email), owners, statement generator, requests inbox, settings (commission drives everything).
- **Printable statements** (`#/statement/o1/2026-08`).

Data is sample/fictional and stored in the browser (localStorage). Commission (20%) is a placeholder. Dutch copy needs a native review.

## Run / deploy
    python3 -m http.server 8000      # local
    vercel --prod                    # deploy (framework: Other, no build command)
