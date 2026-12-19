# Job title list: ISCO-08 mapping

Version 5, 29 November 2026. Generated from `app/lib/data.js`.

## What this is

Every job title in the prototype list now carries an **ISCO-08** occupation code. ISCO-08 is the International Labour Organization’s International Standard Classification of Occupations. ILOSTAT publishes its labour statistics, including earnings, using it.

- The code is stored with the customer’s answer (`D.jobCode()`). It is **never shown to customers**.
- The code is a 4-digit **unit group**. Its first digit is the **major group** (for example 2 = Professionals).
- A job title the customer types that is not in the list has **no code**. They go to the upload evidence route, as before (routing rule R-06).
- The income check in the prototype still uses the illustrative salary range for each title. In the live build it should use benchmark data looked up by ISCO-08 code and country (see Q-08).

## Important: the list is illustrative

- The 75 titles are examples for research, not the production list.
- Codes marked **To confirm** are a best match for a broad or ambiguous title (for example ‘Engineer’ or ‘Project manager’ could sit in several unit groups). The SLC data owner must confirm them, or replace the title with more specific ones.
- All codes should be checked against the official ISCO-08 structure before use in the live service.

## Recommendation for the live build

| Layer | Suggested source | Why |
|---|---|---|
| Job titles customers search, and alternative names | ESCO (European Commission occupation list) | Thousands of everyday job titles and alternative names, each linked to an ISCO-08 code |
| Occupation code | ISCO-08 4-digit unit group | Stored with the answer |
| Income benchmark | ILOSTAT earnings by occupation and country | Comparison data for the income check |
| Exchange rates | Agreed official source | Converts income to pounds before the check |

**Check before committing:** ILOSTAT earnings by occupation are often published only by ISCO-08 **major group** (1 digit), and not for every country or year. Confirm the level of detail available for Australia, Canada, Germany, the United Arab Emirates and the United States. If only major groups are available, the income check can only compare against broad groups (for example all ‘Professionals’), with wider ranges. See decision D-12 and question Q-08 in decision-log.md.

## Mapping

| Job title | ISCO-08 code | Unit group | Major group | Status |
|---|---|---|---|---|
| Accountant | 2411 | Accountants | 2 Professionals | Matched |
| Actor | 2655 | Actors | 2 Professionals | Matched |
| Administrator | 4110 | General office clerks | 4 Clerical support workers | **To confirm** |
| Architect | 2161 | Building architects | 2 Professionals | Matched |
| Au pair | 5311 | Child care workers | 5 Service and sales workers | Matched |
| Barista | 5132 | Bartenders | 5 Service and sales workers | **To confirm** |
| Bartender | 5132 | Bartenders | 5 Service and sales workers | Matched |
| Biomedical scientist | 2131 | Biologists, botanists, zoologists and related professionals | 2 Professionals | **To confirm** |
| Bookkeeper | 4311 | Accounting and bookkeeping clerks | 4 Clerical support workers | Matched |
| Bricklayer | 7112 | Bricklayers and related workers | 7 Craft and related trades workers | Matched |
| Business analyst | 2421 | Management and organization analysts | 2 Professionals | Matched |
| Care worker | 5322 | Home-based personal care workers | 5 Service and sales workers | Matched |
| Carpenter | 7115 | Carpenters and joiners | 7 Craft and related trades workers | Matched |
| Chef | 3434 | Chefs | 3 Technicians and associate professionals | Matched |
| Civil engineer | 2142 | Civil engineers | 2 Professionals | Matched |
| Cleaner | 9112 | Cleaners and helpers in offices, hotels and other establishments | 9 Elementary occupations | Matched |
| Consultant | 2421 | Management and organization analysts | 2 Professionals | **To confirm** |
| Content creator | 2641 | Authors and related writers | 2 Professionals | **To confirm** |
| Copywriter | 2641 | Authors and related writers | 2 Professionals | Matched |
| Customer service adviser | 4222 | Contact centre information clerks | 4 Clerical support workers | Matched |
| Data analyst | 2511 | Systems analysts | 2 Professionals | **To confirm** |
| Data scientist | 2511 | Systems analysts | 2 Professionals | **To confirm** |
| Delivery driver | 8322 | Car, taxi and van drivers | 8 Plant and machine operators, and assemblers | Matched |
| Dentist | 2261 | Dentists | 2 Professionals | Matched |
| Designer | 2166 | Graphic and multimedia designers | 2 Professionals | Matched |
| Doctor | 2211 | Generalist medical practitioners | 2 Professionals | Matched |
| Electrician | 7411 | Building and related electricians | 7 Craft and related trades workers | Matched |
| Engineer | 2149 | Engineering professionals not elsewhere classified | 2 Professionals | **To confirm** |
| English language teacher | 2353 | Other language teachers | 2 Professionals | Matched |
| Events coordinator | 3332 | Conference and event planners | 3 Technicians and associate professionals | Matched |
| Farm worker | 9211 | Crop farm labourers | 9 Elementary occupations | **To confirm** |
| Financial analyst | 2413 | Financial analysts | 2 Professionals | Matched |
| Fitness instructor | 3423 | Fitness and recreation instructors and program leaders | 3 Technicians and associate professionals | Matched |
| Flight attendant | 5111 | Travel attendants and travel stewards | 5 Service and sales workers | Matched |
| Hairdresser | 5141 | Hairdressers | 5 Service and sales workers | Matched |
| Hotel receptionist | 4224 | Hotel receptionists | 4 Clerical support workers | Matched |
| HR adviser | 2423 | Personnel and careers professionals | 2 Professionals | Matched |
| Investment banker | 2412 | Financial and investment advisers | 2 Professionals | **To confirm** |
| IT support technician | 3512 | Information and communications technology user support technicians | 3 Technicians and associate professionals | Matched |
| Journalist | 2642 | Journalists | 2 Professionals | Matched |
| Lawyer | 2611 | Lawyers | 2 Professionals | Matched |
| Lecturer | 2310 | University and higher education teachers | 2 Professionals | Matched |
| Marketing manager | 1221 | Sales and marketing managers | 1 Managers | Matched |
| Marketing executive | 2431 | Advertising and marketing professionals | 2 Professionals | Matched |
| Mechanic | 7231 | Motor vehicle mechanics and repairers | 7 Craft and related trades workers | Matched |
| Midwife | 2222 | Midwifery professionals | 2 Professionals | Matched |
| Musician | 2652 | Musicians, singers and composers | 2 Professionals | Matched |
| Nurse | 2221 | Nursing professionals | 2 Professionals | Matched |
| Operations manager | 1219 | Business services and administration managers not elsewhere classified | 1 Managers | **To confirm** |
| Paramedic | 3258 | Ambulance workers | 3 Technicians and associate professionals | Matched |
| Pharmacist | 2262 | Pharmacists | 2 Professionals | Matched |
| Photographer | 3431 | Photographers | 3 Technicians and associate professionals | Matched |
| Physiotherapist | 2264 | Physiotherapists | 2 Professionals | Matched |
| Pilot | 3153 | Aircraft pilots and related associate professionals | 3 Technicians and associate professionals | Matched |
| Plumber | 7126 | Plumbers and pipe fitters | 7 Craft and related trades workers | Matched |
| Product manager | 1219 | Business services and administration managers not elsewhere classified | 1 Managers | **To confirm** |
| Project manager | 1219 | Business services and administration managers not elsewhere classified | 1 Managers | **To confirm** |
| Recruitment consultant | 3333 | Employment agents and contractors | 3 Technicians and associate professionals | Matched |
| Research scientist | 2131 | Biologists, botanists, zoologists and related professionals | 2 Professionals | **To confirm** |
| Restaurant manager | 1412 | Restaurant managers | 1 Managers | Matched |
| Retail assistant | 5223 | Shop sales assistants | 5 Service and sales workers | Matched |
| Sales executive | 3322 | Commercial sales representatives | 3 Technicians and associate professionals | Matched |
| Secondary school teacher | 2330 | Secondary education teachers | 2 Professionals | Matched |
| Primary school teacher | 2341 | Primary school teachers | 2 Professionals | Matched |
| Security guard | 5414 | Security guards | 5 Service and sales workers | Matched |
| Ski instructor | 3423 | Fitness and recreation instructors and program leaders | 3 Technicians and associate professionals | Matched |
| Social worker | 2635 | Social work and counselling professionals | 2 Professionals | Matched |
| Software developer | 2512 | Software developers | 2 Professionals | Matched |
| Teaching assistant | 5312 | Teachers’ aides | 5 Service and sales workers | Matched |
| Tour guide | 5113 | Travel guides | 5 Service and sales workers | Matched |
| Translator | 2643 | Translators, interpreters and other linguists | 2 Professionals | Matched |
| Veterinary surgeon | 2250 | Veterinarians | 2 Professionals | Matched |
| Waiter or waitress | 5131 | Waiters | 5 Service and sales workers | Matched |
| Warehouse operative | 9333 | Freight handlers | 9 Elementary occupations | **To confirm** |
| Youth worker | 3412 | Social work associate professionals | 3 Technicians and associate professionals | **To confirm** |

75 job titles: 59 matched, 16 to confirm.
