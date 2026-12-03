# SLC overseas repayment – income verification experiment (No Evidence) – V7

Service name shown to customers: **Update your employment details**.

A [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk/) prototype of the Student Loans Company overseas repayment journey, testing whether customers who want to comply can declare their income **without uploading evidence up front**. An automated income check (job title + country + income) decides who is asked for evidence.

Repository: <https://github.com/CFLLLSBE/SLC_overseas_repayment_Incomeverification_experiment>

> **Research prototype, not a live service.** Income ranges, job-title codes, exchange rates and tolerances are illustrative. The new journey is broadly aligned with GOV.UK Design System and content patterns; further accessibility, privacy and operational assurance is needed before claiming it meets the GDS Service Standard.

## Start here

| Read | For |
|---|---|
| [docs/experiment-brief/](docs/experiment-brief/README.md) | **The experiment brief**: 1) flow logic and scenarios, 2) screen design and rationale, 3) as-is vs new, 4) components and patterns, 5) verification logic and rules engine, 6) cohort and countries |
| [docs/handover/](docs/handover/README.md) | DevOps build pack: build notes, fields and validation, routing rules, decision log, ISCO-08 mapping, illustrative income data, accessibility plan, privacy questions |
| `app/` | **Source of truth** – templates (`app/views`), routing (`app/routes.js`), journey logic (`app/lib/declaration.js`), validation (`app/lib/validate.js`), data (`app/lib/data.js`, `app/data/country-income.json`) |
| `docs/single-file-preview.html`, `docs/device-preview.html` | Click-through previews with no install – for sharing only, do not build from them |

## The flow in one picture

```text
As-is screens ─► Country (5 experiment countries) ─► One job? ─► Type of job ─► Job title ─► Industry
─► Who do you work for? ─► Started? (start date) ─► Currency ─► Gross annual income ─ Continue ─► Checking your answers
   ├─ pass ─► Check your answers ─► Accept and submit ─► Thanks, you’re done
   ├─ first fail ─► Is your gross annual income correct?
   │     ├─ Yes ─► upload evidence ─► Check your answers (with evidence) ─► Accept and submit ─► Thanks, you’re done
   │     └─ No  ─► currency ─► income ─► check again (pass: No Evidence; fail: upload evidence)
   ├─ part time / irregular hours ─► Is your gross annual income correct? (once) ─► upload evidence route
   └─ title not in list / no country data ─► upload evidence route
```

Every route ends on the same, fixed **“Thanks, you’re done”** page.

## Run it locally

You need [Node.js](https://nodejs.org/) 18 or later (20 LTS recommended).

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. Login accepts anything.

To see the failed income check and the second chance, enter: **Australia → No (one job) → Full time → Software developer → IT, software and telecoms → any employer → Yes (started) → Australian dollars → 6500 → Continue**. You’ll see the interruption page ‘Is your gross annual income correct?’. Choose ‘Yes, this is correct’ for the upload evidence route (upload a file, then check your answers again and select ‘Accept and submit’), or ‘No, change my income’, keep or change the currency, and enter 150000 for the No Evidence route (both end on ‘Thanks, you’re done’).

Choose **Part time** or **Irregular hours** to see the upload evidence route (job title asked, no income check, income confirmed once on ‘Is your gross annual income correct?’). Choose **United Arab Emirates → Full time → Au pair** to see a job title that has no income data for that country (upload evidence route).

A single-file **preview** that opens in any browser with no installation is in [`docs/single-file-preview.html`](docs/single-file-preview.html) – useful for sharing with people who don't use GitHub. It recreates GOV.UK styles by hand and uses a simpler type-ahead, so it is not the source of truth. [`docs/device-preview.html`](docs/device-preview.html) shows it side by side on a phone and a desktop.

| Prototype URL | What it does |
|---|---|
| `/start-again` | Clears all answers |
| `/design-notes/on` | Shows design notes and as-is tags for the team – also in the footer. **Hidden by default (V4)**, so the prototype is ready for research |
| `/design-notes/off` | Hides them again |
| `/not-in-prototype` | Where placeholder links (footer, beta banner, Cymraeg, ‘Forgotten your password?’) go, with a way back |

## The journey and design decisions

See the [experiment brief](docs/experiment-brief/README.md): every page in order, scenarios, screen images with rationale, as-is vs new, components, the verification rules and the cohort.

## How the code is organised

```
app/
  routes.js                 Page routing, validation, routing to the experiment, the automated check
  lib/
    data.js                 Countries, currencies, jobs, industries, work types, sample customer
    declaration.js          Journey order, automated check, evidence flag, summary rows
    validate.js             Error messages for each question
  data/
    country-income.json     Illustrative country income data set (country -> job title, ISCO-08 code -> annual range)
  views/                    One template per page (GOV.UK Frontend components)
  assets/                   GOV.UK accessible autocomplete set-up and prototype styles
tests/                      Unit tests for the journey logic (npm test)
docs/
  BRIEF.md                  Original design brief
  experiment-brief/         V7 experiment brief (flow, screens and rationale, as-is vs new, components, rules engine, cohort)
  handover/                 DevOps handover pack
  single-file-preview.html  Shareable single-file preview of V7 (not the source of truth)
  device-preview.html       The single-file version on a phone and a desktop, side by side
  version-0/                Version 0 – the original prototype, for reference
```

The income check is `plausibility()` in `app/lib/declaration.js` (country specific). It looks up the customer’s country and job title in `app/data/country-income.json`, converts the annual income to that country’s currency, and fails if it is below half the low end or above 2.5 times the high end. A job title with no row for the country cannot be checked and goes to the upload evidence route. It stands in for the back-end check and uses illustrative data; free-text job titles, part time and irregular hours are not checked. There is no warning message. It runs when the customer selects Continue on the income page.

## Tests

```bash
npm test
```

64 unit, template and route tests. The route tests use a small stand-in for the kit router, so they run without installing the kit: `node --test tests/*.test.js`.

## Publishing

To share a link for research, deploy to a Node.js host and set the `PASSWORD` environment variable – see [Publish your prototype online](https://prototype-kit.service.gov.uk/docs/publishing).

## Licence

[MIT](LICENSE). Crown copyright.
