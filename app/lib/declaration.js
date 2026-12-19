// Journey logic for "Update your employment details" with the No Evidence experiment.
// Pure functions over the session data object so they can be unit tested.

const { COUNTRY_ALIASES, COUNTRIES, CURRENCIES, JOBS, INDUSTRIES, WORK_TYPES, EXPERIMENT_COUNTRIES, COUNTRY_INCOME } = require('./data')

const PATHS = {
  start: '/',
  liveInUk: '/live-in-uk',
  status: '/employment-status',
  currentJourney: '/current-journey',
  before: '/before-you-start',
  login: '/login',
  details: '/personal-details',
  told: '/you-have-told-us',
  left: '/date-left-uk',
  country: '/country',
  more: '/more-than-one-job',
  type: '/type-of-work',
  job: '/job-title',
  industry: '/industry',
  employer: '/who-do-you-work-for',
  started: '/started-job',
  startDate: '/start-date',
  currency: '/currency',
  income: '/income',
  checking: '/checking-your-answers',
  confirmIncome: '/is-your-income-correct',
  answers: '/check-answers',
  evidence: '/evidence',
  done: '/details-submitted',
  uploadIntro: '/upload-evidence',
  upload: '/upload-supporting-evidence',
  feedback: '/feedback',
  thanks: '/feedback-sent'
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const clean = v => (Array.isArray(v) ? v[v.length - 1] : v ?? '').toString().trim()
const lower = v => clean(v).toLowerCase()

// V8.3 (UAT M4): also matches other names, such as USA, UAE or Deutschland (dots, 'the' and extra spaces ignored)
const normCountry = v => lower(v).replace(/\./g, '').replace(/^the\s+/, '').replace(/\s+/g, ' ').trim()
const findCountry = name => {
  const n = normCountry(name)
  if (!n) return undefined
  return COUNTRIES.find(c => normCountry(c.name) === n || (COUNTRY_ALIASES[c.name] || []).some(a => normCountry(a) === n))
}
const findJob = title => JOBS.find(j => j.title.toLowerCase() === lower(title))
const findIndustry = name => INDUSTRIES.find(i => i.toLowerCase() === lower(name))

// Returns a number, or NaN if the text is not a valid amount.
// V8.3 (UAT H1): reads both number styles customers use overseas, so the back end gets the amount they meant:
//   50,000 / 50.000 / 50 000 / 50'000 -> 50000      3500.50 / 3500,50 -> 3500.5
//   1,234,567.89 / 1.234.567,89       -> 1234567.89
// Rules: if both '.' and ',' are used, the last one is the decimal point. If only one is used more than once, it
// separates thousands. If it is used once with exactly 3 digits after it, it separates thousands (no one earns
// 50.000 a year); otherwise it is the decimal point. Thousands groups must be 3 digits, or the amount is not valid.
// Currency symbols or codes before or after the number (£, €, EUR, AUD) are ignored.
function parseAmount (raw) {
  let t = clean(raw)
  if (!t || !/\d/.test(t)) return NaN
  t = t.replace(/^[^\d.,-]+/, '').replace(/[^\d.,]+$/, '').replace(/[\s\u00a0\u202f'’]/g, '')
  let sign = 1
  if (t.startsWith('-')) { sign = -1; t = t.slice(1) }
  if (!/^\d[\d.,]*$/.test(t) || /[.,]$/.test(t)) return NaN
  const dots = (t.match(/\./g) || []).length
  const commas = (t.match(/,/g) || []).length
  let int = t; let dec = ''; let group = null
  if (dots && commas) {
    const decSep = t.lastIndexOf('.') > t.lastIndexOf(',') ? '.' : ','
    group = decSep === '.' ? ',' : '.'
    if ((decSep === '.' ? dots : commas) > 1) return NaN
    ;[int, dec] = t.split(decSep)
    if (dec.includes(group)) return NaN
  } else if (dots || commas) {
    const sep = dots ? '.' : ','
    const parts = t.split(sep)
    if (parts.length > 2 || (parts[1].length === 3 && parts[0] !== '0')) group = sep
    else { int = parts[0]; dec = parts[1] }
  }
  if (group) {
    const g = int.split(group)
    if (g[0].length < 1 || g[0].length > 3 || g.slice(1).some(x => x.length !== 3)) return NaN
    int = g.join('')
  }
  const n = Number(int + (dec ? '.' + dec : ''))
  return isNaN(n) ? NaN : sign * Math.round(n * 100) / 100
}

function leftDate (d) {
  const day = Number(clean(d.leftDay)); const month = Number(clean(d.leftMonth)); const year = Number(clean(d.leftYear))
  const dt = new Date(year, month - 1, day)
  return (year > 1900 && dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day) ? dt : null
}
const fmtDate = dt => dt ? `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}` : ''
const leftText = d => fmtDate(leftDate(d))
function startDate (d) {
  const day = Number(clean(d.startDay)); const month = Number(clean(d.startMonth)); const year = Number(clean(d.startYear))
  const dt = new Date(year, month - 1, day)
  return (year > 1900 && dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day) ? dt : null
}
const startText = d => fmtDate(startDate(d))
const notStarted = d => clean(d.started) === 'no'
const employerDone = d => d.employer === 'private' || (d.employer === 'org' && clean(d.employerName).length > 0)

const amount = d => parseAmount(d.amount)
const incomeComplete = d => { const n = amount(d); return !isNaN(n) && n > 0 && Boolean(CURRENCIES[d.currency]) }
const annualGBP = d => amount(d) * CURRENCIES[d.currency][1]

function money (n, currency) {
  const places = Number.isInteger(n) ? 0 : 2
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency, maximumFractionDigits: places, minimumFractionDigits: places }).format(n)
}
const incomeText = d => money(amount(d), d.currency) + ' a year'

// V6: country-specific income check (orange sticky): Country -> job title available in the country data set -> income range.
// Returns { currency, low, high } in the country's currency, or null if the job title is not in that country's data set.
function incomeRange (d) {
  const set = COUNTRY_INCOME[clean(d.country)]
  const job = findJob(d.jobTitle)
  if (!set || !job) return null
  const r = set.rows.find(([title]) => title === job.title)
  return r ? { currency: set.currency, low: r[2], high: r[3], isco: r[1] } : null
}
const inCountryData = d => Boolean(incomeRange(d))

// The customer's income in the country's currency (they may be paid in another currency)
const incomeInCountryCurrency = (d, cur) => amount(d) * CURRENCIES[d.currency][1] / CURRENCIES[cur][1]

// Stand-in for the back-end income check. Returns 'lower', 'higher' or null (passed, or cannot be checked).
// Illustrative tolerance: below half the low end, or above 2.5 times the high end, fails. SLC to set the real rule (R-07).
function plausibility (d) {
  const range = incomeRange(d)
  if (!range || !incomeComplete(d)) return null
  const v = incomeInCountryCurrency(d, range.currency)
  if (v < range.low * 0.5) return 'lower'
  if (v > range.high * 2.5) return 'higher'
  return null
}

// Only the experiment countries go on to the new journey
const inExperiment = d => { const c = findCountry(d.country); return Boolean(c) && EXPERIMENT_COUNTRIES.includes(c.name) }   // V8.3: USA, UAE… count too

// "Match with job title in database?" (27 November board)
const jobMatched = d => Boolean(findJob(d.jobTitle))

const fullTime = d => d.workType === 'full'

// Upload evidence route (V6, R1 flow): part time or irregular hours, the job title is not in the list,
// the job title is not in the country's data set, or the income check failed.
// There is no warning page – customers are not told why (testing the 'based on trust' assumption).
const needsEvidence = d => !fullTime(d) || !jobMatched(d) || !inCountryData(d) || Boolean(plausibility(d))

// ISCO-08 occupation for the job title, or null if the title is not in the list (stored with the answer for the income check and for operations)
const jobCode = d => { const j = findJob(d.jobTitle); return j ? j.isco : null }   // V7.1: captured for every type of job

// What happens when the customer selects 'Accept and submit' (V6; the income check itself was moved here in V5).
// Customers who fail the income check for the first time get ONE chance to check their income
// (V7: the interruption page 'Is your gross annual income correct?'). They are not told why, or that evidence may be needed.
//   'noEvidence'    – full time, job title in the list and in the country data set, income check passed: Details submitted
//   'confirmIncome' – income check failed and the second chance has not been used: Is your gross annual income correct? (interruption)
//                     V7.2: also part time and irregular hours (no income check), shown once before the upload evidence route
//   'evidence'      – part time or irregular hours, job title not in the list or not in the country data set,
//                     or the income check failed again / the customer confirmed the amount: upload evidence
function submitOutcome (d) {
  // V8 (R3 board, 18 December): part time and irregular hours go straight to the upload evidence route after the
  // income page – no income check and no interruption page (V7.2's interruption for them is removed)
  if (!fullTime(d)) return 'evidence'
  if (!jobMatched(d) || !inCountryData(d)) return 'evidence'
  if (!plausibility(d)) return 'noEvidence'   // V8.1: the live 10% risk sample of passes is not simulated in the prototype
  if (!d.secondChanceUsed) return 'confirmIncome'
  return 'evidence'
}

// V8 (R3 board): the tags SLC stores on every case.
// V8.1: the prototype never produces 'Control' or risk_sampled TRUE (randomisation and the risk sample are live-only).
//   experiment_condition: 'Excluded' (country not in the experiment, or more than one job), 'Control' (full time, randomised
//                         to BAU, 50%), 'Intervention' (full time randomised to the experiment, part time, irregular hours)
//   routing_decision:     null until decided; 'Evidence' (upload evidence route) or 'Accept' (passed the income check)
//   risk_sampled:         null unless the income check passed; then true (10% risk sample – asked for evidence) or false
function tags (d) {
  const excluded = findCountry(d.country) && (!inExperiment(d) || d.moreThanOneJob === 'yes')
  const condition = excluded ? 'Excluded'
    : WORK_TYPES[d.workType] ? 'Intervention' : null
  let decision = null
  let sampled = null
  if (condition === 'Intervention' && d.routingDecision) {
    decision = d.routingDecision
    if (decision === 'Accept') sampled = false   // live: TRUE for the 10% risk sample
  }
  return { experiment_condition: condition, routing_decision: decision, risk_sampled: sampled }
}

// Why the customer is on the upload evidence route (stored for operations and analysis, never shown to customers)
function evidenceReason (d) {
  if (d.changedAtCheckAnswers && d.evidenceReason) return d.evidenceReason   // V8.3: set when the route switched after a change
  if (d.workType === 'part') return 'part-time'
  if (d.workType === 'casual') return 'irregular-hours'
  if (!jobMatched(d)) return 'job-title-not-in-list'
  if (!inCountryData(d)) return 'job-title-not-in-country-data'
  if (plausibility(d)) return d.confirmIncome === 'yes' ? 'income-check-failed-customer-confirmed' : 'income-check-failed-after-change'
  return null
}

// V7 (1 December): once a customer is sent to the upload evidence route they stay on it, even if they change an
// answer on the final Check your answers (the recap after uploading). The income check does not run again.
const onEvidenceRoute = d => Boolean(d.evidenceRoute)

// 'Capture and save' (R1 flow, SLC own database: industry, job title, income, country).
// Saved for every submitted application on both routes, so SLC can learn from the data.
function record (d) {
  const range = incomeRange(d)
  const t = tags(d)
  return {
    experimentCondition: t.experiment_condition,    // V8 (R3 board)
    routingDecision: t.routing_decision,
    riskSampled: t.risk_sampled,
    route: onEvidenceRoute(d) ? 'upload-evidence' : 'no-evidence',
    evidenceReason: onEvidenceRoute(d) ? (d.evidenceReason || evidenceReason(d)) : null,
    country: d.country,
    typeOfJob: d.workType,
    jobTitle: d.jobTitle,
    jobTitleInList: jobMatched(d),
    isco08: jobCode(d) ? jobCode(d).code : null,
    industry: d.industry,
    annualIncome: amount(d),
    currency: d.currency,
    incomeRangeUsed: range ? { currency: range.currency, low: range.low, high: range.high } : null,
    secondChanceShown: Boolean(d.secondChanceUsed),
    incomeConfirmed: d.secondChanceUsed ? (d.confirmIncome || null) : null,   // 'yes' or 'no' on 'Is your gross annual income correct?' (full time, failed check)
    firstIncome: d.firstIncome || null,
    changesBeforeSubmitting: d.changeCount || 0,
    changedAtCheckAnswers: d.changedAtCheckAnswers || null   // V8.3: 'job-title' or 'type-of-job' if changed on Check your answers (then upload evidence)
  }
}

// Pages in journey order (used to stop people skipping ahead)
const ORDER = ['liveInUk', 'status', 'login', 'details', 'told', 'left', 'country', 'more', 'type', 'industry', 'job', 'employer', 'started', 'startDate', 'currency', 'income', 'answers']

// The first page that still needs an answer, or the next page after all answers
function firstMissing (d) {
  if (!d.liveInUk) return 'liveInUk'
  if (d.liveInUk === 'yes') return 'currentJourney'
  if (!d.employmentStatus) return 'status'
  if (d.employmentStatus !== 'employed') return 'currentJourney'
  if (!d.loggedIn) return 'login'
  if (!d.detailsDone) return 'details'
  if (!d.toldDone) return 'told'
  if (!leftDate(d)) return 'left'
  if (!findCountry(d.country)) return 'country'
  if (!inExperiment(d)) return 'currentJourney'           // only the 5 experiment countries go on
  if (!['yes', 'no'].includes(clean(d.moreThanOneJob))) return 'more'
  if (d.moreThanOneJob === 'yes') return 'currentJourney'  // more than one job: current journey (upload evidence)
  if (!WORK_TYPES[d.workType]) return 'type'
  // V8 (R3 board): employer's industry first, then job title – for every type of job
  if (!findIndustry(d.industry)) return 'industry'
  if (clean(d.jobTitle).length < 2) return 'job'
  if (!employerDone(d)) return 'employer'   // asked on both routes (28 November)
  if (!['yes', 'no'].includes(clean(d.started))) return 'started'
  if (notStarted(d) && !startDate(d)) return 'startDate'
  if (!CURRENCIES[d.currency]) return 'currency'
  if (!incomeComplete(d)) return 'income'
  return 'answers'
}

// True if the page is further on than the customer has reached
function isAhead (d, page) {
  const fm = firstMissing(d)
  if (!ORDER.includes(page) || page === 'liveInUk' || page === 'status') return false
  if (page === 'type' && d.moreThanOneJob !== 'no') return true
  if (page === 'more' || page === 'type') return !(d.liveInUk === 'no' && d.employmentStatus === 'employed' && d.loggedIn && d.detailsDone && d.toldDone && leftDate(d) && findCountry(d.country) && inExperiment(d))
  if (fm === 'currentJourney') return true
  return ORDER.indexOf(page) > ORDER.indexOf(fm)
}

// Rows for the GOV.UK summary list component
function row (key, value, page, hidden, links = true) {
  return {
    key: { text: key },
    value: Array.isArray(value) ? { html: value.join('<br>') } : { text: value },
    actions: links && page ? { items: [{ href: PATHS[page] + '?change=true', text: 'Change', visuallyHiddenText: hidden || key.toLowerCase() }] } : undefined
  }
}
const circumstanceRows = (d, links = true) => [
  row('Do you live in the UK?', 'No', 'liveInUk', 'whether you live in the UK', links),
  row('Employment status', 'Employed', 'status', 'employment status', links),
  row('Date you left the UK', leftText(d), 'left', 'date you left the UK', links)
]
const workRows = (d, links = true, only) => [
  row('Country you live in', d.country, 'country', null, links),
  row('Do you have more than one job?', 'No', 'more', 'whether you have more than one job', links),
  row('Type of job', WORK_TYPES[d.workType] ? WORK_TYPES[d.workType].label : '', 'type', 'type of job', links),
  row('Your employer’s industry', d.industry, 'industry', 'your employer’s industry', links),
  row('Job title', d.jobTitle, 'job', null, links),
  row('Who you work for', d.employer === 'org' ? clean(d.employerName) : 'A private individual', 'employer', 'who you work for', links),
  row('Have you started this job?', notStarted(d) ? 'No' : 'Yes', 'started', 'whether you have started this job', links),
  notStarted(d) ? row('Date you’ll start this job', startText(d), 'startDate', 'date you’ll start this job', links) : null,
  row('Gross annual income', new Intl.NumberFormat('en-GB').format(amount(d)) + ' a year', 'income', 'gross annual income', links),
  row('Currency', CURRENCIES[d.currency] ? CURRENCIES[d.currency][0] + ' (' + d.currency + ')' : '', 'currency', 'currency', links)
].filter(r => r && (!only || only.includes(r.key.text)))

const reference = () => 'OSR-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000)

module.exports = {
  PATHS, ORDER, clean, findCountry, normCountry, findJob, findIndustry, parseAmount, leftDate, leftText, startDate, startText, notStarted, employerDone, annualGBP, money, incomeText,
  incomeComplete, incomeRange, inCountryData, plausibility, inExperiment, fullTime, jobMatched, jobCode, submitOutcome, tags, evidenceReason, onEvidenceRoute, record, needsEvidence, firstMissing, isAhead, circumstanceRows, workRows, reference
}
