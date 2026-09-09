# Venture Vision build plan

## Goal

Replace the starter placeholder with a responsive Venture Vision risk-monitoring dashboard for VC fund managers. The experience will be a polished, data-dense SaaS workspace using the requested navy sidebar, white content area, deep-blue accents, and red/amber/green risk semantics.

## Pages and navigation

Create a shared application shell with:

- Dark navy sidebar with Venture Vision branding and icon navigation for Portfolio, Alerts, and Settings.
- Responsive mobile navigation that preserves access to all three sections.
- Main content header with page title, notification control, and user avatar.

Add these routes:

- `/` — Portfolio Health Intelligence overview.
- `/company/$id` — company risk investigation view with typed dynamic navigation.
- `/alerts` — severity-sorted alerts list with filters.
- `/settings` — portfolio company management form and existing-company list.

Each route will define its own title, description, Open Graph title/description, Open Graph type, and Twitter card metadata.

## Mock data and state

Add a centralized mock data module containing the eight named sample companies, realistic sector/stage/company metadata, risk history, 30-day sparkline points, signal contributions, signal trend points, alerts, and timestamps. Keep the data client-side for this prototype; no database, authentication, or external API work is needed.

Add `// TODO: Replace with FastAPI backend call` comments at the mock data boundaries that represent future loading, alert retrieval, company creation, company removal, and AI investigation calls.

## Portfolio overview

- Summary metrics for total companies, high/medium/low risk counts, and average score.
- Search by company name.
- All, High Risk, Medium Risk, Low Risk, and Recently Changed filters.
- Responsive card/table presentation with a table toggle.
- Company cards showing sector, score, risk badge, sparkline, top signal, updated time, and an Investigate action.
- Empty state when search/filter combinations return no companies.

## Company detail

- Back navigation to the portfolio.
- Company identity and metadata: sector, website, founded year, and funding stage.
- Large 0–100 risk gauge with clearly labeled green, amber, and red zones.
- 90-day risk history chart with an interactive tooltip.
- Top-five signal contribution bars with positive risk and risk-reducing colors.
- Five signal detail cards with current values and compact trend charts where applicable.
- AI Analyst panel with suggested question chips, a controlled message input, mock grounded responses, loading state, and assistant avatar. The mock responses will reference the selected company’s visible signals.

## Alerts and settings

Alerts will show recent items sorted by severity, with All, Critical, Warning, and Unread filters plus View Company navigation.

Settings will include a clean add-company form with validation-friendly fields for name, sector, website, and funding stage, plus a remove action for the existing portfolio list. Added companies will appear in the current session without implying persistence.

## Visual and interaction system

- Use existing semantic theme tokens rather than raw color utilities in feature code, extending the global tokens for the navy shell, deep blue accent, and risk colors.
- Use a clean sans-serif loaded from the root document head and a restrained professional hierarchy suited to investment professionals.
- Use Lucide icons for controls and Recharts for all line, area, bar, and sparkline visualizations.
- Keep cards compact with consistent borders, radii, spacing, and high-contrast states; avoid nested cards and decorative gradients.
- Add responsive layout rules for desktop and tablet widths, plus accessible labels/tooltips for icon-only controls.

## Technical implementation

- Preserve TanStack Start and file-based routing; do not introduce React Router DOM.
- Create focused feature components and shared UI helpers under `src/components` and `src/lib`.
- Use typed mock models and route params; never edit the generated route tree.
- Update the root shell only for shared layout and font/head setup, and rewrite the `/` placeholder entirely.
- Verify the finished app with the project’s available lint/build checks and a live preview pass across desktop and tablet-sized layouts, including navigation, filters, chart rendering, company investigation, chat responses, alert filtering, and settings add/remove behavior.