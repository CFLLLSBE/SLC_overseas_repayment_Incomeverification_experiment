// V8.3 (19 December 2026): UAT fixes H1 (number formats), M1 (change job title / type of job on Check your answers),
// M2 (Back after No, change my income), M4 (country names such as USA, UAE, Deutschland).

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

test('H1: 50.000 and 50,000 both mean fifty thousand; 3500,50 and 3500.50 both mean 3500.50', () => {
  const cases = { '50.000': 50000, '50.000,00': 50000, '50,000': 50000, '50 000': 50000, "50'000": 50000, '3500.50': 3500.5, '3500,50': 3500.5,
    '1,234,567.89': 1234567.89, '1.234.567,89': 1234567.89, '€50.000': 50000, '50000 EUR': 50000, '120000': 120000, '12,5': 12.5 }
  for (const [raw, n] of Object.entries(cases)) assert.equal(D.parseAmount(raw), n, raw)
  for (const raw of ['1e6', '50.00.0', '50,000.5.5', 'abc', '5,00,000']) assert.ok(isNaN(D.parseAmount(raw)), raw)
  assert.equal(validate.income({ amount: '50.00.0' })[0].text, 'Gross annual income must be a number, like 42000 or 3500.50')
})

test('H1: a German customer typing 72.000 EUR passes the income check (it is not read as 72)', async () => {
  const s = session({ country: 'Germany', jobTitle: 'Software developer', currency: 'EUR', amount: '72.000' })
  assert.deepEqual(await request(s, 'POST', '/income', { amount: '72.000' }), { redirect: '/checking-your-answers' })
  assert.equal(s.data.afterChecking, '/check-answers')
  assert.equal(s.data.routingDecision, 'Accept')
  const row = D.workRows(s.data).find(r => r.key.text === 'Gross annual income')
  assert.equal(row.value.text, '72,000 a year')
})

test('M4: USA, US, America, UAE, Deutschland are recognised; the list offers them to the autocomplete', async () => {
  const want = { USA: 'United States', us: 'United States', 'U.S.A.': 'United States', America: 'United States', 'united states of america': 'United States',
    UAE: 'United Arab Emirates', Dubai: 'United Arab Emirates', Deutschland: 'Germany', 'the Netherlands': 'Netherlands', Holland: 'Netherlands', Aus: 'Australia' }
  for (const [typed, name] of Object.entries(want)) assert.equal(D.findCountry(typed).name, name, typed)
  assert.equal(D.findCountry('Narnia'), undefined)
  const s = session({ country: undefined, moreThanOneJob: undefined })
  assert.deepEqual(await request(s, 'POST', '/country', { country: 'USA' }), { redirect: '/more-than-one-job' })
  assert.equal(s.data.country, 'United States')
  const items = (await request(session({}), 'GET', '/country')).locals.countryItems
  assert.match(items.find(i => i.value === 'United States').attributes['data-alt'], /\busa\b/)
})

test('M2: Back on the currency page after No, change my income goes to Is your gross annual income correct?', async () => {
  const s = session({ amount: '1' })
  await request(s, 'POST', '/income', { amount: '1' })
  assert.equal(s.data.afterChecking, '/is-your-income-correct')
  assert.deepEqual(await request(s, 'GET', '/is-your-income-correct/change'), { redirect: '/currency' })
  assert.equal((await request(s, 'GET', '/currency')).locals.backLink, '/is-your-income-correct')
  assert.equal((await request(session({}), 'GET', '/currency')).locals.backLink, '/started-job')
})

async function passedAtCheckAnswers (extra = {}) {
  const s = session(extra)
  await request(s, 'POST', '/income', { amount: s.data.amount })
  assert.equal(s.data.afterChecking, '/check-answers')
  await request(s, 'GET', '/check-answers')
  return s
}

test('M1: change the job title on Check your answers → every question after it → upload evidence → recap → Accept and submit', async () => {
  const s = await passedAtCheckAnswers()
  assert.deepEqual(await request(s, 'POST', '/job-title?change=true', { jobTitle: 'Data scientist' }), { redirect: '/who-do-you-work-for' })
  assert.equal((await request(s, 'GET', '/who-do-you-work-for')).locals.backLink, '/job-title')
  assert.deepEqual(await request(s, 'POST', '/who-do-you-work-for', {}), { redirect: '/started-job' })
  assert.deepEqual(await request(s, 'POST', '/started-job', {}), { redirect: '/currency' })
  assert.deepEqual(await request(s, 'POST', '/currency', { currencyCode: 'AUD' }), { redirect: '/income' })
  assert.deepEqual(await request(s, 'POST', '/income', { amount: '130000' }), { redirect: '/checking-your-answers' })
  assert.equal(s.data.afterChecking, '/upload-evidence')
  assert.equal(s.data.secondChanceUsed, undefined)                     // no interruption page
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/upload-evidence' })   // cannot submit without evidence
  assert.deepEqual(await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'contract.pdf' }), { redirect: '/check-answers' })
  assert.equal((await request(s, 'GET', '/check-answers')).locals.recap, true)
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.equal(s.data.record.route, 'upload-evidence')
  assert.equal(s.data.record.routingDecision, 'Evidence')
  assert.equal(s.data.record.evidenceReason, 'job-title-changed-at-check-answers')
  assert.equal(s.data.record.changedAtCheckAnswers, 'job-title')
  assert.equal(s.data.record.jobTitle, 'Data scientist')
})

test('M1: change the type of job on Check your answers → industry, job title and the rest → upload evidence', async () => {
  const s = await passedAtCheckAnswers()
  assert.deepEqual(await request(s, 'POST', '/type-of-work?change=true', { workType: 'part' }), { redirect: '/industry' })
  assert.deepEqual(await request(s, 'POST', '/industry', {}), { redirect: '/job-title' })
  assert.deepEqual(await request(s, 'POST', '/job-title', {}), { redirect: '/who-do-you-work-for' })
  await request(s, 'POST', '/who-do-you-work-for', {}); await request(s, 'POST', '/started-job', {}); await request(s, 'POST', '/currency', { currencyCode: 'AUD' })
  assert.deepEqual(await request(s, 'POST', '/income', {}), { redirect: '/checking-your-answers' })
  assert.equal(s.data.afterChecking, '/upload-evidence')
  assert.equal(D.record(s.data).changedAtCheckAnswers, 'type-of-job')
})

test('M1: same job title (or same type of job) on Change → straight back to Check your answers, route unchanged', async () => {
  const s = await passedAtCheckAnswers()
  assert.deepEqual(await request(s, 'POST', '/job-title?change=true', { jobTitle: ' software DEVELOPER ' }), { redirect: '/check-answers' })
  assert.deepEqual(await request(s, 'POST', '/type-of-work?change=true', { workType: 'full' }), { redirect: '/check-answers' })
  assert.equal(D.onEvidenceRoute(s.data), false)
  assert.deepEqual(await request(s, 'POST', '/check-answers'), { redirect: '/details-submitted' })
  assert.equal(s.data.record.route, 'no-evidence')
})

test('M1: part-time customer who already uploaded evidence changes the job title → upload again; first reason kept', async () => {
  const s = session({ workType: 'part', jobTitle: 'Barista' })
  await request(s, 'POST', '/income', {})
  await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip.pdf' })
  await request(s, 'GET', '/check-answers')
  assert.deepEqual(await request(s, 'POST', '/job-title?change=true', { jobTitle: 'Chef' }), { redirect: '/who-do-you-work-for' })
  assert.equal(s.data.evidenceUploaded, undefined)
  await request(s, 'POST', '/who-do-you-work-for', {}); await request(s, 'POST', '/started-job', {}); await request(s, 'POST', '/currency', { currencyCode: 'AUD' })
  assert.deepEqual(await request(s, 'POST', '/income', {}), { redirect: '/checking-your-answers' })
  assert.equal(s.data.afterChecking, '/upload-evidence')
  await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'contract.pdf' })
  await request(s, 'POST', '/check-answers')
  assert.equal(s.data.record.evidenceReason, 'part-time')
  assert.equal(s.data.record.changedAtCheckAnswers, 'job-title')
})

test('M3: the start page already says evidence MAY be needed', () => {
  assert.match(view('before-you-start.html'), /you may also need to provide evidence of your income/)
})
