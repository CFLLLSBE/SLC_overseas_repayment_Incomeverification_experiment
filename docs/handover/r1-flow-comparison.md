# R1 flow compared with the prototype (V6)

Source: ‘SLC overseas repayment experiment 2.0 – Verification simplification flow R1’ (team board, 30 November 2026). This table shows how each step and sticky note in the flow is reflected in V6.

## Steps

| Flow step | Flow says | V6 prototype | Rule / decision |
|---|---|---|---|
| Live in UK or not? | UK → BAU | Same: current journey | R-01 |
| Employed? Self-employed? Not working? | Not working, self-employed → BAU | Same | R-02 |
| Log in → Update personal details → When did you leave the UK? → Which country do you live in? | As-is screens | Same | – |
| Country | Australia, USA, Canada, Germany, UAE → experiment. The rest → exclude from experiment | Same | R-03, Q-10 |
| Do you have more than ONE job? | Yes → exclude from experiment | Same: current journey. Purple sticky (take them to the upload evidence route instead) logged as a question | R-04, Q-10 |
| Employment type | Full time → job title. **Part time, irregular job → upload evidence route** | **Changed in V6:** part time and irregular hours go to the experiment’s upload evidence route, with no job title question | R-05, D-13 **V7.1:** part time and irregular hours are asked the job title too (data capture), with no income check |
| What is your job title? | Type + drop down, free text if nothing matches, based on an international standard | Already met (V4–V5); ISCO-08 codes from V5 | R-06, D-12 |
| Match job title in database | No → upload evidence route; Yes → No Evidence questions | Same | R-06 |
| External database – job title, income band (ILOSTAT, ISCO-08) | Map the job title to the data source table (job title, salary) | **New in V6:** illustrative country income data set, one row per country and job title with ISCO-08 code and annual range | R-10, D-14 |
| Which industry → Who do you work for → Have you started this job? → (When will you start / start date) → Currency → Annual income | Same on both routes | Same order on both routes | – |
| Income check | Country-specific: country → job title in the country data set → income range | **New in V6** | R-07, R-10 |
| Fail income check | One opportunity to change the answer, then check again; fail again → evidence | Same (V5): ‘Check your annual income’ after ‘Accept and submit’, no warning | R-09, D-11 |
| SLC own database – industry, job title, income, country (capture and save) | Saved from the upload evidence route | **New in V6:** saved for every submitted application, on both routes | D-15, P-17 |
| Check your answers before submitting your details | Change details → go back to the step; Confirm and submit | Same. Button: **Accept and submit** (V6) | D-01 |
| Tracking (orange sticky) | Count how many times users change details before submission (by session) | **New in V6:** `changeCount` → `changesBeforeSubmitting` | D-15, P-18 |
| You need to upload evidence → Thanks, you’re done → Feedback form | Upload evidence route | Same (as-is COCD and BAU pages) | D-04 |
| Thanks, you’re done (No Evidence route, ‘IAG changes’) | Shown on the No Evidence route | V6 panel says **Details submitted** (GOV.UK: say what happened). Team to confirm | D-02 |
| Alfresco → OPEX → CLASS caseworker review; RPA → CLASS; email to customers | Back-office | Not in the prototype – for the live build | Q-03, Q-06 |

## Orange sticky notes

| Sticky | Where | V6 |
|---|---|---|
| ‘Log in’ | Log in step | As-is login page (unchanged) |
| ‘type + drop down – people can see what pops up in the drop down list when they start typing – give me free text option if nothing matched from the drop down list’ | Job title | Met: suggestions as you type, full list on select, typed title accepted |
| ‘Drop down + indication of “type the title if you can’t find in the box”’ | Job title | Met: hint and no-match message |
| ‘based on international standard for the drop down list’ | Job title | Met: ISCO-08 code on every title |
| ‘Map the job title and the data source (tabel) job title, salary’ | External database | **New:** `app/data/country-income.json`; CSV in this pack |
| ‘Country specific dynamic income check – i.e. Country → Job title available in the country data set → Income range’ | Income check | **New:** `incomeRange()`, `plausibility()` |
| ‘Tracking: we can track down how many times users change and update details before submission (by session)’ | Check your answers | **New:** change counter saved with the record |

## Other notes on the board (not changed in V6)

- Yellow sticky: ‘Can Michael build an agent which scrapes industry job title and salary range for the 5 countries in scope and maps this to ISCO-08?’ and ‘give a qualitative analysis of the validity of the data sources’. This is the work that would replace the illustrative data set (Q-13).
- Purple sticky on ‘Enter start date’: ‘Do these need to be assessed differently?’ (Q-11).

## V7 – 1 December board

| Board | V7 |
|---|---|
| Fail the income check → ‘Is your Gross Annual Income correct? Recap what users enter, e.g. AUD 100. Yes, or No?’ | Done: GOV.UK interruption page ‘Is your gross annual income correct?’ – ‘You entered AUD 6,500 a year.’ – ‘Yes, this is correct’ / ‘No, change my income’ (D-18) |
| ‘One chance to correct from warning – then routed to evidence?’ | Done: shown once. No → change income → check again; fail again → evidence with no second interruption |
| ‘You need to upload evidence’ → ‘Accept and submit’ → acknowledgement | Done: upload evidence → upload → Check your answers recap with ‘Your evidence’ → Accept and submit → Thanks, you’re done (D-19, R-11) |
| New design notes: change link on each line item; checkbox to confirm before continuing | Change links: on the recap (every row, including the evidence). Checkbox: not added – GOV.UK says no form elements in an interruption panel, and the recap already has the ‘By submitting…’ declaration (Q-14) |
| Acknowledgement page: reminder of evidence to prepare, link to list of evidence, link to feedback | Feedback link: done. Evidence reminder: not added on the upload route – the customer has just uploaded it (see design note). To confirm with the team |
| Customer feedback after evidence upload (purple sticky) | Done: feedback link on ‘Thanks, you’re done’ |
