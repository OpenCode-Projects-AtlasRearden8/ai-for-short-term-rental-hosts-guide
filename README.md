# Midnight Host Manual

Calm answers, clean turnovers, honest listings.

A plain-English, local-first manual for small Airbnb and Vrbo hosts who answer guest questions at midnight and rebuild turnover checklists from memory. It covers AI-assisted listing copy, guest message templates, cleaning and restock sheets, local-rule verification, review responses, and guest privacy habits. It includes four printables: a turnover checklist, a restock and par sheet, a 25-point listing audit, and a midnight quick card.

Built and maintained by **Asdale Dynamics, LLC**. Educational content only — not legal, tax, insurance, or safety advice.

## Start where you are

| If this is happening now | Open this |
| --- | --- |
| A guest is locked out, offline, cold, or upset at midnight | [Midnight guest messages](docs/midnight-guest-messages.md) and the [quick card](site/print/midnight-quick-card.html) |
| A turnover is tomorrow and the checklist lives in your head | [Turnover checklists](docs/turnover-checklists.md) and the [printable checklist](site/print/turnover-checklist.html) |
| You keep running out of toilet paper, towels, or coffee | The [restock and par sheet](site/print/restock-sheet.html) |
| The calendar is quiet and you want better bookings | [Listing copy and audit](docs/listing-copy-and-audit.md) and the [25-point audit](site/print/listing-audit.html) |
| A permit, tax, neighbor, or HOA question is unresolved | [Local rules and privacy](docs/local-rules-and-privacy.md) |
| A review just landed and you are tempted to reply angry | [Review responses](docs/review-responses.md) |

New to the project? Start with [docs/index.md](docs/index.md), or open `site/index.html` after a build.

## What is inside

- **Six guide pages** in `docs/`, also rendered as a static site in `site/`.
- **Midnight messages:** a 60-second triage, a five-part reply formula, twelve copy-ready templates, a phone script, incident logging, and privacy-safe AI prompts.
- **Turnovers and restock:** a seven-stage reset, room-by-room standards, linen math, par levels, a same-day timeline, cleaner handoff, photo proof, and a separate printable restock sheet.
- **Listing copy and audit:** a facts sheet, title formulas, honest description structure, amenity translation, photo order, fair-housing cautions, and a 25-point audit scored out of 100.
- **Local rules and privacy:** a source hierarchy, a 20-minute verification workflow, an evidence log, a call script, scam red flags, guest-data minimization, wifi and camera habits, smart-lock access, and an exposure mini-protocol.
- **Review responses:** a four-part reply formula, templates for common ratings and disputes, platform mechanics, review-request wording, and monthly theme tracking.
- **Four printables:** [turnover checklist](site/print/turnover-checklist.html), [restock and par sheet](site/print/restock-sheet.html), [listing audit](site/print/listing-audit.html), and [midnight quick card](site/print/midnight-quick-card.html).

## What makes it different

- **No subscription or account.** The guide is Markdown and static HTML. It runs offline from a folder.
- **Built for the 11:47 p.m. moment.** The midnight chapter leads with safety, access, and shelter, then moves to comfort and convenience.
- **AI help without guest data leaks.** Every prompt is paired with a redaction habit and a "check the draft for risk" step.
- **Printables meant to be marked up.** The turnover and restock sheets have checkboxes, counts, and sign-off lines, not decorative PDFs.
- **Compliance without pretending to be a lawyer.** The local-rule chapter teaches a repeatable verification workflow and an evidence log, then tells you to confirm with official sources.

## Who it is for

Small-scale hosts running one to three listings who self-manage guest messages, cleaners, restocking, and local compliance paperwork, often alongside a day job. The guidance assumes no property manager, no paid automation platform, and no legal department. It is written for beginners but does not talk down to them.

## What you need

- A browser to read the site and print the pages.
- A printer for the paper workflow; the layouts are designed for Letter-size paper, and A4 generally works.
- Node.js 20 or newer only if you want to rebuild the site or run the tests.
- A text editor if you want to adapt the Markdown prompts and templates.

## Usage

No package installation is needed. The project has no runtime dependencies and works offline with Node.js 20 or newer.

```bash
cd ai-for-short-term-rental-hosts-guide
npm test
npm run build
python3 -m http.server 8080 --directory site
```

Open <http://localhost:8080> in a browser. To read the site without a server, open `site/index.html` directly; all links are relative and work from the filesystem.

Print the companion pages from a browser:

```bash
# macOS
open site/print/turnover-checklist.html
open site/print/restock-sheet.html
open site/print/listing-audit.html
open site/print/midnight-quick-card.html

# Linux
xdg-open site/print/turnover-checklist.html
xdg-open site/print/restock-sheet.html
xdg-open site/print/listing-audit.html
xdg-open site/print/midnight-quick-card.html
```

Use the print button on each page, or `Ctrl+P` / `Cmd+P`. For best results, print in portrait orientation, enable background graphics if your browser offers it, and check one test copy before duplicating for cleaners.

## A five-minute first pass

1. Print the [midnight quick card](site/print/midnight-quick-card.html) and fill in emergency, trade, cleaner, wifi, lockbox, and shut-off details.
2. Print the [turnover checklist](site/print/turnover-checklist.html) and walk the unit once with a pen.
3. Print the [restock and par sheet](site/print/restock-sheet.html) and count what is actually on the shelf.
4. Run the [listing audit](site/print/listing-audit.html) on your phone and circle the lowest three sections.
5. Save one message template from [Midnight guest messages](docs/midnight-guest-messages.md) as a phone shortcut.

## Verification

`npm test` builds the static site and runs the offline test suite with Node's built-in test runner. The checks cover:

- Chapter count and word count, with fenced code excluded.
- Local Markdown links and generated HTML links, including table-of-contents anchors.
- Page structure, printable checklist counts, and the dedicated restock sheet.
- README usage commands, LLC credit, and the exact MIT copyright line.
- The absence of unfinished markers, secrets, environment files, and workflow files.
- Fully local assets: no external scripts, stylesheets, fonts, or fetch calls.

Run only the tests after an existing build:

```bash
npm run check
```

## Project layout

```text
docs/                  Markdown source for the guide
scripts/build.mjs      Zero-dependency static site builder
site/                  Generated HTML, styles, scripts, and printables
site/print/            Turnover checklist, restock sheet, listing audit, quick card
tests/site.test.mjs    Offline quality checks
idea.md                Product rationale and quality-gate verdict
STATUS.md              Build summary, verification, and known gaps
```

## Editorial and privacy standards

- Plain English, short sections, and specific examples instead of hype.
- No legal, tax, insurance, or medical advice. Verify local rules with official sources.
- No guest personal data or secrets in the repository, examples, or prompts.
- Templates are starting points, not scripts to send unedited.
- AI prompts assume names, addresses, codes, dates, and payment details have been removed.
- Printable pages are designed for a home printer; verify one copy on Letter or A4 paper before duplicating.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.
