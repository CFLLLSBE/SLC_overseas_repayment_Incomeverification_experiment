# DevOps handover pack – V7.5

**Service:** Update your employment details (student loan overseas repayment), with the No Evidence experiment
**Prototype:** SLC overseas repayment verification prototype V7.5
**Prepared:** 28 November 2026, after the GDS design, content and component review of V3. **Updated 29 November 2026 (V5):** second chance on the income check, and ISCO-08 codes on job titles. **Updated 30 November 2026 (V6):** aligned to the team’s R1 flow – part time and irregular hours on the upload evidence route, country-specific income check, capture and save, change tracking, and ‘submit’ at the final step **Updated 1 December 2026 (V7):** ‘gross annual income’ wording, simpler industry question with ‘Other’, GOV.UK interruption page after a first failed income check, and a recap before submitting on the upload evidence route.
**Repository:** <https://github.com/CFLLLSBE/SLC_overseas_repayment_Incomeverification_experiment>

## Status – please use this wording

> The new prototype journey is broadly aligned with GOV.UK Design System and content patterns and passes the existing automated checks. Further accessibility, privacy, service-design and operational assurance is needed before claiming that the service meets the GDS Service Standard.

Do **not** describe V4, V5, V6 or V7 as ‘GDS compliant’. The prototype design is one thing; showing that the whole service meets the Service Standard needs the evidence in [service-standard-evidence.md](service-standard-evidence.md).

## Source of truth

| What | Role |
|---|---|
| **The Prototype Kit app** (`app/`) | **Source of truth.** Build the live journey from these templates, the routing in `app/routes.js`, the journey logic in `app/lib/declaration.js` and the validation in `app/lib/validate.js`. Pages use GOV.UK Frontend macros and the official Prototype Kit layout, header and footer. |
| `docs/single-file-preview.html` and `docs/device-preview.html` | **Preview only**, for people who cannot run the kit. They copy the kit’s content and flow but recreate GOV.UK styles by hand. Do not build from them. |

## What is in this pack

| File | Use it for |
|---|---|
| [build-notes.md](build-notes.md) | What to build, page by page: URLs, page titles, components, fields, validation and error messages |
| [r1-flow-comparison.md](r1-flow-comparison.md) | V6: each step and sticky note in the R1 flow, and how the prototype reflects it |
| [country-income-dataset-illustrative.csv](country-income-dataset-illustrative.csv) | V6: the illustrative country income data set (country, job title, ISCO-08 code, annual range) – the shape the live data needs |
| [job-title-isco-08-mapping.md](job-title-isco-08-mapping.md) | V5: the ISCO-08 code for every job title in the list, which ones to confirm, and the recommended live data sources |
| [routing-rules.md](routing-rules.md) | Every rule that decides a customer’s route, with the data it depends on, and blank owner fields to fill in |
| [decision-log.md](decision-log.md) | Content and design decisions, including ones SLC must confirm before build |
| [accessibility-test-plan.md](accessibility-test-plan.md) | Manual testing still needed: NVDA, VoiceOver, keyboard, 400% zoom, speech recognition, autocomplete and error states |
| [privacy-dpia-questions.md](privacy-dpia-questions.md) | Questions for SLC’s privacy / DPIA review, each needing a named owner |
| [current-service-content-backlog.md](current-service-content-backlog.md) | Problems in today’s live screens, kept as-is in the prototype for research. A separate SLC backlog |
| [service-standard-evidence.md](service-standard-evidence.md) | Evidence still needed before a Service Standard assessment |
| [definition-of-done.md](definition-of-done.md) | The review’s checklist, with what V4 has done and what is left |

## What changed in V7.5 (1 December)

| Change | V7.5 |
|---|---|
| **‘No, change my income’ → currency, then income** (D-22) | After a first failed check, ‘No, change my income’ now goes to ‘Which currency are you paid in?’ first, then ‘What is your gross annual income?’, so customers can correct a wrong currency as well as the amount. A new currency clears the amount. Continue on the income page runs the check again |

## What changed in V7.4 (1 December)

| Change | V7.4 |
|---|---|
| **Income check runs after the income page** (R-07, D-21) | Continue on ‘What is your gross annual income?’ → Checking your answers → outcome. **Fail:** Is your gross annual income correct? (‘You’ve told us your gross annual income is AUD 6,500 a year.’) → You need to upload evidence → upload → Check your answers → Accept and submit → Thanks, you’re done. **Pass:** Check your answers → Accept and submit → Thanks, you’re done. Check your answers is shown once, at the end, on every route |

## What changed in V7.3 (1 December)

| Change | V7.3 |
|---|---|
| **One final page on every route** (D-02) | Every route – No Evidence and upload evidence – now ends on the current ‘Thanks, you’re done’ page, word for word (‘What happens next?’, the 4 paragraphs and the feedback link), plus ‘You must tell us straight away if your job, income or the country you live in changes.’ added back. The No Evidence ‘Details submitted’ page is removed. **This page is fixed by the team: do not change it.** A test checks the wording |

## What changed in V7.2 (1 December)

| Change | V7.2 |
|---|---|
| **Part time and irregular hours confirm their income** (R-05, R-09, D-20) | After ‘Accept and submit’ they see ‘Is your gross annual income correct?’ once – the same page as the full-time failed check – so SLC captures whether they confirm or change the amount. No income check: Yes → upload evidence; No → change income → Check your answers → Accept and submit → upload evidence. The record saves `incomeConfirmed` (yes / no), `firstIncome` and `incomeChanged` |

## What changed in V7.1 (1 December)

| Change | V7.1 |
|---|---|
| **Job title for part time and irregular hours** (R-05, D-13, Q-12 resolved) | ‘What is your job title?’ is asked for every type of job again, so the job title and its ISCO-08 code are captured for everyone. Part time and irregular hours stay on the upload evidence route with no income check. Job title row shown on Check your answers and saved in the record |

## What changed in V7 (1 December)

| Change | V7 |
|---|---|
| **Income question** (D-16) | ‘What is your gross annual income?’ – ‘This is the total amount you earn from this job in a year, before anything is taken off, such as tax or pension.’ + ‘Do not take off any tax, pension or social security payments.’ Label ‘Gross annual income’; no example in the hint. Same wording on Check your answers, errors and the upload evidence page |
| **Industry question** (D-17) | Hint: ‘Choose the closest match. If you cannot find your industry, choose ‘Other’.’ ‘Other’ is always last and always shown, even with no match |
| **Interruption page** (R-09, D-18) | After a first failed income check: ‘Is your gross annual income correct?’ – ‘You entered [amount] a year.’ – Yes, this is correct / No, change my income. GOV.UK Interruption pages pattern; needs GOV.UK Frontend v6.4.0+ (Q-15) |
| **Recap before submitting** (R-11, D-19) | Upload evidence route: upload evidence → Check your answers recap with ‘Your evidence’ → Accept and submit → Thanks, you’re done. Customers stay on this route once sent to it |
| Open | Q-14 (checkbox on the recap; holding files before submission), Q-15 (Frontend version), P-19 (files held before submission) |

## What changed in V6 (30 November) – R1 flow

| Change | V6 |
|---|---|
| **‘Submit’ at the final step on every route** (D-01, D-02) | ‘Check your answers before submitting your details’, ‘Now submit your details’, ‘By submitting your details…’, **Accept and submit**, **Details submitted**, and ‘Before you submit your details’ on the second-chance page. URL `/details-submitted` |
| **Part time and irregular hours** (R-05, D-13) | Now stay in the experiment on the **upload evidence route**: no income check (V7.1: job title asked again). Same remaining questions, then submit and upload evidence |
| **Country-specific income check** (R-07, R-10, D-14) | Country → job title in that country’s data set → income range. Income is converted to the country’s currency. A title with no row for the country goes to the upload evidence route |
| **Capture and save** (D-15, P-17) | A record of every submitted application is saved on both routes (`record()`) |
| **Tracking** (D-15, P-18) | Changes made from Check your answers are counted for the session and saved with the record |
| **New questions** | Q-10 (more than one job / other countries to the evidence route?), Q-11 (not started yet), Q-12 (job title for part time?), Q-13 (country income data source) |
| **Tests** | 9 new tests (48 in total). Preview route walk: 15 routes, 470 screens and error states at 1280px and 320px, no problems |

## What changed in V5 (29 November)

| Change | V5 |
|---|---|
| **Second chance on the income check** (R-09, D-11) | The income check now runs when the customer selects ‘Accept and send’. A first failed check shows a new page, **‘Check your annual income’**, with no warning and no mention of evidence. ‘Yes, this is correct’ → upload evidence route. ‘No, I need to change it’ → income page → Check your answers → ‘Accept and send’ → checked again: pass = Details sent, fail = upload evidence route. One chance per application. Nothing is sent until the final outcome |
| **‘Checking your answers’** | Moved from after the income page to after ‘Accept and send’. Still shown on both routes |
| **ISCO-08 codes** (D-12, Q-08) | Every job title in the list carries an ISCO-08 unit group and major group, stored with the answer. 16 broad titles have a best-match code to confirm. Live recommendation: ESCO for job titles, ILOSTAT for earnings – check the detail level available first |
| **New questions** | Q-08 (ISCO-08 detail level), Q-09 (what counts as the same application; large income changes), P-15 (keeping the first income figure), P-16 (occupation codes) |
| **Tests** | 13 new tests (39 in total), including the full second-chance journey through the routes |

## What changed in V4 (from the review)

| Review action | V4 |
|---|---|
| Prototype Kit as source of truth, official components | Done. Kit app is the source of truth; the single-file version is labelled preview only |
| Unique GOV.UK-format page titles; errors start `Error:` | Done. Every page has its own `<title>` in the format `Question – Update your employment details – GOV.UK`. Fixed 4 pages that would have shown `Error: Error:` |
| Confirmation panel says what happened | Done on the new route: **Details sent**. The upload evidence route keeps today’s ‘Thanks, you’re done’ page on purpose (as-is) |
| `Accept and send` | Done, with ‘send’ in the heading, section heading and declaration. Reverses a 24 November board choice – **SLC to confirm** (D-01) |
| `job` vs `employment` | Done: ‘job’ on every new page. **SLC to confirm** (D-03) |
| Accessible autocomplete | Done in the kit: GOV.UK `accessible-autocomplete` package replaces the hand-built combobox. Still needs manual testing |
| Header, footer, placeholder links | Official kit layout. Every placeholder link now goes to a ‘This page is not part of the prototype’ page with a way back |
| Error handling | Date errors highlight only the parts that are wrong. Error messages are linked to their fields. Every error state re-tested |
| Design notes hidden by default; customers cannot tell their route | Done. Design notes and as-is tags are off unless the team switches them on. ‘Checking your answers’ now shows on both routes. The prototype stop page no longer says why the customer stopped |
| Privacy / DPIA, routing rule owners, manual accessibility testing | Not things a prototype change can close. Questions, registers and test scripts are in this pack with owner fields to fill in |
