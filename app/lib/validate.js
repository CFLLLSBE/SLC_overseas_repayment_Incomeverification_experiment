// Validation for each question. Each function returns a list of errors in the
// shape { id, text, fields }, where id matches the field's id on the page (the error
// summary links to it) and fields lists the inputs to highlight. If fields is missing,
// only the input with that id is highlighted. GOV.UK date input: highlight only the
// part that is wrong, or all 3 parts if the whole date is wrong.

const { clean, findCountry, findIndustry, parseAmount, leftDate, startDate } = require('./declaration')
const { WORK_TYPES, EMPLOYMENT_STATUSES, CURRENCIES } = require('./data')

module.exports = {
  liveInUk (d) {
    return ['yes', 'no'].includes(clean(d.liveInUk)) ? [] : [{ id: 'liveInUk', text: 'Select yes if you live in the UK' }]
  },
  status (d) {
    return EMPLOYMENT_STATUSES[clean(d.employmentStatus)] ? [] : [{ id: 'employmentStatus', text: 'Select your employment status' }]
  },
  login (body) {
    const errors = []
    if (!clean(body.user)) errors.push({ id: 'user', text: 'Enter your email address or Customer Reference Number (CRN)' })
    if (!clean(body.password)) errors.push({ id: 'password', text: 'Enter your password' })
    return errors
  },
  left (d) {
    const day = clean(d.leftDay); const month = clean(d.leftMonth); const year = clean(d.leftYear)
    const all = ['leftDay', 'leftMonth', 'leftYear']
    if (!day && !month && !year) return [{ id: 'leftDay', fields: all, text: 'Enter the date you left the UK' }]
    const missing = all.filter((f, i) => ![day, month, year][i])
    if (missing.length) return [{ id: missing[0], fields: missing, text: 'Date you left the UK must include a ' + missing.map(f => f.slice(4).toLowerCase()).join(' and ') }]
    const dt = leftDate(d)
    if (!dt) return [{ id: 'leftDay', fields: all, text: 'Date you left the UK must be a real date' }]
    if (dt > new Date()) return [{ id: 'leftDay', fields: all, text: 'Date you left the UK must be today or in the past' }]
    return []
  },
  country (d) {
    const v = clean(d.country)
    if (!v) return [{ id: 'country', text: 'Enter the country you live in' }]
    if (!findCountry(v)) return [{ id: 'country', text: 'Choose a country from the list' }]
    return []
  },
  more (d) {
    return ['yes', 'no'].includes(clean(d.moreThanOneJob)) ? [] : [{ id: 'moreThanOneJob', text: 'Select yes if you have more than one job' }]
  },
  type (d) {
    return WORK_TYPES[clean(d.workType)] ? [] : [{ id: 'workType', text: 'Select the type of job you have' }]
  },
  employer (d) {
    const v = clean(d.employer)
    if (!['org', 'private'].includes(v)) return [{ id: 'employer', text: 'Select if you work for a company or organisation or a private individual' }]
    if (v === 'org') {
      const n = clean(d.employerName).replace(/\s+/g, ' ')
      if (!n) return [{ id: 'employerName', text: 'Enter the name of the company or organisation you work for' }]
      if (n.length > 100) return [{ id: 'employerName', text: 'Name of the company or organisation must be 100 characters or fewer' }]
    }
    return []
  },
  started (d) {
    return ['yes', 'no'].includes(clean(d.started)) ? [] : [{ id: 'started', text: 'Select yes if you have started this job' }]
  },
  startDate (d, today = new Date()) {
    const day = clean(d.startDay); const month = clean(d.startMonth); const year = clean(d.startYear)
    const all = ['startDay', 'startMonth', 'startYear']
    if (!day && !month && !year) return [{ id: 'startDay', fields: all, text: 'Enter the date you’ll start this job' }]
    const missing = all.filter((f, i) => ![day, month, year][i])
    if (missing.length) return [{ id: missing[0], fields: missing, text: 'Date you’ll start this job must include a ' + missing.map(f => f.slice(5).toLowerCase()).join(' and ') }]
    const dt = startDate(d)
    if (!dt) return [{ id: 'startDay', fields: all, text: 'Date you’ll start this job must be a real date' }]
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const limit = new Date(t0); limit.setFullYear(limit.getFullYear() + 1)
    if (dt < t0) return [{ id: 'startDay', fields: all, text: 'Date you’ll start this job must be today or in the future. If you’ve already started, go back and select ‘Yes’' }]
    if (dt > limit) return [{ id: 'startDay', fields: all, text: 'Date you’ll start this job must be within the next 12 months' }]
    return []
  },
  feedback (d) {
    const errors = []
    if (!['1', '2', '3', '4', '5'].includes(clean(d.feedbackEase))) errors.push({ id: 'feedbackEase', text: 'Select how easy or difficult it was to update your employment details' })
    if (clean(d.feedbackText).length > 1200) errors.push({ id: 'feedbackText', text: 'Your answer must be 1,200 characters or fewer' })
    return errors
  },
  job (d) {
    const v = clean(d.jobTitle).replace(/\s+/g, ' ')
    if (!v) return [{ id: 'jobTitle', text: 'Enter your job title' }]
    if (v.length < 2 || !/[a-z]/i.test(v)) return [{ id: 'jobTitle', text: 'Job title must be at least 2 letters' }]
    if (v.length > 80) return [{ id: 'jobTitle', text: 'Job title must be 80 characters or fewer' }]
    return []
  },
  industry (d) {
    const v = clean(d.industry)
    if (!v) return [{ id: 'industry', text: 'Select the industry your employer works in' }]
    if (!findIndustry(v)) return [{ id: 'industry', text: 'Choose an industry from the list' }]
    return []
  },
  income (d) {
    const errors = []
    const raw = clean(d.amount)
    const n = parseAmount(raw)
    if (!raw) errors.push({ id: 'amount', text: 'Enter your gross annual income' })
    else if (isNaN(n)) errors.push({ id: 'amount', text: 'Gross annual income must be a number, like 42000 or 3500.50' })
    else if (n <= 0) errors.push({ id: 'amount', text: 'Gross annual income must be more than 0' })
    return errors
  },
  // Returns [errors, currency code]
  currency (d) {
    const t = clean(d.currencyCode).toLowerCase()
    if (!t) return [[{ id: 'currencyCode', text: 'Select the currency you’re paid in' }], null]
    const m = Object.entries(CURRENCIES).find(([code, c]) => code.toLowerCase() === t || c[0].toLowerCase() === t || `${c[0]} (${code})`.toLowerCase() === t)
    return m ? [[], m[0]] : [[{ id: 'currencyCode', text: 'Select a currency from the list' }], null]
  }

}
