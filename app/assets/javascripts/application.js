//
// Progressive enhancement for the prototype (V4).
//
// Country, industry, currency and job title use the GOV.UK accessible autocomplete
// (https://github.com/alphagov/accessible-autocomplete), loaded by the Prototype Kit
// from the 'accessible-autocomplete' package in package.json. V3 used a hand-built
// combobox; the GDS review asked for the GOV.UK implementation instead.
//
// Without JavaScript, or if the package is not loaded, country, industry and currency
// stay as normal GOV.UK select boxes and job title stays a normal text box, so the
// journey still works.
//

window.GOVUKPrototypeKit.documentReady(() => {
  const AA = window.accessibleAutocomplete
  if (!AA) return
  document.querySelectorAll('select[data-autocomplete]').forEach(select => enhanceSelect(AA, select))
  document.querySelectorAll('input[data-autocomplete]').forEach(input => enhanceFreeText(AA, input))
})

// Ranks list items against what the customer typed, using other words people search for
// (for example 'bar' finds 'Hospitality (hotels, restaurants, bars and catering)').
// V7: 'always' (for example 'Other' on the industry list) is always the last result, even when nothing else matches.
function makeSource (items, max, always) {
  const limit = list => (max ? list.slice(0, max) : list)
  const pin = list => always ? list.filter(l => l !== always).concat(always) : list
  return (query, populate) => {
    const q = query.trim().toLowerCase()
    if (!q) return populate(pin(limit(items.map(i => i.label))))
    const score = item => {
      const label = item.label.toLowerCase()
      const alt = (item.alt || '').toLowerCase()
      if (label.startsWith(q)) return 0
      if (label.split(/[\s,()-]+/).some(w => w.startsWith(q))) return 1
      if (alt.split(' ').some(w => w && w.startsWith(q)) || (q.length > 3 && alt.includes(q))) return 2
      return label.includes(q) && q.length > 2 ? 3 : 9
    }
    populate(pin(limit(items.map(i => [score(i), i.label]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]))))
  }
}

// Keep the hint and error message linked to the enhanced input, so screen readers
// still announce them (aria-describedby).
function keepDescribedBy (id, ids) {
  if (!ids) return
  const input = document.getElementById(id)
  if (!input) return
  const apply = () => {
    const current = (input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)
    const merged = Array.from(new Set(current.concat(ids.split(' ').filter(Boolean))))
    if (merged.join(' ') !== current.join(' ')) input.setAttribute('aria-describedby', merged.join(' '))
  }
  apply()
  new window.MutationObserver(apply).observe(input, { attributes: true, attributeFilter: ['aria-describedby'] })
}

// Country, industry and currency: a GOV.UK select, enhanced
function enhanceSelect (AA, select) {
  const options = Array.from(select.options).filter(o => o.value)
  const items = options.map(o => ({ label: o.text, alt: o.getAttribute('data-alt') || '' }))
  const selected = select.options[select.selectedIndex]
  const id = select.id
  const describedBy = select.getAttribute('aria-describedby')
  const hasError = select.classList.contains('govuk-select--error')
  const showAll = select.dataset.dropdown === 'true'
  const form = select.form

  AA.enhanceSelectElement({
    selectElement: select,
    defaultValue: selected && selected.value ? selected.text : '',   // never show 'Choose a country' as a value
    source: makeSource(items, Number(select.dataset.maxResults) || 0, select.dataset.alwaysShow),
    showAllValues: showAll,
    minLength: Number(select.dataset.minLength || (showAll ? 0 : 1)),
    autoselect: false,
    confirmOnBlur: true,
    inputClasses: hasError ? 'govuk-input--error' : undefined,
    tNoResults: () => select.dataset.noResults || 'No results found'
  })
  keepDescribedBy(id, describedBy)

  // If the customer typed an answer but did not pick it from the list, send what they
  // typed so the server can match it, or show 'Choose a ... from the list'.
  if (form) {
    form.addEventListener('submit', () => {
      const input = document.getElementById(id)
      const typed = input ? input.value.trim() : ''
      const original = document.getElementById(id + '-select') || select
      if (!typed || (original.value && original.options[original.selectedIndex].text === typed)) return
      const match = options.find(o => o.text.toLowerCase() === typed.toLowerCase())
      if (match) { original.value = match.value; return }
      const extra = document.createElement('option')
      extra.value = typed
      extra.text = typed
      original.appendChild(extra)
      original.value = typed
    })
  }
}

// Job title: a text box, enhanced. Customers can pick from the list or type their own.
function enhanceFreeText (AA, input) {
  let items = []
  try { items = JSON.parse(input.dataset.suggestions || '[]') } catch (e) {}
  const { id, name, value } = input
  const describedBy = input.getAttribute('aria-describedby')
  const hasError = input.classList.contains('govuk-input--error')
  const noResults = input.dataset.noResults || 'No results found'
  const container = document.createElement('div')
  container.className = 'app-autocomplete-container'
  input.parentNode.insertBefore(container, input)
  input.remove()

  AA({
    element: container,
    id,
    name,
    defaultValue: value,
    source: makeSource(items),
    showAllValues: true,
    minLength: 0,
    autoselect: false,
    confirmOnBlur: false,            // keep what they typed if it is not in the list
    inputClasses: hasError ? 'govuk-input--error' : undefined,
    tNoResults: () => noResults.replace('{query}', (document.getElementById(id) || {}).value || '')
  })
  keepDescribedBy(id, describedBy)
}
