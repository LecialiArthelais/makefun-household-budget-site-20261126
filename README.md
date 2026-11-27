# Hearth — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/LecialiArthelais/makefun-household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/LecialiArthelais/makefun-household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the make.fun **best-household-budget-site-20261126-1457**
bounty. It follows one fictional family — Maya & Daniel Rivera and their two kids —
through November 2026, with a single consistent dataset behind every page:
**$5,850 in, $5,590 out, $260 left ($52 a day), a 24.4% savings rate.**

## What it does

- **Dashboard** — four hero figures, a spending donut, budget-vs-actual bars,
  upcoming bills you can mark paid, and the latest transactions.
- **Transactions** — add, edit and delete transactions (validated), filter by
  category, search by text, live filtered totals.
- **Budget & 50/30/20 calculator** — type a monthly income and the
  needs/wants/savings split recalculates; edit any category budget and its
  progress bar, remaining amount and the page total follow. One category is
  over budget — Clothing, by $34 (the winter coats).
- **Savings goals** — four goals with progress bars and finish dates computed
  from the monthly deposit; add funds (capped by the money left this month)
  or create a new goal.
- **Monthly report** — a hand-drawn six-month trend chart, this month vs
  budget per category, three insights computed from the data, and a
  six-month summary table.

Everything runs client-side with zero network requests. State lives in
`localStorage` (`hearth-budget-v1`); a "Reset demo data" button in the footer
restores the November seed. Charts are hand-drawn SVG — no chart library,
no webfont, no framework.

## Run it

Serve it locally: `node serve.ts`, then open http://localhost:8080.
Or open `app/index.html` directly in a browser.

## What is in this repo

- `app/` — the site: `index.html`, `style.css`, `main.js` (hash router),
  `data.js` (seed dataset), `store.js` (state + totals), `format.js`,
  `charts.js` (donut, bars, trend line), and one view module per page
  (`views-dashboard.js`, `views-transactions.js`, `views-budget.js`,
  `views-goals.js`, `views-reports.js`).
- `screenshots/` — four captures of the running site.
- `main.ts` — the entry program (Node 22, standard library only): copies
  `app/` and `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-frontend.ts` — the make.fun dossier library, unmodified.
- `serve.ts` — a tiny static server for local development.
