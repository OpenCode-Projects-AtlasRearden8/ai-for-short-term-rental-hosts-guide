# Midnight Host Manual

A plain-English, local-first manual for small Airbnb and Vrbo hosts who answer guest questions at midnight and rebuild turnover checklists from memory. It covers AI-assisted listing copy, guest message templates, cleaning and restock sheets, local-rule verification, review responses, and guest privacy habits. It includes printable turnover checklists, a 25-point listing audit, and a midnight quick card.

Built and maintained by **Asdale Dynamics, LLC**. Educational content only — not legal, tax, insurance, or safety advice.

## What is inside

- Five guide chapters plus a start-here page in `docs/`, also rendered as a static site in `site/`.
- Copy-paste guest messages for lockouts, wifi, noise, heat, leaks, late checkout, cleanliness, refunds, and emergencies.
- A privacy-first workflow for using AI tools without pasting guest personal data.
- Room-by-room turnover standards, restock par levels, linen math, and a same-day timeline.
- A listing facts sheet, title formulas, honest description structure, photo order, and a 25-point audit.
- A local-rule verification workflow with an evidence log, a call script, and scam red flags.
- Review response templates and prompts that remove defensiveness and private data.
- Three printable HTML pages: a turnover checklist, a listing audit, and a midnight quick card.

Start with [docs/index.md](docs/index.md) or open the built site at `site/index.html`.

## Who it is for

Small-scale hosts running one to three listings who self-manage guest messages, cleaners, restocking, and local compliance paperwork, often alongside a day job. The guidance assumes no property manager, no paid automation platform, and no legal department.

## Usage

No package installation is needed. The project has no runtime dependencies and works offline with Node.js 20 or newer.

```bash
cd ai-for-short-term-rental-hosts-guide
npm test
npm run build
python3 -m http.server 8080 --directory site
```

Open <http://localhost:8080> in a browser. To use the site without a server, open `site/index.html` directly; all links are relative.

Print the companion pages from a browser:

```bash
open site/print/turnover-checklist.html
open site/print/listing-audit.html
open site/print/midnight-quick-card.html
```

On Linux, replace `open` with `xdg-open`. The print buttons use the browser's print dialog; the pages also work with `Ctrl+P` or `Cmd+P`.

## Verification

`npm test` builds the static site and runs the offline test suite with Node's built-in test runner. The tests check the chapter word count, local Markdown links, generated HTML links and anchors, printable checklist structure, README usage commands, the MIT license line, and the absence of unfinished markers, secrets, and workflow files.

Run only the tests after an existing build:

```bash
npm run check
```

## Project layout

```text
docs/                  Markdown source for the guide
scripts/build.mjs      Zero-dependency static site builder
site/                  Generated HTML, styles, scripts, and printables
site/print/            Printable turnover checklist, listing audit, quick card
tests/site.test.mjs    Offline quality checks
idea.md                Product rationale and quality-gate verdict
STATUS.md              Build summary, verification, and known gaps
```

## Editorial standards

- Plain English, short sections, and specific examples instead of hype.
- No legal, tax, insurance, or medical advice. Verify local rules with official sources.
- No guest personal data or secrets in the repository, examples, or prompts.
- Every template is meant to be edited for the property and the facts.
- Printable pages are designed for a home printer on Letter or A4 paper.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.
