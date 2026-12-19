//
// Routes for "Update your employment details" with the No Evidence experiment.
//
// Version 8.1 (18 December, team request): the prototype does NOT simulate the 50/50 randomisation or the 10% risk
// sample, so every path is repeatable when the team cross-checks it. In the prototype every full-time customer is
// Intervention and every pass is No Evidence (risk_sampled FALSE). The live service must still randomise full time
// (50% Control -> BAU) and pick 10% of passes for evidence – see docs/handover/routing-rules.md R-12 and R-13.
// Anyone excluded from the experiment ends on 'End of the prototype' (routed back to BAU in the live service).
//
// Version 8 (18 December, R3 board 'Verification simplification flow R3'):
//  - full time: randomised 50% Control (BAU, current journey) / 50% Intervention (experiment), when they answer the type of job
//  - every type of job: 'Which industry does your employer work in?' first, then 'What is your job title?'
//  - part time and irregular hours: no income check and no interruption page – income page -> You need to upload evidence
//  - income check pass: 10% risk sample -> You need to upload evidence (routing_decision Accept, risk_sampled TRUE);
//    the rest -> Check your answers -> Accept and submit (Accept, FALSE)
//  - experiment_condition / routing_decision / risk_sampled saved on every case
//  - (team switches for randomisation and the risk sample were removed in V8.1)
//
// Version 7.5 (1 December): 'No, change my income' goes to the currency page first, then the income page.
//
// Version 7.4 (1 December): the income check runs when the customer selects Continue on the income page, not on
// 'Accept and submit'. Fail: Is your gross annual income correct? -> You need to upload evidence -> upload ->
// Check your answers -> Accept and submit -> Thanks, you're done. Check your answers is shown once, at the end.
//
// Version 7.2 (1 December): part time and irregular hours also see 'Is your gross annual income correct?' once after
// 'Accept and submit' (no income check). Yes -> upload evidence. No -> change income -> Check your answers -> upload evidence.
//
// Version 7.1 (1 December): part time and irregular hours are asked 'What is your job title?' again, so the job title
// (and its ISCO-08 code) is captured for every customer. They stay on the upload evidence route with no income check.
//
// Version 7 (1 December):
//  - first failed income check: GOV.UK interruption page 'Is your gross annual income correct?' (replaces 'Check your annual income')
//    Yes, this is correct -> upload evidence route. No, change my income -> income page -> Check your answers -> income check again
//  - upload evidence route (every reason): You need to upload evidence -> Upload your supporting evidence -> Check your answers
//    (recap, with the evidence uploaded) -> Accept and submit -> Thanks, you're done. Details are submitted only at the end.
//  - once on the upload evidence route, customers stay on it: changes on the recap do not run the income check again
//  - 'gross annual income' wording; industry 'Other' always available
//
// Version 6 (30 November, R1 flow 'Verification simplification flow R1'):
//  - part time and irregular hours stay in the experiment on the upload evidence route (no job title question, no income check)
//  - country-specific income check: country -> job title in that country's data set -> income range (app/data/country-income.json)
//  - a job title in the list but not in the country's data set goes to the upload evidence route
//  - 'Capture and save': every submitted application is saved as a record (SLC own database), on both routes
//  - tracking: the number of changes made before submitting is counted for the session
//  - the final step says 'submit' on every route: 'Accept and submit', 'Details submitted'
//
// Version 5 (29 November): the income check runs when the customer selects 'Accept and send'.
// A customer who fails it for the first time gets one chance to check their annual income
// ('Check your annual income'), without being told why. Job titles carry an ISCO-08 code.
//
// Version 4 (GDS review, 28 November): design notes hidden by default, research-safe
// placeholder links, the same 'Checking your answers' page on both routes, and
// date errors that highlight only the fields in error.
//
// Version 2. Do you live in the UK and employment status come before login; type of
// work comes after the country question. Only customers who live overseas, are employed
// (and not also self-employed), live in one of the 5 experiment countries and work in one full time job
// are routed to the new journey;
// everyone else continues in the current journey. Customers are not told which journey they are on.
//
// The GOV.UK Prototype Kit stores every submitted field in req.session.data
// before these handlers run, so each POST validates what is already stored.
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()

const { COUNTRY_ALIASES, EXPERIMENT_COUNTRIES, COUNTRIES, CURRENCIES, INDUSTRIES, INDUSTRY_ALT, JOBS, WORK_TYPES, EMPLOYMENT_STATUSES, SAMPLE_PERSON } = require('./lib/data')
const D = require('./lib/declaration')
const validate = require('./lib/validate')

const P = D.PATHS
const isChange = req => req.query.change === 'true'

function errorLocals (errors) {
  if (!errors || !errors.length) return {}
  return {
    errorList: errors.map(e => ({ text: e.text, href: '#' + e.id })),
    fieldErrors: Object.fromEntries(errors.map(e => [e.id, { text: e.text }])),
    errorFields: errors.flatMap(e => e.fields || [e.id])      // which inputs get the red error border
  }
}

// After a valid answer: next page, or back to where the journey needs them in change mode.
// A change can open a new question (for example a job title that is now in the list), and
// on the No Evidence route the income check runs again before check your answers.
function next (req, res, nextPage) {
  const d = req.session.data
  if (!isChange(req)) return res.redirect(P[nextPage])
  d.changeCount = (d.changeCount || 0) + 1      // V6 tracking: changes made from check your answers before submitting (by session)
  const fm = D.firstMissing(d)
  if (fm === 'answers') return res.redirect(P.answers)
  res.redirect(P[fm] + (fm === 'currentJourney' ? '' : '?change=true'))
}
const back = (req, page) => isChange(req) ? P.answers : P[page]

// V8.3 (UAT M1, team decision 19 December): changing the TYPE OF JOB or the JOB TITLE on Check your answers can change
// the route, so the customer does not go straight back to Check your answers. They go through every question after the
// one they changed (answers kept), then upload evidence, then Check your answers (recap) and 'Accept and submit'.
// No income check runs again and there is no interruption page. Only when the answer is actually different.
function startRedo (d, what) {
  d.changeCount = (d.changeCount || 0) + 1
  d.changedAtCheckAnswers = what
  if (!D.onEvidenceRoute(d)) d.evidenceReason = what + '-changed-at-check-answers'
  d.evidenceRoute = true
  d.routingDecision = 'Evidence'
  delete d.evidenceUploaded      // evidence for the new answers
  d.redo = true
}
const sameText = (a, b) => D.clean(a).replace(/\s+/g, ' ').toLowerCase() === D.clean(b).replace(/\s+/g, ' ').toLowerCase()

// Stop people skipping ahead in the journey
function guard (page) {
  return (req, res, nextFn) => D.isAhead(req.session.data, page) ? res.redirect(P[D.firstMissing(req.session.data)]) : nextFn()
}

// Shared locals for every page
router.use((req, res, nextFn) => {
  res.locals.person = SAMPLE_PERSON
  nextFn()
})

// Prototype helpers: /design-notes/on, /design-notes/off, /start-again, /sign-out, /not-in-prototype
// Design notes are hidden by default (research mode). The team switches them on.
router.get('/design-notes/:state', (req, res) => {
  req.session.data.showDesignNotes = req.params.state === 'on'
  res.redirect(safeBack(req, '/'))
})
router.get(['/start-again', '/sign-out'], (req, res) => {
  const { showDesignNotes } = req.session.data   // keep the design notes choice when starting again
  req.session.data = showDesignNotes === undefined ? {} : { showDesignNotes }
  res.redirect('/')
})
// V8.1: no team switches. Randomisation (full time 50% Control) and the 10% risk sample are NOT simulated in the
// prototype, so every path is repeatable. The live service must build both (routing-rules.md R-12, R-13).
// Placeholder links (footer, phase banner, Welsh, 'Forgotten your password?') land here, so they cannot break a research session
router.get('/not-in-prototype', (req, res) => res.render('not-in-prototype', { backLink: safeBack(req, '/') }))

// Only go back to a page on this prototype
function safeBack (req, fallback) {
  const ref = req.get('Referrer')
  try { const u = new URL(ref); return u.host === req.get('host') && !u.pathname.startsWith('/not-in-prototype') ? u.pathname + u.search : fallback } catch (e) { return fallback }
}

const radioItems = (opts, current, withHints) => Object.entries(opts).map(([value, o]) => ({
  value,
  text: typeof o === 'string' ? o : o.label,
  hint: withHints && o.hint ? { text: o.hint } : undefined,
  checked: current === value
}))

/* ---------- As-is: do you live in the UK? ---------- */
function renderUk (req, res, errors) {
  res.render('live-in-uk', { backLink: back(req, 'start'), items: radioItems({ yes: 'Yes', no: 'No' }, req.session.data.liveInUk), ...errorLocals(errors) })
}
router.get(P.liveInUk, (req, res) => renderUk(req, res))
router.post(P.liveInUk, (req, res) => {
  const d = req.session.data
  const errors = validate.liveInUk(d)
  if (errors.length) return renderUk(req, res, errors)
  if (d.liveInUk === 'yes') return res.redirect(P.currentJourney)
  if (isChange(req) && d.employmentStatus) return next(req, res)
  res.redirect(P.status)
})

/* ---------- As-is: employment status (routing point) ---------- */
function renderStatus (req, res, errors) {
  res.render('employment-status', { backLink: back(req, 'liveInUk'), items: radioItems(EMPLOYMENT_STATUSES, req.session.data.employmentStatus, true), ...errorLocals(errors) })
}
router.get(P.status, (req, res) => renderStatus(req, res))
router.post(P.status, (req, res) => {
  const d = req.session.data
  const errors = validate.status(d)
  if (errors.length) return renderStatus(req, res, errors)
  if (d.employmentStatus !== 'employed') return res.redirect(P.currentJourney)   // current (BAU) journey
  if (isChange(req) && d.loggedIn) return next(req, res)
  res.redirect(d.loggedIn ? P[D.firstMissing(d)] : P.before)                 // new journey, silently
})

/* ---------- Do you have more than one job (27 November board, after the country question) ---------- */
function renderMore (req, res, errors) { res.render('more-than-one-job', { backLink: back(req, 'country'), ...errorLocals(errors) }) }
router.get(P.more, guard('more'), (req, res) => renderMore(req, res))
router.post(P.more, guard('more'), (req, res) => {
  const d = req.session.data
  const errors = validate.more(d)
  if (errors.length) return renderMore(req, res, errors)
  if (d.moreThanOneJob === 'yes') return res.redirect(P.currentJourney)          // more than one job: current journey (upload evidence)
  next(req, res, 'type')
})

/* ---------- What type of job do you have (one job only) ---------- */
function renderType (req, res, errors) {
  const items = radioItems(WORK_TYPES, req.session.data.workType, true)
  res.render('type-of-work', { backLink: back(req, 'more'), items, ...errorLocals(errors) })
}
router.get(P.type, guard('type'), (req, res) => renderType(req, res))
router.post(P.type, guard('type'), (req, res) => {
  const d = req.session.data
  const errors = validate.type(d)
  if (errors.length) return renderType(req, res, errors)
  // V8.1: in the live service full time is randomised here (50% Control -> BAU, 50% Intervention). Not simulated in the
  // prototype: every full-time customer goes on to the experiment (Intervention). Part time and irregular hours are
  // always Intervention (upload evidence route, data captured).
  if (isChange(req) && d.cya && d.cya.workType !== d.workType) { startRedo(d, 'type-of-job'); return res.redirect(P.industry) }
  next(req, res, 'industry')
})

/* ---------- Prototype stop: current journey ---------- */
router.get(P.currentJourney, (req, res) => {
  const d = req.session.data
  const why = d.liveInUk === 'yes' ? 'live in the UK'
    : d.employmentStatus === 'self' ? 'are self-employed or freelance'
        : d.employmentStatus !== 'employed' ? 'are not working'
          : !D.inExperiment(d) ? 'live in a country outside the experiment'
            : 'have more than one job'
  const changeUrl = d.liveInUk === 'yes' ? P.liveInUk : d.employmentStatus !== 'employed' ? P.status : !D.inExperiment(d) ? P.country : P.more
  res.render('current-journey', { backLink: changeUrl, why, changeUrl, tags: D.tags(d) })
})

/* ---------- As-is: before you start, login, personal details, you've told us ---------- */
router.get(P.before, (req, res) => {
  const d = req.session.data
  if (d.liveInUk !== 'no' || d.employmentStatus !== 'employed') return res.redirect(P[D.firstMissing(d)])
  res.render('before-you-start', { backLink: P.status })
})
router.get('/cant-get-information', (req, res) => res.render('cant-get-information', { backLink: P.before }))

router.get(P.login, guard('login'), (req, res) => res.render('login', { backLink: P.before }))
router.post(P.login, guard('login'), (req, res) => {
  const d = req.session.data
  const errors = validate.login(req.body)
  delete d.password                                       // never keep the password in the session
  if (errors.length) return res.render('login', { backLink: P.before, ...errorLocals(errors) })
  d.loggedIn = true
  res.redirect(P.details)
})

router.get(P.details, guard('details'), (req, res) => res.render('personal-details', { backLink: P.before }))
router.post(P.details, guard('details'), (req, res) => { req.session.data.detailsDone = true; res.redirect(P.told) })

router.get(P.told, guard('told'), (req, res) => res.render('you-have-told-us', { backLink: P.details }))
router.post(P.told, guard('told'), (req, res) => { req.session.data.toldDone = true; res.redirect(P.left) })

/* ---------- As-is: date left the UK ---------- */
function renderLeft (req, res, errors) { res.render('date-left-uk', { backLink: back(req, 'told'), ...errorLocals(errors) }) }
router.get(P.left, guard('left'), (req, res) => renderLeft(req, res))
router.post(P.left, guard('left'), (req, res) => {
  const errors = validate.left(req.session.data)
  if (errors.length) return renderLeft(req, res, errors)
  next(req, res, 'country')
})

/* ---------- New journey: country ---------- */
function renderCountry (req, res, errors) {
  const d = req.session.data
  res.render('country', {
    backLink: back(req, 'left'),
    countryItems: [{ value: '', text: 'Choose a country' }].concat(COUNTRIES.map(c => ({ value: c.name, text: c.name, selected: c.name === d.country, attributes: COUNTRY_ALIASES[c.name] ? { 'data-alt': COUNTRY_ALIASES[c.name].join(' ').toLowerCase() } : undefined }))),
    ...errorLocals(errors)
  })
}
router.get(P.country, guard('country'), (req, res) => renderCountry(req, res))
router.post(P.country, guard('country'), (req, res) => {
  const d = req.session.data
  const errors = validate.country(d)
  if (errors.length) return renderCountry(req, res, errors)
  d.country = D.findCountry(d.country).name
  if (!D.inExperiment(d)) return res.redirect(P.currentJourney)   // not one of the 5 experiment countries
  next(req, res, 'more')
})

/* ---------- New journey: job title ---------- */
const jobSuggestions = JSON.stringify(JOBS.map(j => ({ label: j.title, alt: j.alt })))
function renderJob (req, res, errors) { res.render('job-title', { backLink: back(req, 'industry'), jobSuggestions, ...errorLocals(errors) }) }
router.get(P.job, guard('job'), (req, res) => renderJob(req, res))
router.post(P.job, guard('job'), (req, res) => {
  const d = req.session.data
  const errors = validate.job(d)
  if (errors.length) return renderJob(req, res, errors)
  const v = D.clean(d.jobTitle).replace(/\s+/g, ' ')
  const match = D.findJob(v)
  d.jobTitle = match ? match.title : v
  if (isChange(req) && d.cya && !sameText(d.cya.jobTitle, d.jobTitle)) { startRedo(d, 'job-title'); return res.redirect(P.employer) }
  next(req, res, 'employer')
})

/* ---------- New journey: industry ---------- */
function renderIndustry (req, res, errors) {
  const d = req.session.data
  res.render('industry', {
    backLink: back(req, 'type'),
    industryItems: [{ value: '', text: 'Choose an industry' }].concat(INDUSTRIES.map(i => ({ value: i, text: i, selected: i === d.industry, attributes: INDUSTRY_ALT[i] ? { 'data-alt': INDUSTRY_ALT[i] } : undefined }))),
    ...errorLocals(errors)
  })
}
router.get(P.industry, guard('industry'), (req, res) => renderIndustry(req, res))
router.post(P.industry, guard('industry'), (req, res) => {
  const d = req.session.data
  const errors = validate.industry(d)
  if (errors.length) return renderIndustry(req, res, errors)
  d.industry = D.findIndustry(d.industry)
  next(req, res, 'job')              // V8: employer's industry first, then job title
})

/* ---------- New journey: who do you work for ---------- */
function renderEmployer (req, res, errors) { res.render('who-do-you-work-for', { backLink: back(req, 'job'), ...errorLocals(errors) }) }
router.get(P.employer, guard('employer'), (req, res) => renderEmployer(req, res))
router.post(P.employer, guard('employer'), (req, res) => {
  const d = req.session.data
  const errors = validate.employer(d)
  if (errors.length) return renderEmployer(req, res, errors)
  if (d.employer === 'org') d.employerName = D.clean(d.employerName).replace(/\s+/g, ' ')
  next(req, res, 'started')
})

/* ---------- New journey: have you started this job? ---------- */
function renderStarted (req, res, errors) {
  res.render('started-job', { backLink: back(req, 'employer'), items: radioItems({ yes: 'Yes', no: 'No' }, req.session.data.started), ...errorLocals(errors) })
}
router.get(P.started, guard('started'), (req, res) => renderStarted(req, res))
router.post(P.started, guard('started'), (req, res) => {
  const d = req.session.data
  const errors = validate.started(d)
  if (errors.length) return renderStarted(req, res, errors)
  if (d.started === 'no') return res.redirect(P.startDate + (isChange(req) ? '?change=true' : ''))
  next(req, res, 'currency')
})

/* ---------- New journey: when will you start (only if not started) ---------- */
function renderStartDate (req, res, errors) {
  const backUrl = P.started + (isChange(req) ? '?change=true' : '')
  res.render('start-date', { backLink: backUrl, ...errorLocals(errors) })
}
router.get(P.startDate, guard('startDate'), (req, res) => renderStartDate(req, res))
router.post(P.startDate, guard('startDate'), (req, res) => {
  const errors = validate.startDate(req.session.data)
  if (errors.length) return renderStartDate(req, res, errors)
  next(req, res, 'currency')
})

/* ---------- New journey: which currency are you paid in (its own page, 27 November board) ---------- */
function renderCurrency (req, res, errors) {
  const d = req.session.data
  // One alphabetical list for everyone: no local currency first, so customers cannot tell which journey they are on
  res.render('currency', {
    // V8.3 (UAT M2): after 'No, change my income', Back returns to 'Is your gross annual income correct?'
    backLink: (d.confirmIncome === 'no' && awaitingConfirm(d)) ? P.confirmIncome : back(req, D.notStarted(d) ? 'startDate' : 'started'),
    currencyItems: [{ value: '', text: 'Choose a currency' }].concat(Object.entries(CURRENCIES)
      .sort((a, b) => a[1][0].localeCompare(b[1][0])).map(([code, c]) => ({ value: code, text: `${c[0]} (${code})`, selected: code === d.currency }))),
    ...errorLocals(errors)
  })
}
router.get(P.currency, guard('currency'), (req, res) => renderCurrency(req, res))
router.post(P.currency, guard('currency'), (req, res) => {
  const d = req.session.data
  const [errors, code] = validate.currency(d)
  if (errors.length) return renderCurrency(req, res, errors)
  if (code !== d.currency) delete d.amount              // the amount must be entered in the new currency
  d.currency = code
  next(req, res, 'income')
})

/* ---------- New journey: annual income ---------- */
function renderIncome (req, res, errors) {
  const d = req.session.data
  res.render('income', {
    backLink: back(req, 'currency'),
    notStarted: D.notStarted(d),
    currencyCode: d.currency,
    currencyName: CURRENCIES[d.currency][0],
    ...errorLocals(errors)
  })
}
router.get(P.income, guard('income'), (req, res) => renderIncome(req, res))
router.post(P.income, guard('income'), (req, res) => {
  const d = req.session.data
  const errors = validate.income(d)
  if (errors.length) return renderIncome(req, res, errors)
  d.amount = D.clean(d.amount)
  // V8.3: last question after a change of type of job or job title on Check your answers: upload evidence next
  if (d.redo && D.firstMissing(d) === 'answers') {
    delete d.redo
    d.afterChecking = P.uploadIntro
    return res.redirect(P.checking)
  }
  // V7.4 (1 December): the income check runs HERE, when the customer selects Continue on the income page.
  // Already on the upload evidence route (for example changing the income on the recap): no check, back to Check your answers.
  if (D.onEvidenceRoute(d) || D.firstMissing(d) !== 'answers') return next(req, res, 'answers')
  if (isChange(req)) d.changeCount = (d.changeCount || 0) + 1
  runCheck(d)
  res.redirect(P.checking)
})

// V7.4: the back-end check, behind 'Checking your answers' (same page for everyone, so the routes look the same).
//   pass                        -> Check your answers -> Accept and submit -> Thanks, you're done
//   first fail / part time      -> Is your gross annual income correct? (once)
//   anything else needing proof -> You need to upload evidence -> upload -> Check your answers -> Accept and submit
function runCheck (d) {
  // V8.1: the 10% risk sample of passes is not simulated in the prototype – every pass is No Evidence (risk_sampled FALSE)
  const outcome = D.submitOutcome(d)
  if (outcome === 'confirmIncome') {
    d.routingDecision = null
    d.secondChanceUsed = true                                       // one second chance per application
    d.firstIncome = { amount: d.amount, currency: d.currency }      // kept for operations (see privacy question P-15)
    delete d.confirmIncome
    d.afterChecking = P.confirmIncome
  } else if (outcome === 'evidence') {
    d.routingDecision = 'Evidence'
    toEvidenceRoute(d)
    d.afterChecking = P.uploadIntro
  } else {
    d.routingDecision = 'Accept'
    d.afterChecking = P.answers
  }
  return outcome
}

/* ---------- Check your answers ---------- */
router.get(P.answers, guard('answers'), (req, res) => {
  const d = req.session.data
  const recap = D.onEvidenceRoute(d) && Boolean(d.evidenceUploaded)
  d.cya = { workType: d.workType, jobTitle: d.jobTitle }   // V8.3: the answers shown, to tell if a change is real
  delete d.redo
  res.render('check-answers', {
    backLink: recap ? P.upload : P.income,
    recap,
    evidenceRows: recap ? [{
      key: { text: 'Evidence uploaded' },
      value: { text: D.clean(d.evidenceFile) },
      actions: { items: [{ href: P.upload, text: 'Change', visuallyHiddenText: 'evidence uploaded' }] }
    }] : null,
    evidenceRoute: D.onEvidenceRoute(d),
    jobCode: D.jobCode(d),
    incomeRange: D.incomeRange(d),
    fullTime: D.fullTime(d),
    changeCount: d.changeCount || 0,
    circumstanceRows: D.circumstanceRows(d),
    workRows: D.workRows(d),
    tagsText: Object.entries(D.tags(d)).map(([k, v]) => k + ' = ' + (v === null ? 'null' : v)).join('; ')
  })
})
router.post(P.answers, guard('answers'), (req, res) => {
  const d = req.session.data
  if (D.firstMissing(d) !== 'answers') return res.redirect(P[D.firstMissing(d)])
  // V7: on the upload evidence route the details are submitted from the recap, after the evidence is uploaded.
  // The income check does not run again.
  if (D.onEvidenceRoute(d)) {
    if (!d.evidenceUploaded) return res.redirect(P.uploadIntro)
    submit(d)
    return res.redirect(P.done)
  }
  // V7.4: the income check has already run (after the income page). Safety net: if an answer changed on this page
  // means the check no longer passes, run it again instead of submitting.
  if (D.submitOutcome(d) === 'noEvidence') {
    submit(d)
    return res.redirect(P.done)
  }
  runCheck(d)
  res.redirect(P.checking)
})
// V7: put the customer on the upload evidence route, and keep the reason they were sent there (never shown to customers)
const toEvidenceRoute = d => {
  d.evidenceReason = D.evidenceReason(d)
  d.evidenceRoute = true
}
// Submit: reference number, and 'Capture and save' the record (R1 flow: SLC own database) on both routes
const submit = d => {
  d.ref = D.reference()
  d.incomeChanged = Boolean(d.firstIncome) && (d.firstIncome.amount !== d.amount || d.firstIncome.currency !== d.currency)
  d.record = D.record(d)
}

router.get(P.checking, (req, res) => {
  const d = req.session.data
  res.render('checking-your-answers', { nextUrl: d.afterChecking || P[D.firstMissing(d)] })
})

/* ---------- Second chance: interruption page (V7; V5–V6 'Check your annual income'). Only after a first failed income check ---------- */
const awaitingConfirm = d => d.secondChanceUsed && !d.ref && !D.onEvidenceRoute(d) && D.firstMissing(d) === 'answers' && D.fullTime(d) && D.submitOutcome(d) !== 'noEvidence'
const notAwaiting = (req, res) => res.redirect(req.session.data.ref ? P.done : (D.onEvidenceRoute(req.session.data) ? P.uploadIntro : P[D.firstMissing(req.session.data)]))
router.get(P.confirmIncome, (req, res) => {
  const d = req.session.data
  if (!awaitingConfirm(d)) return notAwaiting(req, res)
  res.render('is-your-income-correct', {
    backLink: P.income,
    amountText: d.currency + ' ' + new Intl.NumberFormat('en-GB').format(D.parseAmount(d.amount)),
    changeHref: P.confirmIncome + '/change'
  })
})
// 'Yes, this is correct': upload evidence route, no further check
router.post(P.confirmIncome, (req, res) => {
  const d = req.session.data
  if (!awaitingConfirm(d)) return notAwaiting(req, res)
  d.confirmIncome = 'yes'
  d.routingDecision = 'Evidence'
  toEvidenceRoute(d)
  res.redirect(P.uploadIntro)
})
// V7.5 'No, change my income': the currency page first (customers may have picked the wrong currency), then the income page;
// Continue on the income page runs the income check again (pass: Check your answers; fail: upload evidence)
router.get(P.confirmIncome + '/change', (req, res) => {
  const d = req.session.data
  if (!awaitingConfirm(d)) return notAwaiting(req, res)
  d.confirmIncome = 'no'
  res.redirect(P.currency)
})

/* ---------- Evidence guidance and confirmation ---------- */
router.get(P.evidence, (req, res) => res.render('evidence', { backLink: safeBack(req, P.answers) }))

router.get(P.done, (req, res) => {
  const d = req.session.data
  if (!d.ref) return res.redirect(P[D.firstMissing(d)])
  if (D.onEvidenceRoute(d) && !d.evidenceUploaded) return res.redirect(P.uploadIntro)
  res.render('details-sent', { uploadRoute: D.onEvidenceRoute(d), record: d.record })
})

/* ---------- As-is: COCD evidence upload (upload evidence route only). V7: before submitting, then the recap ---------- */
const uploadRoute = d => D.onEvidenceRoute(d) && !d.ref
const notUploadRoute = (req, res) => res.redirect(req.session.data.ref ? P.done : P[D.firstMissing(req.session.data)])
router.get(P.uploadIntro, (req, res) => uploadRoute(req.session.data) ? res.render('upload-evidence', { backLink: P.income }) : notUploadRoute(req, res))
function renderUpload (req, res, errors) { res.render('upload-supporting-evidence', { backLink: P.uploadIntro, ...errorLocals(errors) }) }
router.get(P.upload, (req, res) => uploadRoute(req.session.data) ? renderUpload(req, res) : notUploadRoute(req, res))
router.post(P.upload, (req, res) => {
  const d = req.session.data
  if (!uploadRoute(d)) return notUploadRoute(req, res)
  // The kit does not handle file uploads; the prototype only checks a file was chosen
  if (!D.clean(d.evidenceFile)) return renderUpload(req, res, [{ id: 'evidenceFile', text: 'Select a file to upload' }])
  d.evidenceUploaded = true
  res.redirect(P.answers)                 // V7: recap – Check your answers, with the evidence, then 'Accept and submit'
})

/* ---------- Feedback (new) ---------- */
function renderFeedback (req, res, errors) {
  const scale = { 5: 'Very easy', 4: 'Easy', 3: 'Neither easy nor difficult', 2: 'Difficult', 1: 'Very difficult' }
  const items = ['5', '4', '3', '2', '1'].map(v => ({ value: v, text: scale[v], checked: req.session.data.feedbackEase === v }))
  res.render('feedback', { backLink: safeBack(req, P.done), items, ...errorLocals(errors) })
}
router.get(P.feedback, (req, res) => req.session.data.ref ? renderFeedback(req, res) : res.redirect(P[D.firstMissing(req.session.data)]))
router.post(P.feedback, (req, res) => {
  const d = req.session.data
  if (!d.ref) return res.redirect(P[D.firstMissing(d)])
  const errors = validate.feedback(d)
  if (errors.length) return renderFeedback(req, res, errors)
  d.feedbackSent = true
  res.redirect(P.thanks)
})
router.get(P.thanks, (req, res) => {
  const d = req.session.data
  if (!d.feedbackSent) return res.redirect(P.feedback)
  res.render('feedback-sent', { researchOptIn: [].concat(d.researchOptIn || []).includes('yes') })
})

module.exports = router
