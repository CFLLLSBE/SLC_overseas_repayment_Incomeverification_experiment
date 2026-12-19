# 1. Flow logic and scenarios

**Version:** V8.2, 18 December 2026. Built from the team board *SLC overseas repayment experiment 2.0 – Verification simplification flow R3*.
**Service name shown to customers:** Update your employment details.

> Research prototype. Income data, job titles and exchange rates are illustrative. Customers are never told which route or group they are in, or that an income check runs.

> **V8.1 – prototype only:** the prototype does **not** simulate the 50/50 full-time randomisation or the 10% risk sample, so every path gives the same result each time and can be cross-checked. Every full-time customer goes to the experiment (Intervention) and every pass goes to No Evidence (risk_sampled FALSE). **Both must still be built in the live service** (R-12, R-13). Customers excluded from the experiment end on **“End of the prototype”**, which says they would be routed back to the current (BAU) journey.

## 1.1 The journey at a glance (live service design)

```text
AS-IS SCREENS (every customer – same order as today’s service)
Start ─► Do you live in the UK? ── Yes ─► BAU (excluded)
      ─► What is your employment status? ── Not working / Self-employed ─► BAU (excluded)
      ─► To update your employment details (Start now) ─► Login ─► Check and update your personal details
      ─► You’ve told us that you’re ─► When did you leave the UK?

NEW SCREENS
─► Which country do you live in?   ── not AU, CA, DE, UAE, US ─► BAU   [experiment_condition = Excluded]
─► Do you have more than one job?  ── Yes ─► BAU                        [experiment_condition = Excluded]
─► What type of job do you have?
     │
     ├─ FULL TIME ── randomisation: 50% ─► BAU (current journey)        [experiment_condition = Control]
     │               50% ─► INCOME VERIFICATION ROUTE                    [experiment_condition = Intervention]
     │
     │   Which industry does your employer work in? ─► What is your job title?
     │   ─► Who do you work for? ─► Have you started this job? (No ─► When will you start this job?)
     │   ─► Which currency are you paid in? ─► What is your gross annual income?
     │   ─► Checking your answers (back end: job title in country database? income check?)
     │        ├─ title not in country database ─► UPLOAD EVIDENCE                         [Evidence, null]
     │        ├─ PASS, 90% ─► Check your answers ─► Accept and submit ─► Thanks, you’re done [Accept, FALSE]
     │        ├─ PASS, 10% risk sample ─► UPLOAD EVIDENCE                                 [Accept, TRUE]
     │        └─ FAIL ─► Is your gross annual income correct?
     │              ├─ Yes, this is correct ─► UPLOAD EVIDENCE                            [Evidence, null]
     │              └─ No, change my income ─► currency ─► income ─► check again (one chance)
     │                    pass ─► as PASS above (incl. 10% sample) · fail ─► UPLOAD EVIDENCE
     │
     └─ PART TIME / IRREGULAR HOURS ─► UPLOAD EVIDENCE ROUTE (data capture) [Intervention, Evidence, null]
         Which industry does your employer work in? ─► What is your job title? ─► Who do you work for?
         ─► Have you started this job? (No ─► start date) ─► Currency ─► What is your gross annual income?
         ─► Checking your answers ─► UPLOAD EVIDENCE  (no income check, no interruption page)

UPLOAD EVIDENCE (every reason)
You need to upload evidence ─► Upload your supporting evidence ─► Check your answers (with “Your evidence”)
─► Accept and submit ─► Thanks, you’re done ─► feedback
```

Tags in brackets are `[routing_decision, risk_sampled]` for Intervention cases.

## 1.2 Scenarios – employed, one job, experiment country

| # | Customer | Pages after “What type of job do you have?” | Ends on | experiment_condition | routing_decision | risk_sampled | evidenceReason |
|---|---|---|---|---|---|---|---|
| S1 | Full time, randomised to **Control** *(live only – not simulated in the prototype)* | – | BAU (current journey) | Control | null | null | – |
| S2 | Full time, Intervention, title in country database, income passes, **not sampled** | industry → job title → employer → started → currency → income → checking → Check your answers | Thanks, you’re done | Intervention | Accept | FALSE | – |
| S3 | Full time, income passes, **in the 10% risk sample** *(live only – not simulated in the prototype)* | … → income → checking → upload evidence → upload → Check your answers | Thanks, you’re done | Intervention | Accept | TRUE | `risk-sampled` |
| S4 | Full time, first fail, “Yes, this is correct” | … → income → checking → interruption → upload evidence → upload → Check your answers | Thanks, you’re done | Intervention | Evidence | null | `income-check-failed-customer-confirmed` |
| S5 | Full time, first fail, “No”, corrected income passes | … → interruption → currency → income → checking → Check your answers (or upload, if sampled) | Thanks, you’re done | Intervention | Accept | FALSE / TRUE | – / `risk-sampled` |
| S6 | Full time, first fail, “No”, corrected income fails | … → interruption → currency → income → checking → upload evidence → upload → Check your answers | Thanks, you’re done | Intervention | Evidence | null | `income-check-failed-after-change` |
| S7 | Full time, job title typed in, not in the list | … → income → checking → upload evidence → upload → Check your answers | Thanks, you’re done | Intervention | Evidence | null | `job-title-not-in-list` |
| S8 | Full time, title in list but not in that country’s database (e.g. UAE + Au pair) | as S7 | Thanks, you’re done | Intervention | Evidence | null | `job-title-not-in-country-data` |
| S9 | **Part time** | industry → job title → employer → started → currency → income → checking → upload evidence → upload → Check your answers | Thanks, you’re done | Intervention | Evidence | null | `part-time` |
| S10 | **Irregular hours** | as S9 | Thanks, you’re done | Intervention | Evidence | null | `irregular-hours` |
| S11 | Has not started the job yet (any of S2–S10) | adds “When will you start this job?”; income asks what they **expect** to be paid | As above | As above | As above | As above | As above |

## 1.3 Scenarios – outside the cohort

| # | Customer | Where they stop | experiment_condition |
|---|---|---|---|
| X1 | Lives in the UK | BAU, before login | not tagged (no account yet) |
| X2 | Not working, or self-employed | BAU, before login | not tagged |
| X3 | Lives outside the 5 countries | BAU, after the country question | Excluded |
| X4 | More than one job | BAU, after “Do you have more than one job?” | Excluded |

## 1.4 Rules on every route

1. **Randomisation** is for full time only, once per application, at “What type of job do you have?”. Part time and irregular hours are always Intervention.
2. **Industry first, then job title**, for every type of job.
3. **The income check runs on Continue on the income page**, behind “Checking your answers” (same page for everyone).
4. **10% risk sample** of passes, decided once per application. Sampled customers see the same “You need to upload evidence” page as everyone else.
5. **One chance to correct** (interruption page), full time only. Held on the server against the application.
6. **Once on the upload evidence route, the customer stays on it.** Changes on the final Check your answers do not re-run the check.
7. **Nothing is submitted until “Accept and submit”.** Reference number, record and tags are saved then.
8. **Check your answers ends the same way on every route (V8.2):** “By submitting your details you confirm that, to the best of your knowledge, the information you’ve given is correct and complete.” then the BAU warning text “Any information found to be false may be regarded as fraudulent.” then **Accept and submit**. No other warning messages in the new screens. Same final page – “Thanks, you’re done” – on every route (fixed).
9. Changing currency clears the amount; choosing the same currency keeps it.

## 1.5 Try it in the prototype

Every scenario below gives the same result every time (V8.1: no randomisation or risk sample in the prototype). Use “Show design notes” in the footer to see why each page appears and the tags saved.

| Scenario | Answers |
|---|---|
| Pass | Australia → No → Full time → IT, software and telecoms → Software developer → any employer → Yes → Australian dollars → **150000** |
| Fail then interruption | as Pass with **6500** |
| No country data | United Arab Emirates → No → Full time → any industry → **Au pair** |
| Part time / irregular | any experiment country → No → **Part time** or **Irregular hours** |
| Excluded → End of the prototype | Canada → **Yes** (more than one job), or a country outside the five (for example Brazil) |
