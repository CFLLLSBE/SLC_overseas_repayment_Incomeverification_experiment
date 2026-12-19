// V7 (1 December 2026): gross annual income wording, simpler industry question with 'Other',
// interruption page after a first failed income check, and a recap before submitting on the upload evidence route.

const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const D = require('../app/lib/declaration')
const validate = require('../app/lib/validate')
const { INDUSTRIES } = require('../app/lib/data')

const ready = {
  liveInUk: 'no', employmentStatus: 'employed', loggedIn: true, detailsDone: true, toldDone: true, leftDay: '1', leftMonth: '2', leftYear: '2025',
  country: 'Australia', moreThanOneJob: 'no', workType: 'full', jobTitle: 'Software developer', industry: 'IT, software and telecoms',
  employer: 'org', employerName: 'Atlassian', started: 'yes', currency: 'AUD'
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
const view = f => fs.readFileSync(path.join(__dirname, '../app/views', f), 'utf8').replace(/{% call designNote[\s\S]*?{% endcall %}/g, '').replace(/{#[\s\S]*?#}/g, '')

test('income question says gross annual income, in plain words, with no example in the hint', () => {
  const v = view('income.html')
  assert.match(v, /What is your gross annual income\?/)
  assert.match(v, /before anything is taken off, such as tax or pension/)
  assert.match(v, /Do not take off any tax, pension or social security payments/)
  assert.match(v, /text: "Gross annual income"/)
  assert.ok(!/before tax|For example, 42000|deductions/i.test(v))
  assert.equal(validate.income({ currency: 'AUD' })[0].text, 'Enter your gross annual income')
  assert.ok(D.workRows({ ...ready, amount: '120000' }).some(r => r.key.text === 'Gross annual income'))
})

test('industry: employer wording (V8), and Other is the last option and always shown', () => {
  const v = view('industry.html')
  assert.match(v, /Which industry does your employer work in\?/)
  assert.match(v, /This is what your employer does, not your job\. If you work through an agency, choose the industry of the place where you work\. If you cannot find it, choose ‘Other’\./)
  assert.ok(!/accountant working for a hospital|Select the box/.test(v))
  assert.match(v, /"data-always-show": "Other"/)
  assert.equal(INDUSTRIES[INDUSTRIES.length - 1], 'Other')
  assert.ok(!INDUSTRIES.includes('Other industry'))
  assert.equal(D.findIndustry('other'), 'Other')
  const js = fs.readFileSync(path.join(__dirname, '../app/assets/javascripts/application.js'), 'utf8')
  assert.match(js, /select\.dataset\.alwaysShow/)
})

test('failed check, Yes: interruption → upload evidence → recap → Accept and submit → Thanks, you’re done', async () => {
  const s = session({ amount: '1000' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.afterChecking, '/is-your-income-correct')
  assert.deepEqual(await request(s, 'POST', '/is-your-income-correct'), { redirect: '/upload-evidence' })
  assert.equal((await request(s, 'GET', '/upload-supporting-evidence')).view, 'upload-supporting-evidence')
  // no file: error
  const err = await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: '' })
  assert.equal(err.locals.errorList[0].text, 'Select a file to upload')
  assert.deepEqual(await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip-october.pdf' }), { redirect: '/check-answers' })
  const recap = await request(s, 'GET', '/check-answers')
  assert.equal(recap.locals.recap, true)
  assert.equal(recap.locals.backLink, '/upload-supporting-evidence')
  assert.equal(recap.locals.evidenceRows[0].actions.items[0].href, '/upload-supporting-evidence')
  assert.equal(s.data.ref, undefined)
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.ok(s.data.ref)
  const done = await request(s, 'GET', '/details-submitted')
  assert.equal(done.locals.uploadRoute, true)
  assert.equal(s.data.record.route, 'upload-evidence')
  assert.equal(s.data.record.evidenceReason, 'income-check-failed-customer-confirmed')
})

test('changes on the recap do not run the income check again: the customer stays on the upload evidence route', async () => {
  const s = session({ amount: '1000' })
  await request(s, 'POST', '/check-answers')
  await request(s, 'POST', '/is-your-income-correct')
  await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip.pdf' })
  assert.deepEqual(await request(s, 'POST', '/income?change=true', { amount: '120000' }), { redirect: '/check-answers' })   // would now pass
  assert.equal((await request(s, 'GET', '/check-answers')).locals.recap, true)
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.equal(s.data.record.route, 'upload-evidence')
  assert.equal(s.data.record.evidenceReason, 'income-check-failed-customer-confirmed')
  assert.equal(s.data.record.changesBeforeSubmitting, 1)
})

test('upload evidence route: submitting from Check your answers before uploading goes to upload evidence, and Thanks, you’re done needs the upload', async () => {
  const s = session({ jobTitle: 'Glassblower', amount: '50000' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.evidenceRoute, true)
  assert.equal(s.data.evidenceReason, 'job-title-not-in-list')
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/upload-evidence' })
  assert.deepEqual(await request(s, 'GET', '/details-submitted'), { redirect: '/check-answers' })
  assert.equal((await request(s, 'GET', '/check-answers')).locals.recap, false)
})

test('No Evidence route: pass → Check your answers → Thanks, you’re done, no upload pages', async () => {
  const s = session({})
  await request(s, 'POST', '/income', { amount: '120000' })
  assert.equal(s.data.afterChecking, '/check-answers')
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.ok(s.data.ref)
  assert.deepEqual(await request(s, 'GET', '/upload-evidence'), { redirect: '/details-submitted' })
  assert.equal(s.data.record.route, 'no-evidence')
  assert.equal(s.data.record.evidenceReason, null)
})

test('upload evidence page uses the new income wording', () => {
  assert.match(view('upload-evidence.html'), /gross annual income \(before anything is taken off, such as tax or pension\)/)
})
