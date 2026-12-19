// Checks added in V4 for the GDS design, content and component review (28 November 2026).
// They read the page templates directly, so they run without installing the Prototype Kit.

const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const validate = require('../app/lib/validate')

const VIEWS = path.join(__dirname, '..', 'app', 'views')
const pages = fs.readdirSync(VIEWS).filter(f => f.endsWith('.html'))
const read = f => fs.readFileSync(path.join(VIEWS, f), 'utf8')
const titleOf = src => { const m = src.match(/{% block title %}([\s\S]*?){% endblock %}/); return m ? m[1].trim() : '' }

test('every page has its own title, and only the layout adds "Error: "', () => {
  const titles = pages.map(f => [f, titleOf(read(f))])
  for (const [f, t] of titles) {
    assert.ok(t.length > 0, `${f} has no title`)
    assert.ok(!/Error:/.test(t), `${f} adds "Error: " itself – the layout already does`)
  }
  const seen = new Map()
  for (const [f, t] of titles) { assert.ok(!seen.has(t), `${f} and ${seen.get(t)} share the title "${t}"`); seen.set(t, f) }
  const layout = fs.readFileSync(path.join(VIEWS, 'layouts', 'main.html'), 'utf8')
  assert.match(layout, /{{ "Error: " if errorList }}{% block title %}{% endblock %} – {{ serviceName }} – GOV\.UK/)
})

test('no placeholder links that jump to the top of the page', () => {
  for (const f of pages.concat(['layouts/main.html'])) {
    const src = read(f)
    assert.ok(!/href="#"|href: "#"/.test(src), `${f} has an href="#" placeholder`)
  }
})

test('design notes and as-is tags are hidden unless the team switches them on', () => {
  for (const f of pages) {
    const src = read(f)
    assert.ok(!src.includes('hideDesignNotes'), `${f} still uses hideDesignNotes`)
    for (const m of src.matchAll(/((?:designNote|asIs)\(.*\))/g)) assert.match(m[1], /not data\.showDesignNotes\)/, `${f}: ${m[1]}`)
  }
})

test('check answers uses "Accept and submit" (V6: submit at the final step on every route)', () => {
  const src = read('check-answers.html').replace(/{% call designNote[\s\S]*?{% endcall %}/g, '')
  assert.match(src, /text: "Accept and submit"/)
  assert.ok(!/Accept and send|Now send|By sending|before sending/.test(src))
})

test('the No Evidence confirmation panel says what happened', () => {
  const src = read('details-sent.html')
  assert.match(src, /govukPanel\({ titleText: "Thanks, you’re done" }\)/)   // V7.3: the same final page on every route (team decision)
  assert.ok(!/Details submitted/.test(src.replace(/{% call designNote[\s\S]*?{% endcall %}/g, "")))
})

test('new journey pages say "job", not "employment"', () => {
  for (const f of ['income.html', 'more-than-one-job.html', 'type-of-work.html', 'job-title.html', 'started-job.html', 'start-date.html', 'who-do-you-work-for.html', 'currency.html', 'check-answers.html']) {
    const customerText = read(f).replace(/{% call designNote[\s\S]*?{% endcall %}/g, '')
    assert.ok(!/\bemployment\b(?! status| details)/i.test(customerText), `${f} uses "employment"`)
  }
})

test('every error message links to a field that exists on a page', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'lib', 'validate.js'), 'utf8')
  const ids = new Set([...src.matchAll(/id: '([A-Za-z]+)'/g)].map(m => m[1]))
  ids.add('leftMonth'); ids.add('leftYear'); ids.add('startMonth'); ids.add('startYear'); ids.add('evidenceFile')
  const all = pages.map(read).join('\n')
  for (const id of ids) assert.ok(new RegExp(`(id|name): "${id}"`).test(all), `no field with id "${id}"`)
})

test('date errors highlight only the parts that are wrong', () => {
  assert.deepEqual(validate.left({ leftDay: '1', leftMonth: '', leftYear: '2020' })[0].fields, ['leftMonth'])
  assert.equal(validate.left({ leftDay: '1', leftMonth: '', leftYear: '' })[0].text, 'Date you left the UK must include a month and year')
  assert.deepEqual(validate.left({ leftDay: '31', leftMonth: '2', leftYear: '2025' })[0].fields, ['leftDay', 'leftMonth', 'leftYear'])
  assert.deepEqual(validate.startDate({ startDay: '', startMonth: '3', startYear: '2027' }, new Date(2026, 10, 28))[0].fields, ['startDay'])
  for (const f of ['date-left-uk.html', 'start-date.html']) assert.equal((read(f).match(/errorFields and/g) || []).length, 3, f)
})

test('uses the GOV.UK accessible autocomplete package', () => {
  const pkg = require('../package.json')
  assert.ok(pkg.dependencies['accessible-autocomplete'])
  const js = fs.readFileSync(path.join(__dirname, '..', 'app', 'assets', 'javascripts', 'application.js'), 'utf8')
  assert.match(js, /accessibleAutocomplete/)
  assert.match(js, /enhanceSelectElement/)
})
