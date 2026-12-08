# The Newsletter Desk — local edition

A local, editable version of the newsletter planning site, packaged for continued development with Codex.

## Run locally

Install Node.js 22 or newer, unzip the project, and open a terminal in the `newsletter-desk-local` folder:

```sh
npm run dev
```

Open **http://127.0.0.1:4173**. Stop with **Ctrl+C**. There are no dependencies to install and no build step. Refresh the browser after editing files. The server listens only on this computer.

Always use the same address and port: browser data belongs to that origin. `localhost` and `127.0.0.1` have separate storage. If 4173 is occupied, stop the other process or set the `PORT` environment variable before running the command.

### Optional English translation

The Spanish edition remains the source edition and the only version published to the mobile website. Newsletter Desk can create a reviewable English draft and export it as a separate PDF using the OpenAI API. Create an API key, then open the project’s ignored `.env` file and add it after `OPENAI_API_KEY=`:

```dotenv
OPENAI_API_KEY=your_api_key_here
OPENAI_TRANSLATION_MODEL=gpt-6.2-astra
```

Run `npm run dev` after saving the file. The server loads `.env` automatically. The default translation model is `gpt-6.2-astra`; change `OPENAI_TRANSLATION_MODEL` only if you want another compatible model. The `.env` file is excluded from Git, and the API key is never sent to browser code or included in plan exports. In **Draft & review**, choose **Crear borrador en inglés**, revise the editable English fields, preview the English layout, and then choose **Exportar PDF en inglés**.

## Bring your existing plan over

1. In the hosted planning site, click **Export plan** in the browser where you made your edits.
2. Start this local app and click **Import plan**.
3. Select the exported `newsletter-plan.json` file.

Importing replaces the local browser plan after confirmation when it contains data. Export the current plan first if you need a backup. Hosted browser data is not included in this source package and cannot transfer automatically between origins.

## Continue with Codex

Open this extracted folder in your local coding environment with Codex. If using the Codex CLI, run `codex` from this folder. Read `CONTINUE_WITH_CODEX.md` for a ready-to-use continuation prompt and development roadmap. `AGENTS.md` captures project context for the next agent.

Current official references:

- Codex CLI: https://learn.chatgpt.com/docs/codex/cli
- Project instructions: https://learn.chatgpt.com/docs/agent-configuration/agents-md

## What works today

- Manage planned sources, with names, URLs, types, and topics.
- Collect RSS, Atom, public iCalendar feeds, and selected public webpages on demand into a local JSON store.
- Accept Apple Calendar `webcal://` links as calendar sources.
- Keep source attribution, dates, collection errors, deduplicated article/event records, and change-detected webpage snapshots.
- Build a designed, section-based PDF preview from mapped sources, with original links and past events excluded.
- Write or revise the editor’s note, inspect missing-feed warnings, and print or save the edition as PDF.
- Optionally translate the assembled Spanish edition into an editable English review draft and export a separate English PDF.
- Add an optional editor-note placeholder without mixing it with source content.
- Record schedule preferences, delivery options, and unresolved requirements.
- Save in browser storage; export and import the plan as JSON.

This is an early working app. Collection is manual and supports sources explicitly marked `RSS feed`, `Calendar feed`, or `Website`; it does not discover feeds automatically. Calendar sources may use `webcal://`, `http://`, or `https://`. Website sources create a new snapshot only when their readable page content changes. PDF preview and browser-based Save as PDF work locally. The app does not yet run the monthly schedule or send the PDF by email. No API keys are needed for the current version.

Collected articles and the latest 50 collection runs are stored in `data/newsletter-desk.json`. The `data/` directory is ignored by Git. Plan import/export remains schema version 1 and intentionally does not include collected content.

This installation’s requested source list and unresolved connections are stored locally in ignored file `data/source-config.json`. On first load of each configuration version, those sources are merged into the browser plan without replacing existing plan data.

The current section sources use the publishers' real feeds where available:

- Mensajeros: `https://discipuladocgv.org/mensajeros/index.xml`
- Artículo del mes: `https://discipuladocgv.org/articulos/index.xml`
- Progreso de La Palabra Fiel: `https://lapalabrafiel.org/progreso/index.xml`
- Cursos CGV: `https://discipuladocgv.org/courses/index.xml`
- Radio CGV: the Radio entry from `https://discipuladocgv.org/index.xml`
- Events: the configured Google and iCloud iCalendar feeds

Mensajeros currently publishes entries, including an all-profiles feed and optional per-profile feeds. Newsletter Desk lists every current profile, highlights one deterministically each month, and retrieves each profile image from same-site Open Graph metadata because the RSS itself has no image fields. LPF Progress publishes a summary entry. Courses publishes entries, but its RSS has no course-specific images. The monthly article RSS publishes entries; when its RSS omits an image, Newsletter Desk retrieves the article-specific same-site Open Graph image while ignoring the generic CGV logo. A healthy empty feed is reported as connected with zero items, rather than as a collection failure.

The public CGV calendar RSS is valid, but its RSS publication dates describe feed updates while the actual event dates are embedded in descriptions. Newsletter Desk therefore continues using the linked iCalendar source for event ordering and future-event filtering.

## Project layout

| File | Purpose |
| --- | --- |
| `public/index.html` | Workspace markup and views |
| `public/styles.css` | Responsive visual design |
| `public/app.js` | Navigation, editing, source management, import/export |
| `public/newsletter-draft.js` | Mapped-edition metadata and migration of the retired generic draft format |
| `public/newsletter-layout.js` | Maps collected source records into designed PDF sections |
| `public/plan-data.js` | Portable plan validation |
| `scripts/dev.mjs` | Dependency-free local HTTP server |
| `scripts/collection.mjs` | RSS/Atom/iCalendar/webpage parsing, deduplication, and local persistence |
| `scripts/plan-data.test.mjs` | Migration and local-server checks |
| `scripts/collection.test.mjs` | Feed parsing, errors, persistence, and duplicate checks |
| `scripts/newsletter-draft.test.mjs` | Mapped-edition metadata and legacy-draft migration checks |
| `scripts/newsletter-layout.test.mjs` | Section mapping, missing feeds, and event-window checks |
| `CONTINUE_WITH_CODEX.md` | Current status and suggested next steps |
| `AGENTS.md` | Project guidance for coding agents |

## Check changes

```sh
npm run check
npm test
```

The automated checks cover JavaScript syntax, compatibility with the hosted plan export, rejection of invalid imports, RSS/Atom/iCalendar/webpage parsing, `webcal` fetching, attribution, persistence, duplicate detection, webpage change detection, collection errors, and the local HTTP API. Verify the responsive layout and click through the workflow in a browser after interface changes.

## Privacy and future integrations

The current app stores edits in browser storage. Keep exported backups. Clearing browser data removes the local plan. Source links and documentation links open external sites when clicked.

When adding integrations, store credentials in server-side environment variables, not frontend JavaScript or exported plans. Preserve explicit review and delivery status, source attribution, and duplicate-send protection.

The intended delivery route is one monthly PDF attachment sent by email. Configure the recipient, provider, authenticated sender, schedule, review gate, delivery log, and duplicate-send protection before activating automatic delivery.

This local project is independent of Sites hosting and contains no hosting credentials or linked deployment configuration.
