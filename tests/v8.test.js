// V8 / V8.1 (18 December 2026): 'Verification simplification flow R3' board.
//  - V8.1: the 50/50 randomisation and the 10% risk sample are NOT simulated, so every path is repeatable
//  - employer's industry first, then job title, for every type of job
//  - part time and irregular hours: new questions, then upload evidence – no income check, no interruption page
//  - income check pass: 10% risk sample asked for evidence; the rest No Evidence
//  - experiment_condition / routing_decision / risk_sampled tags on every case

const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const D = require('../app/lib/declaration')
const validate = require('../app/lib/validate')

const ready = {
  liveInUk: 'no', employmentStatus: 'employed', loggedIn: true, detailsDone: true, toldDone: true, leftDay: '1', leftMonth: '2', leftYear: '2025',
  country: 'Australia', moreThanOneJob: 'no', workType: 'full', industry: 'IT, software and telecoms', jobTitle: 'Software developer',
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
  const req = { method, path: pathname, params: {}, query: Object.fromEntries(new URLSearchParams(qs || '')), body, session, get: () => undefined }
  return new Promise(resolve => {
    const res = { locals: {}, redirect: to => resolve({ redirect: to }), render: (view, locals) => resolve({ view, locals }) }
    const route = handlers.find(h => h.m === method.toLowerCase() && h.paths.some(p => p.includes(':') && new RegExp('^' + p.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$').test(pathname)))
    if (route) { const p = route.paths.find(x => x.includes(':')); req.params = pathname.match(new RegExp('^' + p.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$')).groups }
    const chain = handlers.filter(h => (h.m === 'use') || (h.m === method.toLowerCase() && (h.paths.includes(pathname) || h === route))).flatMap(h => h.fns)
    let i = 0
    const nextFn = () => { const fn = chain[i++]; if (fn) fn(req, res, nextFn); else resolve({ notFound: true }) }
    nextFn()
  })
}
const session = data => ({ data: { ...ready, ...data } })
const view = f => fs.readFileSync(path.join(__dirname, '../app/views', f), 'utf8')

test('V8.1: no randomisation – every full-time customer goes to the employer’s industry, every time', async () => {
  for (let n = 0; n < 200; n++) {
    const i = session({ workType: undefined, industry: undefined, jobTitle: undefined })
    assert.deepEqual(await request(i, 'POST', '/type-of-work', { workType: 'full' }), { redirect: '/industry' })
    assert.equal(D.tags(i.data).experiment_condition, 'Intervention')
  }
  for (const p of ['/allocation/control', '/risk-sampling/on']) assert.equal((await request({ data: {} }, 'GET', p)).notFound, true)
})

test('part time and irregular hours are Intervention', async () => {
  for (const workType of ['part', 'casual']) {
    const s = session({ workType: undefined, industry: undefined })
    assert.deepEqual(await request(s, 'POST', '/type-of-work', { workType }), { redirect: '/industry' })
    assert.equal(D.tags(s.data).experiment_condition, 'Intervention')
  }
})

test('employer’s industry first, then job title, then who do you work for', async () => {
  const s = session({ industry: undefined, jobTitle: undefined, employer: undefined })
  assert.equal(D.firstMissing(s.data), 'industry')
  assert.deepEqual(await request(s, 'POST', '/industry', { industry: 'Health and social care' }), { redirect: '/job-title' })
  assert.deepEqual(await request(s, 'POST', '/job-title', { jobTitle: 'Nurse' }), { redirect: '/who-do-you-work-for' })
  assert.equal((await request(s, 'GET', '/who-do-you-work-for')).locals.backLink, '/job-title')
  const keys = D.workRows({ ...ready }).map(r => r.key.text)
  assert.ok(keys.indexOf('Your employer’s industry') < keys.indexOf('Job title'))
  assert.equal(validate.industry({ industry: '' })[0].text, 'Select the industry your employer works in')
  assert.match(view('industry.html'), /\{% block title %\}Which industry does your employer work in\?\{% endblock %\}/)
})

test('part time and irregular hours: income Continue → You need to upload evidence (no interruption) → upload → recap → Thanks, you’re done', async () => {
  for (const workType of ['part', 'casual']) {
    const s = session({ workType, jobTitle: 'Barista', amount: '1' })
    assert.deepEqual(await request(s, 'POST', '/income', { amount: '1' }), { redirect: '/checking-your-answers' })
    assert.equal(s.data.afterChecking, '/upload-evidence')
    assert.equal(s.data.secondChanceUsed, undefined)
    assert.deepEqual(await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip.pdf' }), { redirect: '/check-answers' })
    assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
    assert.equal(s.data.record.experimentCondition, 'Intervention')
    assert.equal(s.data.record.routingDecision, 'Evidence')
    assert.equal(s.data.record.riskSampled, null)
    assert.equal(s.data.record.evidenceReason, workType === 'part' ? 'part-time' : 'irregular-hours')
    assert.equal(s.data.record.jobTitle, 'Barista')
  }
})

test('V8.1: pass is always No Evidence – Check your answers → Accept and submit → Thanks (Accept, risk_sampled FALSE)', async () => {
  for (let n = 0; n < 200; n++) {
    const s = session()
    await request(s, 'POST', '/income', { amount: '120000' })
    assert.equal(s.data.afterChecking, '/check-answers')
    assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
    assert.equal(s.data.record.route, 'no-evidence')
    assert.deepEqual([s.data.record.experimentCondition, s.data.record.routingDecision, s.data.record.riskSampled], ['Intervention', 'Accept', false])
  }
})

test('fail: interruption → Yes → evidence (Evidence, null); No → currency → income → pass → No Evidence', async () => {
  const y = session()
  await request(y, 'POST', '/income', { amount: '1000' })
  assert.equal(y.data.afterChecking, '/is-your-income-correct')
  assert.deepEqual(await request(y, 'POST', '/is-your-income-correct'), { redirect: '/upload-evidence' })
  await request(y, 'POST', '/upload-supporting-evidence', { evidenceFile: 'p.pdf' })
  await request(y, 'POST', '/check-answers')
  assert.deepEqual([y.data.record.routingDecision, y.data.record.riskSampled, y.data.record.evidenceReason], ['Evidence', null, 'income-check-failed-customer-confirmed'])
  const n = session()
  await request(n, 'POST', '/income', { amount: '1000' })
  assert.deepEqual(await request(n, 'GET', '/is-your-income-correct/change'), { redirect: '/currency' })
  await request(n, 'POST', '/currency', { currencyCode: 'AUD' })
  await request(n, 'POST', '/income', { amount: '120000' })
  assert.equal(n.data.afterChecking, '/check-answers')                 // V8.1: passes go to No Evidence every time
  assert.equal(D.tags(n.data).risk_sampled, false)
})

test('excluded customers are tagged Excluded', () => {
  assert.equal(D.tags({ ...ready, country: 'France' }).experiment_condition, 'Excluded')
  assert.equal(D.tags({ ...ready, moreThanOneJob: 'yes' }).experiment_condition, 'Excluded')
})

test('V8.1: excluded customers end on “End of the prototype” (routed back to BAU)', async () => {
  const s = session({ moreThanOneJob: 'yes' })
  const page = await request(s, 'GET', '/current-journey')
  assert.equal(page.view, 'current-journey')
  const v = view('current-journey.html')
  assert.match(v, /\{% block title %\}End of the prototype\{% endblock %\}/)
  assert.match(v, /In the live service, the customer is routed back to the current \(BAU\) journey/)
  const st = { data: { showDesignNotes: true, country: 'Canada' } }
  await request(st, 'GET', '/start-again')
  assert.deepEqual(st.data, { showDesignNotes: true })
})

test('V8.2: Check your answers ends with the BAU fraud warning on every route (one template)', () => {
  const v = view('check-answers.html').replace(/\{% call designNote[\s\S]*?\{% endcall %\}/g, '')   // customer-facing text only
  assert.match(v, /govukWarningText\(\{ text: "Any information found to be false may be regarded as fraudulent\.", iconFallbackText: "Warning" \}\) \}\}\s*<form/)
  assert.match(v, /<h2 class="govuk-heading-m">Now submit your details<\/h2>\s*<p class="govuk-body">By submitting your details you confirm that, to the best of your knowledge, the information you’ve given is correct and complete\.<\/p>\s*\{\{ govukWarningText/)
  assert.doesNotMatch(v, /higher fixed monthly amount/)
  assert.doesNotMatch(v, /higher interest/)
  const views = fs.readdirSync(path.join(__dirname, '../app/views')).filter(f => f.endsWith('.html') && view(f).includes('govukButton({ text: "Accept and submit"'))
  assert.deepEqual(views, ['check-answers.html'])
})
