# 6. Cohort and countries

Sources: *No Evidence Experiment – Cohort Sizing* workbook (v2, SLC management information May 2026) and *No Evidence Experiment – Cohort Options* deck (November 2026). Figures are from SLC’s May 2026 snapshot, all citizenships, and are **to be confirmed by SLC**.

## 6.1 Who we are testing with

| Filter | Included | Excluded | Why |
|---|---|---|---|
| Where they live | Overseas, in an experiment country | UK; other countries | Volume, income data and complexity per country |
| Citizenship | UK citizens living overseas | EU and international borrowers | Simpler journey; more likely to return; needs its own design |
| Intent | Want to comply (proxy: not in arrears) | Being traced, in enforcement, past wrong declaration | Tests trust with willing customers |
| Employment status | Employed by a company or person | Self-employed, freelance, contractors, not working | Self-employed income can only be checked against a tax return |
| Number of jobs | One job | More than one job | Journey handles one employer this round |
| Type of job | Full time: **randomised 50% Control (BAU) / 50% Intervention** (income check); part time and irregular hours: always Intervention (evidence route, data captured) | – | Full time is easiest to benchmark and gives a control group; part time and casual are where today’s process struggles most |
| Special circumstances | – | Parental leave, seafarers, PhD/research roles | Each needs its own questions |
| Data anomalies | – | “United Kingdom” recorded as overseas (12,497); no current assessment (11,465) | Records need fixing first |

**In the journey** only R-01 to R-04 are applied on screen (UK, employment status, country, one job). Citizenship, intent and special circumstances are applied **when selecting who to invite**, not in the journey.

**Target size:** about **5% of overseas customers** – 346,868 × 5% ≈ **17,343** customers.

## 6.2 Countries in the prototype

**Confirmed by the team (3 December 2026): the experiment countries are Australia, Canada, Germany, the United States and the United Arab Emirates.** No other country is in. The prototype routes exactly these 5 into the experiment (`EXPERIMENT_COUNTRIES` in `app/lib/data.js`).

| Country | Role | Overseas customers (May 2026) | Arrears | Calls per customer | Why it is in | Income data for the check | Currency |
|---|---|---|---|---|---|---|---|
| Australia | Core volume | 45,802 (≈13% of overseas) | 51% | 0.29 | Largest pool; working-holiday casual work clashes with the payslip rule | Australian Bureau of Statistics | AUD |
| United States | Core volume | ≈20,000 | 48% | 0.26 | Second largest; English-speaking; strong wage data | US Bureau of Labor Statistics | USD |
| Canada | Core volume | ≈13,000 | 43% | 0.31 | English-speaking; job titles similar to UK | Statistics Canada / Job Bank | CAD |
| Germany | Complexity | ≈14,000 | 40% (lowest in top 10) | 0.40 (high) | Compliant customers stuck in a manual process; German language; civil servants get no fresh payslip | Eurostat SES; Destatis | EUR |
| United Arab Emirates | Complexity | ≈11,000 | 65% (highest) | 0.33 | No income tax, so little evidence; allowances in pay; tests the intent filter hardest | Limited official data – likely commercial dataset | AED |

Not-in-arrears estimate across these 5 ≈ 52,500 before citizenship and employment filters.

## 6.3 Other countries considered

| Country | Status in sizing workbook | Note |
|---|---|---|
| Spain | **Not in this experiment** (team decision, 3 December 2026) | ≈18,000, 41% arrears; Spanish language; pay often in 14 instalments. The sizing workbook listed it as a complexity country, but the team has confirmed it is out |
| Hong Kong | Optional – script test | Non-Latin script; volume to confirm |
| Ireland | Optional – fill-in | Many likely Irish (EU) nationals |
| France | Reserve | If volume is short |
| Cyprus, Greece, Bulgaria, Romania | Out this round | Mostly EU nationals; non-Latin payslips; needs an EU/international design |
| Nordics and NW Europe | Next wave | Compliant but costly to serve |
| New Zealand, Japan | Dropped | No SLC volume |

## 6.4 Cohort options and suggested staging (deck)

| Option | Countries | Job types | Best for learning |
|---|---|---|---|
| A – Go deep | Australia only | Full time, then part time, casual, multiple jobs | Irregular work; trust in hard cases |
| B – Go broad | Australia, US, Canada + one EU country | Full time only | AI check across countries; core trust model |
| C – Size and complexity | All proposed, incl. Spain, Cyprus, Greece | All | Operations under stress – only if each segment is measured separately |

Suggested steer in the deck: **Stage 1** B (English-speaking, full time) → **Stage 2** A (part time, casual, multiple jobs in Australia) → **Stage 3** add language. Spain is **not** in this experiment.

The confirmed cohort is the 5 countries above. Full time is randomised 50/50 between Control (BAU) and Intervention (income check, 10% risk sample). The prototype does not simulate the randomisation or the risk sample (V8.1). Part time and irregular hours are Intervention on the evidence route (data captured). Every case is tagged experiment_condition (Excluded / Control / Intervention), routing_decision and risk_sampled, so results can be reported by segment.

## 6.5 What the experiment wants to learn

1. **Governance and risk:** can an automated check flag declarations that don’t fit job, country and income, and pick a risk-based sample?
2. **Trust:** will customers who want to comply declare accurately without evidence first?
3. **Automation:** does the check work across countries, and how much human review is needed?
4. **Operations:** fewer repeat contacts, incomplete applications and handling time?
5. **Customer experience:** do customers understand the questions (especially irregular work) and finish without help?

## 6.6 Open cohort questions for SLC

1. Can customers be filtered reliably by citizenship?
2. Is employment type recorded, or is a proxy needed?
3. Country counts split by UK citizen and employment type.
4. Evidence-check capacity per week during the experiment.
5. Leave more than one job out this round? (prototype: yes)
6. Target customers whose annual reassessment falls in the experiment window?
7. Is “not in arrears” the right proxy for “wants to comply”?
8. Assess Australian working-holiday casual workers via their visa?
9. Can results be reported separately for each segment (country × job type × time overseas)?
