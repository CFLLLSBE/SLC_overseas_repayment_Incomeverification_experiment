# Privacy and DPIA questions

For SLC’s privacy / Data Protection Impact Assessment review. Each question needs a named owner and an answer before the live build.

## Personal data the new journey collects

| Data | Page | Notes |
|---|---|---|
| Whether the customer lives in the UK; employment status; date they left the UK | As-is pages | Already collected today |
| Country they live in | Which country do you live in? | |
| Whether they have more than one job; type of job | New routing questions | |
| Job title | What is your job title? | Free text if not in the list |
| Industry | Which industry do you work in? | Open question whether this is needed (data minimisation) |
| Employer: company or organisation name, or ‘a private individual’ | Who do you work for? | The private individual’s name is deliberately **not** collected |
| Whether they have started the job; start date | Have you started this job? / When will you start this job? | |
| Currency; gross annual income | Currency / income pages | Financial data |
| Evidence files (payslips, contracts) | Upload evidence (as-is COCD) | Existing process |
| Ease rating, free-text comment, research opt-in | Give feedback | Free text may contain personal data despite the hint |
| Contact details shown back (email, phone, address) | Check and update your personal details (as-is) | Existing |

## Questions

| ID | Question | Owner | Answer |
|---|---|---|---|
| P-01 | What is the lawful basis for each new item of data? | [SLC DPO] | |
| P-02 | **Data minimisation:** do we need industry, employer name and start date? What is each used for? | [SLC policy] | |
| P-03 | **Automated decisions:** the income check and job-title match decide whether a customer must send evidence. Is this a solely automated decision with a legal or similarly significant effect (UK GDPR Article 22)? What human review is there, and how is it explained to customers? | [SLC DPO / policy] | |
| P-04 | Is the privacy notice updated to cover the new questions, the income check and the experiment? | [SLC DPO] | |
| P-05 | Where is the job title / income band data from (for example ILOSTAT)? Is any customer data sent to a third party or outside the UK to run the check? | [SLC data owner] | |
| P-06 | **Storage and access:** where are answers stored, who can see them (caseworkers, OPEX, robotic process), and how is access controlled and audited? | [SLC security] | |
| P-07 | **Retention:** how long are answers, check results, rule versions and evidence kept? | [SLC records] | |
| P-08 | **Logging:** application and error logs must not contain income, employer name, job title free text or feedback text. Who checks this? | [DevOps lead] | |
| P-09 | **Analytics:** which events are measured? Make sure no personal data goes into analytics (for example free-text job titles in URLs or events). Is there cookie consent? | [Performance analyst] | |
| P-10 | **Experiment:** do customers need to be told they may be part of a trial? How is allocation recorded? | [SLC policy / research ethics] | |
| P-11 | **Feedback:** how is free-text feedback stored, who reads it, and how is any personal data in it removed? | [SLC CX] | |
| P-12 | **Research opt-in:** is the consent wording right, and is the opt-in stored separately from the customer record? | [SLC DPO] | |
| P-13 | **Fraud:** what fraud and security controls apply to self-declared income without evidence? | [SLC counter-fraud] | |
| P-15 | **Second chance on the income check (V5):** the first income figure and whether it changed are kept with the application. Is that necessary and proportionate? Who can see it (caseworkers, counter-fraud), for how long, and can it be used in fraud decisions? Is the customer told? | [SLC DPO] / [SLC counter-fraud] | |
| P-16 | **Occupation codes (ISCO-08):** the job title is stored with an ISCO-08 code. Is the code used only for the income check, or also for reporting or profiling? If ESCO and ILOSTAT data are used, is any customer data sent outside SLC to look them up (it should not need to be – hold the lists locally)? | [SLC data owner] / [SLC DPO] | |
| P-17 | **Capture and save (V6, R1 flow):** a record of every submitted application (country, type of job, job title, ISCO-08 code, industry, income, currency, route and reason, change count) is saved to SLC’s own database ‘to learn from for future’. What is the lawful basis and purpose? Is it kept with the customer record or de-identified? Retention? Who can query it? | [SLC DPO] / [SLC data owner] | |
| P-18 | **Tracking changes before submitting (V6):** the number of changes is counted per session. Make sure the analytics event carries no answers or identifiers | [Performance analyst] | |
| P-14 | Who owns the DPIA and when will it be signed off? | [SLC DPO] | |

## Added in V7

| ID | Question | Owner |
|---|---|---|
| P-19 | On the upload evidence route, evidence is now uploaded **before** the customer submits (V7, R-11). Where are uploaded files held before submission, for how long, and are they deleted if the customer leaves without submitting? | [SLC data protection] / [SLC operations] |
| P-20 | V7.2 saves whether part time and irregular hours customers confirmed or changed their income (`incomeConfirmed`, `firstIncome`). Confirm the purpose (learning), who can see it and how long it is kept | [SLC data protection] |
