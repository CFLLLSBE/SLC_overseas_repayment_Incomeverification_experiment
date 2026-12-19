# Build notes for DevOps

Build the live journey from the **Prototype Kit app**: templates in `app/views/`, routing in `app/routes.js`, journey logic in `app/lib/declaration.js`, validation in `app/lib/validate.js`. Use GOV.UK Frontend components (the macros named below, or the same HTML from GOV.UK Frontend) and SLC’s live GOV.UK layout, header and footer. Do not copy markup or styles from the single-file preview.

## Pages in journey order

Page title format: `[title] – Update your employment details – GOV.UK`. When a page shows errors, put `Error: ` in front.

| # | URL (prototype) | Page title | Type | GOV.UK components | Notes |
|---|---|---|---|---|---|
| 1 | `/` | Update your employment details | As-is | Warning text | |
| 2 | `/live-in-uk` | Do you live in the UK? | As-is, routing R-01 | Radios, error summary | |
| 3 | `/employment-status` | What is your employment status? | As-is, routing R-02 | Radios with hints | 3 options, as today |
| 4 | `/before-you-start` | To update your employment details | As-is | Start button | |
| 5 | `/login` | Login | As-is | Input, password input | ‘Sign in’ logged in backlog C-01 |
| 6 | `/personal-details` | Check and update your personal details | As-is | Summary list | |
| 7 | `/you-have-told-us` | You’ve told us that you’re | As-is | | |
| 8 | `/date-left-uk` | When did you leave the UK? | As-is | Date input | Highlight only the parts in error |
| 9 | `/country` | Which country do you live in? | New, routing R-03 | Select + accessible autocomplete | |
| 10 | `/more-than-one-job` | Do you have more than one job? | New, routing R-04 | Inline radios | |
| 11 | `/type-of-work` | What type of job do you have? | New, routing R-05 and **R-12 (V8: full time randomised 50% Control / 50% Intervention)** | Radios with hints | V7.1: every type of job → job title. Part time or irregular hours stay on the upload evidence route (no income check) |
| 12 | `/industry` | **Which industry does your employer work in?** (V8) | New, every type of job, **before the job title** | Select + accessible autocomplete (show all values) | **V8:** hint ‘This is what your employer does, not your job. If you work through an agency, choose the industry of the place where you work. If you cannot find it, choose ‘Other’.’ ‘Other’ always last and always shown (`data-always-show`). CYA label ‘Your employer’s industry’. Q-01: is it needed? |
| 13 | `/job-title` | What is your job title? | New, routing R-06 and R-10, **every type of job, after the employer’s industry (V8)** | Input + accessible autocomplete (free text allowed) | Hint: type the title if it is not in the list. Each title maps to an ISCO-08 code and a country income row |
| 14 | `/who-do-you-work-for` | Who do you work for? | New, both routes | Radios with conditional reveal | |
| 15 | `/started-job` | Have you started this job? | New | Inline radios | |
| 16 | `/start-date` | When will you start this job? | New, only if not started | Date input | |
| 17 | `/currency` | Which currency are you paid in? | New | Select + accessible autocomplete | No currency first, so the country is not hinted |
| 18 | `/income` | **What is your gross annual income?** (V7) | New | Input with prefix | V7 wording (D-16): ‘This is the total amount you earn from this job in a year, before anything is taken off, such as tax or pension.’ + ‘Do not take off any tax, pension or social security payments.’ Label ‘Gross annual income’; hint ‘In [currency] ([code])’, no example. Uses ‘job’ (D-03). Goes straight to Check your answers **V7.4: Continue runs the income check** → Checking your answers → outcome |
| 19 | `/check-answers` | Check your answers before submitting your details | New | Summary list, button | **Last line before the button on every route (V8.2, D-29):** ‘Any information found to be false may be regarded as fraudulent.’ (BAU wording, word for word, as **Warning text** component – replaces ‘…recalculated… higher fixed monthly amount’). **Accept and submit** (D-01). Prevent double click. V7.4: the income check has already run (after the income page); this page is shown once, at the end, on every route. **V7:** on the upload evidence route this page is shown again after the upload, as a recap with a ‘Your evidence’ section (file name, Change → upload page). Details are submitted from the recap, with no income check (R-11) |
| 20 | `/checking-your-answers` | Checking your answers | New, both routes | Status message | V5: shown after ‘Accept and submit’, then goes to the outcome. Replace the meta refresh – see accessibility plan |
| 20a | `/is-your-income-correct` | Is your gross annual income correct? | **New in V7** (replaces V5–V6 `/check-your-income`), only after a first failed income check (R-09), **full time only** (V8: part time and irregular hours no longer see it) | **Panel – interruption variant** (GOV.UK Frontend v6.4.0+), inverse button, inverse link | Recaps ‘You entered [CODE amount] a year.’ **Yes, this is correct** (POST) → upload evidence route. **No, change my income** (link, `/is-your-income-correct/change`) → **`/currency` then `/income` (V7.5)** → Check your answers. No form fields in the panel. Back link → Check your answers. Nothing submitted yet. One chance per application. The kit is on Frontend v5, so the panel HTML is written out with fallback styles – use the `govukPanel` macro with `classes: "govuk-panel--interruption"` once Frontend is upgraded |
| 21a | `/details-submitted` | Thanks, you’re done | **Every route (V7.3)** | Panel | The current (BAU) page, word for word, with the feedback link. Fixed by the team – do not change (D-02) |
| 21b | `/upload-evidence` | You need to upload evidence | As-is COCD, upload evidence route | | **V7:** before submitting – after Accept and submit, or after ‘Yes, this is correct’. Income wording updated: ‘gross annual income (before anything is taken off, such as tax or pension)’ |
| 21c | `/upload-supporting-evidence` | Upload your supporting evidence | As-is COCD | File upload, details | **V7:** Continue → Check your answers (recap), not ‘Thanks, you’re done’ |
| 21d | `/details-submitted` | Thanks, you’re done | As-is BAU, upload evidence route | Panel | Kept on purpose (D-04). V7: after ‘Accept and submit’ on the recap |
| 22 | `/feedback` | Give feedback on Update your employment details | New | Radios, character count, checkboxes | |
| 23 | `/feedback-sent` | Thank you for your feedback | New | Panel | |
| – | `/evidence` | Evidence you may be asked for | New | | Not linked from the No Evidence confirmation page |

Prototype-only pages, not for build: `/current-journey` (stop page), `/not-in-prototype`, `/cant-get-information`, `/design-notes/on|off`, `/start-again`.

## Behaviour to keep

- **V8.1 (prototype only):** randomisation and the 10% risk sample are not simulated; build them in the live service (R-12, R-13). `/current-journey` shows “End of the prototype” – in live, these customers go back to the current BAU journey.
- **V8 (R3 board):** full time randomised 50/50 at the type of job question (Control → BAU); employer’s industry before job title for every type of job; part time and irregular hours go straight to upload evidence after the income page (no interruption); 10% of passes risk sampled to upload evidence; tags `experiment_condition`, `routing_decision`, `risk_sampled` saved with every case. Team switches `/allocation/random|intervention|control` and `/risk-sampling/random|on|off` are prototype only.

- **Same experience on both routes until after ‘Accept and submit’.** Same questions in the same order, same ‘Checking your answers’ page, no warning messages, no hints about the experiment.
- **V7.4: the income check runs on Continue on the income page** (V5–V7.3: on ‘Accept and submit’). Check your answers is shown once, at the end. **V7:** a first failed check shows the interruption page ‘Is your gross annual income correct?’ once (R-09). Only create the reference number and send the details at the final outcome.
- **Upload evidence route (V7, R-11):** upload evidence → Check your answers (recap, with ‘Your evidence’) → Accept and submit → Thanks, you’re done. The customer stays on this route once sent to it; the recap does not run the income check. Hold uploaded files against the draft application until it is submitted.
- **Hold the one-chance limit on the server**, against the application, so a new session does not give another try (Q-09).
- **‘Submit’ at the final step on every route (V6):** ‘Check your answers before submitting your details’, ‘Now submit your details’, ‘By submitting your details…’, **Accept and submit**, ‘Details submitted’ (D-01, D-02).
- **Part time and irregular hours (V6, changed V7.1):** are asked the job title like everyone else, and it is saved with its ISCO-08 code. They always go to the upload evidence route with no income check (R-05). **V7.2:** after ‘Accept and submit’ they confirm their income once on ‘Is your gross annual income correct?’; the answer (`incomeConfirmed`), first amount and any change are saved.
- **Country-specific income check (V6):** country → job title in that country’s data set → income range (R-07, R-10).
- **Capture and save (V6):** save the application record on both routes when the customer submits (`record()`), and count changes made from Check your answers (`changeCount`).
- **Store the job title’s ISCO-08 code** with the answer (`jobCode()`), and the first income figure and whether it changed (`firstIncome`, `incomeChanged`) – subject to P-15 and P-16.
- **Change links** on check your answers go back to the question. If a change opens a new question (for example a job title now in the list) the customer answers it, then returns to Check your answers.
- **Changing currency clears the income**, because the amount must be in the new currency.
- **No skipping ahead:** pages further on than the customer has reached redirect to the first unanswered question (`isAhead()`, `firstMissing()`).
- **Passwords** are never stored in session data.
- **No instant result:** the confirmation page says SLC will review the details and send an update.

## Fields and validation

| Field (prototype name) | Page | Rules | Error messages |
|---|---|---|---|
| `liveInUk` | Do you live in the UK? | yes / no | Select yes if you live in the UK |
| `employmentStatus` | Employment status | none / employed / self | Select your employment status |
| `user`, `password` | Login | Required | Enter your email address or Customer Reference Number (CRN); Enter your password |
| `leftDay`, `leftMonth`, `leftYear` | Date left the UK | Real date, today or earlier | Enter the date you left the UK; Date you left the UK must include a [day / month / year / month and year…]; …must be a real date; …must be today or in the past |
| `country` | Country | Must match the country list | Enter the country you live in; Choose a country from the list |
| `moreThanOneJob` | More than one job | yes / no | Select yes if you have more than one job |
| `workType` | Type of job | full / part / casual | Select the type of job you have |
| `jobTitle` | Job title | 2 to 80 characters, at least 2 letters; free text allowed | Enter your job title; Job title must be at least 2 letters; Job title must be 80 characters or fewer |
| `industry` | Employer’s industry | Must match the industry list | Select the industry your employer works in; Choose an industry from the list |
| `employer`, `employerName` | Who do you work for? | org / private; name required for org, 100 characters or fewer | Select if you work for a company or organisation or a private individual; Enter the name of the company or organisation you work for; Name of the company or organisation must be 100 characters or fewer |
| `started` | Started this job? | yes / no | Select yes if you have started this job |
| `startDay`, `startMonth`, `startYear` | Start date | Real date, today to 12 months ahead | Enter the date you’ll start this job; Date you’ll start this job must include a […]; …must be a real date; …must be today or in the future. If you’ve already started, go back and select ‘Yes’; …must be within the next 12 months |
| `currencyCode` | Currency | Code, name or ‘Name (CODE)’ from the list | Select the currency you’re paid in; Select a currency from the list |
| `amount` | Income | Number above 0; commas and spaces allowed | Enter your gross annual income; Gross annual income must be a number, like 42000 or 3500.50; Gross annual income must be more than 0 |
| – | Is your gross annual income correct? (V7) | Button or link – no field, so no validation | – |
| `evidenceFile` | Upload | At least one file (BMP, JPEG, PDF, PNG, TIFF, 16MB max – as-is) | Select a file to upload |
| `feedbackEase`, `feedbackText`, `researchOptIn` | Feedback | Rating required; comment up to 1,200 characters | Select how easy or difficult it was to update your employment details; Your answer must be 1,200 characters or fewer |

Date errors: highlight only the parts that are missing; highlight all 3 parts when the date is not real or out of range.

## Illustrative data – replace before live

Country list, currency list and exchange rates, job titles, their ISCO-08 codes (16 to confirm) and salary bands, country price-level bands and work-type factors in `app/lib/data.js`, and the country income data set in `app/data/country-income.json` (V6), are **illustrative only**. See [routing-rules.md](routing-rules.md) for owners and sources.

## Running the prototype and tests

```bash
npm install          # installs the Prototype Kit, GOV.UK Frontend and accessible-autocomplete
npm run dev          # http://localhost:3000
npm test             # 69 unit, template and route checks
```

Design notes are hidden by default. Go to `/design-notes/on`, or use ‘Show design notes’ in the footer, to see them.
