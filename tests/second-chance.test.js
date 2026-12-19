// V5 (29 November 2026): one second chance on the income check, after 'Accept and send' (V7: interruption page),
// and ISCO-08 codes on the job title list.
// The route tests load app/routes.js with a small stand-in for the Prototype Kit router,
// so they run without installing the kit.

const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const D = require('../app/lib/declaration')
const { JOBS } = require('../app/lib/data')

const ready = {
  liveInUk: 'no', employmentStatus: 'employed', loggedIn: true, detailsDone: true, toldDone: true, leftDay: '1', leftMonth: '2', leftYear: '2025',
  country: 'Australia', moreThanOneJob: 'no', workType: 'full', jobTitle: 'Software developer', industry: 'IT, software and telecoms',
  employer: 'org', employerName: 'Atlassian', started: 'yes', currency: 'AUD'
}
const PASS = '120000'
const FAIL = '1000'      // a monthly figure entered as a yearly one

// ---- A stand-in for the kit's router: records handlers, then plays requests through them ----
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
  Object.assign(session.data, body)            // the kit stores submitted fields before routes run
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

// ---- Outcome on 'Accept and send' ----
test('submit outcome: pass, first fail, second fail, title not in list', () => {
  assert.equal(D.submitOutcome({ ...ready, amount: PASS }), 'noEvidence')
  assert.equal(D.submitOutcome({ ...ready, amount: FAIL }), 'confirmIncome')
  assert.equal(D.submitOutcome({ ...ready, amount: FAIL, secondChanceUsed: true }), 'evidence')
  assert.equal(D.submitOutcome({ ...ready, amount: PASS, secondChanceUsed: true }), 'noEvidence')
  assert.equal(D.submitOutcome({ ...ready, jobTitle: 'Glassblower', amount: PASS }), 'evidence')
})

test('V7.4: Continue on the income page runs the income check, behind Checking your answers', async () => {
  const pass = session({})
  assert.deepEqual(await request(pass, 'POST', '/income', { amount: PASS }), { redirect: '/checking-your-answers' })
  assert.equal((await request(pass, 'GET', '/checking-your-answers')).locals.nextUrl, '/check-answers')
  const fail = session({})
  assert.deepEqual(await request(fail, 'POST', '/income', { amount: FAIL }), { redirect: '/checking-your-answers' })
  assert.equal((await request(fail, 'GET', '/checking-your-answers')).locals.nextUrl, '/is-your-income-correct')
  assert.equal(fail.data.secondChanceUsed, true)
})

test('pass first time: Check your answers, then Accept and submit → Thanks, you’re done', async () => {
  const s = session({})
  await request(s, 'POST', '/income', { amount: PASS })
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.ok(s.data.ref)
  assert.equal(s.data.secondChanceUsed, undefined)
})

test('first fail: same checking page, then the interruption page, with nothing submitted (V7)', async () => {
  const s = session({ amount: FAIL })
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/checking-your-answers' })
  assert.equal((await request(s, 'GET', '/checking-your-answers')).locals.nextUrl, '/is-your-income-correct')
  assert.equal(s.data.ref, undefined)
  assert.equal(s.data.secondChanceUsed, true)
  assert.deepEqual(s.data.firstIncome, { amount: FAIL, currency: 'AUD' })
  const page = await request(s, 'GET', '/is-your-income-correct')
  assert.equal(page.view, 'is-your-income-correct')
  assert.equal(page.locals.backLink, '/income')
  assert.equal(page.locals.amountText, 'AUD 1,000')
  assert.equal(page.locals.changeHref, '/is-your-income-correct/change')
})

test('interruption: "Yes, this is correct" goes to upload evidence, with nothing submitted yet (V7)', async () => {
  const s = session({ amount: FAIL })
  await request(s, 'POST', '/check-answers')
  assert.deepEqual(await request(s, 'POST', '/is-your-income-correct'), { redirect: '/upload-evidence' })
  assert.equal(s.data.ref, undefined)
  assert.equal(s.data.evidenceRoute, true)
  assert.equal(s.data.evidenceReason, 'income-check-failed-customer-confirmed')
  assert.equal((await request(s, 'GET', '/upload-evidence')).view, 'upload-evidence')
})

test('interruption: "No, change my income", change and pass → Check your answers → No Evidence route', async () => {
  const s = session({})
  await request(s, 'POST', '/income', { amount: FAIL })
  assert.deepEqual(await request(s, 'GET', '/is-your-income-correct/change'), { redirect: '/currency' })
  assert.deepEqual(await request(s, 'POST', '/income', { amount: PASS }), { redirect: '/checking-your-answers' })
  assert.equal(s.data.afterChecking, '/check-answers')
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.equal(s.data.incomeChanged, true)
  assert.equal((await request(s, 'GET', '/details-submitted')).locals.uploadRoute, false)
})

test('interruption: change the income and fail again → upload evidence, no second interruption', async () => {
  const s = session({ amount: FAIL })
  await request(s, 'POST', '/check-answers')
  await request(s, 'GET', '/is-your-income-correct/change')
  await request(s, 'POST', '/income?change=true', { amount: '1200' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.afterChecking, '/upload-evidence')
  assert.equal(s.data.evidenceReason, 'income-check-failed-after-change')
  assert.equal(s.data.ref, undefined)
  // the interruption page cannot be reached again
  assert.deepEqual(await request(s, 'GET', '/is-your-income-correct'), { redirect: '/upload-evidence' })
})

test('job title not in the list: no income check and no interruption', async () => {
  const s = session({ jobTitle: 'Glassblower', amount: FAIL })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.afterChecking, '/upload-evidence')
  assert.equal(s.data.secondChanceUsed, undefined)
})

test('the interruption page cannot be reached by people who have not failed the check', async () => {
  assert.deepEqual(await request(session({ amount: PASS }), 'GET', '/is-your-income-correct'), { redirect: '/check-answers' })
  assert.deepEqual(await request(session({ amount: FAIL }), 'GET', '/is-your-income-correct'), { redirect: '/check-answers' })
  assert.deepEqual(await request(session({ amount: FAIL }), 'POST', '/is-your-income-correct'), { redirect: '/check-answers' })
})

test('the interruption page gives no warning, range or mention of evidence, and has no form fields in the panel', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'views', 'is-your-income-correct.html'), 'utf8').replace(/{% call designNote[\s\S]*?{% endcall %}/g, '').replace(/{#[\s\S]*?#}/g, '')
  assert.ok(!/evidence|too (low|high)|unusual|does not match|doesn’t match|failed|range|expected/i.test(src))
  assert.ok(src.includes('govuk-panel--interruption'))
  assert.ok(src.includes('Is your gross annual income correct?'))
  assert.ok(src.includes('Yes, this is correct') && src.includes('No, change my income'))
  assert.ok(!/<input|<select|<textarea|govukRadios|govukInput/.test(src))
})

// ---- ISCO-08 ----
test('every job title in the list has a 4-digit ISCO-08 code and major group', () => {
  for (const j of JOBS) {
    assert.ok(j.isco, `${j.title} has no ISCO-08 code`)
    assert.match(j.isco.code, /^\d{4}$/, j.title)
    assert.ok(j.isco.unitGroup && j.isco.majorGroup, j.title)
  }
  assert.deepEqual(D.jobCode({ workType: 'full', jobTitle: 'nurse' }), { code: '2221', unitGroup: 'Nursing professionals', majorGroup: 'Professionals', toConfirm: false })
  assert.equal(D.jobCode({ jobTitle: 'Glassblower' }), null)
})

test('the ISCO-08 mapping table in the handover pack matches the data', () => {
  const md = fs.readFileSync(path.join(__dirname, '..', 'docs', 'handover', 'job-title-isco-08-mapping.md'), 'utf8')
  for (const j of JOBS) assert.ok(md.includes(`| ${j.title} | ${j.isco.code} |`), `${j.title} missing from the mapping table`)
})
