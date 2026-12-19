# SLC overseas repayment – No Evidence income verification experiment

## Business analysis note: pathway logic and differences from the current (BAU) service

| | |
|---|---|
| **Prototype version** | V8.3 (19 December 2026) |
| **Service name shown to customers** | Update your employment details |
| **Built from** | Team board “Verification simplification flow R3” (18 December 2026), the BAU “Check and confirm” screenshot (8 December 2026) and team decisions D-01 to D-35 |
| **Source of truth** | GOV.UK Prototype Kit app in the GitHub repository `CFLLLSBE/SLC_overseas_repayment_Incomeverification_experiment` |
| **Audience** | SLC business analysts, product owner, DevOps |
| **Status** | Research prototype. Income ranges, job titles, ISCO-08 codes and exchange rates are illustrative. It is not a live service and has not been assessed against the GDS Service Standard. |

---

## 1. Summary

The experiment tests whether employed overseas customers can declare their income **without uploading evidence up front**. An automated income check compares the declared gross annual income with an expected range for the customer’s **job title in their country**. Customers whose income is plausible submit without evidence. Everyone else is asked for evidence, using today’s upload screens.

**Who is in the experiment:** customers who live in **Australia, Canada, Germany, the United Arab Emirates or the United States**, are **employed** and have **one job**.

| Customer | What happens |
|---|---|
| Full time, one job | **Live:** randomised 50% Control (stays on BAU) and 50% Intervention (new journey with the income check). Of the Intervention customers who pass the check, 10% are picked at random to upload evidence (risk sample). |
| Part time or irregular hours, one job | New journey questions, then **always** upload evidence. No income check. Their answers are captured to build the data set. |
| Everyone else | Today’s BAU journey, unchanged. |

> **Prototype vs live.** So that every path can be checked and gives the same result each time, the prototype does **not** simulate the 50/50 randomisation or the 10% risk sample. In the prototype every full-time customer is Intervention and every pass goes to No Evidence. **Both rules must be built in the live service** (see section 6).

---

## 2. Today’s BAU journey (for comparison)

Order of screens in the current service for an overseas, employed customer. This order is taken from the as-is screens and the BAU “Check and confirm” screenshot. **BA to confirm the exact titles of the screens between “country” and “upload” against the live service.**

| # | BAU screen | What the customer does |
|---|---|---|
| 1 | Update your employment details (start page, with warning “You might be charged a higher interest rate if you do not update your details.”) | Start |
| 2 | Do you live in the UK? | Yes / No |
| 3 | What is your employment status? | Choose one of 3 options |
| 4 | To update your employment details | Told up front that evidence is needed (payslips for the last 3 months, or a signed contract dated within 6 months). Start now |
| 5 | Login | Email or CRN and password |
| 6 | Check and update your personal details | Review and update |
| 7 | You’ve told us that you’re… | Confirm |
| 8 | When did you leave the UK? | Date |
| 9 | Country you are living in | Choose country |
| 10 | What currency do you get paid in? | Choose currency |
| 11 | Gross income | Enter amount |
| 12 | Upload evidence (COCD screens) | **Every customer uploads evidence** |
| 13 | **Check and confirm** | Rows: Resident in the UK, Employment status, Date you left the UK, Country you are living in, Currency you get paid in, Gross income, Evidence. Section “Submitting your details”: “By submitting these details you confirm that the information you have provided is true.” Warning text: “Any information found to be false may be regarded as fraudulent.” Button **Submit** |
| 14 | Thanks, you’re done | Confirmation. Evidence is reviewed by a caseworker |

**BAU in one line:** a few questions → upload evidence for everyone → check and confirm → submit → caseworker reviews the evidence.

---

## 3. Entry and eligibility logic (all customers)

The first 8 screens stay as they are in BAU, in the same order. **Login stays in its BAU position.** Then 3 new routing questions decide who joins the experiment.

| Step | Screen | Rule | Result | `experiment_condition` |
|---|---|---|---|---|
| E1 | Do you live in the UK? (as-is) | Yes | BAU | not tagged (before login) |
| E2 | What is your employment status? (as-is) | Not “Employed (including parental leave)” | BAU | not tagged |
| E3 | Start, Login, personal details, “You’ve told us”, When did you leave the UK? (as-is) | – | Continue | – |
| E4 | **Which country do you live in?** (new) | Not one of the 5 countries | BAU | **Excluded** |
| E5 | **Do you have more than one job?** (new) | Yes | BAU | **Excluded** |
| E6 | **What type of job do you have?** (new) | Full time | **Live:** random 50% → BAU / 50% → income verification pathway. **Prototype:** always the income verification pathway | **Control** / **Intervention** |
| E6 | | Part time or Irregular hours | Data capture pathway (always upload evidence) | **Intervention** |

- Options on “What type of job do you have?”: **Full time** (“You usually work 35 hours or more a week”), **Part time** (“You usually work fewer than 35 hours a week”), **Irregular hours** (“Your hours change from week to week, or you only work when you’re needed. For example, casual, zero-hours, seasonal or agency work”).
- Randomisation happens **once per application**, when a full-time answer is first given. Customers are **never told** which group they are in.
- In the prototype, anyone routed to BAU sees a developer-only page, **“End of the prototype”**: “This is the end of the prototype. In the live service, the customer is routed back to the current (BAU) journey to update their employment details.” Live customers never see this page.

---

## 4. The new questions (every Intervention customer)

Every Intervention customer answers the same questions in the same order, whatever their type of job:

| # | Screen | Interaction | Purpose |
|---|---|---|---|
| Q1 | **Which industry does your employer work in?** | Autocomplete list. Hint: “This is what your employer does, not your job. If you work through an agency, choose the industry of the place where you work. If you cannot find it, choose ‘Other’.” | Employer’s sector, for analysis (asked **before** the job title) |
| Q2 | **What is your job title?** | Autocomplete list **plus free text** if the title is not listed | Matched to an ISCO-08 code and the country income data |
| Q3 | **Who do you work for?** | “A company or organisation” (shows a name field) or “A private individual” (for example a nanny, carer, cleaner or driver – no name asked) | Data capture and a later guardrail |
| Q4 | **Have you started this job?** | Yes / No | Supports future jobs |
| Q4a | **When will you start this job?** (only if No) | Date, from today to 12 months ahead | The income question then asks what they **expect** to earn |
| Q5 | **Which currency are you paid in?** | Autocomplete list, nothing preselected (so the country is not hinted) | |
| Q6 | **What is your gross annual income?** | Amount, with guidance on what to include (salary, overtime, commission, bonuses, allowances, 13th/14th month pay). “Do not take off any tax, pension or social security payments.” | **Continue runs the income check**. V8.3: ‘50.000’, ‘50,000’ and ‘50 000’ all mean fifty thousand; ‘3500,50’ and ‘3500.50’ both mean 3500.50 (D-31) |
| – | **Checking your answers…** | Holding page shown to **everyone** | Hides which pathway the customer is on |

---

## 5. Pathways in detail

Each pathway lists the screens after Q6 (the income page), the decision behind it and the tags saved when the customer selects **Accept and submit**.

Tags: `experiment_condition` / `routing_decision` / `risk_sampled`, plus `evidenceReason` on the upload evidence route.

### P1 – Full time, income check passes → No Evidence

| | |
|---|---|
| **Who** | Full time; job title is in the list **and** in that country’s income data; income within the tolerance (section 6) |
| **Screens** | Income → Checking your answers → **Check your answers before submitting your details** → Accept and submit → **Thanks, you’re done** |
| **Evidence** | **None** |
| **Tags** | Intervention / **Accept** / **FALSE** |
| **Downstream** | RPA → CLASS → email to customer |
| **Prototype test** | Australia → No → Full time → IT, software and telecoms → Software developer → any employer → Yes → Australian dollars → 150000 |

### P2 – Full time, passes but picked for the 10% risk sample (live only)

| | |
|---|---|
| **Who** | As P1, picked at random (10% of passes, decided once per application) |
| **Screens** | Income → Checking your answers → **You need to upload evidence** → Upload your supporting evidence → Check your answers (with “Your evidence”) → Accept and submit → Thanks, you’re done |
| **Evidence** | Yes. Same page as every other evidence reason, so customers cannot tell why |
| **Tags** | Intervention / **Accept** / **TRUE**; `evidenceReason` = `risk-sampled` |
| **Downstream** | Alfresco → OPEX → CLASS caseworker review → email |
| **Prototype** | **Not simulated** |

### P3 – Full time, check fails, customer says the income is correct

| | |
|---|---|
| **Who** | Full time; income outside the tolerance on the first check |
| **Screens** | Income → Checking your answers → **Is your gross annual income correct?** (interruption page: “You’ve told us your gross annual income is AUD 6,500 a year.”) → **Yes, this is correct** → You need to upload evidence → Upload → Check your answers (with evidence) → Accept and submit → Thanks, you’re done |
| **Tags** | Intervention / **Evidence** / null; `evidenceReason` = `income-check-failed-customer-confirmed` |
| **Prototype test** | As P1 with 6500 |

### P4 – Full time, check fails, customer corrects the income and the new check passes

| | |
|---|---|
| **Screens** | … → Is your gross annual income correct? → **No, change my income** → **Which currency are you paid in?** (in case the currency was wrong) → **What is your gross annual income?** → Checking your answers → Check your answers → Accept and submit → Thanks, you’re done |
| **Rule** | **One chance only** per application. If they change the currency, the amount is cleared and must be entered again. If the currency stays the same, the amount is kept. In live, a corrected pass is also subject to the 10% risk sample |
| **Tags** | Intervention / **Accept** / FALSE (or TRUE if sampled in live). The first income and whether it changed are saved |

### P5 – Full time, check fails, customer corrects the income and the new check fails again

| | |
|---|---|
| **Screens** | … → No, change my income → currency → income → Checking your answers → **You need to upload evidence** (no second interruption) → Upload → Check your answers (with evidence) → Accept and submit → Thanks, you’re done |
| **Tags** | Intervention / **Evidence** / null; `evidenceReason` = `income-check-failed-after-change` |

### P6 – Full time, job title typed in and not in the list

| | |
|---|---|
| **Screens** | Income → Checking your answers → **You need to upload evidence** → Upload → Check your answers (with evidence) → Accept and submit → Thanks, you’re done |
| **Rule** | No income check is possible. No interruption page |
| **Tags** | Intervention / **Evidence** / null; `evidenceReason` = `job-title-not-in-list` |
| **Prototype test** | Full time → any industry → type “Underwater welder” |

### P7 – Full time, job title in the list but no income data for that country

| | |
|---|---|
| **Screens** | As P6 |
| **Tags** | Intervention / **Evidence** / null; `evidenceReason` = `job-title-not-in-country-data` |
| **Prototype test** | United Arab Emirates → No → Full time → any industry → Au pair |

### P8 – Part time (data capture)

| | |
|---|---|
| **Screens** | Industry → job title → who do you work for → started? → currency → income → Checking your answers → **You need to upload evidence** → Upload → Check your answers (with evidence) → Accept and submit → Thanks, you’re done |
| **Rule** | **No income check and no interruption page.** The job title and its ISCO-08 code are saved to build the data set |
| **Tags** | Intervention / **Evidence** / null; `evidenceReason` = `part-time` |

### P9 – Irregular hours (data capture)

Same as P8. `evidenceReason` = `irregular-hours`.

### P10 – Not started the job yet (applies to P1 to P9)

Adds **When will you start this job?** after “Have you started this job?”. The income question asks what they expect to earn. Open question: can RPA hold the CLASS decision until after the start date (Christine to check)?

### P13 – Job title or type of job changed on Check your answers (V8.3, any pathway before submit)

If the customer selects **Change** next to **Job title** or **Type of job** on Check your answers and gives a **different** answer, they do not go straight back. They go through every question after the one they changed, with their answers already filled in:

- job title changed: Who do you work for? → Have you started this job? → (When will you start?) → Which currency? → What is your gross annual income? → Checking your answers
- type of job changed: Which industry does your employer work in? → What is your job title? → then as above

Then **You need to upload evidence** → upload → Check your answers (recap, with “Your evidence”) → **Accept and submit** → Thanks, you’re done. The income check does not run again and there is no interruption page. A customer who had already uploaded evidence uploads again. If the answer is the same (case and spaces ignored), they go straight back to Check your answers and their route does not change. Changes to any other answer work as before (back to Check your answers; a change of income on the No Evidence route runs the check again). Tags: Intervention / **Evidence** / null. `evidenceReason` job-title-changed-at-check-answers or type-of-job-changed-at-check-answers (customers already on the evidence route keep their first reason); `changedAtCheckAnswers` job-title or type-of-job (rule R-14, D-32).

### P11 – Full time, randomised to Control (live only)

Goes back to the BAU journey straight after “What type of job do you have?”. In BAU the next screen is “What currency do you get paid in?”. Tags: **Control** / null / null. **Not simulated in the prototype.**

### P12 – Excluded (BAU)

Lives in the UK, not employed, lives outside the 5 countries, or has more than one job → BAU. Tags: **Excluded** (or not tagged if before login). Prototype shows “End of the prototype”.

### Pathway summary

| # | Pathway | Evidence? | Interruption page? | `routing_decision` | `risk_sampled` | `evidenceReason` |
|---|---|---|---|---|---|---|
| P1 | Full time, pass | No | No | Accept | FALSE | – |
| P2 | Full time, pass, sampled (live) | Yes | No | Accept | TRUE | risk-sampled |
| P3 | Full time, fail, “Yes” | Yes | Yes | Evidence | null | income-check-failed-customer-confirmed |
| P4 | Full time, fail, “No”, pass | No (Yes if sampled) | Yes | Accept | FALSE / TRUE | – |
| P5 | Full time, fail, “No”, fail | Yes | Yes (once) | Evidence | null | income-check-failed-after-change |
| P6 | Job title not in list | Yes | No | Evidence | null | job-title-not-in-list |
| P7 | No country data for title | Yes | No | Evidence | null | job-title-not-in-country-data |
| P8 | Part time | Yes | No | Evidence | null | part-time |
| P9 | Irregular hours | Yes | No | Evidence | null | irregular-hours |
| P13 | Job title / type of job changed on Check your answers (V8.3) | Yes | No | Evidence | null | job-title- / type-of-job-changed-at-check-answers |
| P11 | Control (live) | BAU | BAU | null | null | – |
| P12 | Excluded | BAU | BAU | null | null | – |

Every Intervention pathway ends on the same **Thanks, you’re done** page, word for word as BAU, including “You must tell us straight away if your job, income or the country you live in changes.”

---

## 6. Verification rules (rules engine)

| Rule | Logic | Owner to confirm |
|---|---|---|
| R-03 Country | Only Australia, Canada, Germany, United Arab Emirates and United States join the experiment. V8.3: other names such as USA, America, UAE, Dubai and Deutschland are recognised and saved as the list name (D-34) | SLC experiment owner |
| R-04 One job | “More than one job” = Yes → BAU | SLC experiment owner |
| R-12 Randomisation (live) | Full time only, 50% Control / 50% Intervention, once per application. Must be **server-side and auditable**. Does a returning customer keep the same group? (Q-17) | SLC data / DevOps |
| R-06 Job title | Matched to a list; each title has an ISCO-08 code. Free text allowed; no match → upload evidence | SLC data owner |
| R-10 Country data | Title must have an income range for the customer’s country; if not → upload evidence | SLC data owner |
| R-07 Income check | Declared income converted to the country’s currency. **Fails if below 0.5 × the low end or above 2.5 × the high end** of the range for that title and country. These tolerances are illustrative | SLC risk / data science |
| R-09 One chance | First fail → interruption page, once per application. Held on the server against the application (what counts as “the same application” is open – Q-09) | SLC experiment owner / risk |
| R-13 Risk sample (live) | 10% of passes, decided once, sent to upload evidence on the same page as everyone else | SLC risk |
| R-14 Change on Check your answers (V8.3) | A different job title or type of job → every question after it → upload evidence → recap → submit. No new check | SLC experiment owner |
| R-11 Stay on evidence route | Once on the upload evidence route, the customer stays on it. Changes on the final Check your answers do **not** re-run the check | – |
| Timing | The check runs on **Continue on the income page**, not on submit. Nothing is submitted until **Accept and submit** | – |

---

## 7. Design changes vs BAU – differences in user interaction

### 7.1 Screen by screen

| BAU screen | Experiment | Difference in user interaction |
|---|---|---|
| Start page | Unchanged | – |
| Do you live in the UK? | Unchanged | Now also routes: Yes → BAU |
| What is your employment status? | Unchanged | Now also routes: only Employed continues |
| To update your employment details (evidence list) | Unchanged | Still shown to everyone before Login, although No Evidence customers will not need evidence in the end |
| Login, personal details, You’ve told us, When did you leave the UK? | Unchanged, same position | – |
| Country you are living in | **Which country do you live in?** | Autocomplete. Also decides whether the customer joins the experiment |
| – | **Do you have more than one job?** (new) | Extra question. Yes → BAU |
| – | **What type of job do you have?** (new) | Extra question with hours defined in the hints. Decides the pathway |
| – | **Which industry does your employer work in?** (new) | Extra question. Asks about the employer, not the customer’s job |
| – | **What is your job title?** (new) | Extra question. Pick from a list or type freely |
| – | **Who do you work for?** (new) | Extra question. Name only for companies |
| – | **Have you started this job? / When will you start?** (new) | Supports customers starting a new job |
| What currency do you get paid in? | **Which currency are you paid in?** | Own page, nothing preselected, help for people paid in more than one currency |
| Gross income | **What is your gross annual income?** | Clear definition of gross and what to include. **Continue triggers the automated check** |
| – | **Checking your answers…** (new) | Short holding page; same for everyone |
| – | **Is your gross annual income correct?** (new, full time only, first fail) | **New chance to correct** before evidence is asked for. Yes → evidence; No → currency → income |
| Upload evidence (COCD) | **You need to upload evidence** + **Upload your supporting evidence** (as-is COCD) | Only shown to customers who need it (fail, sample, no data, part time, irregular hours). Shown **after** the questions, not promised as a certainty at the start. Wording now says “gross annual income (before anything is taken off, such as tax or pension)”. Continue goes to Check your answers |
| Check and confirm | **Check your answers before submitting your details** | See 7.2 |
| Thanks, you’re done | Unchanged, word for word | Same page on every pathway |
| – | Feedback (new) | Short rating, optional comment, research opt-in |

### 7.2 Check your answers vs BAU “Check and confirm”

| Element | BAU “Check and confirm” | Experiment (V8.2, every pathway) |
|---|---|---|
| Page heading | Check and confirm | Check your answers before submitting your details |
| Rows | One list: Resident in the UK, Employment status, Date you left the UK, Country, Currency, Gross income, Evidence | Grouped: **Your circumstances** (live in UK, employment status, date left), **Your work and income** (country, more than one job, type of job, employer’s industry, job title, who you work for, started, start date, gross annual income, currency), **Your evidence** (upload pathways only) |
| Change links | Yes | Yes. Each goes back to the question, then returns here. Changes are counted |
| Section heading | Submitting your details | Now submit your details |
| Declaration | “By submitting these details you confirm that the information you have provided is true.” | “By submitting your details you confirm that, **to the best of your knowledge**, the information you’ve given is correct and complete.” |
| Warning | Warning text: “Any information found to be false may be regarded as fraudulent.” | **Same warning, word for word, same style (“!” icon, bold)** – D-29 |
| Button | Submit | **Accept and submit** (D-01) |
| When shown | Once, after upload | Once at the end of every pathway. On upload pathways it comes **after** the upload, as the final recap |

### 7.3 The main interaction differences

1. **No evidence for most full-time customers.** In BAU everyone uploads. In the experiment, full-time customers whose income is plausible submit without evidence.
2. **More questions, less effort.** Customers answer about 8 extra short questions (jobs, type, industry, job title, employer, start date) instead of finding and uploading documents.
3. **Instant, invisible check.** The check runs on Continue on the income page. Customers are never told an income check exists, which pathway they are on or why evidence is asked for.
4. **A chance to fix mistakes.** A failed check gives one chance to correct the currency and the amount before evidence is asked for. BAU has no equivalent.
5. **Evidence asked later and only when needed.** BAU says evidence is needed before login. The experiment asks for it only after the questions, and only on evidence pathways.
6. **Same ending for everyone.** Same Check your answers declaration and fraud warning, same **Accept and submit** button and same **Thanks, you’re done** page on every pathway, so pathways look identical to customers.
7. **Structured data on every case.** The experiment saves a structured record for every application (section 8). BAU holds answers and documents only.

---

## 8. Data saved with every case (on Accept and submit)

| Field | Values / notes |
|---|---|
| `experiment_condition` | Excluded / Control / Intervention |
| `routing_decision` | Accept / Evidence / null |
| `risk_sampled` | TRUE / FALSE / null (only set when the check passed) |
| `route` | no-evidence / upload-evidence |
| `evidenceReason` | See pathway summary |
| `country`, `typeOfJob`, `industry`, `jobTitle`, `jobTitleInList`, `isco08` | Answers and the matched ISCO-08 code |
| `annualIncome`, `currency`, `incomeRangeUsed` | Declared income and the range it was checked against |
| `secondChanceShown`, `incomeConfirmed`, `firstIncome` | Whether the interruption page was shown, the answer, and the first amount and currency |
| `changesBeforeSubmitting` | Number of changes made from Check your answers |
| `changedAtCheckAnswers` | V8.3: job-title / type-of-job if that answer was changed on Check your answers (customer then uploaded evidence), otherwise null |

Logs and analytics must not contain income, job titles, employer names or free text.

---

## 9. Downstream systems (from the R3 board)

| Pathway | Flow |
|---|---|
| No Evidence (P1, P4 pass) | RPA → CLASS → email to customer |
| Upload evidence (P2, P3, P5–P9) | Alfresco → OPEX → CLASS caseworker review → email |
| Control / Excluded | BAU, unchanged |

---

## 10. Open questions for SLC

| Ref | Question | Owner |
|---|---|---|
| Q-01 | Is the employer’s industry question needed, or is the job title enough? | Experiment owner |
| Q-09 | What counts as “the same application” for the one-chance rule? | Experiment owner |
| Q-14 | Is the declaration enough, or is a confirmation checkbox needed? | Policy |
| Q-16 | Board: “One chance to correct from warning – then routed to evidence?” – confirm the current rule | Experiment owner |
| Q-17 | Live randomisation: server-side, auditable; does a returning customer keep the same group? | Data / DevOps |
| Q-18 | Board “IAG changes” near the No Evidence final page – the final page is fixed; confirm whether any change is wanted | Experiment owner |
| Q-19 | Board says “Confirm and submit”; prototype uses “Accept and submit” | Experiment owner |
| – | Can RPA hold the CLASS decision until after a future start date? (Christine to check) | Operations |
| – | Real income data source, tolerances and ISCO-08 mapping (16 codes to confirm) | Data / risk |
| – | DPIA: data minimisation, retention, use of `firstIncome` | DPO |

---

## 11. Where to find more

In the GitHub repository:

- `docs/experiment-brief/` – flow and scenarios, screen design and rationale (with screenshots), as-is vs new, components, rules engine, cohort and countries
- `docs/handover/` – build notes, fields and validation, routing rules, decision log, definition of done
- `docs/single-file-preview.html` – click-through preview, no install needed (use “Show design notes” to see the reasons behind each screen)
