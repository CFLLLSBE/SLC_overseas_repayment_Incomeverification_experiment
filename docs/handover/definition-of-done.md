# Definition of done – next prototype update

From the GDS design, content and component review of V3. Status as at V6, 30 November 2026.

| # | Item | Status | Notes |
|---|---|---|---|
| 1 | Prototype Kit version confirmed as the source of truth | ✅ Done | Stated in README and this pack. Single-file version labelled preview only |
| 2 | Official GOV.UK Frontend components used for new pages | ✅ Done | All new pages use GOV.UK Frontend macros. Autocomplete now uses the GOV.UK package |
| 3 | Every page has a unique GOV.UK-format `<title>` | ✅ Done | Checked by unit test (templates) and browser walk (preview) |
| 4 | Error page titles start `Error:` | ✅ Done | Fixed 4 pages that would have shown ‘Error: Error:’ |
| 5 | New confirmation panels say what happened | ✅ Done | V6: ‘Details submitted’. SLC to record (D-02) |
| 6 | Decision recorded on ‘Accept and send’ vs ‘Accept and submit’ | ✅ Team decision (V6) | ‘Accept and submit’ and ‘submit’ at the final step on every route. SLC to record the reason (D-01) |
| 7 | ‘Job’ vs ‘employment’ decision recorded | 🟡 Proposed | V4 uses ‘job’. SLC sign-off needed (D-03) |
| 8 | Current-service content problems logged separately for SLC | ✅ Done | [current-service-content-backlog.md](current-service-content-backlog.md) |
| 9 | Accessible autocomplete implementation confirmed and tested | 🟡 Implemented, not yet tested | Needs a kit install and the manual checks in the [test plan](accessibility-test-plan.md) |
| 10 | NVDA and VoiceOver checks completed | 🔴 To do | [Test plan](accessibility-test-plan.md) |
| 11 | Keyboard-only and 400% zoom checks completed | 🔴 To do | [Test plan](accessibility-test-plan.md) |
| 12 | Privacy / DPIA questions have named owners | 🟡 Questions written | Owners to fill in: [privacy-dpia-questions.md](privacy-dpia-questions.md) |
| 13 | Experiment routing rules have named owners | 🟡 Register written | Owners to fill in: [routing-rules.md](routing-rules.md) |
| 14 | Design notes hidden by default in the research version | ✅ Done | Kit and preview |
| 15 | Customers cannot tell from the interface whether they are in the No Evidence experiment | ✅ Done for the prototype | ‘Checking your answers’ on both routes; neutral stop page; no notes or tags. Confirm in research |
| 16 | Automated accessibility checks pass again | 🟡 Preview passes | Re-run on the kit after install |
| 17 | 320px reflow check passes again | 🟡 Preview passes | Re-run on the kit after install |
| 18 | All route and unit tests pass again | ✅ Done | V6: 48 of 48 unit, template and route checks; preview route walk passes on 15 routes (470 screens and error states) at 1280px and 320px |

## Added for V7 (1 December)

- [x] Income question uses ‘gross annual income’ with the plain-words explanation everywhere it appears
- [x] Industry hint shortened; ‘Other’ always last and always shown
- [x] Interruption page after a first failed income check (GOV.UK pattern, no form fields in the panel)
- [x] Upload evidence route: recap with ‘Your evidence’ before ‘Accept and submit’
- [x] 54 of 54 unit and route tests pass; preview route walk passes at 1280px and 320px
- [ ] Team decision recorded on the recap checkbox and holding uploaded files before submission (Q-14, P-19)
- [ ] GOV.UK Frontend v6.4.0+ confirmed for the live interruption panel (Q-15)
- [ ] Interruption page tested with NVDA, VoiceOver, keyboard only and 400% zoom
- [x] V7.1: job title asked for part time and irregular hours, saved with its ISCO-08 code (no income check)
- [x] V7.2: part time and irregular hours see ‘Is your gross annual income correct?’ once; answer saved (`incomeConfirmed`)
- [x] V7.3: every route ends on the same ‘Thanks, you’re done’ page (fixed – do not change)
- [x] V7.4: income check on Continue after the income page; failed check → interruption → upload evidence → Check your answers → Accept and submit → Thanks, you’re done
- [x] V7.5: ‘No, change my income’ → currency page → income page → check again


## V8 (18 December, R3 board)

- [x] Full time randomised 50/50 (Control → BAU), part time and irregular hours always Intervention
- [x] ‘Which industry does your employer work in?’ before ‘What is your job title?’ on every route
- [x] Part time and irregular hours: new questions, then upload evidence (no interruption)
- [x] 10% risk sample of passes → upload evidence
- [x] experiment_condition / routing_decision / risk_sampled saved with every case
- [x] 71 of 71 tests pass; preview walk 546 screens, 0 problems, 9 identical final pages
- [ ] Live randomisation and sampling designed server-side and auditable (Q-17)
- [ ] Board questions answered: one chance (Q-16), IAG change on final page (Q-18), ‘Confirm and submit’ (Q-19)

## V8.1 (18 December, team request)

- [x] Randomisation and 10% risk sample no longer simulated; team switches removed – every path is repeatable
- [x] Excluded customers end on “End of the prototype” (routed back to BAU in the live service)
- [x] 68 of 68 tests pass; preview walk 656 screens, 0 problems, 8 identical final pages
- [ ] Live service builds R-12 (randomisation) and R-13 (10% risk sample) server-side and auditable (Q-17)

## V8.2 (18 December, team request)

- [x] Check your answers: ‘Any information found to be false may be regarded as fraudulent.’ is the last line before ‘Accept and submit’ on every route
- [x] 69 of 69 tests pass; route walk checks the line on all 22 Check your answers screens, 0 problems
- [x] V8.3: 78 of 78 tests pass (number formats, change of job title or type of job on Check your answers, Back after ‘No, change my income’, country names); route walk 0 problems
