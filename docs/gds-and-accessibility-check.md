# GDS and accessibility check – 25 November 2026

Checked against the GOV.UK Design System, the GOV.UK style guide and WCAG 2.2 AA.

## How it was checked

- **Automated checks in a real browser** on 42 screens and states (every page on the passing and failing routes, each error state, the job title suggestions open, the revealed employer name field and the loading page). They cover headings, labels and fieldsets, ARIA, duplicate ids, error summaries, colour contrast, keyboard focus, page titles, and reflow at 320px wide.
- **Content check** of every new-design page against the GOV.UK style guide.
- **Not done:** testing with screen readers or speech recognition, or with disabled users. An automated check finds around a third of accessibility problems. A full WCAG audit by an accessibility specialist is still needed before a live service. The Prototype Kit pages were not opened in a browser here – click through them after install.

## What was changed

| Page | Before | After | Rule |
|---|---|---|---|
| Who do you work for? | The ‘A company or organisation’ radio had `aria-expanded` | Removed. GOV.UK Frontend no longer uses it on conditional reveals | ARIA: `aria-expanded` is not allowed on a radio button |
| Checking your answers (loading) | No heading on the page | ‘Checking your answers…’ is the h1 | Every page has one h1 |
| Login (prototype copy of the current page) | Page scrolled sideways on a 320px wide phone | Header text wraps | WCAG 1.4.10 Reflow |
| Type of work | ‘…when you’re needed – for example casual…’ | ‘…when you’re needed. For example, casual…’ | Style guide: avoid dashes |
| What is your job title? | ‘…closest match – for example…’ | ‘…closest match, for example…’ | Style guide: avoid dashes |
| Which industry do you work in? | ‘Hospitality – hotels, restaurants, bars and catering’ | ‘Hospitality (hotels, restaurants, bars and catering)’ | Style guide: avoid dashes |
| Check your job and income details | ‘selected the wrong currency – you selected…’ | ‘selected the wrong currency (you selected…)’ | Style guide: avoid dashes |
| Evidence you may be asked for | ‘…last 3 months – or the last 12 months…’ | ‘…last 3 months, or for the last 12 months…’ | Style guide: avoid dashes |
| Check your answers | ‘If you knowingly give false or misleading information, we may XXXX.’ | ‘We may XXXX if you knowingly give false or misleading information.’ | Warning text starts with the consequence |
| Login | ‘Prototype: enter anything to log in.’ | ‘…to sign in.’ | Style guide: ‘sign in’, not ‘log in’ |
| Prototype Kit settings | Older GOV.UK brand | `rebrand: true`, GOV.UK Frontend 5.11 or later, Prototype Kit 13.18.1 or later | Use the current GOV.UK brand |

## Not changed – team to decide

| Page | Issue | GOV.UK guidance | Why it was left |
|---|---|---|---|
| Check your answers | Button says ‘Accept and submit’ | ‘Accept and send’. Avoid ‘submit’ | Board decision on 24 November |
| Confirmation pages | Panel says ‘Thanks, you’re done’ | The panel says what happened, for example ‘Details sent’ | Board decision, and the current page uses it |
| Type of work | The question ‘Are you working full time, part time, or doing irregular or occasional work?’ does not cover the ‘More than one job’ option | Every option should answer the question | Changing the heading is a content decision. Possible wording: ‘What type of work do you do?’ |
| Have you started this job? | Uses ‘job’ | The income page now uses ‘employment’ | Waiting for a decision on ‘job’ or ‘employment’ |

## Current service (as-is) pages – for SLC

These are copies of the live COCD pages. They were not changed, so the prototype matches today’s service.

| Page | Issue | GOV.UK guidance |
|---|---|---|
| Login | Heading ‘Login’ | ‘Sign in’ |
| Do you live in the UK? | ‘please select ‘Yes’’ | Do not use ‘please’ |
| To update your employment details | ‘I can’t get this information’, ‘provide evidence’ | No negative contractions (‘cannot’). ‘Give’ or ‘send’, not ‘provide’ |
| You need to upload evidence | ‘You will need to provide one of the following items…’ and a bullet ending in ‘or’ | ‘Send us…’. Bullets do not end in ‘or’ |
| Thanks, you’re done (after uploading evidence) | ‘What happens next?’, ‘submitted successfully’, ‘please ignore it’ | Headings are not questions. No ‘please’. Say what happened plainly |

## Re-check – 27 November 2026

After the new process flow was applied, the same automated checks were run on 43 screens and states across four routes: No Evidence (job title in the list, income check passes), failed income check, job title not in the list, and a country outside the experiment. The checks now also look for content overlapping other content, at desktop width and at 320px wide. **No issues found.**

### One question per page

| Page | Questions | Notes |
|---|---|---|
| Every question page in the new journey | 1 | ‘Who do you work for?’ and ‘Which currency are you paid in?’ have one follow-up field that only appears for one answer (GOV.UK radios with a conditional reveal) |
| What is your annual income before tax? | 1 | **Changed:** currency moved to its own page, as on the board. The tip and example moved into a ‘Help working out your annual income’ details component, because the page was over-full |
| Login (current service) | Username, password, show password | Standard sign-in pattern – not changed |
| Give feedback | Ease rating, optional comment, research opt-in | Follows the GOV.UK feedback page, which asks the rating and comment together. Could split the research opt-in onto its own page if the team prefers |

### Still for the team to decide

- ‘Accept and submit’ – GOV.UK uses ‘Accept and send’.
- ‘Thanks, you’re done’ – GOV.UK panels say what happened, for example ‘Details sent’.
- The type of work question does not cover ‘More than one job’. ‘What type of work do you do?’ would.
- ‘Have you started this job?’ uses ‘job’, the income page uses ‘employment’.
- The check answers warning text (‘We may XXXX if you knowingly give false or misleading information’) is kept on both routes. The board’s ‘no warning message’ sticky is applied to the warning page after a failed income check. Confirm if it was meant to cover this declaration too.


## Review changes – 27 November 2026 (afternoon)

| Page | What changed | Why (GOV.UK guidance) |
|---|---|---|
| Which currency are you paid in? | Radios (local currency, GBP, USD, EUR, Another currency) replaced by one type-ahead dropdown of every currency | Putting the local currency first revealed how the service treats the customer’s country. A long list suits the GOV.UK autocomplete pattern; it also removes a conditional reveal, so the page asks one thing |
| Current journey prototype stop | Experiment countries moved from the page into the design note | Customers must not be able to tell which journey they are on |
| What is your annual income before tax? | ‘Help working out your annual income’ details removed | Too many blocks stacked above the input. GOV.UK: keep content to what users need to answer the question |
| Check your answers | Warning text (‘We may XXXX…’) removed | Board decision: no warning message, test the based-on-trust assumption. The declaration paragraph stays |

Re-tested: 4 routes, 42 screens and states, 0 accessibility issues at desktop and 320px; 17 of 17 unit tests pass.


## Process flow update – 27 November 2026 (evening)

| Page | What changed | Why (GOV.UK guidance) |
|---|---|---|
| Do you have more than one job? (new) | Yes or No question after the country question. Yes goes to the current journey | One thing per page. The old type question mixed hours and number of jobs, so its options overlapped |
| What type of job do you have? | Replaces ‘Are you working full time, part time, or doing irregular or occasional work?’. 3 options: Full time, Part time, Irregular hours, each with a hint | The heading no longer lists the options; options do not overlap; short labels with definitions in hints |

Re-tested: 5 routes, 45 screens and states, 0 accessibility issues at desktop and 320px; 17 of 17 unit tests pass.

## Review changes – 28 November 2026

| Change | Why |
|---|---|
| ‘Who do you work for?’ asked on both routes | It was missing for customers who typed a job title not in the list. We need the employer for every case, and caseworkers need it to review the evidence. The question order is the same for everyone, so customers are not shown which route they are on. |
| Removed the evidence reminder and link from the No Evidence confirmation page | GOV.UK guidance on confirmation pages: tell users only what happens next and what they need to do. These customers do not need to do anything, so telling them about evidence adds worry and may lead to unnecessary contact. |
| Error message on ‘Who do you work for?’ changed from ‘Select who you work for’ to ‘Select if you work for a company or organisation or a private individual’ | GOV.UK radios guidance: when there are 2 options that are not yes and no, say ‘Select if [whatever it is]’. |

Checks: 45 screens, 0 accessibility issues. Unit tests 17 of 17 pass. Route walk passes on every route.



## GDS review actions – 28 November 2026 (V4)

Changes made after the GDS design, content and component review. Full detail in the [handover pack](handover/README.md).

| Change | Why (GOV.UK guidance) |
|---|---|
| Removed the extra ‘Error: ’ in 4 page title blocks (the layout already adds it) | Page titles: one ‘Error: ’ prefix |
| ‘Accept and send’; ‘send’ in heading, section heading and declaration | Check answers pattern; avoid ‘submit’. SLC to confirm |
| ‘Details sent’ panel on the No Evidence route | Confirmation pages say what happened. SLC to confirm |
| ‘Job’ on the income page | Use the same word for the same thing. SLC to confirm |
| GOV.UK accessible-autocomplete package | Recommended implementation for long lists |
| Placeholder links go to a ‘not part of the prototype’ page | Links must not disrupt research |
| Design notes hidden by default; neutral stop page; ‘Checking your answers’ on both routes | Participants cannot infer their route |
| Date errors highlight only the parts that are wrong | Date input error guidance |

Re-tested (single-file preview, headless Chromium): 236 screens and states across 8 routes and every error state, at 1280px and 320px. Every page has a unique title in GOV.UK format, error pages start ‘Error:’, error summary takes focus and each link moves focus to its field, inline errors are linked to their fields, no design notes or route hints show by default, no sideways scrolling. 0 problems. Unit and template checks: 26 of 26 pass.

**Not done:** the Prototype Kit pages could not be installed and run here – run `npm install`, `npm test` and the [accessibility test plan](handover/accessibility-test-plan.md) on the kit. Screen reader, speech recognition and disabled-user testing are still needed.
