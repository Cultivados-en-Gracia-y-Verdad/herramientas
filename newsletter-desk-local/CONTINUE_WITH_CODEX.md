# Continue development

## Paste this into your next local Codex session

> Continue this local Newsletter Desk project. Read AGENTS.md and README.md, inspect the code, and run the existing checks. The goal is a section-based monthly newsletter PDF assembled from mapped feeds and automatically emailed to one configured recipient. Sharing outside email is out of scope for the app. Local JSON persistence and on-demand RSS/Atom/iCalendar/public-webpage collection are implemented with attribution, errors, item records, duplicate detection, and webpage change snapshots. The PDF layout maps configured sources into named sections, excludes past events and older webpage snapshots, shows missing-feed warnings, and can be printed or saved as PDF. Requested CGV sources and section mappings are in local `data/source-config.json`. Next, add manual item inclusion/exclusion and explicit editorial approval state. Do not activate automatic email until the recipient, provider, sender, schedule, review gate, delivery log, and duplicate-send protection are configured.

This is a suggested next task, not a record of features already implemented or of a selected database/provider.

## Current state

The frontend runs locally with a built-in Node HTTP server. Browser storage holds the compatible schema-version-1 plan. JSON import supports moving data from the original hosted site. The UI provides source management, on-demand RSS/Atom/iCalendar/webpage collection, collected records, a connection checklist, mapped PDF sections, browser-based PDF export, monthly scheduling preferences, email delivery configuration, and unresolved decisions.

Configured section sources now use the real monthly-article, Mensajeros, LPF-progress, Courses, and main CGV RSS endpoints rather than webpage snapshots. The Radio section selects the exact Radio CGV entry from the main feed. A live validation on December 4, 2026 found a monthly article, five Mensajeros entries, one LPF-progress summary, twenty Courses entries, and twenty main-feed entries. Mensajeros lists all unique profiles and features one deterministically per month; because its RSS has no image fields, same-site profile Open Graph images are collected through an explicit per-source opt-in. The monthly article uses the same opt-in and prefers its article-specific Open Graph image over the generic CGV logo. Both iCalendar feeds connected; the Iglesia Bíblica Misionera calendar contained zero events. The separate CGV calendar RSS is valid, but its event dates are embedded in descriptions, so the iCalendar source remains the authoritative event input. Old webpage records may remain in the ignored local collection store, but the PDF mappings no longer select them.

The former generic English email-draft generator is retired. On load, the app recognizes and clears only its distinctive generated template if that template was left in the editor-note field; a genuine editor note is preserved. Preview availability and item counts now come from mapped PDF sections, so stale or unrelated collected records cannot enter the edition through the old draft path.

The server stores collected items and the latest 50 collection runs in ignored local file `data/newsletter-desk.json`. Collection keeps attribution, dates, unreviewed state, explicit per-source errors, and stable duplicate detection. It fetches sources marked `RSS feed`, `Calendar feed`, or `Website`; `webcal://` is converted to HTTPS only for fetching. Requested sources and PDF section mappings are loaded from ignored `data/source-config.json`. PDF preview works without AI. No manual item-selection state, approval state, background scheduler, PDF email sender, delivery log, or duplicate-send implementation exists yet.

## Proposed implementation order

1. **Local persistence (initial slice complete):** collected articles and run history use a local JSON store; the browser plan and hosted import remain compatible. Before broadening operational data, decide whether the file store remains sufficient or needs SQLite.
2. **Collection (working slice complete):** selected RSS/Atom and iCalendar feeds plus approved public webpages retain source URLs, report errors, and deduplicate items. Valid empty feeds are accepted and reported with zero items. Webpage snapshots are content-addressed. The private Radio CGV Telegram discussion-group invitation is configured as a reader link; its messages are not collected. The Artículo del mes feed and page-level featured-image fallback are connected to the front-page section. Remaining source work: obtain the Yo Soy calendar URL and create/link a public Telegram broadcast channel if its posts should be collected.
3. **Editorial workflow (PDF layout slice complete, selection next):** mapped sections preserve original links, show missing feeds, and print to A4 PDF. Next, allow manual item inclusion/exclusion and track draft/approved states. Add evidence-based summaries through a configurable AI provider only if desired.
4. **Email:** configure the single recipient, chosen provider, authenticated sender, PDF generation path, test sends, logs, and idempotency before real distribution.
5. **Scheduling:** implement collection/review/release timing and time zones after cadence is chosen. A local scheduler requires the machine and process to remain running; discuss hosting only if unattended availability is needed.

## Open requirements

- Actual source URLs and access permissions
- Newsletter audience, topics, language, voice, length, and archive location
- Collection window, schedule, time zone, and review owner
- AI provider and summarization preferences, if any
- Email service, sender domain, subscriber count, and subscriber management
- Recipient email address, email provider, and authenticated sender
- Budget and whether the local machine will remain online for scheduled work

## Handoff validation

Run `npm run check` and `npm test`. The tests exercise plan compatibility, invalid import rejection, asset serving, and project-file isolation. Browser layout and interactive clicks need local visual verification.
