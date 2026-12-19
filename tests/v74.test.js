// V7.4 (1 December 2026): the income check runs on Continue on the income page.
// Fail: Is your gross annual income correct? (You've told us …) → You need to upload evidence → upload →
// Check your answers (shown once, at the end) → Accept and submit → Thanks, you're done.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ready = {
  liveInUk: 'no', employmentStatus: 'employed', loggedIn: true, detailsDone: true, toldDone: true, leftDay: '1', leftMonth: '2', leftYear: '2025',
  country: 'Australia', moreThanOneJob: 'no', workType: 'full', jobTitle: 'Software developer', industry: 'IT, software and telecoms',
  employer: 'org', employerName: 'Atlassian', started: 'yes', currency: 'AUD'
}
function loadRoutes () {
  const handlers = []; const router = {}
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

test('failed check: income Continue → checking → interruption → Yes → upload evidence → upload → Check your answers → Accept and submit → Thanks, you’re done', async () => {
  const s = session({})
  const steps = []
  let r = await request(s, 'POST', '/income', { amount: '6500' }); steps.push(r.redirect)
  steps.push((await request(s, 'GET', '/checking-your-answers')).locals.nextUrl)
  const page = await request(s, 'GET', '/is-your-income-correct')
  assert.equal(page.locals.amountText, 'AUD 6,500')
  r = await request(s, 'POST', '/is-your-income-correct'); steps.push(r.redirect)
  assert.equal((await request(s, 'GET', '/upload-evidence')).view, 'upload-evidence')
  r = await request(s, 'POST', '/upload-supporting-evidence', { evidenceFile: 'payslip.pdf' }); steps.push(r.redirect)
  const cya = await request(s, 'GET', '/check-answers')
  assert.equal(cya.locals.recap, true)
  assert.equal(s.data.ref, undefined)                       // nothing submitted until Accept and submit
  r = await request(s, 'POST', '/check-answers'); steps.push(r.redirect)
  assert.deepEqual(steps, ['/checking-your-answers', '/is-your-income-correct', '/upload-evidence', '/check-answers', '/details-submitted'])
  assert.equal((await request(s, 'GET', '/details-submitted')).view, 'details-sent')
  assert.equal(s.data.record.route, 'upload-evidence')
})

test('Check your answers is not shown before the failed-check pages', async () => {
  const s = session({})
  await request(s, 'POST', '/income', { amount: '6500' })
  assert.notEqual(s.data.afterChecking, '/check-answers')
})

test('job title not in the list: income Continue → upload evidence straight away', async () => {
  const s = session({ jobTitle: 'Glassblower' })
  await request(s, 'POST', '/income', { amount: '50000' })
  assert.equal(s.data.afterChecking, '/upload-evidence')
})

test('interruption wording: You’ve told us your gross annual income is …', () => {
  const src = fs.readFileSync(path.join(__dirname, '../app/views/is-your-income-correct.html'), 'utf8')
  assert.ok(src.includes('You’ve told us your gross annual income is <strong>{{ amountText }}</strong> a year.'))
})

test('V7.5: No, change my income → currency page → income page → check again; a new currency clears the amount', async () => {
  const s = session({})
  await request(s, 'POST', '/income', { amount: '6500' })
  assert.deepEqual(await request(s, 'GET', '/is-your-income-correct/change'), { redirect: '/currency' })
  assert.equal((await request(s, 'GET', '/currency')).view, 'currency')
  assert.deepEqual(await request(s, 'POST', '/currency', { currencyCode: 'USD' }), { redirect: '/income' })
  assert.equal(s.data.amount, undefined)
  assert.equal((await request(s, 'GET', '/income')).locals.currencyCode, 'USD')
  assert.deepEqual(await request(s, 'POST', '/income', { amount: '100000' }), { redirect: '/checking-your-answers' })
  assert.equal(s.data.afterChecking, '/check-answers')
  assert.deepEqual(s.data.firstIncome, { amount: '6500', currency: 'AUD' })
  // same currency kept: amount kept for editing
  const t = session({})
  await request(t, 'POST', '/income', { amount: '6500' })
  await request(t, 'GET', '/is-your-income-correct/change')
  await request(t, 'POST', '/currency', { currencyCode: 'AUD' })
  assert.equal(t.data.amount, '6500')
})
