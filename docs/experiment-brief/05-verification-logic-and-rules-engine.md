# 5. Verification logic and rules engine

> Every number in this document (income ranges, tolerances, exchange rates) is **illustrative**. The rules are **service and policy decisions**; each needs a named owner, evidence and a change process before go-live (see `docs/handover/routing-rules.md`).

## 5.1 Two stages

1. **Eligibility rules (front of the journey)** decide who enters the experiment.
2. **Verification rules (back end, on Continue on the income page)** decide whether the customer needs to upload evidence.

## 5.2 Eligibility and allocation – applied in order

| ID | Asked on | Rule | Outcome | experiment_condition |
|---|---|---|---|---|
| R-01 | Do you live in the UK? | Yes | BAU | not tagged (before login) |
| R-02 | What is your employment status? | Not “Employed (including parental leave)” | BAU | not tagged (before login) |
| R-03 | Which country do you live in? | Not Australia, Canada, Germany, United Arab Emirates, United States | BAU | Excluded |
| R-04 | Do you have more than one job? | Yes | BAU | Excluded |
| R-12 | What type of job do you have? | **Full time: randomised 50/50**, once per application | 50% BAU / 50% income verification route | Control / Intervention |
| R-05 | What type of job do you have? | Part time or irregular hours | Upload evidence route (data capture) | Intervention |

Customers are never told which journey or group they are in.

## 5.3 Verification rules – the decision

Runs when the customer selects **Continue on “What is your gross annual income?”**, behind “Checking your answers”.

```text
function outcome(application):
    if typeOfJob in (part time, irregular hours):               # R-05 – no income check, no interruption
        return EVIDENCE
    if jobTitle not in job-title list:                           # R-06
        return EVIDENCE
    range = incomeData[country][isco08(jobTitle)]
    if range is missing:                                         # R-10
        return EVIDENCE
    income = convert(annualIncome, from=currency, to=range.currency)
    if 0.5 × range.low <= income <= 2.5 × range.high:            # R-07 pass (illustrative tolerance)
        if riskSampled is unset: riskSampled = random() < 0.10   # R-13 – once per application
        return SAMPLED if riskSampled else NO_EVIDENCE           # R-08
    return CONFIRM_INCOME if not secondChanceUsed else EVIDENCE  # R-09 one chance
```

| Outcome | Next page | routing_decision | risk_sampled | Side effects |
|---|---|---|---|---|
| `NO_EVIDENCE` | Check your answers → Accept and submit → Thanks, you’re done | Accept | FALSE | – |
| `SAMPLED` | You need to upload evidence → upload → Check your answers → submit | Accept | TRUE | `evidenceRoute = true`, reason `risk-sampled` |
| `CONFIRM_INCOME` | Is your gross annual income correct? | (not yet set) | null | `secondChanceUsed = true`; `firstIncome = {amount, currency}` |
| `EVIDENCE` | You need to upload evidence → upload → Check your answers → submit | Evidence | null | `evidenceRoute = true`; `evidenceReason` stored |

**Interruption answers (R-09, full time only)**
- **Yes, this is correct** → `confirmIncome = yes` → `EVIDENCE` (routing_decision Evidence).
- **No, change my income** → `confirmIncome = no` → currency page → income page → Continue → the decision runs again. A pass is subject to the 10% risk sample; a fail goes straight to `EVIDENCE`.

**Route lock (R-11):** once `evidenceRoute` is true the decision is not run again.

**Submit:** on “Accept and submit” create the reference number, compute `incomeChanged` and save the record with the three tags (§5.6). The upload evidence route requires an uploaded file first.

## 5.4 Worked example (illustrative data)

Australia, full time, Software developer (ISCO-08 **2512**), range **AUD 64,500 – 194,000**.

| Income entered | Converted | Test | Result |
|---|---|---|---|
| AUD 6,500 | 6,500 | < 0.5 × 64,500 = 32,250 | Fail → interruption |
| AUD 150,000 | 150,000 | within 32,250 – 485,000 | Pass → No Evidence (90%) or risk sample (10%) |
| AUD 600,000 | 600,000 | > 2.5 × 194,000 = 485,000 | Fail → interruption |

Conversion: `income × rate[customer currency] ÷ rate[country currency]` (illustrative rates in `app/lib/data.js`).

## 5.5 Evidence reasons (stored, never shown)

| `evidenceReason` | When |
|---|---|
| `part-time` | Type of job = Part time |
| `irregular-hours` | Type of job = Irregular hours |
| `job-title-not-in-list` | Free-text title |
| `job-title-not-in-country-data` | Title in list, no row for the country (e.g. Au pair in Germany or UAE) |
| `income-check-failed-customer-confirmed` | Fail, then “Yes, this is correct” |
| `income-check-failed-after-change` | Fail, “No”, changed income fails again |
| `risk-sampled` | Passed, picked for the 10% risk sample (routing_decision Accept, risk_sampled TRUE) |

## 5.6 Record saved on every submission (both routes)

`experimentCondition`, `routingDecision`, `riskSampled`, `route`, `evidenceReason`, `country`, `typeOfJob`, `jobTitle`, `jobTitleInList`, `isco08`, `industry`, `annualIncome`, `currency`, `incomeRangeUsed {currency, low, high}`, `secondChanceShown`, `incomeConfirmed`, `firstIncome {amount, currency}`, `incomeChanged`, `changesBeforeSubmitting`.

## 5.7 Reference data the engine needs

| Data | Prototype | Live recommendation |
|---|---|---|
| Job-title list → ISCO-08 | 75 titles, 4-digit unit groups (16 to confirm) – `docs/handover/job-title-isco-08-mapping.md` | ESCO titles and alternative names mapped to ISCO-08 |
| Country income data | `app/data/country-income.json` (71–74 rows per country; annual gross, full time, local currency) | SLC-approved source per country (e.g. ILOSTAT, ABS, BLS, Statistics Canada, Destatis/Eurostat; UAE likely commercial), keyed by **country + ISCO-08** |
| Exchange rates | Fixed illustrative | Named source with refresh schedule |
| Tolerances | 0.5 × low, 2.5 × high | Set by SLC risk / data science (Q-05: range or median, risk tolerance) |

## 5.8 Building the rules engine for live

- **Rules and thresholds as versioned configuration, not code.** Store rule version and data-row version with each case so any outcome can be explained later.
- **Server-side state:** hold `secondChanceUsed`, `evidenceRoute` and `evidenceReason` against the application, so a new session cannot give another try (Q-09: what is “the same application”?).
- **Hold uploaded files** against the draft application until submission (Q-14, P-19).
- **Article 22 UK GDPR:** confirm whether the check is a solely automated decision with significant effect (P-03). Evidence is requested rather than a decision made, but this needs DPO sign-off.
- **Monitoring:** count customers routed each way by rule, country and job type; check fairness across groups.
- **Logs and analytics:** no income, job titles, employer names or free text.
- **Randomisation and risk sampling:** use a server-side, auditable random allocation (store the seed or allocation record). The prototype (V8.1) does not simulate either: every full-time customer is Intervention and every pass is No Evidence, so paths are repeatable. Build both in the live service.
- **Downstream (from the R3 board):** No Evidence cases go to RPA → CLASS → email to customer. Upload evidence cases go to Alfresco → OPEX → CLASS case worker review → email. Open: can RPA hold the CLASS decision until after a future job start date (Christine to check)?
