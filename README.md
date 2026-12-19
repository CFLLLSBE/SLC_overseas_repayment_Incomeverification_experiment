# SLC overseas repayment – income verification experiment (No Evidence) – V8.3

Service name shown to customers: **Update your employment details**.

A [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk/) prototype of the Student Loans Company overseas repayment journey, testing whether customers who want to comply can declare their income **without uploading evidence up front**. An automated income check (job title + country + income) decides who is asked for evidence.

Repository: <https://github.com/CFLLLSBE/SLC_overseas_repayment_Incomeverification_experiment>

> **Research prototype, not a live service.** Income ranges, job-title codes, exchange rates and tolerances are illustrative. The new journey is broadly aligned with GOV.UK Design System and content patterns; further accessibility, privacy and operational assurance is needed before claiming it meets the GDS Service Standard.

## Start here

| Read | For |
|---|---|
| [docs/ba-pathways-and-bau-comparison.md](docs/ba-pathways-and-bau-comparison.md) | **Business analysis note**: every pathway in detail, rules, tags, and differences from the current (BAU) service |
| [docs/experiment-brief/](docs/experiment-brief/README.md) | **The experiment brief**: 1) flow logic and scenarios, 2) screen design and rationale, 3) as-is vs new, 4) components and patterns, 5) verification logic and rules engine, 6) cohort and countries |
| [docs/handover/](docs/handover/README.md) | DevOps build pack: build notes, fields and validation, routing rules, decision log, ISCO-08 mapping, illustrative income data, accessibility plan, privacy questions |
| `app/` | **Source of truth** – templates (`app/views`), routing (`app/routes.js`), journey logic (`app/lib/declaration.js`), validation (`app/lib/validate.js`), data (`app/lib/data.js`, `app/data/country-income.json`) |
| `docs/single-file-preview.html`, `docs/device-preview.html` | Click-through previews with no install – for sharing only, do not build from them |

> **V8.1 – prototype only:** the prototype does **not** simulate the 50/50 full-time randomisation or the 10% risk sample, so every path gives the same result each time and can be cross-checked. Every full-time customer goes to the experiment (Intervention) and every pass goes to No Evidence (risk_sampled FALSE). **Both must still be built in the live service** (R-12, R-13). Customers excluded from the experiment end on **“End of the prototype”**, which says they would be routed back to the current (BAU) journey.

## The flow in one picture (live service design, R3 board)

```text
As-is screens (Live in UK? → employment status → Start now → Login → … → When did you leave the UK?)
─► Country (AU, CA, DE, UAE, US; others → BAU) ─► One job? (No; Yes → BAU) ─► Type of job
   ├─ Full time ── 50% Control ─► BAU
   │            └─ 50% Intervention ─► Employer’s industry ─► Job title ─► Who do you work for? ─► Started? ─► Currency ─► Gross annual income
   │                 ─► Checking your answers
   │                    ├─ pass (90%) ─► Check your answers ─► Accept and submit ─► Thanks, you’re done
   │                    ├─ pass, 10% risk sample ─► upload evidence route
   │                    ├─ fail ─► Is your gross annual income correct? ─ Yes ─► upload evidence route
   │                    │                                           └─ No ─► currency ─► income ─► check again
   │                    └─ title not in country database ─► upload evidence route
   └─ Part time / irregular hours ─► same new questions ─► upload evidence route (no check, no interruption)

Upload evidence route: You need to upload evidence ─► Upload ─► Check your answers (with evidence) ─► Accept and submit ─► Thanks, you’re done
```

Every route ends on the same, fixed **“Thanks, you’re done”** page. Every case is tagged `experiment_condition`, `routing_decision` and `risk_sampled`.

**In the prototype (V8.1):** the “50% Control” and “10% risk sample” branches are live-service rules only – they are not simulated. Anyone routed to BAU (UK, not employed, country outside the five, more than one job) sees “End of the prototype – in the live service, the customer is routed back to the current (BAU) journey”.

## Run it locally

You need [Node.js](https://nodejs.org/) 18 or later (20 LTS recommended).

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. Login accepts anything.

To see the failed income check and the second chance, enter: **Australia → No (one job) → Full time → IT, software and telecoms → Software developer → any employer → Yes (started) → Australian dollars → 6500 → Continue**. You’ll see the interruption page ‘Is your gross annual income correct?’. Choose ‘Yes, this is correct’ for the upload evidence route (upload a file, then check your answers again and select ‘Accept and submit’), or ‘No, change my income’, keep or change the currency, and enter 150000 for the No Evidence route (both end on ‘Thanks, you’re done’).

Choose **Part time** or **Irregular hours** to see the upload evidence route (new questions, then upload evidence – no income check, no interruption). Choose **United Arab Emirates → Full time → any industry → Au pair** to see a job title that has no income data for that country (upload evidence route).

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
  experiment-brief/         V8 experiment brief (flow, screens and rationale, as-is vs new, components, rules engine, cohort)
  handover/                 DevOps handover pack
  single-file-preview.html  Shareable single-file preview of V8 (not the source of truth)
  device-preview.html       The single-file version on a phone and a desktop, side by side
  version-0/                Version 0 – the original prototype, for reference
```

The income check is `plausibility()` in `app/lib/declaration.js` (country specific). It looks up the customer’s country and job title in `app/data/country-income.json`, converts the annual income to that country’s currency, and fails if it is below half the low end or above 2.5 times the high end. A job title with no row for the country cannot be checked and goes to the upload evidence route. It stands in for the back-end check and uses illustrative data; free-text job titles, part time and irregular hours are not checked. There is no warning message. It runs when the customer selects Continue on the income page.

## Tests

```bash
npm test
```

71 unit, template and route tests. The route tests use a small stand-in for the kit router, so they run without installing the kit: `node --test tests/*.test.js`.

## Publishing

To share a link for research, deploy to a Node.js host and set the `PASSWORD` environment variable – see [Publish your prototype online](https://prototype-kit.service.gov.uk/docs/publishing).

## Licence

[MIT](LICENSE). Crown copyright.
