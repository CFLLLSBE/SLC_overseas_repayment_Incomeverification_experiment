# Design brief: overseas repayment self-declaration prototype

## Goal

Build a prototype of the student loan overseas repayment service in which customers **self-declare their employment status and income**, so the service can work out:

- whether they need to repay their student loan
- how much they need to pay

Customers should **not have to upload evidence up front**. Evidence is only requested later, if their declaration is picked for a check.

## Design standards

- Follow the GOV.UK Design System (GDS): design principles, components and styles.
- Base the prototype on the current overseas repayment journey, with the changes below.

## Changes to the current journey

### 1. Employment status

Ask whether the customer works:

- full time
- part time
- in casual employment

"Casual employment" is not a term most customers use. Suggest plain-English wording for it.

### 2. Job title

Ask for the customer's job title.

Recommend the best interaction pattern: a dropdown list, or suggestions that appear after the customer types a few characters. Refer to what other services do, for example in banking and insurance, so the pattern is familiar and avoids confusion.

### 3. Job industry

Ask which industry the customer works in.

### 4. Warning when answers do not match

Assume an automated (AI) check runs in the background. If the declared income does not make sense for the job title in the country the customer has declared, show a warning that prompts them to check their details and edit anything that is wrong.

### 5. Final screen

Show a recap of everything the customer has entered, with a caveat that:

- a sample of declarations will be checked
- the customer may be asked to submit evidence

## Original brief

The brief as first written, kept for reference:

> build a prototype for student loan overseas repayment service for customers to self-declare their employment status and income to work out whether they are eligible to pay their student loan and how much they need to pay without uploading evidence at first place. apply GDS design principle, component and style. Build the prototype base on the current journey with edit - Add 1) employment status - Full Time, Part time, or causal employement (suggest layman terms for casual employment) , 2) Job title (suggest the best UX whether it is better to use drop box or auto prompt after typing few characters). Reference to what other services or companies would do is the best avoid confusion. e.g. Banking, insurance industry. 3) job industries 4) warning message (assume robot auto check at the backend). If AI spot that the job title in the country they self-declared doesn't make sense the income they reported, a warning message will pop up to prompt customers to check against their info and edit it if any error. Final screen a recap on all information and caveat sample check will be conducted and customers might be asked to submit evience
