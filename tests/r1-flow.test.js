// V6 (30 November 2026): 'Verification simplification flow R1' and its orange stickies.
//  - part time and irregular hours: upload evidence route in the experiment, no job title question, no income check
//  - country-specific income check: country -> job title in the country data set -> income range
//  - capture and save a record for every submitted application, with the number of changes made before submitting
//  - 'submit' wording at the final step on every route

const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const D = require('../app/lib/declaration')
const { COUNTRY_INCOME, JOBS, EXPERIMENT_COUNTRIES } = require('../app/lib/data')

const ready = {
  liveInUk: 'no', employmentStatus: 'employed', loggedIn: true, detailsDone: true, toldDone: true, leftDay: '1', leftMonth: '2', leftYear: '2025',
  country: 'Australia', moreThanOneJob: 'no', workType: 'full', jobTitle: 'Software developer', industry: 'IT, software and telecoms',
  employer: 'org', employerName: 'Atlassian', started: 'yes', currency: 'AUD', amount: '120000'
}

function loadRoutes () {
  const handlers = []
  const router = {}
  for (const m of ['get', 'post', 'use']) router[m] = (p, ...fns) => { if (typeof p === 'function') { fns.unshift(p); p = '*' } handlers.push({ m, paths: [].concat(p), fns }) }
  const orig = Module._load
  Module._load = function (req, ...rest) { return req === 'govuk-prototype-kit' ? { requests: { setupRouter: () => router } } : orig.call(this, req, ...rest) }
  delete require.cache[require.resolve('../app/routes')]
  try { require('../app/routes') } finally { Module._load = orig }
  return handlers
}
const handlers = loadRoutes()
function request (session, method, url, body = {}) {
  const [pathname, qs] = url.split('?')
  Object.assign(session.data, body)
  const req = { method, path: pathname, query: Object.fromEntries(new URLSearchParams(qs || '')), body, session, get: () => undefined }
  return new Promise(resolve => {
    const res = { locals: {}, redirect: to => resolve({ redirect: to }), render: (view, locals) => resolve({ view, locals }) }
    const chain = handlers.filter(h => (h.m === 'use') || (h.m === method.toLowerCase() && h.paths.includes(pathname))).flatMap(h => h.fns)
    let i = 0
    const nextFn = () => { const fn = chain[i++]; if (fn) fn(req, res, nextFn); else resolve({ notFound: true }) }
    nextFn()
  })
}
const session = data => ({ data: { ...ready, ...data } })

test('part time and irregular hours: employer’s industry, then job title (V8), then the upload evidence route with no income check', async () => {
  for (const workType of ['part', 'casual']) {
    const s = session({ workType: undefined, jobTitle: undefined, industry: undefined })
    assert.deepEqual(await request(s, 'POST', '/type-of-work', { workType }), { redirect: '/industry' })
    assert.equal((await request(s, 'GET', '/industry')).locals.backLink, '/type-of-work')
    assert.deepEqual(await request(s, 'POST', '/industry', { industry: 'Health and social care' }), { redirect: '/job-title' })
    assert.equal((await request(s, 'GET', '/job-title')).locals.backLink, '/industry')
    assert.deepEqual(await request(s, 'POST', '/job-title', { jobTitle: 'Nurse' }), { redirect: '/who-do-you-work-for' })
  }
  const d = { ...ready, workType: 'part', jobTitle: 'Nurse' }
  assert.equal(D.firstMissing(d), 'answers')
  assert.equal(D.submitOutcome(d), 'evidence')            // V8: straight to upload evidence – no interruption page
  assert.equal(D.plausibility({ ...d, amount: '1' }) !== null, true)   // even an amount that would fail full time is not checked:
  assert.equal(D.submitOutcome({ ...d, amount: '1', secondChanceUsed: true }), 'evidence')
  assert.equal(D.evidenceReason(d), 'part-time')
  assert.ok(D.workRows(d).some(r => r.key.text === 'Job title' && r.value.text === 'Nurse'))
  assert.equal(D.jobCode(d).code, '2221')
  assert.equal(D.firstMissing({ ...ready, workType: 'casual', jobTitle: undefined }), 'job')
})

test('part time: Accept and submit → upload evidence → recap → Accept and submit → Thanks, you’re done (V7)', async () => {
  const s = session({ workType: 'casual', jobTitle: 'Barista' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.afterChecking, '/upload-evidence')            // V8: no interruption for part time / irregular hours
  assert.equal((await request(s, 'GET', '/is-your-income-correct')).redirect, '/upload-evidence')
  assert.equal(s.data.ref, undefined)                                 // V7: nothing submitted until the recap
  assert.deepEqual(await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip.pdf' }), { redirect: '/check-answers' })
  const recap = await request(s, 'GET', '/check-answers')
  assert.equal(recap.locals.recap, true)
  assert.equal(recap.locals.evidenceRows[0].value.text, 'payslip.pdf')
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.ok(s.data.ref)
  assert.equal((await request(s, 'GET', '/details-submitted')).locals.uploadRoute, true)
  assert.equal(s.data.record.route, 'upload-evidence')
  assert.equal(s.data.record.evidenceReason, 'irregular-hours')
  assert.equal(s.data.record.jobTitle, 'Barista')               // V7.1: captured for every type of job
  assert.equal(s.data.record.jobTitleInList, true)
})

test('full time is still asked the job title', async () => {
  const s = session({ workType: undefined, jobTitle: undefined, industry: undefined })
  assert.deepEqual(await request(s, 'POST', '/type-of-work', { workType: 'full' }), { redirect: '/industry' })   // V8: industry first
})

test('the country data set has a row for each job title it covers, with a range in the country currency', () => {
  assert.deepEqual(Object.keys(COUNTRY_INCOME).sort(), [...EXPERIMENT_COUNTRIES].sort())
  for (const [country, set] of Object.entries(COUNTRY_INCOME)) {
    assert.ok(set.currency && set.source.startsWith('ILLUSTRATIVE'), country)
    for (const [title, code, low, high] of set.rows) {
      const job = JOBS.find(j => j.title === title)
      assert.ok(job, title)
      assert.equal(code, job.isco.code)
      assert.ok(low > 0 && high > low, title)
    }
  }
})

test('income check is country specific: country -> job title in the country data set -> income range', () => {
  const r = D.incomeRange(ready)
  assert.equal(r.currency, 'AUD')
  assert.ok(r.low > 0 && r.high > r.low)
  // same job, different country, different currency and range
  const us = D.incomeRange({ ...ready, country: 'United States', currency: 'USD' })
  assert.equal(us.currency, 'USD')
  assert.notEqual(us.low, r.low)
  // paid in another currency: converted before the check
  assert.equal(D.plausibility({ ...ready, currency: 'GBP', amount: '60000' }), null)
  assert.equal(D.plausibility({ ...ready, currency: 'GBP', amount: '500' }), 'lower')
})

test('a job title in the list but not in the country data set goes to the upload evidence route', () => {
  const d = { ...ready, country: 'United Arab Emirates', currency: 'AED', jobTitle: 'Au pair', amount: '50000' }
  assert.equal(D.jobMatched(d), true)
  assert.equal(D.inCountryData(d), false)
  assert.equal(D.submitOutcome(d), 'evidence')
  assert.equal(D.evidenceReason(d), 'job-title-not-in-country-data')
  // the same title is covered in Australia
  assert.equal(D.inCountryData({ ...d, country: 'Australia', currency: 'AUD' }), true)
})

test('tracking: changes made from check your answers are counted and saved with the application', async () => {
  const s = session({})
  await request(s, 'POST', '/industry?change=true', { industry: 'IT, software and telecoms' })
  await request(s, 'POST', '/income?change=true', { amount: '125000' })
  assert.equal(s.data.changeCount, 2)
  assert.equal((await request(s, 'GET', '/check-answers')).locals.changeCount, 2)
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.record.changesBeforeSubmitting, 2)
  assert.equal(s.data.record.route, 'no-evidence')
  assert.equal(s.data.record.isco08, '2512')
  // answering a question the first time is not a change
  const t = session({ industry: undefined })
  await request(t, 'POST', '/industry', { industry: 'IT, software and telecoms' })
  assert.equal(t.data.changeCount, undefined)
})

test('second chance still works with the country income check', async () => {
  const s = session({ amount: '1000' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.afterChecking, '/is-your-income-correct')
  assert.equal(s.data.ref, undefined)
  await request(s, 'POST', '/is-your-income-correct')
  await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip.pdf' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.record.evidenceReason, 'income-check-failed-customer-confirmed')
  assert.equal(s.data.record.secondChanceShown, true)
})

test('final step says submit on every route', () => {
  const v = f => fs.readFileSync(path.join(__dirname, '../app/views', f), 'utf8').replace(/{% call designNote[\s\S]*?{% endcall %}/g, '')
  assert.match(v('check-answers.html'), /Check your answers before submitting your details/)
  assert.match(v('check-answers.html'), /Now submit your details/)
  assert.match(v('check-answers.html'), /By submitting your details/)
  assert.match(v('details-sent.html'), /Your details have been submitted/)       // upload evidence route (as-is page)
  for (const f of ['check-answers.html', 'details-sent.html', 'is-your-income-correct.html']) assert.ok(!/Accept and send|Details sent|Now send|before sending|we send your details/i.test(v(f)), f)
  assert.equal(D.PATHS.done, '/details-submitted')
})
