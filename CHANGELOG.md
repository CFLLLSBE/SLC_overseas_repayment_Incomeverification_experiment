# Changelog

## V8.3 – 19 December 2026 (fixes from simulated UAT, team decisions)

- **Number formats (UAT H1):** the income is now read the way the customer meant it, whichever separator they use. ‘50.000’, ‘50,000’, ‘50 000’ and ‘50’000’ are all fifty thousand; ‘3500,50’ and ‘3500.50’ are both three thousand five hundred and fifty cents; ‘1.234.567,89’ and ‘1,234,567.89’ both work. Rule: if both ‘.’ and ‘,’ are used, the last one is the decimal point; one separator used more than once separates thousands; one separator used once with exactly 3 digits after it separates thousands; otherwise it is the decimal point. Thousands groups must be 3 digits, or the customer sees ‘Gross annual income must be a number, like 42000 or 3500.50’. Currency symbols or codes typed before or after the number are ignored. The amount is played back on Check your answers (for example ‘72,000 a year’) and on the interruption page (D-31).
- **Changing the job title or type of job on Check your answers (UAT M1):** if the answer is actually different, the customer goes through every question after it (answers kept): job title → who do you work for → started → (start date) → currency → income; or, for type of job, industry → job title → … → income. Then ‘You need to upload evidence’ → upload → Check your answers (recap) → ‘Accept and submit’. The income check does not run again and there is no interruption page. Saved: `changedAtCheckAnswers` = job-title / type-of-job; `evidenceReason` = job-title-changed-at-check-answers / type-of-job-changed-at-check-answers (customers already on the upload evidence route keep their first reason, and upload again). Same answer → straight back to Check your answers, route unchanged (D-32).
- **Back link after ‘No, change my income’ (UAT M2):** Back on ‘Which currency are you paid in?’ now returns to ‘Is your gross annual income correct?’, not ‘Have you started this job?’ (D-33).
- **Other country names (UAT M4):** ‘USA’, ‘US’, ‘America’, ‘United States of America’, ‘UAE’, ‘Dubai’, ‘Deutschland’, ‘Holland’ and others are recognised by the autocomplete and on the server, and saved as the list name (for example ‘United States’). Illustrative list; live should use SLC country reference data (D-34).
- **UAT M3 – no change:** ‘To update your employment details’ already says ‘you may also need to provide evidence of your income’. ‘May’ keeps it accurate for customers who are not asked.
- Check your answers declaration and BAU warning (D-29, D-30) and the final ‘Thanks, you’re done’ page unchanged. Tests: 78.

## V8.2 – 18 December 2026 (team request)

- **Check your answers before submitting your details:** the last thing before ‘Accept and submit’ is now the current (BAU) warning, shown as GOV.UK warning text (‘!’ icon, bold), word for word from the BAU ‘Check and confirm’ screen: ‘Any information found to be false may be regarded as fraudulent.’ It replaces ‘If we find you’ve given incorrect information, your repayments may be recalculated and you may be charged a higher fixed monthly amount.’ (D-29).
- **Layout (Option A, agreed from a mock-up):** ‘Now submit your details’ → ‘By submitting your details you confirm that, to the best of your knowledge, the information you’ve given is correct and complete.’ → the BAU fraud warning as GOV.UK warning text → ‘Accept and submit’ (D-30).
- One Check your answers template serves every route, so the change applies to all of them: No Evidence pass, failed check (Yes or No), job title not in the database, part time, irregular hours and the upload evidence recap. A new test and the route walk check the line on every route.
- Final ‘Thanks, you’re done’ page unchanged. Tests: 69. Route walk: 656 screens, 22 Check your answers screens checked, 0 problems.

## V8.1 – 18 December 2026 (team request)

- **Randomisation and the 10% risk sample are no longer simulated**, so every path is repeatable when the team cross-checks it. In the prototype every full-time customer goes to the experiment (Intervention) and every pass goes to No Evidence (routing_decision Accept, risk_sampled FALSE). The live service must still build both (R-12, R-13, D-28).
- **Team switches removed** (`/allocation/…`, `/risk-sampling/…` and the footer links).
- **Excluded customers end on “End of the prototype”**: “This is the end of the prototype. In the live service, the customer is routed back to the current (BAU) journey to update their employment details.” Same text with design notes on or off; the reason shows in the design note.
- Final ‘Thanks, you’re done’ page unchanged. Tests: 68. Preview route walk: 656 screens and error states at 1280px and 320px, 8 identical final pages, 0 problems.

## V8 – 18 December 2026 (R3 board ‘Verification simplification flow R3’)

- **Full time is randomised:** 50% Control (current BAU journey) and 50% Intervention (experiment), at ‘What type of job do you have?’, once per application (R-12, D-23).
- **Employer’s industry first, then job title**, for every type of job. The question is now **‘Which industry does your employer work in?’** with the hint ‘This is what your employer does, not your job. If you work through an agency, choose the industry of the place where you work. If you cannot find it, choose ‘Other’.’ Check your answers: ‘Your employer’s industry’. Error: ‘Select the industry your employer works in’ (D-24).
- **Part time and irregular hours:** the same new questions, then straight to ‘You need to upload evidence’ – no income check and **no interruption page** (V7.2 interruption removed, D-25).
- **10% risk sample:** a full-time customer whose income passes may be picked (10%) for evidence – same ‘You need to upload evidence’ page; routing_decision Accept, risk_sampled TRUE (R-13, D-26).
- **Experiment tags** saved on every case: `experiment_condition` (Excluded / Control / Intervention), `routing_decision` (null / Evidence / Accept), `risk_sampled` (null / TRUE / FALSE) (D-27).
- **Team switches** (shown with design notes): full-time allocation random / always intervention / always control; risk sample random / always / never.
- Login stays in the current (BAU) position: Do you live in the UK? → employment status → To update your employment details (Start now) → Login.
- Final ‘Thanks, you’re done’ page unchanged. Tests: 71. Preview route walk: 546 screens and error states at 1280px and 320px, 9 identical final pages, 0 problems.

## V7.5 – 1 December 2026

- **‘No, change my income’ now goes to the currency page first, then the income page**, so customers can correct a wrong currency as well as the amount (D-22). A new currency clears the amount so it is entered in that currency. Continue on the income page runs the income check again. Tests: 64.

## V7.4 – 1 December 2026

- **The income check now runs when the customer selects Continue on the income page**, not on ‘Accept and submit’ (D-21). Failed check: **Is your gross annual income correct?** (‘You’ve told us your gross annual income is AUD 6,500 a year.’) → You need to upload evidence → upload → **Check your answers** → Accept and submit → Thanks, you’re done. Pass: Check your answers → Accept and submit → Thanks, you’re done. Check your answers is shown once, at the end, on every route. Back from the interruption page goes to the income page. Final page unchanged. Tests: 63.

## V7.3 – 1 December 2026

- **One final page on every route, fixed.** The No Evidence route now ends on the same current ‘Thanks, you’re done’ page as the upload evidence route, word for word, plus ‘You must tell us straight away if your job, income or the country you live in changes.’ (added back from the previous No Evidence page). ‘Details submitted’ is removed. The team has fixed this page: a test (`tests/v73.test.js`) checks its wording so it is not changed by accident (D-02). Tests: 59.

## V7.2 – 1 December 2026

- **Part time and irregular hours confirm their income.** After ‘Accept and submit’ they now see ‘Is your gross annual income correct?’ once – the same page and answers as the full-time failed income check – so the answer is captured. They have no income check: **Yes** → upload evidence; **No** → change income → Check your answers → Accept and submit → upload evidence (the page is not shown again). The record now saves `incomeConfirmed` (yes / no) as well as `firstIncome` and `incomeChanged` (R-05, R-09, D-20, P-20). Tests: 58.

## V7.1 – 1 December 2026

- **Job title asked again for part time and irregular hours.** ‘What is your job title?’ now comes after ‘What type of job do you have?’ for every type of job, so the job title and its ISCO-08 code are captured for everyone. Part time and irregular hours still go to the upload evidence route with **no income check** (R-05, D-13; resolves Q-12). The Job title row shows on Check your answers and is saved in the record.

## V7 – 1 December 2026

Agreed with the team from mock-ups (1 December) and the updated board.

- **Income question:** ‘What is your gross annual income?’ (was ‘What is your annual income before tax?’). ‘This is the total amount you earn from this job in a year, before anything is taken off, such as tax or pension.’ New line under ‘What to include’: ‘Do not take off any tax, pension or social security payments.’ Label ‘Gross annual income’; ‘For example, 42000’ removed from the hint. Same wording in the page title, Check your answers, error messages and the upload evidence page (D-16).
- **Industry question:** hint is now ‘Choose the closest match. If you cannot find your industry, choose ‘Other’.’ ‘Other industry’ is now **‘Other’**, always the last option and always shown, even when nothing matches (D-17).
- **Interruption page after a first failed income check:** ‘Is your gross annual income correct?’ – ‘You entered [amount] a year.’ – **Yes, this is correct** / **No, change my income**. GOV.UK Interruption pages pattern. Replaces ‘Check your annual income’ (`/check-your-income` → `/is-your-income-correct`) (R-09, D-18).
- **Upload evidence route – recap before submitting:** You need to upload evidence → Upload your supporting evidence → **Check your answers (recap, with ‘Your evidence’)** → Accept and submit → Thanks, you’re done. Applies to every upload evidence reason. Details are submitted only at the end. Customers stay on this route once sent to it (R-11, D-19).
- Handover pack: routing rule R-11; decisions D-16 to D-19; questions Q-14 and Q-15; privacy question P-19; build notes, test plan and R1 comparison updated. Tests: 54 (new `tests/v7.test.js`).

## V6 – 30 November 2026

Aligned to the team’s **‘Verification simplification flow R1’** and its orange sticky notes. See [docs/handover/r1-flow-comparison.md](docs/handover/r1-flow-comparison.md).

- **‘Submit’ at the final step on every route.** ‘Check your answers before submitting your details’, ‘Now submit your details’, ‘By submitting your details…’, **Accept and submit**, **Details submitted** (URL `/details-submitted`), and ‘Before you submit your details’ on ‘Check your annual income’. Reverses the V4 ‘send’ wording (D-01, D-02).
- **Part time and irregular hours** now stay in the experiment on the **upload evidence route**, with no job title question and no income check (R-05, D-13). Before V6 they went to the current journey.
- **Country-specific income check** (orange sticky): country → job title available in the country data set → income range. New illustrative data set `app/data/country-income.json` (5 countries, one row per job title with ISCO-08 code and annual range in local currency). Income is converted to the country’s currency. A job title in the list with no row for the country goes to the upload evidence route (R-07, R-10, D-14).
- **Capture and save:** every submitted application saves a record on both routes – route and reason, country, type of job, job title and ISCO-08 code, industry, income, range used, second chance, change count (D-15, P-17).
- **Tracking** (orange sticky): changes made from Check your answers are counted for the session and saved with the record (P-18).
- Job title page: the R1 orange stickies (type + drop down, free text, ‘type the title if you can’t find it’, international standard) were already met; design notes now say so.
- **Handover pack:** new R1 flow comparison and country income CSV; rules R-05, R-07 and new R-10; decisions D-01, D-02 and new D-13 to D-15; questions Q-10 to Q-13; privacy P-17 and P-18.
- **Tests:** 9 new tests (48 in total). Preview route walk: 15 routes, 470 screens and error states at 1280px and 320px, no problems.
- **Preview:** the single-file and device previews have the same changes.

## V5 – 29 November 2026

- **Second chance on the income check.** The income check now runs when the customer selects ‘Accept and send’, not after the income page. A customer whose job title is in the list and whose income check fails for the first time sees a new page, **‘Check your annual income’**. It shows their country, type of job, job title, income and currency, lists common mistakes (a month or week instead of a year, after tax, wrong currency) and asks ‘Is your annual income correct?’. It gives no warning, range or mention of evidence.
  - ‘Yes, this is correct’ → details sent → upload evidence route.
  - ‘No, I need to change it’ → income page → Check your answers → ‘Accept and send’ → checked again. Pass: Details sent (No Evidence route). Fail: upload evidence route.
  - One chance per application. Nothing is sent and there is no reference number until the final outcome. The first amount and whether it changed are kept for operations.
- **‘Checking your answers’** now appears after ‘Accept and send’ (still on both routes).
- **ISCO-08 codes on job titles.** Every title in the list carries its ISCO-08 unit group and major group, stored with the answer and never shown to customers. 16 broad titles have a best-match code marked to confirm. See [docs/handover/job-title-isco-08-mapping.md](docs/handover/job-title-isco-08-mapping.md).
- **Handover pack:** routing rule R-09; decisions D-11 and D-12; questions Q-08 and Q-09; privacy questions P-15 and P-16; build notes, test plan and measures updated.
- **Tests:** 13 new tests (39 in total), including the second-chance journey played through the routes.
- **Preview:** the single-file and device previews have the same changes.

## V4 – 28 November 2026

Iteration on the **GDS design, content and component review** of V3, ready to share with DevOps. See the [handover pack](docs/handover/README.md).

- **Source of truth:** the Prototype Kit app. The single-file and device previews are labelled preview only.
- **Page titles:** every page has its own title in the format ‘Question – Update your employment details – GOV.UK’. Fixed 4 pages (currency, income, more than one job, type of job) that would have shown ‘Error: Error:’.
- **Check your answers:** ‘Accept and send’ replaces ‘Accept and submit’; ‘send’ replaces ‘submit’ in the heading, section heading and declaration. SLC to confirm (decision D-01).
- **Confirmation page:** the No Evidence panel says ‘Details sent’. The upload evidence route keeps the current ‘Thanks, you’re done’ page on purpose. SLC to confirm (D-02).
- **Terminology:** the income page uses ‘job’, like every other new page. SLC to confirm (D-03).
- **Autocomplete:** country, industry, currency and job title use the GOV.UK `accessible-autocomplete` package instead of a hand-built combobox. Manual testing still needed.
- **Research mode by default:** design notes and as-is tags are hidden unless the team switches them on. The prototype stop page no longer says why a customer stopped. ‘Checking your answers’ is shown on both routes, so customers cannot tell which route they are on.
- **Placeholder links:** footer, beta banner, Cymraeg, ‘Forgotten…’ and personal details Change links go to a ‘This page is not part of the prototype’ page with a way back, instead of `#`.
- **Errors:** date errors highlight only the parts that are wrong (‘must include a month and year’). Preview: error messages are linked to their fields; fixed the employer name box closing when its error showed.
- **Tests:** 9 new checks for titles, placeholder links, design notes, wording, error links, date highlighting and the autocomplete package (26 in total).
- **Handover pack:** build notes, routing rules register, decision log, accessibility test plan, privacy / DPIA questions, current-service content backlog, Service Standard evidence and definition of done.

## V3 – 24 November 2026

Renamed **SLC overseas repayment verification prototype V3**. Updated from the orange sticky notes on the failed income check flow.

- **Income:** uses ‘employment’ instead of ‘job’ – ‘income from this employment’ and ‘regular employment income’.
- **Confirmation page, failed income check:** customers who confirmed answers that did not match are told they need to send evidence, with an ‘Upload your evidence now’ button.
- **Route back to the current COCD evidence upload:** copies of the as-is screens ‘You need to upload evidence’ and ‘Upload your supporting evidence’, then a prototype stop with the feedback link.
- Board questions recorded in design notes: saving status if evidence is not uploaded straight away, CLASS sending the upload link by email, OPEX agent working out repayments, AI working out the repayment threshold.
- Failed income check confirmation page: the panel now says ‘Your details have been sent’ with ‘Action required: upload evidence of your income’ instead of ‘Thanks, you’re done’. The upload action and button (‘Upload your evidence now’) come before the confirmation email line, and the page explains why to upload sooner.
- **25 November – orange stickies:**
  - Employment status: removed ‘Employed and self-employed / freelance’ – back to the 3 current options.
  - Employment status: ‘Employed (including all types of parental leave)’ is now ‘Employed (including parental leave)’.
  - Type of work: ‘A full time job and a part time job’ is now ‘More than one job’, with a full time and part time example in the hint.
  - Check your job and income details: currency is its own line in ‘What you told us’.
  - **Failed income check route reordered (as on the board):** warning page → tick ‘I confirm’ → ‘You need to upload evidence’ → ‘Upload your supporting evidence’ → check your answers → current BAU ‘Thanks, you’re done’ page with the ‘Tell us what you think of this service’ link → feedback. This replaces the ‘Your details have been sent – Action required’ page and the prototype stop page.
  - Check your answers: currency and annual income on separate lines. On the failed check route there is also an ‘Evidence of your income’ line.
- **25 November – GDS and accessibility check:** see `docs/gds-and-accessibility-check.md` for every change and the reason.
  - Accessibility: removed `aria-expanded` from a radio button, gave the loading page an h1, fixed sideways scrolling on the login page on small phones.
  - Style: removed dashes from hint text, an industry name, the warning page and the evidence page. The warning text on check your answers now starts with the consequence. ‘log in’ is now ‘sign in’ in the prototype note.
  - Settings: current GOV.UK brand (`rebrand: true`), GOV.UK Frontend 5.11 or later, Prototype Kit 13.18.1 or later.
- Added `skills/` – the GOV.UK prototype and style guidance used on this project.
- **27 November – new process flow (board ‘SLC overseas repayment Verification experiment process flow’):**
  - Which country do you live in?: only Australia, Canada, Germany, the United Arab Emirates and the United States go on to the experiment. Other countries go to the current journey.
  - What is your job title?: dropdown list with an arrow that opens the full list, and a prompt to type the job title if it is not in the list (orange sticky).
  - Two routes: job title in the list and income check passes = No Evidence route. Job title not in the list, or income check fails = upload evidence route.
  - Upload evidence route: ‘Who do you work for?’ is not asked when the job title is not in the list. No income check for that group. Customers submit on check your answers, then upload evidence (current COCD screens), then see the current ‘Thanks, you’re done’ page.
  - Removed the ‘Check your job and income details’ warning page (orange sticky: no warning message – test the ‘based on trust’ assumption).
  - New page ‘Which currency are you paid in?’ before the income question, as on the board. The income page shows the currency code in front of the amount box.
  - GDS check: income page was over-full – the tip and example moved into a ‘Help working out your annual income’ details component. Every page checked for overlapping content and one question per page.
- **27 November – review of the process flow update:**
  - Currency: one dropdown list of every currency in alphabetical order (type-ahead, like job title). The radios with the customer’s local currency first are removed, so nothing on screen hints at which countries are in the experiment.
  - Prototype stop page for the current journey no longer lists the experiment countries (moved to the design note).
  - Income: removed ‘Help working out your annual income’ – too much stacked on one page. The ‘What to include’ list stays.
  - Check your answers: removed the warning text (‘We may XXXX…’). The declaration paragraph stays.
- **27 November (evening) – process flow update, type of work:**
  - New question after ‘Which country do you live in?’: **‘Do you have more than one job?’** (Yes or No). Yes → current journey, where customers upload evidence as today.
  - No → **‘What type of job do you have?’** replaces ‘Are you working full time, part time, or doing irregular or occasional work?’. Options: Full time, Part time, Irregular hours. Only full time goes on to the experiment.
  - ‘More than one job’ option removed from the type question, so the options no longer overlap. ‘Irregular or occasional work’ is now ‘Irregular hours’; shorter hints.
  - Check your answers: new row ‘Do you have more than one job?’; ‘Type of work’ is now ‘Type of job’.
- **28 November:**
  - ‘Who do you work for?’ is now asked on both routes, including customers who typed a job title that is not in the list. It also shows on check your answers for them.
  - ‘Who do you work for?’ error message is now ‘Select if you work for a company or organisation or a private individual’, following the GOV.UK radios guidance for 2 options that are not yes and no.
  - Confirmation page (No Evidence route): removed ‘You do not need to send anything now. We may still ask you for evidence…’ and the ‘Find out what evidence you may need to prepare’ link. Customers who passed the income check do not need evidence, so mentioning it adds worry and could prompt unnecessary uploads or calls.

## Version 2 – 24 November 2026

Updated from the orange sticky notes on the SLC Overseas repayment collaboration board. Screens follow the order on the board.

### Journey order
- Type of work now comes after ‘Which country do you live in?’, as on the board (in version 1 it came straight after personal details).
- ‘You’ve told us that you’re’ now lists living overseas and employed.
- New screens after industry: ‘Who do you work for?’, ‘Have you started this job?’ and, only if No, ‘When will you start this job?’.
- New feedback page after the confirmation page.

### Screen changes
- **Employment status:** new option ‘Employed and self-employed / freelance’, with a hint. It goes to the current journey.
- **Type of work:** new option ‘A full time job and a part time job’. It goes to the current journey. The hint now asks about all paid work. Board questions on parental leave, contractor or freelancer options and over-engineering are answered in the design note.
- **Who do you work for (new):** a company or organisation (name revealed when selected) or a private individual.
- **Have you started this job (new):** inline Yes and No radios. No asks for the start date (today to 12 months ahead).
- **Income:** ‘What to include’ uses the board wording, in GOV.UK style. Customers who have not started yet give what they expect to be paid. Design note answers whether currency and income must be on separate screens.
- **Check your answers:** ‘send’ is now ‘submit’ throughout, including the ‘Accept and submit’ button. New warning text about giving false information (consequence XXXX – SLC to confirm). New rows for employer, started and start date.
- **Confirmation:** the panel says ‘Thanks, you’re done’. The reference number and ‘XX working days’ are removed. New link to give feedback.
- **Feedback (new):** ease rating (5-point), optional comment and a user research opt-in – 3 questions.

### Open questions
- SLC to confirm the consequence wording (XXXX) on check your answers.
- Christine: can the robotic process hold back processing based on the start date?
- SLC: are currency and income separate in today’s service because of CLASS?
- SLC: is there a limit on how far ahead the start date can be?

## Version 1 – 21 November 2026

Updated after the team review on the SLC Overseas repayment collaboration board. Screens follow the order on the board.

### Journey order
- Do you live in the UK and employment status are asked before login.
- Type of work has moved from after ‘Which country do you live in?’ to straight after ‘Check and update your personal details’ (after login).
- Only **full time** goes to the experiment. Part time and irregular or occasional work go to the current journey (BAU).
- ‘You’ve told us that you’re’ now includes ‘working full time’.
- The intro screen is the current service screen ‘To update your employment details’. The ‘Tell us about your work and income while you live overseas’ intro from version 0 is removed.

### Screen changes
- **Employment status:** ‘Self-employed’ is now ‘Self-employed / Freelance’.
- **Type of work:** examples under each option kept, as they tested well.
- **Country:** design note – names on screen don’t need to follow the classification’s naming, as long as each maps to the right code in the database.
- **Industry:** ‘Charity and voluntary work’ is now ‘Charity and not-for-profit’. ‘Accommodation, food and drink’ is now ‘Hospitality – hotels, restaurants, bars and catering’, and typing bar, pub, hotel or café finds it. Open question noted: do we need this question for the database structure?
- **Income:** ‘Do not include your partner’s income’ removed. The ‘what to include’ list stays visible. Currency and income stay on one screen. Wording to be confirmed by SLC.
- **Warning page:** the assessment detail (‘lower than we’d usually expect for someone working full time as…’) is removed, and the list of common slips is the same whether the income looked too low or too high. The page no longer tells customers they’ll be asked for evidence; the checkbox reads ‘I confirm the details I’ve given are correct’.
- **Check your answers:** ‘What happens next’, the evidence paragraph and the warning message are removed.
- **Confirmation:** ‘10 working days’ is now ‘XX working days’ until SLC confirms. Customers who confirmed a mismatch still see the evidence warning.

### Still to do
- Job titles use a short sample list. The next step is the full ONS SOC 2020 coding index. *(Superseded in V5: the board named ILOSTAT / ISCO-08, so titles are now coded to ISCO-08 – see decision D-12.)*

## Version 0

The original prototype. A copy is kept in [`docs/version-0/`](docs/version-0/index.html) for reference.
