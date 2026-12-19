// Illustrative data only. Thresholds, exchange rates and salary ranges are
// placeholders for design testing and must not be used for real decisions.

// [country, currency, price-level band]
const COUNTRIES = [
  ['Australia', 'AUD', 1.1], ['Austria', 'EUR', 1], ['Belgium', 'EUR', 1], ['Brazil', 'BRL', 0.5], ['Canada', 'CAD', 1], ['China', 'CNY', 0.6],
  ['Cyprus', 'EUR', 0.8], ['Czechia', 'CZK', 0.7], ['Denmark', 'DKK', 1.2], ['Egypt', 'EGP', 0.2], ['Finland', 'EUR', 1.1], ['France', 'EUR', 1],
  ['Germany', 'EUR', 1], ['Ghana', 'GHS', 0.3], ['Greece', 'EUR', 0.7], ['Hong Kong', 'HKD', 1], ['India', 'INR', 0.3], ['Indonesia', 'IDR', 0.3],
  ['Ireland', 'EUR', 1.1], ['Israel', 'ILS', 1.1], ['Italy', 'EUR', 0.9], ['Japan', 'JPY', 0.9], ['Kenya', 'KES', 0.4], ['Malaysia', 'MYR', 0.4],
  ['Malta', 'EUR', 0.8], ['Mexico', 'MXN', 0.5], ['Netherlands', 'EUR', 1.1], ['New Zealand', 'NZD', 1], ['Nigeria', 'NGN', 0.3], ['Norway', 'NOK', 1.2],
  ['Pakistan', 'PKR', 0.2], ['Philippines', 'PHP', 0.3], ['Poland', 'PLN', 0.6], ['Portugal', 'EUR', 0.8], ['Qatar', 'QAR', 0.9], ['Saudi Arabia', 'SAR', 0.7],
  ['Singapore', 'SGD', 1.1], ['South Africa', 'ZAR', 0.5], ['South Korea', 'KRW', 0.9], ['Spain', 'EUR', 0.8], ['Sweden', 'SEK', 1.1], ['Switzerland', 'CHF', 1.4],
  ['Thailand', 'THB', 0.4], ['Turkey', 'TRY', 0.4], ['United Arab Emirates', 'AED', 0.9], ['United States', 'USD', 1.2], ['Vietnam', 'VND', 0.3]
].map(([name, currency, band]) => ({ name, currency, band }))

// code: [name, GBP per 1 unit]
const CURRENCIES = {
  GBP: ['Pounds sterling', 1], AUD: ['Australian dollars', 0.51], EUR: ['Euros', 0.87], BRL: ['Brazilian reais', 0.14], CAD: ['Canadian dollars', 0.55],
  CNY: ['Chinese yuan', 0.105], CZK: ['Czech koruna', 0.036], DKK: ['Danish kroner', 0.117], EGP: ['Egyptian pounds', 0.016], GHS: ['Ghanaian cedis', 0.07],
  HKD: ['Hong Kong dollars', 0.098], INR: ['Indian rupees', 0.0086], IDR: ['Indonesian rupiah', 0.000046], ILS: ['Israeli shekels', 0.22], JPY: ['Japanese yen', 0.005],
  KES: ['Kenyan shillings', 0.0059], MYR: ['Malaysian ringgit', 0.18], MXN: ['Mexican pesos', 0.041], NZD: ['New Zealand dollars', 0.45], NGN: ['Nigerian naira', 0.0005],
  NOK: ['Norwegian kroner', 0.075], PKR: ['Pakistani rupees', 0.0027], PHP: ['Philippine pesos', 0.013], PLN: ['Polish zloty', 0.205], QAR: ['Qatari riyals', 0.21],
  SAR: ['Saudi riyals', 0.2], SGD: ['Singapore dollars', 0.58], ZAR: ['South African rand', 0.043], KRW: ['South Korean won', 0.00054], SEK: ['Swedish kronor', 0.08],
  CHF: ['Swiss francs', 0.95], THB: ['Thai baht', 0.023], TRY: ['Turkish lira', 0.018], AED: ['UAE dirhams', 0.21], USD: ['US dollars', 0.76], VND: ['Vietnamese dong', 0.00003]
}


// ISCO-08 unit group (4-digit code) for each job title in the list (V5, 29 November).
// ISCO-08 is the International Labour Organization's classification of occupations, used by ILOSTAT.
// The prototype list is illustrative. Codes marked '?' are a best match for a broad or ambiguous
// title and must be confirmed by the SLC data owner (live: take titles and codes from ESCO, which links job titles to ISCO-08).
const ISCO_MAJOR = {
  1: 'Managers', 2: 'Professionals', 3: 'Technicians and associate professionals', 4: 'Clerical support workers',
  5: 'Service and sales workers', 6: 'Skilled agricultural, forestry and fishery workers', 7: 'Craft and related trades workers',
  8: 'Plant and machine operators, and assemblers', 9: 'Elementary occupations', 0: 'Armed forces occupations'
}
const ISCO = {
  Accountant: ['2411', 'Accountants'], Actor: ['2655', 'Actors'], Administrator: ['4110?', 'General office clerks'], Architect: ['2161', 'Building architects'],
  'Au pair': ['5311', 'Child care workers'], Barista: ['5132?', 'Bartenders'], Bartender: ['5132', 'Bartenders'], 'Biomedical scientist': ['2131?', 'Biologists, botanists, zoologists and related professionals'],
  Bookkeeper: ['4311', 'Accounting and bookkeeping clerks'], Bricklayer: ['7112', 'Bricklayers and related workers'], 'Business analyst': ['2421', 'Management and organization analysts'], 'Care worker': ['5322', 'Home-based personal care workers'],
  Carpenter: ['7115', 'Carpenters and joiners'], Chef: ['3434', 'Chefs'], 'Civil engineer': ['2142', 'Civil engineers'], Cleaner: ['9112', 'Cleaners and helpers in offices, hotels and other establishments'],
  Consultant: ['2421?', 'Management and organization analysts'], 'Content creator': ['2641?', 'Authors and related writers'], Copywriter: ['2641', 'Authors and related writers'],
  'Customer service adviser': ['4222', 'Contact centre information clerks'], 'Data analyst': ['2511?', 'Systems analysts'], 'Data scientist': ['2511?', 'Systems analysts'],
  'Delivery driver': ['8322', 'Car, taxi and van drivers'], Dentist: ['2261', 'Dentists'], Designer: ['2166', 'Graphic and multimedia designers'], Doctor: ['2211', 'Generalist medical practitioners'],
  Electrician: ['7411', 'Building and related electricians'], Engineer: ['2149?', 'Engineering professionals not elsewhere classified'], 'English language teacher': ['2353', 'Other language teachers'],
  'Events coordinator': ['3332', 'Conference and event planners'], 'Farm worker': ['9211?', 'Crop farm labourers'], 'Financial analyst': ['2413', 'Financial analysts'],
  'Fitness instructor': ['3423', 'Fitness and recreation instructors and program leaders'], 'Flight attendant': ['5111', 'Travel attendants and travel stewards'], Hairdresser: ['5141', 'Hairdressers'],
  'Hotel receptionist': ['4224', 'Hotel receptionists'], 'HR adviser': ['2423', 'Personnel and careers professionals'], 'Investment banker': ['2412?', 'Financial and investment advisers'],
  'IT support technician': ['3512', 'Information and communications technology user support technicians'], Journalist: ['2642', 'Journalists'], Lawyer: ['2611', 'Lawyers'],
  Lecturer: ['2310', 'University and higher education teachers'], 'Marketing manager': ['1221', 'Sales and marketing managers'], 'Marketing executive': ['2431', 'Advertising and marketing professionals'],
  Mechanic: ['7231', 'Motor vehicle mechanics and repairers'], Midwife: ['2222', 'Midwifery professionals'], Musician: ['2652', 'Musicians, singers and composers'], Nurse: ['2221', 'Nursing professionals'],
  'Operations manager': ['1219?', 'Business services and administration managers not elsewhere classified'], Paramedic: ['3258', 'Ambulance workers'], Pharmacist: ['2262', 'Pharmacists'], Photographer: ['3431', 'Photographers'],
  Physiotherapist: ['2264', 'Physiotherapists'], Pilot: ['3153', 'Aircraft pilots and related associate professionals'], Plumber: ['7126', 'Plumbers and pipe fitters'], 'Product manager': ['1219?', 'Business services and administration managers not elsewhere classified'],
  'Project manager': ['1219?', 'Business services and administration managers not elsewhere classified'], 'Recruitment consultant': ['3333', 'Employment agents and contractors'], 'Research scientist': ['2131?', 'Biologists, botanists, zoologists and related professionals'],
  'Restaurant manager': ['1412', 'Restaurant managers'], 'Retail assistant': ['5223', 'Shop sales assistants'], 'Sales executive': ['3322', 'Commercial sales representatives'],
  'Secondary school teacher': ['2330', 'Secondary education teachers'], 'Primary school teacher': ['2341', 'Primary school teachers'], 'Security guard': ['5414', 'Security guards'],
  'Ski instructor': ['3423', 'Fitness and recreation instructors and program leaders'], 'Social worker': ['2635', 'Social work and counselling professionals'], 'Software developer': ['2512', 'Software developers'],
  'Teaching assistant': ['5312', 'Teachers’ aides'], 'Tour guide': ['5113', 'Travel guides'], Translator: ['2643', 'Translators, interpreters and other linguists'], 'Veterinary surgeon': ['2250', 'Veterinarians'],
  'Waiter or waitress': ['5131', 'Waiters'], 'Warehouse operative': ['9333?', 'Freight handlers'], 'Youth worker': ['3412?', 'Social work associate professionals']
}

// [job title, typical full-time low £k, high £k (UK-equivalent), other words people search for]
const JOBS = [
  ['Accountant', 30, 75, 'finance cpa bookkeeping'], ['Actor', 12, 60, 'performer'], ['Administrator', 20, 35, 'admin office clerk'], ['Architect', 32, 80, ''],
  ['Au pair', 8, 20, 'nanny childcare'], ['Barista', 17, 27, 'coffee cafe'], ['Bartender', 17, 30, 'bar staff barman barmaid'], ['Biomedical scientist', 28, 60, 'lab'],
  ['Bookkeeper', 22, 40, 'accounts'], ['Bricklayer', 25, 50, 'builder'], ['Business analyst', 35, 80, 'ba'], ['Care worker', 18, 30, 'carer support worker'],
  ['Carpenter', 24, 48, 'joiner'], ['Chef', 20, 50, 'cook kitchen'], ['Civil engineer', 30, 75, ''], ['Cleaner', 16, 26, 'housekeeper janitor'],
  ['Consultant', 35, 120, 'management adviser'], ['Content creator', 12, 70, 'influencer youtuber'], ['Copywriter', 24, 55, 'writer'],
  ['Customer service adviser', 19, 32, 'call centre support agent'], ['Data analyst', 28, 65, 'analytics'], ['Data scientist', 40, 100, 'machine learning'],
  ['Delivery driver', 18, 34, 'courier rider'], ['Dentist', 50, 140, ''], ['Designer', 25, 65, 'graphic ux ui'], ['Doctor', 40, 150, 'gp physician medical surgeon'],
  ['Electrician', 26, 55, 'sparky'], ['Engineer', 30, 80, 'mechanical electrical'], ['English language teacher', 14, 40, 'tefl esl tesol tutor'],
  ['Events coordinator', 22, 42, 'event planner'], ['Farm worker', 16, 30, 'fruit picker agriculture'], ['Financial analyst', 35, 100, 'finance investment'],
  ['Fitness instructor', 16, 40, 'personal trainer pt gym'], ['Flight attendant', 20, 45, 'cabin crew air steward'], ['Hairdresser', 16, 35, 'barber stylist'],
  ['Hotel receptionist', 18, 30, 'front desk'], ['HR adviser', 26, 55, 'human resources people'], ['Investment banker', 60, 250, 'banking'],
  ['IT support technician', 22, 45, 'helpdesk'], ['Journalist', 22, 60, 'reporter editor'], ['Lawyer', 40, 160, 'solicitor attorney barrister legal'],
  ['Lecturer', 35, 80, 'professor academic university'], ['Marketing manager', 32, 80, 'brand'], ['Marketing executive', 22, 40, 'digital social media'],
  ['Mechanic', 22, 45, 'vehicle technician'], ['Midwife', 28, 55, ''], ['Musician', 10, 60, 'singer dj'], ['Nurse', 26, 55, 'rn registered nursing'],
  ['Operations manager', 35, 90, ''], ['Paramedic', 28, 50, 'ambulance emt'], ['Pharmacist', 38, 75, 'chemist'], ['Photographer', 15, 50, ''],
  ['Physiotherapist', 28, 60, 'physio'], ['Pilot', 50, 180, 'airline first officer captain'], ['Plumber', 26, 55, ''], ['Product manager', 45, 110, 'pm'],
  ['Project manager', 35, 90, 'pm programme'], ['Recruitment consultant', 24, 70, 'recruiter headhunter'], ['Research scientist', 30, 70, 'researcher postdoc'],
  ['Restaurant manager', 25, 48, ''], ['Retail assistant', 17, 27, 'shop sales assistant cashier'], ['Sales executive', 24, 70, 'account manager rep'],
  ['Secondary school teacher', 28, 60, 'high school'], ['Primary school teacher', 26, 55, 'elementary'], ['Security guard', 19, 32, ''],
  ['Ski instructor', 12, 35, 'snowboard seasonal'], ['Social worker', 28, 50, ''], ['Software developer', 30, 90, 'software engineer programmer coder web developer'],
  ['Teaching assistant', 15, 26, 'ta classroom'], ['Tour guide', 14, 32, 'travel rep'], ['Translator', 20, 50, 'interpreter'], ['Veterinary surgeon', 35, 85, 'vet'],
  ['Waiter or waitress', 16, 28, 'server waiting staff front of house'], ['Warehouse operative', 19, 30, 'picker packer'], ['Youth worker', 20, 35, '']
].map(([title, low, high, alt]) => {
  const [code, unitGroup] = ISCO[title] || []
  const isco = code ? { code: code.replace('?', ''), unitGroup, majorGroup: ISCO_MAJOR[code[0]], toConfirm: code.endsWith('?') } : null
  return { title, low, high, alt, isco }
})

// V7 (1 December): 'Other industry' is now 'Other'. It is always last and always shown in the autocomplete, even when nothing matches.
const INDUSTRIES = [
  'Arts, entertainment and sport', 'Banking, finance and insurance',
  'Building and construction', 'Charity and not-for-profit', 'Education and childcare', 'Energy, water and utilities', 'Farming, forestry and fishing',
  'Government and public services', 'Hair, beauty and personal services', 'Health and social care', 'Hospitality (hotels, restaurants, bars and catering)', 'IT, software and telecoms', 'Law and legal services',
  'Manufacturing and engineering', 'Marketing, advertising and media', 'Mining, oil and gas', 'Property and real estate', 'Science and research',
  'Shops, retail and wholesale', 'Tourism and travel', 'Transport, delivery and storage', 'Other'
]

// Other words customers use, so typing them finds the right industry
const INDUSTRY_ALT = {
  'Hospitality (hotels, restaurants, bars and catering)': 'bar pub bartender hotel restaurant cafe café catering food drink accommodation hostel',
  'Charity and not-for-profit': 'charity ngo non-profit nonprofit foundation',
  'Education and childcare': 'school university college teaching nursery',
  'Health and social care': 'hospital clinic nhs care home nursing',
  'IT, software and telecoms': 'tech technology computing software',
  'Shops, retail and wholesale': 'shop store supermarket',
  'Banking, finance and insurance': 'bank accounting',
  'Transport, delivery and storage': 'logistics warehouse shipping airline courier'
}

// Asked only of customers with one job (V6, R1 flow): full time -> job title and the income check (No Evidence route);
// part time and irregular hours -> the experiment's upload evidence route (V7.1: job title asked and saved, no income check).
// f = [low, high] multipliers (V5 and earlier; not used from V6 – only full time reaches the income check)
const WORK_TYPES = {
  full: { label: 'Full time', hint: 'You usually work 35 hours or more a week', phrase: 'working full time as', f: [1, 1] },
  part: { label: 'Part time', hint: 'You usually work fewer than 35 hours a week', phrase: 'working part time as', f: [0.2, 0.65] },
  casual: { label: 'Irregular hours', hint: 'Your hours change from week to week, or you only work when you’re needed. For example, casual, zero-hours, seasonal or agency work', phrase: 'working irregular hours as', f: [0.05, 0.65] }
}

const EMPLOYMENT_STATUSES = {
  none: 'Not working',
  employed: 'Employed (including parental leave)',
  self: 'Self-employed / Freelance'
}

// Placeholder – SLC to confirm the service standard for sending an update
const UPDATE_WORKING_DAYS = 'XX'

// Sample customer shown on the personal details page (fictional)
const SAMPLE_PERSON = { email: 'alex.morgan@example.com', mobile: 'Not provided', home: '020 7946 0000', address: ['1 Example Street', 'Kelham Island', 'Sheffield', 'S3 8AA'] }

// Only these countries go on to the experiment (27 November board). Everyone else: current journey.
// V8.3 (UAT M4): other names customers type for a country. Matched on the server (no JavaScript) and shown by the
// autocomplete. Illustrative list – the live build should take synonyms from the SLC country reference data.
const COUNTRY_ALIASES = {
  'United States': ['USA', 'US', 'U.S.', 'U.S.A.', 'America', 'United States of America', 'The States'],
  'United Arab Emirates': ['UAE', 'U.A.E.', 'Emirates', 'Dubai', 'Abu Dhabi'],
  Germany: ['Deutschland', 'Federal Republic of Germany'],
  Australia: ['Aus', 'Commonwealth of Australia'],
  Canada: ['CA'],
  Czechia: ['Czech Republic'],
  'Hong Kong': ['HK', 'Hong Kong SAR'],
  Ireland: ['Eire', 'Éire', 'Republic of Ireland'],
  Netherlands: ['Holland', 'The Netherlands', 'Nederland'],
  'South Korea': ['Korea', 'Republic of Korea'],
  Spain: ['España', 'Espana'],
  Switzerland: ['Schweiz', 'Suisse', 'Svizzera'],
  Turkey: ['Türkiye', 'Turkiye'],
  Vietnam: ['Viet Nam'],
  China: ['PRC', "People's Republic of China"]
}

const EXPERIMENT_COUNTRIES = ['Australia', 'Canada', 'Germany', 'United Arab Emirates', 'United States']

// V6 (30 November, orange sticky 'Country specific dynamic income check'): income ranges by country and job title.
// Country -> job title available in the country data set -> income range (annual, gross, local currency).
// ILLUSTRATIVE ONLY. In the live service this is the external job title and income band data (ILOSTAT, ISCO-08), held in the back end.
const COUNTRY_INCOME = require('../data/country-income.json')

module.exports = { COUNTRY_ALIASES, COUNTRY_INCOME, ISCO_MAJOR, EXPERIMENT_COUNTRIES, COUNTRIES, CURRENCIES, JOBS, INDUSTRIES, INDUSTRY_ALT, WORK_TYPES, EMPLOYMENT_STATUSES, UPDATE_WORKING_DAYS, SAMPLE_PERSON }
