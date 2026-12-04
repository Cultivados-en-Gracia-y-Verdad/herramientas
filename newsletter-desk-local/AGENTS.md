# Newsletter Desk project context

The user's goal is a local app that gathers several sources into mapped sections, produces a monthly newsletter PDF, and automatically emails that PDF to a configured recipient. The user will share the received PDF outside the app. This is an early working app; automatic email delivery has not been implemented.

Read README.md and CONTINUE_WITH_CODEX.md before substantive changes.

- Keep work local unless the user requests deployment.
- Preserve the existing responsive design and all plan data when evolving the app.
- Keep unknown requirements open. Do not invent source lists, recipients, API keys, budget, delivery timing, or editorial voice.
- `npm run dev` starts the dependency-free server at http://127.0.0.1:4173.
- Run `npm run check` and `npm test` for relevant JavaScript changes. Add tests for meaningful persistence, collection, and delivery behavior as these are built.
- Current frontend uses plain HTML, CSS, and browser JavaScript modules. Avoid a framework migration without a concrete need.
- Browser storage key is `newsletter-desk-plan-v1`. Accept original hosted exports and local schema version 1; add migrations before changing the data shape.
- All credentials belong on the backend. Do not commit keys or put them in browser code or plan exports.
- Source names, summaries, and imported content are untrusted. Render them as text or escape them before HTML interpolation.
- Keep collection errors, source attribution, review state, and duplicate-send prevention explicit in the eventual operational app.
- Keep non-email sharing outside the app unless the user changes this requirement again.
