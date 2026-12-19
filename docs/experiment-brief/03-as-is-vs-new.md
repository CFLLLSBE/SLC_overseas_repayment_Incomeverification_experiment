# 3. As-is and new: what changes in the experiment

## 3.1 Screen by screen

| # | Screen | As-is or new | What is different from today’s service |
|---|---|---|---|
| 1 | Update your employment details (start) | As-is | – |
| 2 | Do you live in the UK? | As-is | Used as a filter: Yes → current journey |
| 3 | What is your employment status? | As-is | Used as a filter: only “Employed (including parental leave)” carries on. Label shortened from “including all types of parental leave” |
| 4 | To update your employment details | As-is | – |
| 5 | Login | As-is | – |
| 6 | Check and update your personal details | As-is | – |
| 7 | You’ve told us that you’re | As-is | – |
| 8 | When did you leave the UK? | As-is | – |
| 9 | Which country do you live in? | **New** | Routing: 5 experiment countries only |
| 10 | Do you have more than one job? | **New** | Routing: Yes → current journey |
| 11 | What type of job do you have? | **New** | Full time randomised 50% Control (BAU) / 50% Intervention (live only – not simulated in the prototype); part time and irregular hours → upload evidence route |
| 12 | Which industry does your employer work in? | **New** | Employer’s industry (V8 wording), asked before the job title |
| 13 | What is your job title? | **New** | List + free text; matched to the country database (full time); ISCO-08 code stored |
| 14 | Who do you work for? | **New** | Data capture, guardrail |
| 15–16 | Have you started this job? / When will you start? | **New** | Future jobs |
| 17 | Which currency are you paid in? | **New** | Own page, no preselection |
| 18 | What is your gross annual income? | **New** | Continue runs the income check |
| 19 | Checking your answers | **New** | Same page on every route |
| 20 | Is your gross annual income correct? | **New** | Interruption page, one second chance (full time only) |
| 21 | You need to upload evidence | As-is (COCD) | Income wording updated to “gross annual income (before anything is taken off, such as tax or pension)”. Reached **before** submitting |
| 22 | Upload your supporting evidence | As-is (COCD) | Continue goes to Check your answers, not the end |
| 23 | Check your answers before submitting your details | **New** | Shown once, at the end, on every route; “Your evidence” section on the upload route; no instant repayment calculation; ends with “to the best of your knowledge” declaration + BAU fraud warning text (V8.2) |
| 24 | Thanks, you’re done | As-is (BAU) | Now the final page on **every** route, word for word, including “You must tell us straight away…” |
| 25–26 | Feedback / Thank you for your feedback | **New** | Short feedback with research opt-in |

## 3.2 Process: today vs experiment

| | Today (as-is) | Experiment (new) |
|---|---|---|
| Evidence | Every customer uploads evidence (payslips or contract) | **No evidence up front** if the income check passes (90%). Evidence for the 10% risk sample, those who fail, part time, irregular hours, or no data to check against |
| Comparison | – | Full time randomised 50/50: Control stays on today’s journey, so results can be compared |
| How income is assessed | Caseworker reviews uploaded documents | **Automated income check** against job title + country income data, then a 10% risk sample |
| Questions about work | Minimal | Country, number of jobs, type of job, job title, industry, employer, start date, currency, gross annual income |
| Correcting mistakes | – | One chance to correct the income (interruption page) before any evidence is asked for |
| Warning messages | “Any information found to be false may be regarded as fraudulent.” on Check and confirm | **Same BAU fraud warning** on Check your answers (V8.2), after the “to the best of your knowledge” declaration. No other warnings (for example on the income check) – tests the “based on trust” assumption |
| Order on the evidence route | Answers, then upload | Answers → upload → check everything → submit |
| Final page | “Thanks, you’re done” | Same page, every route |
| Data captured | Answers + documents | Structured record of every application (experiment_condition, routing_decision, risk_sampled, route, reason, job code, income, change count) for learning |
| Who is included | Everyone | 5 countries, employed, one job (see [06-cohort-and-countries.md](06-cohort-and-countries.md)). Everyone else stays in the current journey |

## 3.3 Not changing

- Confirmation email (stays as today).
- COCD upload screens (except the one wording line).
- Current journey for everyone outside the cohort.
- Final “Thanks, you’re done” page wording.
