# Routing rules register

> **V8.1 (18 December):** R-12 and R-13 are **live-service rules only** – the prototype does not simulate them, so paths are repeatable. Excluded customers (R-01 to R-04) end on the prototype page “End of the prototype”, which says they are routed back to BAU.
>
> **V8 (18 December, R3 board):** R-05 changed – part time and irregular hours go straight to the upload evidence route after the income page (no interruption page). New R-12 (full-time randomisation) and R-13 (10% risk sample). Employer’s industry is asked before the job title. Tags saved on every case: experiment_condition, routing_decision, risk_sampled.

These rules decide which journey a customer gets. They are **service and policy decisions, not Design System decisions**, so each needs a named owner, the evidence behind it and an agreed way to change it before the live build.

The rules are applied in this order. Customers are never told which route they are on.

| ID | Asked on | Rule | Outcome | Prototype code | Data it depends on | Owner | Evidence for the rule | Change process |
|---|---|---|---|---|---|---|---|---|
| R-01 | Do you live in the UK? (as-is) | Answer is Yes | Current journey | `routes.js` POST `/live-in-uk` | – | [SLC policy] | | |
| R-02 | What is your employment status? (as-is) | Not ‘Employed (including parental leave)’ | Current journey | POST `/employment-status` | – | [SLC policy] | Self-employed income can only be checked reliably against a tax return | |
| R-03 | Which country do you live in? | Country is not Australia, Canada, Germany, United Arab Emirates or United States | Current journey | `inExperiment()` in `declaration.js`; `EXPERIMENT_COUNTRIES` in `data.js` | Experiment country list | [SLC experiment owner] | 27 November board; cohort sizing workbook | |
| R-04 | Do you have more than one job? | Yes | Current journey (upload evidence as today) | POST `/more-than-one-job` | – | [SLC experiment owner] | Test the simplest cohort first | |
| R-12 | What type of job do you have? (V8) | Full time | **Randomised 50/50**: Control → current journey (BAU); Intervention → industry → job title → income verification route. Once per application. experiment_condition Control / Intervention | Live only – **not in the prototype** (V8.1). Build at POST `/type-of-work` | Random allocation, server-side and auditable | [SLC experiment owner] | R3 board, 18 Dec | Live: server-side, auditable (Q-17) |
| R-05 | What type of job do you have? | Part time or Irregular hours | **V6 (R1 flow): upload evidence route in the experiment** – no income check. **V7.1: asked ‘What is your job title?’ like full time**, so the title and ISCO-08 code are saved; it is not used for an income check. **V7.2: after ‘Accept and submit’ they see ‘Is your gross annual income correct?’ once (same page as the full-time failed check), to capture whether they confirm or change the amount.** Yes → upload evidence. No → change income → Check your answers → Accept and submit → upload evidence. Answers are saved for learning. (Before V6: current journey) | POST `/type-of-work`; `fullTime()`, `firstMissing()`; `WORK_TYPES` | Definitions in hints: full time = usually 35 hours or more a week | [SLC policy] | 35-hour threshold to confirm | |
| R-06 | What is your job title? | Job title typed in and not found in the job title list | **Upload evidence route**: no income check; after ‘Accept and submit’, customer uploads evidence in the current COCD screens | `jobMatched()`; `jobCode()` | Job title list, each title with an **ISCO-08 code** (V5 – see [job-title-isco-08-mapping.md](job-title-isco-08-mapping.md)). Board names ILOSTAT / ISCO-08. Prototype uses 75 illustrative titles; 16 codes to confirm | [SLC data owner] | | |
| R-10 | What is your job title? → income check (V6) | Job title is in the list but has **no row in the customer’s country income data set** | **Upload evidence route**: the income cannot be checked. No second chance | `incomeRange()`, `inCountryData()` in `declaration.js` | `app/data/country-income.json` (illustrative; live: SLC-approved country income source, keyed by ISCO-08) | [SLC data owner] | R1 flow orange sticky: ‘Country → Job title available in the country data set → Income range’ | |
| R-07 | **V7.4: runs when the customer selects Continue on the income page** (V5–V7.3: on ‘Accept and submit’) | Income check fails (V6: country specific): annual income, converted to the country’s currency, is **below 0.5 ×** the low end or **above 2.5 ×** the high end of the range for that job title in that country | **First fail:** interruption page ‘Is your gross annual income correct?’ (R-09, V7). **Fail again, or customer confirms the amount:** upload evidence route. **No warning message** at any point (board: test the ‘based on trust’ assumption) | `plausibility()`; `submitOutcome()`; `needsEvidence()` | Salary bands per job title; country price-level bands; work-type factors; exchange rates. **All illustrative in the prototype** | [SLC risk / data science] | Board questions: range or median? Risk tolerance? | |
| R-09 | **V7:** interruption page ‘Is your gross annual income correct?’ (V5–V6: ‘Check your annual income’). Only after a first failed income check. **V7.2: also shown once to part time and irregular hours (no income check)** | One second chance per application. The page recaps the amount and currency entered | **Yes, this is correct:** upload evidence route (no further check). **No, change my income:** currency page, then income page (V7.5) → Check your answers → ‘Accept and submit’ again; R-07 runs once more. Pass: No Evidence route. Fail: upload evidence route, no second interruption | `submitOutcome()`; POST `/check-answers`, POST `/is-your-income-correct`, GET `/is-your-income-correct/change`; session `secondChanceUsed`, `firstIncome`, `incomeChanged` | The first amount and currency, kept for operations | [SLC experiment owner] / [SLC risk] | Lets customers correct genuine mistakes without telling them about the check. GOV.UK Interruption pages pattern. Decisions D-11, D-18 | Should a large change to the income lead to an evidence request? (policy – not decided) |
| R-13 | Income check pass (V8) | 10% of passes, once per application | **Upload evidence route** (same page as everyone). routing_decision Accept, risk_sampled TRUE; the other 90%: No Evidence, risk_sampled FALSE | Live only – **not in the prototype** (V8.1). Build in the income check step (`runCheck()` in `routes.js`); the prototype always sets risk_sampled FALSE on a pass | Sampling rate (10%, R3 board) | [SLC risk] | R3 board, 18 Dec | |
| R-08 | – | Passes R-01 to R-07 (first time, or after the R-09 second chance) | **No Evidence route**: no evidence requested; ‘Thanks, you’re done’ (same final page on every route, V7.3) | `needsEvidence()` is false | Risk sampling approach (not in prototype) | [SLC experiment owner] | | |
| R-11 | Upload evidence route, any reason (V7) | Customer has been sent to the upload evidence route | **Stays on it.** You need to upload evidence → Upload your supporting evidence → Check your answers (recap, with ‘Your evidence’) → ‘Accept and submit’ → Thanks, you’re done. Changes on the recap do **not** run the income check again. Details are submitted only from the recap | `onEvidenceRoute()`, `evidenceRoute`, `evidenceReason` (stored when the route is set); POST `/check-answers`, POST `/upload-supporting-evidence` | – | [SLC experiment owner] | 1 December board: ‘then upload evidence, then recap and check everything before submit’ | Team to confirm: should a change on the recap that would now pass the check move the customer back to the No Evidence route? (V7: no) |
| R-14 | Change on Check your answers (V8.3) | Customer changes the **job title** or **type of job** from Check your answers and the new answer is different (case and spaces ignored) | **Every question after the one changed** (answers kept) → income → Checking your answers → **upload evidence route** → upload → Check your answers (recap) → ‘Accept and submit’. No new income check, no interruption page. Same answer → straight back to Check your answers | `startRedo()` in `routes.js`; POST `/job-title?change=true`, POST `/type-of-work?change=true`; `d.cya` holds the answers shown on Check your answers; `d.redo` until the income page; saved `changedAtCheckAnswers`, `evidenceReason` *-changed-at-check-answers (first reason kept if already on the evidence route) | – | [SLC experiment owner] | Team decision 19 Dec (D-32) | |

## How the income check works in the prototype (R-07, V6 country specific)

This stands in for the back-end check. Do not reuse the numbers. It follows the R1 flow orange sticky: **Country → job title available in the country data set → income range.**

1. Look up the customer’s country in the country income data set (`app/data/country-income.json`; CSV copy: [country-income-dataset-illustrative.csv](country-income-dataset-illustrative.csv)).
2. Find the row for the job title (each row: country, currency, job title, ISCO-08 code, annual low, annual high – gross, full time).
3. **No row for that job title in that country:** the income cannot be checked → upload evidence route (R-10).
4. Convert the customer’s annual income into the country’s currency if they are paid in another currency (illustrative exchange rates).
5. Fail if income is below half the low end or above 2.5 times the high end. (Tolerance is illustrative – Q-05.)

Only full-time customers with a job title in the list reach the check. Free-text job titles (R-06), part time and irregular hours (R-05) go to the upload evidence route without a check.

**Live build:** the data set sits in the back end (the board’s ‘External database – Job title, Income band (ILOSTAT, ISCO-08)’ and MongoDB). Keep it as versioned data, not code: one table keyed by country and ISCO-08 code (plus the job title list that maps to the codes), with source, reference year, currency and refresh date on every row. Store the row version used with each case.

## The income check, the second chance (R-09) and the upload evidence route (R-11) – V7.4

**V7.4 (1 December): the income check runs when the customer selects Continue on ‘What is your gross annual income?’** – not on ‘Accept and submit’. Everyone sees ‘Checking your answers’ next, so the routes look the same. Check your answers is shown **once, at the end**, on every route.

```text
What is your gross annual income? ─ Continue ─► Checking your answers (back-end income check)
   ├─ pass ─► Check your answers ─► Accept and submit ─► Thanks, you’re done            (No Evidence route)
   ├─ first fail ─► Is your gross annual income correct?  “You’ve told us your gross annual income is AUD 6,500 a year.”
   │     ├─ Yes, this is correct ─► You need to upload evidence ─► Upload your supporting evidence
   │     │                           ─► Check your answers (with ‘Your evidence’) ─► Accept and submit ─► Thanks, you’re done
   │     └─ No, change my income ─► currency page (V7.5) ─► income page ─ Continue ─► check again
   │           ├─ pass ─► Check your answers ─► Accept and submit ─► Thanks, you’re done
   │           └─ fail ─► You need to upload evidence ─► … (no second interruption)
   ├─ part time / irregular hours ─► Is your gross annual income correct? (once, no income check) ─► upload evidence route
   └─ job title not in the list / not in the country data ─► You need to upload evidence ─► upload ─► Check your answers ─► Accept and submit ─► Thanks, you’re done
```

- **No warning.** The interruption page only recaps the amount and currency and asks the customer to confirm. It does not say the check failed, give a range, or mention evidence.
- **GOV.UK pattern.** Interruption pages pattern, Panel component interruption variant (GOV.UK Frontend v6.4.0+). No form fields in the panel. Back link → Check your answers.
- **One chance per application.** `secondChanceUsed` is set the first time the page is shown. Any later failed check goes straight to the upload evidence route.
- **Once on the upload evidence route, the customer stays on it** (`evidenceRoute`). The reason is stored when the route is set (`evidenceReason`). Changes on the recap do not run the check again.
- **Nothing is submitted** until the final ‘Accept and submit’: the reference number and record are created then, on both routes.
- **Kept for operations:** `firstIncome` (the first amount and currency) and `incomeChanged`. Who can see these, how long they are kept and whether they feed fraud checks are privacy questions P-15 and P-16.
- **Live build:** hold the one-chance limit and the route on the application server-side (not only in the browser session), so a new session cannot give more tries (Q-09). Uploaded files must be held against the draft application until it is submitted (Q-14).
- Job titles not in the list (R-06) have no income check and never see the interruption page.

## Job title codes (ISCO-08, V5)

Each job title in the list carries an ISCO-08 unit group (4-digit code), stored with the answer and never shown to customers. See [job-title-isco-08-mapping.md](job-title-isco-08-mapping.md). The prototype income check still uses an illustrative range per title. For the live build, decide the classification and the detail level the income data supports (D-12, Q-08).

## Capture and save, and tracking (V6, R1 flow)

- **Capture and save:** every submitted application – on both routes – saves a record to SLC’s own database: route, reason for the upload evidence route, country, type of job, job title (and whether it was in the list), ISCO-08 code, industry, annual income and currency, the income range used, whether the second chance was shown, the first income figure, and the number of changes before submitting. In the prototype this is `record()` in `declaration.js`, stored as `data.record` when the customer submits. Privacy question P-17.
- **Tracking (orange sticky):** ‘we can track how many times users change and update details before submission (by session)’. Each answer changed from Check your answers adds 1 to `changeCount`, saved as `changesBeforeSubmitting`. First answers are not counted. Live: send as an analytics event with no personal data (P-09).

## For each rule, agree before build

- **Owner:** the person accountable for the rule and for changing it.
- **Evidence:** why the rule and any thresholds are set where they are.
- **Data source and refresh:** where the list, bands or rates come from, how often they are updated and who maintains them.
- **Change process:** suggested – change request signed off by the owner; rule values held in versioned configuration, not code; automated tests updated; the rule version stored against each case so outcomes can be explained later.
- **Monitoring:** how many customers each rule routes each way (see [service-standard-evidence.md](service-standard-evidence.md)).
- **Customer impact and fairness:** check the rules do not disadvantage groups of customers (for example by country or job type), and how customers can challenge an outcome.
