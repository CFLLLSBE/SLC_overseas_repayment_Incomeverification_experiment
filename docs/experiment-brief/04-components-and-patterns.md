# 4. GOV.UK components and patterns

Use **GOV.UK Frontend** components (Nunjucks macros or the same HTML) and SLC’s live GOV.UK layout, header and footer. Do not copy markup or CSS from the single-file preview.

## 4.1 Components by screen

| Screen | Components | Notes |
|---|---|---|
| All question pages | Back link, Button, Error summary, Error message | Error summary title “There is a problem”; links focus the field |
| Do you live in the UK? / More than one job? / Started this job? | Radios (inline Yes/No) | Question as page heading (`isPageHeading`) |
| Employment status / Type of job | Radios with hints | Definitions in hints, not in the heading |
| Who do you work for? | Radios with conditional reveal, Text input | Name box only for “A company or organisation”; 100 characters max |
| Which country / employer’s industry / currency | Select + **accessible-autocomplete** | Show all values on focus; industry “Other” always shown and last |
| Job title | Text input + **accessible-autocomplete** (free text) | Typed value accepted if not in list |
| When did you leave the UK? / When will you start? | Date input | Highlight only missing parts; all 3 when not a real date or out of range |
| Gross annual income | Text input with **prefix** (currency code), `inputmode="decimal"` | Width-10; no example in hint |
| Checking your answers | Status message (`role="status"`) | Replace the prototype’s meta refresh with a server-side wait/poll |
| Is your gross annual income correct? | **Panel – interruption variant**, inverse Button, inverse link | Needs GOV.UK Frontend **v6.4.0+** (Q-15). Kit is on v5 so HTML is written out with fallback styles |
| Upload your supporting evidence | File upload (multiple), Details | BMP, JPEG, PDF, PNG, TIFF; 16MB |
| Check your answers | Summary list with Change actions (`visuallyHiddenText`), Button (`preventDoubleClick`) | Sections: Your circumstances, Your work and income, Your evidence |
| Thanks, you’re done / Thank you for your feedback | Panel (confirmation) | Final page fixed |
| Feedback | Radios, Character count (1,200), Checkboxes | |
| Start page | Warning text, Start button | As-is |
| Layout | Header, Phase banner (Beta), Footer, Skip link | Use the live service’s versions |

## 4.2 Patterns used

| GOV.UK pattern | Where | Why |
|---|---|---|
| **Question pages** – one thing per page | Every new question | Simple, mobile-friendly, clear errors |
| **Interruption pages** | Is your gross annual income correct? | Stops customers at a likely mistake without a warning; no form fields in the panel |
| **Check answers** | Check your answers | Review and change before submitting; declaration above the button |
| **Confirmation pages** | Thanks, you’re done | Tells people what happens next |
| **Dates** | Date left UK, start date | Standard date input and error rules |
| **Ask users for… addresses/names** (principle) | Employer name only for organisations | Collect only what is needed |
| **Validation / error messages** | All forms | Messages from `docs/handover/build-notes.md` |
| **Page titles** | All pages | `[Heading] – Update your employment details – GOV.UK`, with `Error: ` prefix when errors show |

## 4.3 Accessibility to test before live

NVDA + Chrome, VoiceOver + Safari, keyboard only, 400% zoom and speech recognition – especially the autocompletes (typing, no results, Escape, Tab, announcements, mobile), the interruption panel, the “Checking your answers” page and every error state. Automated checks and 320px reflow pass on the preview only. See `docs/handover/accessibility-test-plan.md`.
