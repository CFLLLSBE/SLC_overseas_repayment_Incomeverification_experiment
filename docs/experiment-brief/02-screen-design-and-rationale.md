# 2. Screen design and design rationale

Screens are captured from the V8 preview at 1000px. They show the design and wording; **build from the Prototype Kit templates in `app/views/`**, not from these images. The prototype banner, design-note links and footer text are prototype-only.

Tags: **As-is** = copied from today’s service. **New** = designed for the experiment.

---

## As-is screens (every customer)

| # | Screen | Tag | Image |
|---|---|---|---|
| 1 | Update your employment details (start) | As-is | ![](screens/01-start.svg) |
| 2 | Do you live in the UK? | As-is, filter | ![](screens/02-uk.svg) |
| 3 | What is your employment status? | As-is, filter | ![](screens/03-status.svg) |
| 4 | To update your employment details | As-is | ![](screens/04-before.svg) |
| 5 | Login | As-is | ![](screens/05-login.svg) |
| 6 | Check and update your personal details | As-is | ![](screens/06-details.svg) |
| 7 | You’ve told us that you’re | As-is | ![](screens/07-told.svg) |
| 8 | When did you leave the UK? | As-is | ![](screens/08-left.svg) |

**Rationale**
- Every customer sees the **same as-is screens up to “When did you leave the UK?”**, so nobody can tell they are in an experiment.
- “Do you live in the UK?” and employment status come **before login** so customers outside the experiment are filtered early.
- Employment status keeps today’s 3 options. “Employed (including parental leave)” replaces “including all types of parental leave” – same meaning, fewer words. Self-employed and freelance stay out: their income can only be checked reliably against a tax return.
- Known content issues on as-is screens (for example “Login”) are kept on purpose for research and logged separately in `docs/handover/current-service-content-backlog.md`.

---

## New screens

### 9. Which country do you live in?
![Which country do you live in?](screens/09-country.svg)
- Select enhanced with the **GOV.UK accessible autocomplete** – a long list is easier to type into than scroll.
- Hint makes clear it is where they live now, not nationality.
- Names on screen are plain words; each maps to a code behind the scenes.
- Routing: only the 5 experiment countries carry on.

### 10. Do you have more than one job?
![Do you have more than one job?](screens/10-more.svg)
- GOV.UK yes/no question: the question is the page heading, with inline radios.
- Asked before type of job so that question only needs to ask about hours (options no longer overlap).
- Hint makes sure casual and seasonal work count as a job.
- Yes → current journey (the journey only handles one employer this round).

### 11. What type of job do you have?
![What type of job do you have?](screens/11-type.svg)
- Short labels with the definition in each hint (35-hour threshold); the heading does not list the options.
- “Irregular hours” replaces “irregular or occasional work”; the hint uses names people recognise: casual, zero-hours, seasonal, agency.
- **V8 (R3 board):** full time is **randomised here** – 50% Control (BAU), 50% Intervention. Part time and irregular hours are always Intervention and go to the upload evidence route after the new questions. Nothing on screen changes, so customers cannot tell.

### 12. Which industry does your employer work in?
![Which industry does your employer work in?](screens/12-industry.svg)
- **V8:** “Which industry does your **employer** work in?” – customers were giving their own job category, not their employer’s industry. “Employer” (not “company”) covers organisations and public bodies and cannot be read as their own business.
- Hint: “This is what your employer does, not your job. If you work through an agency, choose the industry of the place where you work. If you cannot find it, choose ‘Other’.” – the agency line is from the R3 board.
- **Asked before the job title** for every type of job, so customers think about the employer first, then their own role.
- About 20 plain-English groups based on ONS SIC 2007 sections. **“Other” is always last and always shown.**
- Open: people employed by a private individual (nanny, carer) are covered by “Other” for now; Q-01 (is the question needed?).

### 13. What is your job title?
![What is your job title?](screens/13-job.svg)
- **One box**: select it to see the full list, or type to filter. A plain dropdown of hundreds of titles is hard to use on a phone; a separate “other” box adds a question.
- **Free text allowed.** For full time, the title is matched against the **country-specific database**: in it → income verification; not in it → upload evidence.
- Asked of **every type of job**, so the title and its ISCO-08 code are captured for learning. The code is stored, never shown.

### 14. Who do you work for?
![Who do you work for?](screens/14-employer.svg)
- Radios with a **conditional reveal** – the name box only appears for “A company or organisation”.
- “A private individual” has an example so domestic workers recognise themselves; we do not ask for a private person’s name (risk without value).
- Supports the guardrail: employer names can be checked later and private-individual employment flagged for the risk sample.

### 15–16. Have you started this job? / When will you start this job?
![Have you started this job?](screens/15-started.svg)
![When will you start this job?](screens/16-startdate.svg)
- Yes/no question, then a GOV.UK date input only if “No”.
- Start date must be today to 12 months ahead (to confirm, Q-02).
- If not started, the income page asks what they **expect** to be paid.

### 17. Which currency are you paid in?
![Which currency are you paid in?](screens/17-currency.svg)
- **One alphabetical list of every currency, nothing preselected.** Showing the local currency first could hint that a country is treated differently.
- Its own page (one thing per page). The income page then shows the code as a prefix.

### 18. What is your gross annual income?
![What is your gross annual income?](screens/18-income.svg)
- “Gross annual income” explained in plain words: **“before anything is taken off, such as tax or pension”**. Customers were confused by “before tax”, and not every country deducts tax from pay the way the UK does.
- “Do not take off any tax, pension or social security payments” covers customers who pay their own tax.
- **What to include** list covers how pay works in different countries (allowances, 13th/14th month salary).
- Label “Gross annual income”, hint “In [currency] ([code])”, currency-code prefix. **No example amount** (removed so it does not anchor answers).
- Uses “job”, not “employment”, consistently on new pages.
- **Continue runs the back-end income check.**

### 19. Checking your answers
![Checking your answers](screens/19-checking.svg)
- **Same page for everyone**, so the routes look identical and customers cannot infer a check outcome.
- Status message (`role="status"`) with a fallback link.

### 20. Is your gross annual income correct? (interruption page)
![Is your gross annual income correct?](screens/20-interruption.svg)
- GOV.UK **Interruption pages** pattern: stops the customer at a moment where a mistake is likely (monthly instead of annual, net instead of gross, wrong currency).
- **Kept simple at the team’s request:** the question, a recap of what they entered, then “Yes, this is correct” or “No, change my income”.
- **No warning**: it does not say the check failed, give a range or mention evidence – testing the “based on trust” assumption.
- “No” goes to **currency first**, because the wrong currency is a likely mistake, then the amount.
- Shown **once per application**, **full time only** (V8: part time and irregular hours no longer see it).

### 21–22. You need to upload evidence / Upload your supporting evidence (as-is COCD)
![You need to upload evidence](screens/21-upload-intro.svg)

- **V8 – who sees it:** part time and irregular hours; full time whose title is not in the country database; full time who failed and confirmed (or failed again); and full time who **passed but were picked for the 10% risk sample**. Same page for everyone – customers are not told why.
![Upload your supporting evidence](screens/22-upload.svg)
- Today’s COCD screens, kept so research reproduces the current evidence experience. Only change: the income wording matches “gross annual income (before anything is taken off, such as tax or pension)”.
- **Continue now goes to Check your answers**, not straight to the end, so customers review everything before submitting.

### 23–24. Check your answers before submitting your details
Upload evidence route (with “Your evidence”):
![Check your answers – with evidence](screens/23-answers-recap.svg)
No Evidence route:
![Check your answers](screens/24-answers.svg)
- GOV.UK check answers pattern, **shown once, at the end, on every route**.
- Currency and income on separate rows, each with its own Change link.
- Under “Now submit your details”, on **every route** (V8.2, D-29 – keep):
  - “By submitting your details you confirm that, to the best of your knowledge, the information you’ve given is correct and complete.”
  - **‘Any information found to be false may be regarded as fraudulent.’** – the current (BAU) warning, word for word from the BAU ‘Check and confirm’ screen, shown as GOV.UK **warning text** (‘!’ icon, bold) – the last thing before the button. Do not use the “recalculated … higher fixed monthly amount” or “higher interest rate” wording here.
- No checkbox (Q-14 open).
- Button **Accept and submit** (team decision, D-01).

### 25. Thanks, you’re done (final page – every route, fixed)
![Thanks, you’re done](screens/25-done-noevidence.svg)
- **Today’s BAU page, word for word, on every route** – customers cannot tell which route they were on. **Do not change this page** (D-02).
- Includes “You must tell us straight away if your job, income or the country you live in changes.”
- Links to feedback.

### 26–27. Feedback / Thank you for your feedback
![Give feedback](screens/26-feedback.svg)
![Thank you for your feedback](screens/27-thanks.svg)
- At most 3 questions: a 1–5 ease rating (required), an optional comment (1,200 characters, warns against personal data) and a research opt-in checkbox.

### 28. End of the prototype – routed back to BAU
![End of the prototype](screens/28-end-of-prototype.svg)
- Prototype-only page, for developers. Shown to anyone excluded from the experiment: lives in the UK, not employed, country outside the five, or more than one job.
- Text: “This is the end of the prototype. In the live service, the customer is routed back to the current (BAU) journey to update their employment details.” Same with design notes on or off; the design note gives the reason and the tags.
- In the live service, full-time customers randomised to Control (50%) also continue in today’s journey (next BAU screen: “What currency do you get paid in?”). The prototype does not simulate the randomisation (V8.1).
