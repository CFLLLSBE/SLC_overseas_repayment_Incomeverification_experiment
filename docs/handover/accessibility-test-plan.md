# Accessibility test plan

Automated checks find only some accessibility problems. Before the live build, test the **Prototype Kit version** manually, record every issue below, fix it and retest. Target: WCAG 2.2 AA.

## Setups to test

| Setup | Tester | Date | Result |
|---|---|---|---|
| NVDA + Chrome (Windows) | | | |
| VoiceOver + Safari (macOS) | | | |
| VoiceOver + Safari (iPhone) | | | |
| TalkBack + Chrome (Android) – recommended | | | |
| Keyboard only (no mouse) | | | |
| 400% zoom at 1280px wide (content reflows to 320px, no sideways scrolling) | | | |
| Speech recognition: Dragon (Windows) or Voice Control (macOS / iOS) | | | |
| Testing with disabled users in research | | | |

## Routes to test end to end

1. **No Evidence:** Australia → No → Full time → Software developer → IT, software and telecoms → a company → Yes → Australian dollars → 150000 → Accept and submit → Details submitted → feedback.
2. **Failed income check, customer confirms (V7.4):** as route 1 but income 6500 → **Continue** → Checking your answers → Is your gross annual income correct? (‘You’ve told us your gross annual income is AUD 6,500 a year.’) → Yes, this is correct → You need to upload evidence → upload → Check your answers (with ‘Your evidence’) → Accept and submit → Thanks, you’re done.
2a. **Second chance, corrected (V7.5):** income 6500 → Continue → Is your gross annual income correct? → No, change my income → **Which currency are you paid in?** → income 150000 → Check your answers → Accept and submit → Details submitted.
2b. **Second chance, fails again (V7):** income 6500 → … → No, change my income → income 7000 → Accept and submit → You need to upload evidence → upload → recap → change the income on the recap → still the recap → Accept and submit → Thanks, you’re done. Check the interruption page is not shown a second time.
3. **Job title not in the list:** type ‘Underwater welder’ → … → No (not started) → start date → … → upload evidence.
3a. **Part time or irregular hours (V6):** Germany → No → Part time → job title (V7.1) → industry (type ‘space tourism’: check only ‘Other’ is offered and announced) → … → Accept and submit → Is your gross annual income correct? (V7.2) → Yes → You need to upload evidence → upload → recap → Accept and submit. Repeat with No → change income → Accept and submit → You need to upload evidence (page not shown again). Check Back from industry goes to ‘What is your job title?’ and the Job title row is on Check your answers.
3b. **Job title not in the country’s data (V6):** United Arab Emirates → Full time → Au pair → … → UAE dirhams → 50000 → Accept and submit → You need to upload evidence.
4. **Current journey stops:** live in the UK; self-employed; Brazil; more than one job.
5. **Change links** from check your answers, including changing a job title so the route changes.

## Autocomplete (country, industry, currency, job title)

| Check | Expected | NVDA | VoiceOver | Keyboard | Speech | Mobile |
|---|---|---|---|---|---|---|
| Label, hint and any error are announced when the field gets focus | Yes | | | | | |
| Typing shows matching options and the number of results is announced | Yes | | | | | |
| No results | ‘No country found. Check your spelling.’ (or the field’s message) is announced | | | | | |
| Arrow keys move through options; Enter selects | Yes | | | | | |
| Escape closes the list and keeps what was typed | Yes | | | | | |
| Tab moves on without losing the answer | Yes | | | | | |
| Dropdown arrow (industry, currency, job title) opens the full list | Yes | | | | | |
| Typed answer that exactly matches an option, not selected from the list | Accepted | | | | | |
| Typed answer that does not match (country, industry, currency) | ‘Choose a … from the list’ error | | | | | |
| Job title not in the list | Typed text is kept and accepted | | | | | |
| Speech: ‘click country’, dictate a country, choose an option | Works | | | | | |
| Mobile: list is usable with the on-screen keyboard open | Yes | | | | | |
| Without JavaScript | Plain select (or text box for job title) still works | | | | | |

## Error states (each one)

For every error: the page title starts ‘Error:’; the error summary gets focus; each summary link moves focus to the right field; the inline message is announced with the field; only the right inputs are highlighted.

| Page | Errors to trigger |
|---|---|
| Do you live in the UK? | Nothing selected |
| What is your employment status? | Nothing selected |
| Login | No email or CRN; no password |
| When did you leave the UK? | Empty; day only (month and year highlighted); 31 2 2025 (not real); future date |
| Which country do you live in? | Empty; ‘Atlantis’ |
| Do you have more than one job? | Nothing selected |
| What type of job do you have? | Nothing selected |
| What is your job title? | Empty; 1 letter; over 80 characters |
| Which industry do you work in? | Empty; not in the list |
| Who do you work for? | Nothing selected; company selected with no name (name box stays open); name over 100 characters |
| Have you started this job? | Nothing selected |
| When will you start this job? | Empty; month only; past date; more than 12 months ahead |
| Which currency are you paid in? | Empty; ‘Zorkmids’ |
| What is your gross annual income? | Empty; ‘lots’; 0 |
| Upload your supporting evidence | No file |
| Give feedback | No rating; comment over 1,200 characters |

## Other things to check

| Item | Why |
|---|---|
| **‘Checking your answers’ page** | The prototype moves on after 2 seconds with a meta refresh. Timed, automatic redirects can fail WCAG 2.2.1 (Timing adjustable) and 3.2.5. In the live build, replace it with a real status that is announced (`role="status"`) and only moves on when the check finishes, keeping the ‘Continue’ link |
| Conditional reveal on ‘Who do you work for?’ | Reveal is announced; focus order is right |
| Password show / hide (as-is login) | Announced state changes |
| Character count on feedback | Remaining characters announced politely |
| Page titles | Unique, and match the h1 |
| Focus after Back and Change links | Lands at the top of the page |
| Reduced motion | Spinner does not animate |
| Colour contrast, focus styles | GOV.UK Frontend defaults are kept |

## Issues log

| ID | Page | Setup | Issue | WCAG | Severity | Fix | Retested |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
