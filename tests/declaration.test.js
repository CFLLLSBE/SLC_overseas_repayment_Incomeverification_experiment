const { test } = require('node:test')
const assert = require('node:assert/strict')
const D = require('../app/lib/declaration')
const validate = require('../app/lib/validate')

const asIs = { liveInUk: 'no', employmentStatus: 'employed', moreThanOneJob: 'no', workType: 'full', loggedIn: true, detailsDone: true, toldDone: true, leftDay: '1', leftMonth: '2', leftYear: '2025' }
const base = { ...asIs, country: 'Australia', workType: 'full', jobTitle: 'Software developer', industry: 'IT, software and telecoms', employer: 'org', employerName: 'Atlassian', started: 'yes', currency: 'AUD' }

test('routes everyone except full-time employed overseas customers to the current journey', () => {
  assert.equal(D.firstMissing({}), 'liveInUk')
  assert.equal(D.firstMissing({ liveInUk: 'yes' }), 'currentJourney')
  assert.equal(D.firstMissing({ liveInUk: 'no' }), 'status')
  assert.equal(D.firstMissing({ liveInUk: 'no', employmentStatus: 'self' }), 'currentJourney')
  assert.equal(D.firstMissing({ liveInUk: 'no', employmentStatus: 'none' }), 'currentJourney')
  const done = { ...asIs, workType: undefined, country: 'Australia' }
  assert.equal(D.firstMissing({ liveInUk: 'no', employmentStatus: 'employed' }), 'login')
  assert.equal(D.firstMissing(done), 'type')
  assert.equal(D.firstMissing({ ...done, workType: 'part' }), 'industry')   // V8: employer's industry first, every type of job
  assert.equal(D.firstMissing({ ...done, moreThanOneJob: undefined }), 'more')
  assert.equal(D.firstMissing({ ...done, moreThanOneJob: 'yes' }), 'currentJourney')
  assert.equal(D.firstMissing({ ...done, workType: 'casual' }), 'industry')
  assert.equal(D.firstMissing({ ...done, workType: 'full' }), 'industry')
  assert.equal(D.firstMissing({ ...done, workType: 'full' }), 'industry')   // V8.1: no Control simulation – full time always goes on
  assert.equal(D.firstMissing({ ...done, workType: 'part' }), 'industry')
})

test('walks the as-is screens, then the new journey, in order', () => {
  const d = { liveInUk: 'no' }
  const seen = []
  const fill = { status: { employmentStatus: 'employed' }, more: { moreThanOneJob: 'no' }, type: { workType: 'full' }, login: { loggedIn: true }, details: { detailsDone: true }, told: { toldDone: true }, left: { leftDay: '1', leftMonth: '2', leftYear: '2025' }, country: { country: 'Australia', currency: 'AUD' }, job: { jobTitle: 'Software developer' }, industry: { industry: 'IT, software and telecoms' }, employer: { employer: 'org', employerName: 'Atlassian' }, started: { started: 'no' }, startDate: { startDay: '1', startMonth: '1', startYear: String(new Date().getFullYear() + 1) }, income: { amount: '150000' } }
  let step
  while ((step = D.firstMissing(d)) !== 'answers') { seen.push(step); Object.assign(d, fill[step]) }
  assert.deepEqual(seen, ['status', 'login', 'details', 'told', 'left', 'country', 'more', 'type', 'industry', 'job', 'employer', 'started', 'startDate', 'income'])
})

test('cannot skip ahead', () => {
  assert.equal(D.isAhead({ liveInUk: 'no', employmentStatus: 'employed' }, 'income'), true)
  assert.equal(D.isAhead({ liveInUk: 'yes' }, 'login'), true)
  assert.equal(D.isAhead({ liveInUk: 'no', employmentStatus: 'employed' }, 'type'), true)
  assert.equal(D.isAhead({ ...asIs, country: 'Australia', workType: 'part' }, 'type'), false)
  assert.equal(D.isAhead({ ...asIs, workType: 'part' }, 'type'), true)
  assert.equal(D.isAhead({ ...asIs, country: 'Australia', workType: 'part' }, 'industry'), false)   // V8
  assert.equal(D.isAhead({ ...asIs, country: 'Australia', workType: 'part' }, 'job'), true)        // V8: industry comes first
  assert.equal(D.isAhead({ ...asIs, country: 'Australia', moreThanOneJob: 'yes' }, 'more'), false)
  assert.equal(D.isAhead({ ...asIs, country: 'Australia', moreThanOneJob: 'yes' }, 'type'), true)
  assert.equal(D.isAhead({ ...base, amount: '150000' }, 'answers'), false)
})




test('very high income warns as higher; free-text job titles are not checked', () => {
  assert.equal(D.plausibility({ ...base, amount: '9000000' }), 'higher')
  assert.equal(D.plausibility({ ...base, jobTitle: 'Llama herder', amount: '1' }), null)
})


test('income is annual only', () => {
  assert.equal(D.incomeText({ ...base, amount: '28000' }), 'A$28,000 a year')
})

test('date left the UK', () => {
  assert.equal(D.leftText(asIs), '1 February 2025')
  assert.equal(validate.left({ leftDay: '', leftMonth: '', leftYear: '' })[0].text, 'Enter the date you left the UK')
  assert.equal(validate.left({ leftDay: '31', leftMonth: '2', leftYear: '2025' })[0].text, 'Date you left the UK must be a real date')
  assert.equal(validate.left({ leftDay: '1', leftMonth: '1', leftYear: '2999' })[0].text, 'Date you left the UK must be today or in the past')
  assert.equal(validate.left({ leftDay: '1', leftMonth: '', leftYear: '2020' })[0].text, 'Date you left the UK must include a month')
})

test('validation messages', () => {
  assert.equal(validate.liveInUk({})[0].text, 'Select yes if you live in the UK')
  assert.equal(validate.status({})[0].text, 'Select your employment status')
  assert.equal(validate.login({ user: 'a' }).length, 1)
  assert.equal(validate.type({ workType: 'self' }).length, 1)
  assert.equal(validate.income({ amount: '0', currency: 'AUD' })[0].text, 'Gross annual income must be more than 0')
  assert.equal(validate.currency({})[0][0].text, 'Select the currency you’re paid in')
  assert.equal(validate.currency({ currencyCode: 'zzz' })[0][0].text, 'Select a currency from the list')
  assert.equal(validate.currency({ currencyCode: 'Swiss francs (CHF)' })[1], 'CHF')
  assert.equal(validate.currency({ currencyCode: 'AUD' })[1], 'AUD')
})

test('check answers rows have Change links that return to the journey', () => {
  const d = { ...base, amount: '150000' }
  assert.equal(D.circumstanceRows(d).length, 3)
  assert.equal(D.workRows(d)[2].value.text, 'Full time')
  assert.equal(D.workRows(d)[1].value.text, 'No')
  assert.equal(D.workRows(d).length, 9)   // income and currency on separate lines
  assert.equal(D.workRows(d)[7].actions.items[0].href, '/income?change=true')
  assert.equal(D.workRows(d)[8].actions.items[0].href, '/currency?change=true')
  assert.equal(D.workRows(d)[5].value.text, 'Atlassian')
})

test('version 1 content changes', () => {
  const data = require('../app/lib/data')
  assert.equal(data.EMPLOYMENT_STATUSES.self, 'Self-employed / Freelance')
  assert.equal(data.UPDATE_WORKING_DAYS, 'XX')
  assert.ok(!data.INDUSTRIES.some(i => /voluntary/i.test(i)))
  assert.ok(data.INDUSTRIES.includes('Hospitality (hotels, restaurants, bars and catering)'))
})

test('who do you work for', () => {
  assert.equal(validate.employer({})[0].id, 'employer')
  assert.equal(validate.employer({ employer: 'org' })[0].id, 'employerName')
  assert.deepEqual(validate.employer({ employer: 'org', employerName: 'Atlassian' }), [])
  assert.deepEqual(validate.employer({ employer: 'private' }), [])
  assert.equal(D.firstMissing({ ...base, employer: 'org', employerName: '' }), 'employer')
})

test('have you started this job, and the start date', () => {
  const today = new Date(2026, 10, 24)
  assert.equal(validate.started({})[0].id, 'started')
  assert.equal(D.firstMissing({ ...base, started: undefined }), 'started')
  assert.equal(D.firstMissing({ ...base, started: 'no' }), 'startDate')
  assert.equal(validate.startDate({}, today)[0].text, 'Enter the date you’ll start this job')
  assert.match(validate.startDate({ startDay: '1', startMonth: '1', startYear: '2026' }, today)[0].text, /today or in the future/)
  assert.match(validate.startDate({ startDay: '1', startMonth: '1', startYear: '2029' }, today)[0].text, /next 12 months/)
  assert.deepEqual(validate.startDate({ startDay: '1', startMonth: '3', startYear: '2027' }, today), [])
  const rows = D.workRows({ ...base, started: 'no', startDay: '1', startMonth: '3', startYear: '2027', amount: '150000' }).map(r => r.key.text)
  assert.ok(rows.includes('Date you’ll start this job'))
  assert.ok(!D.workRows({ ...base, amount: '150000' }).map(r => r.key.text).includes('Date you’ll start this job'))
})

test('feedback needs a rating', () => {
  assert.equal(validate.feedback({})[0].id, 'feedbackEase')
  assert.deepEqual(validate.feedback({ feedbackEase: '4' }), [])
})


test('27 November board: only the 5 experiment countries go on', () => {
  for (const c of ['Australia', 'Canada', 'Germany', 'United Arab Emirates', 'United States']) assert.equal(D.firstMissing({ ...asIs, workType: undefined, country: c }), 'type')
  assert.equal(D.firstMissing({ ...asIs, country: 'Brazil' }), 'currentJourney')
  assert.equal(D.isAhead({ ...asIs, workType: undefined, country: 'Brazil' }, 'type'), true)
})

test('27 November board: currency is its own question before income', () => {
  assert.equal(D.firstMissing({ ...base, currency: undefined }), 'currency')
  assert.equal(D.firstMissing({ ...base }), 'income')
  assert.equal(D.firstMissing({ ...base, amount: '150000' }), 'answers')
})

test('27 November board: job title in the list and income check passes = No Evidence route', () => {
  const d = { ...base, amount: '150000' }
  assert.equal(D.jobMatched(d), true)
  assert.equal(D.plausibility(d), null)
  assert.equal(D.needsEvidence(d), false)
})

test('27 November board: income check fails = upload evidence route, with no warning page', () => {
  const d = { ...base, amount: '6500' }
  assert.equal(D.plausibility(d), 'lower')
  assert.equal(D.needsEvidence(d), true)
  assert.equal(D.firstMissing(d), 'answers')          // straight to check your answers: no warning page
  assert.ok(!D.ORDER.includes('check'))
})

test('28 November: job title not in the list = upload evidence route, and who do you work for is still asked', () => {
  const d = { ...base, jobTitle: 'Underwater welder', employer: undefined, employerName: undefined, amount: '60000' }
  assert.equal(D.jobMatched(d), false)
  assert.equal(D.firstMissing(d), 'employer')
  const done = { ...d, employer: 'org', employerName: 'Acme Ltd' }
  assert.equal(D.needsEvidence(done), true)
  assert.equal(D.firstMissing(done), 'answers')
  assert.ok(D.workRows(done).some(r => r.key.text === 'Who you work for'))
})
