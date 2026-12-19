// V7.3 (1 December 2026): every route ends on the same 'Thanks, you’re done' page. Team decision: keep it as it is.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
test('the final page is the same "Thanks, you’re done" page on every route, word for word', () => {
  const src = fs.readFileSync(path.join(__dirname, '../app/views/details-sent.html'), 'utf8').replace(/{% call designNote[\s\S]*?{% endcall %}/g, '')
  assert.ok(!/uploadRoute|{% if|{% else/.test(src), 'no route-specific content')
  for (const line of [
    '{% block title %}Thanks, you’re done{% endblock %}',
    'govukPanel({ titleText: "Thanks, you’re done" })',
    'What happens next?',
    'Your details have been submitted successfully. You will receive an email confirmation within the next 24 hours.',
    'If we need anything else from you we will be in touch.',
    'We will contact you each year to ask for up-to-date details.',
    'You must tell us straight away if your job, income or the country you live in changes.',
    'We may already have sent you a paper form. If you receive this form please ignore it.',
    'Help us improve this service',
    'Tell us what you think of this service</a> (takes 1 minute).'
  ]) assert.ok(src.includes(line), line)
})
