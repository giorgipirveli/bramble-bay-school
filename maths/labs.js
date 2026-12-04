/* Future School · Mathematics. "Move it and see": small things to change and
   watch on the lesson pages. Nothing here is marked. Every lab is built from
   ordinary buttons, number boxes and sliders, so it works with a keyboard, a
   switch or a screen reader, and each lab's page gives a paper way as well.
   The pure helpers are exported for Node (staff/maths/src/test_marking.js). */
(function (root) {
  'use strict'

  // ------------------------------------------------------------ pure helpers
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t } return a || 1 }
  function lcm(a, b) { return a / gcd(a, b) * b }
  function simplest(n, d) { const g = gcd(n, d); return [n / g, d / g] }
  function fractionText(n, d) {
    const s = simplest(n, d)
    if (s[1] === 1) return String(s[0])
    if (s[0] > s[1]) return Math.floor(s[0] / s[1]) + ' ' + (s[0] % s[1]) + '/' + s[1]
    return s[0] + '/' + s[1]
  }
  function group(whole) { return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }
  // a whole number of thousandths -> "6,407" or "12.5"
  function thousandthsText(value) {
    const whole = Math.floor(value / 1000), rest = String(value % 1000).padStart(3, '0').replace(/0+$/, '')
    return group(whole) + (rest ? '.' + rest : '')
  }
  // "6,407" or "12.5" -> a whole number of thousandths, or null
  function readThousandths(text) {
    const clean = String(text).replace(/,/g, '').trim()
    const m = /^(\d{1,7})(?:\.(\d{1,3}))?$/.exec(clean)
    if (!m) return null
    return Number(m[1]) * 1000 + Number((m[2] || '').padEnd(3, '0'))
  }
  // a whole number of cents -> "12.50"
  function money(cents) {
    const sign = cents < 0 ? '−' : ''
    cents = Math.abs(Math.round(cents))
    return sign + group(Math.floor(cents / 100)) + '.' + String(cents % 100).padStart(2, '0')
  }
  function budgetSummary(budget, reservePercent, costs) {
    const reserve = Math.round(budget * reservePercent / 100)
    const limit = budget - reserve
    const spent = costs.reduce(function (a, b) { return a + b }, 0)
    let verdict
    if (spent <= limit) verdict = 'The plan fits, with ' + money(limit - spent) + ' left under the spending limit.'
    else if (spent <= budget) verdict = 'The plan is over the spending limit by ' + money(spent - limit) + '. It would use part of the reserve.'
    else verdict = 'The plan costs ' + money(spent - budget) + ' more than the whole budget.'
    return { reserve: reserve, limit: limit, spent: spent, verdict: verdict }
  }
  function rulesSummary(a, b, steps, names) {
    const rows = []
    for (let n = 0; n <= steps; n += 1) rows.push([n, a[0] + a[1] * n, b[0] + b[1] * n])
    const meet = rows.filter(function (r) { return r[1] === r[2] })
    const last = rows[rows.length - 1]
    const ahead = last[1] === last[2] ? null : names[last[1] > last[2] ? 0 : 1]
    let text
    if (meet.length === rows.length) text = 'The two rules give the same number every time.'
    else if (meet.length) {
      text = names[0] + ' and ' + names[1] + ' are equal when the count is ' + meet[0][0] + '. Both are ' + meet[0][1] + '.'
      if (ahead && meet[0][0] < steps) text += ' After that, ' + ahead + ' is larger.'
    } else {
      const first = rows[0][1] > rows[0][2] ? 0 : 1
      const flip = rows.find(function (r) { return (r[1] > r[2] ? 0 : 1) !== first })
      text = flip ? names[first] + ' is larger at first. ' + names[1 - first] + ' is larger from ' + flip[0] + ' onward. They are never exactly equal in this table.'
        : names[first] + ' is larger all the way through this table.'
    }
    return { rows: rows, text: text }
  }
  function sharingSummary(total, size, noun) {
    const sets = Math.floor(total / size), left = total - sets * size
    const lines = [total + ' ÷ ' + size + ' = ' + sets + (left ? ' with ' + left + ' left over.' : ' exactly.')]
    lines.push('Complete sets of ' + size + ': ' + sets + '.')
    lines.push('Sets needed to hold all ' + total + ' ' + noun + ': ' + (left ? sets + 1 : sets) + '.')
    lines.push('Shared equally among ' + size + ', with nothing left over: ' + fractionText(total, size) + ' each.')
    return lines
  }

  // "5/8", "1 3/4", "0.75" or "12"  ->  [numerator, denominator], or null
  function rational(text) {
    const t = String(text).trim()
    let m
    if ((m = /^(\d+) (\d+)\/(\d+)$/.exec(t))) return Number(m[3]) ? [Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3])] : null
    if ((m = /^(\d+)\/(\d+)$/.exec(t))) return Number(m[2]) ? [Number(m[1]), Number(m[2])] : null
    if ((m = /^(\d+)(?:\.(\d{1,4}))?$/.exec(t))) { const d = Math.pow(10, (m[2] || '').length); return [Number(m[1]) * d + Number(m[2] || 0), d] }
    return null
  }
  // a fraction as the page writes it: a decimal when `decimal` is true and it ends, else a fraction
  function amount(n, d, decimal) {
    const s = simplest(n, d)
    if (decimal) {
      let rest = s[1]
      while (rest % 2 === 0) rest /= 2
      while (rest % 5 === 0) rest /= 5
      if (rest === 1) return String(Math.round(s[0] / s[1] * 10000) / 10000)
    }
    return fractionText(s[0], s[1])
  }
  // values: ["1/2", "5/8", …]   counts: how many crosses over each
  function dotsSummary(values, counts, unit) {
    const decimal = values.every(function (v) { return String(v).indexOf('/') < 0 })
    let n = 0, total = [0, 1], low = null, high = null
    values.forEach(function (text, i) {
      const v = rational(text)
      if (!v || !counts[i]) return
      n += counts[i]
      total = simplest(total[0] * v[1] + v[0] * counts[i] * total[1], total[1] * v[1])
      if (!low || v[0] * low[1] < low[0] * v[1]) low = v
      if (!high || v[0] * high[1] > high[0] * v[1]) high = v
    })
    const u = unit ? ' ' + unit : ''
    if (!n) return ['No measurements yet. Add a cross above a value.']
    const spread = simplest(high[0] * low[1] - low[0] * high[1], high[1] * low[1])
    return [n + (n === 1 ? ' measurement.' : ' measurements.') + ' Total: ' + amount(total[0], total[1], decimal) + u + '.',
      'Largest minus smallest: ' + amount(spread[0], spread[1], decimal) + u + '.',
      'Shared out equally, each would be ' + amount(total[0], total[1] * n, decimal) + u + '.']
  }
  // points: [[x, y], …]  ->  the route in words, counting steps along the grid lines
  function routeSummary(points) {
    if (!points.length) return 'No points yet. Click the grid, or type a point and press Add.'
    const named = points.map(function (p) { return '(' + p[0] + ', ' + p[1] + ')' }).join(' → ')
    if (points.length === 1) return 'One point: ' + named + '. It is ' + points[0][0] + ' across and ' + points[0][1] + ' up.'
    const legs = []
    for (let i = 1; i < points.length; i += 1) legs.push(Math.abs(points[i][0] - points[i - 1][0]) + Math.abs(points[i][1] - points[i - 1][1]))
    const total = legs.reduce(function (a, b) { return a + b }, 0)
    return 'Route: ' + named + '. Steps along the grid lines: ' + (legs.length > 1 ? legs.join(' + ') + ' = ' : '') + total + '.'
  }
  // pairs: 0, 1 or 2 pairs of parallel sides
  function shapeSummary(pairs, right, equal) {
    if (right || equal) pairs = 2
    let name, also = [], why
    if (pairs === 0) { name = 'a quadrilateral with no parallel sides'; why = 'It has four sides, and that is all we know about it.' }
    else if (pairs === 1) { name = 'a trapezium'; why = 'It has exactly one pair of parallel sides.' }
    else if (right && equal) { name = 'a square'; also = ['rectangle', 'rhombus', 'parallelogram']; why = 'It has four right angles and four equal sides.' }
    else if (right) { name = 'a rectangle'; also = ['parallelogram']; why = 'It has four right angles.' }
    else if (equal) { name = 'a rhombus'; also = ['parallelogram']; why = 'It has four equal sides.' }
    else { name = 'a parallelogram'; why = 'It has two pairs of parallel sides.' }
    let text = 'This is ' + name + '. ' + why
    if (also.length) text += ' It is also a ' + (also.length > 1 ? also.slice(0, -1).join(', a ') + ' and a ' + also[also.length - 1] : also[0]) + ', because it has everything ' + (also.length > 1 ? 'those shapes need.' : 'a ' + also[0] + ' needs.')
    return { name: name, also: also, text: text, pairs: pairs }
  }
  const UNIT_FAMILIES = {
    length: [['km', 1000000], ['m', 1000], ['cm', 10], ['mm', 1]],
    mass: [['kg', 1000], ['g', 1]],
    capacity: [['L', 1000], ['mL', 1]],
    time: [['h', 3600], ['min', 60], ['s', 1]]
  }
  // an exact decimal from a whole number of millionths
  function millionthsText(value) {
    const whole = Math.floor(value / 1000000), rest = String(Math.round(value % 1000000)).padStart(6, '0').replace(/0+$/, '')
    return group(whole) + (rest ? '.' + rest : '')
  }
  // value: text such as "0.18".  Returns the sentence that explains the conversion, or null.
  function convertSummary(family, text, from, to) {
    const units = UNIT_FAMILIES[family], v = rational(String(text).replace(/,/g, ''))
    if (!units || !v) return null
    const a = units.find(function (u) { return u[0] === from }), b = units.find(function (u) { return u[0] === to })
    if (!a || !b) return null
    const base = v[0] / v[1] * a[1]                 // in the smallest unit of the family
    const shown = function (x) { return millionthsText(Math.round(x * 1000000)) }
    const result = base / b[1]
    if (a[1] === b[1]) return shown(v[0] / v[1]) + ' ' + from + ' is already in ' + to + '.'
    if (a[1] > b[1]) {
      const k = a[1] / b[1]
      return '1 ' + from + ' = ' + group(k) + ' ' + to + ', so multiply by ' + group(k) + '. ' + shown(v[0] / v[1]) + ' ' + from + ' = ' + shown(v[0] / v[1]) + ' × ' + group(k) + ' = ' + shown(result) + ' ' + to + '.'
    }
    const k = b[1] / a[1]
    return group(k) + ' ' + from + ' = 1 ' + to + ', so divide by ' + group(k) + '. ' + shown(v[0] / v[1]) + ' ' + from + ' = ' + shown(v[0] / v[1]) + ' ÷ ' + group(k) + ' = ' + shown(result) + ' ' + to + '.'
  }
  // thousandths: 0 to 1000, with a whole-number part in front
  function zoomSummary(whole, thousandths) {
    const t = Math.floor(thousandths / 100), h = Math.floor(thousandths / 10) % 10, th = thousandths % 10
    const value = function (x) { return thousandthsText(whole * 1000 + x) }
    const parts = []
    if (whole) parts.push(whole + (whole === 1 ? ' one' : ' ones'))
    parts.push(t + (t === 1 ? ' tenth' : ' tenths'), h + (h === 1 ? ' hundredth' : ' hundredths'), th + (th === 1 ? ' thousandth' : ' thousandths'))
    return [value(thousandths) + ' = ' + parts.join(' + ') + '.',
      'To the nearest tenth it is ' + value(Math.round(thousandths / 100) * 100) + '. To the nearest hundredth it is ' + value(Math.round(thousandths / 10) * 10) + '.']
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { gcd, lcm, simplest, fractionText, thousandthsText, readThousandths, money, budgetSummary, rulesSummary, sharingSummary,
      rational, amount, dotsSummary, routeSummary, shapeSummary, convertSummary, zoomSummary }
    return
  }

  // ------------------------------------------------------------ page helpers
  const doc = root.document
  const SVG = 'http://www.w3.org/2000/svg'
  let serial = 0
  function make(tag, attrs, children) {
    const node = doc.createElement(tag)
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'text') node.textContent = attrs[key]
      else if (key === 'class') node.className = attrs[key]
      else node.setAttribute(key, attrs[key])
    })
    ;(children || []).forEach(function (child) { node.appendChild(child) })
    return node
  }
  function draw(name, attrs, text) {
    const node = doc.createElementNS(SVG, name)
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]) })
    if (text !== undefined) node.textContent = text
    return node
  }
  function picture(width, height, label) {
    return draw('svg', { class: 'chart', viewBox: '0 0 ' + width + ' ' + height, role: 'img', 'aria-label': label })
  }
  // a labelled number box; returns {wrap, input, value()}
  function numberBox(label, value, min, max, step) {
    serial += 1
    const id = 'lab-in-' + serial
    const input = make('input', { type: 'number', id: id, min: min, max: max, step: step || 1, value: value, inputmode: step && step < 1 ? 'decimal' : 'numeric' })
    const wrap = make('label', { class: 'ans', for: id }, [make('span', { text: label }), input])
    return {
      wrap: wrap,
      input: input,
      value: function () {
        const n = Number(input.value)
        if (!isFinite(n)) return Number(min)
        return Math.max(Number(min), Math.min(Number(max), n))
      }
    }
  }
  function slider(label, value, min, max, step) {
    serial += 1
    const id = 'lab-in-' + serial
    const input = make('input', { type: 'range', id: id, min: min, max: max, step: step || 1, value: value })
    return { wrap: make('label', { class: 'slide', for: id }, [make('span', { text: label }), input]), input: input, value: function () { return Number(input.value) } }
  }
  function button(text, cls) { return make('button', { type: 'button', class: cls || 'tool', text: text }) }
  function readout() { return make('p', { class: 'readout', 'aria-live': 'polite' }) }
  function row(children) { return make('div', { class: 'row' }, children) }

  // ------------------------------------------------------------------- labs
  const LABS = {}

  // A place-value chart. Multiply or divide by ten and watch every digit move.
  LABS.tenfold = function (stage, p) {
    const places = [['Millions', 'M'], ['Hundred thousands', 'HTh'], ['Ten thousands', 'TTh'], ['Thousands', 'Th'],
      ['Hundreds', 'H'], ['Tens', 'T'], ['Ones', 'O'], ['Tenths', 't'], ['Hundredths', 'h'], ['Thousandths', 'th']]
    const start = readThousandths(p.start || '6407') || 6407000
    let value = start
    const table = make('table', { class: 'places' })
    const out = readout()
    const own = make('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: thousandthsText(start), 'aria-label': 'Your own number' })
    function render(moved) {
      const digits = String(value).padStart(10, '0')
      const firstUsed = Math.min(digits.search(/[1-9]/) < 0 ? 6 : digits.search(/[1-9]/), 6)
      const lastUsed = Math.max(digits.replace(/0+$/, '').length - 1, 6)
      table.textContent = ''
      const headRow = make('tr'), bodyRow = make('tr')
      places.forEach(function (place, i) {
        headRow.appendChild(make('th', { scope: 'col', title: place[0], class: i === 7 ? 'after-point' : '' }, [make('abbr', { title: place[0], text: place[1] })]))
        const show = i >= firstUsed && i <= lastUsed
        bodyRow.appendChild(make('td', { class: (i === 7 ? 'after-point ' : '') + (show && moved ? 'moved' : ''), text: show ? digits[i] : '' }))
      })
      table.appendChild(make('thead', {}, [headRow]))
      table.appendChild(make('tbody', {}, [bodyRow]))
    }
    function act(factor, word) {
      const before = value
      if (factor > 1) {
        if (value * factor > 9999999999) { out.textContent = 'This chart has no place to the left of millions. Divide instead.'; return }
        value = value * factor
      } else {
        if (value % 10 !== 0) { out.textContent = 'This chart has no place to the right of thousandths. Multiply instead.'; return }
        value = value / 10
      }
      render(true)
      out.textContent = thousandthsText(before) + (factor > 1 ? ' × 10 = ' : ' ÷ 10 = ') + thousandthsText(value) +
        '. Every digit moved one place to the ' + word + '. Each digit is now worth ' + (factor > 1 ? 'ten times as much.' : 'one tenth as much.')
    }
    const times = button('× 10'), divide = button('÷ 10'), reset = button('Start again'), set = button('Use this number')
    times.addEventListener('click', function () { act(10, 'left') })
    divide.addEventListener('click', function () { act(0.1, 'right') })
    reset.addEventListener('click', function () { value = start; render(false); out.textContent = 'Back to ' + thousandthsText(value) + '.' })
    set.addEventListener('click', function () {
      const read = readThousandths(own.value)
      if (read === null) { out.textContent = 'Type a number up to 9,999,999 with at most three decimal places.'; return }
      value = read; render(false); out.textContent = 'The chart shows ' + thousandthsText(value) + '.'
    })
    stage.appendChild(make('div', { class: 'scroll' }, [table]))
    stage.appendChild(row([times, divide, reset]))
    stage.appendChild(row([make('label', { class: 'ans' }, [make('span', { text: 'Your own number' }), own]), set]))
    stage.appendChild(out)
    render(false)
    out.textContent = 'The chart shows ' + thousandthsText(value) + '.'
  }

  // Two strips of the same length. Compare two fractions, or add them.
  LABS.strips = function (stage, p) {
    const adding = p.mode === 'add'
    const a = p.a || [1, 2], b = p.b || [2, 4]
    const an = numberBox('First: parts shaded', a[0], 0, 12), ad = numberBox('out of', a[1], 1, 12)
    const bn = numberBox('Second: parts shaded', b[0], 0, 12), bd = numberBox('out of', b[1], 1, 12)
    serial += 1
    const same = make('input', { type: 'checkbox', id: 'lab-same-' + serial })
    const sameLabel = make('label', { class: 'opt', for: same.id }, [same, doc.createTextNode(' Cut both strips into pieces of the same size')])
    const holder = make('div'), out = readout()
    function strip(svg, y, parts, shaded, label, cls) {
      svg.appendChild(draw('text', { class: 'lab', x: 10, y: y - 5 }, label))
      const w = 320 / parts
      for (let i = 0; i < parts; i += 1) {
        svg.appendChild(draw('rect', { class: i < shaded ? 'cell ' + cls : 'cell', x: (10 + i * w).toFixed(1), y: y, width: w.toFixed(1), height: 26 }))
      }
    }
    function render() {
      const d1 = ad.value(), d2 = bd.value()
      const n1 = Math.min(an.value(), d1), n2 = Math.min(bn.value(), d2)
      const common = lcm(d1, d2), cut = same.checked
      const svg = picture(340, adding ? 172 : 112, 'Two strips of the same length. The first shows ' + n1 + '/' + d1 + ' and the second shows ' + n2 + '/' + d2 + '.')
      strip(svg, 22, cut ? common : d1, cut ? n1 * common / d1 : n1, n1 + '/' + d1 + (cut ? ' = ' + (n1 * common / d1) + '/' + common : ''), 'shade')
      strip(svg, 76, cut ? common : d2, cut ? n2 * common / d2 : n2, n2 + '/' + d2 + (cut ? ' = ' + (n2 * common / d2) + '/' + common : ''), 'shade2')
      const top = n1 * common / d1, bottom = n2 * common / d2
      let text
      if (adding) {
        const total = top + bottom
        svg.appendChild(draw('text', { class: 'lab', x: 10, y: 125 }, 'Both together, on a strip two wholes long'))
        const w = 320 / (2 * common)
        for (let i = 0; i < 2 * common; i += 1) {
          svg.appendChild(draw('rect', { class: i < top ? 'cell shade' : i < total ? 'cell shade2' : 'cell', x: (10 + i * w).toFixed(1), y: 130, width: w.toFixed(1), height: 26 }))
        }
        svg.appendChild(draw('line', { class: 'axis', x1: 170, y1: 126, x2: 170, y2: 160 }))
        text = n1 + '/' + d1 + ' + ' + n2 + '/' + d2 + ' = ' + top + '/' + common + ' + ' + bottom + '/' + common + ' = ' + total + '/' + common +
          (fractionText(total, common) !== total + '/' + common ? ' = ' + fractionText(total, common) : '') +
          (total > common ? '. That is more than one whole.' : total === common ? '. That is exactly one whole.' : '. That is less than one whole.')
      } else if (top === bottom) {
        text = n1 + '/' + d1 + ' and ' + n2 + '/' + d2 + ' are equal. They cover the same amount of the strip.'
      } else {
        text = (top > bottom ? n1 + '/' + d1 + ' is greater than ' + n2 + '/' + d2 : n1 + '/' + d1 + ' is less than ' + n2 + '/' + d2) +
          (cut ? ', because ' + top + '/' + common + (top > bottom ? ' is more than ' : ' is less than ') + bottom + '/' + common + '.' : '.')
      }
      holder.textContent = ''
      holder.appendChild(svg)
      out.textContent = text
    }
    ;[an, ad, bn, bd].forEach(function (box) { box.input.addEventListener('input', render) })
    same.addEventListener('change', render)
    stage.appendChild(holder)
    stage.appendChild(row([an.wrap, ad.wrap]))
    stage.appendChild(row([bn.wrap, bd.wrap]))
    stage.appendChild(sameLabel)
    stage.appendChild(out)
    render()
  }

  // An area model: a fraction of a fraction.
  LABS.product = function (stage, p) {
    const a = p.a || [2, 3], b = p.b || [3, 4]
    const bn = numberBox('Start with: columns shaded', b[0], 0, 10), bd = numberBox('out of', b[1], 1, 10)
    const an = numberBox('Then take: rows', a[0], 0, 10), ad = numberBox('out of', a[1], 1, 10)
    const holder = make('div'), out = readout()
    function render() {
      const cols = bd.value(), rows = ad.value()
      const c = Math.min(bn.value(), cols), r = Math.min(an.value(), rows)
      const size = 170, left = 20, top = 12
      const svg = picture(210, 196, 'A square cut into ' + cols + ' columns and ' + rows + ' rows. ' + c + ' columns are tinted, and ' + r + ' rows of those columns are darker.')
      const cw = size / cols, rh = size / rows
      svg.appendChild(draw('rect', { class: 'shade', x: left, y: top, width: (cw * c).toFixed(1), height: size }))
      svg.appendChild(draw('rect', { class: 'both', x: left, y: top, width: (cw * c).toFixed(1), height: (rh * r).toFixed(1) }))
      for (let i = 0; i <= cols; i += 1) svg.appendChild(draw('line', { class: 'thin', x1: (left + i * cw).toFixed(1), y1: top, x2: (left + i * cw).toFixed(1), y2: top + size }))
      for (let j = 0; j <= rows; j += 1) svg.appendChild(draw('line', { class: 'thin', x1: left, y1: (top + j * rh).toFixed(1), x2: left + size, y2: (top + j * rh).toFixed(1) }))
      svg.appendChild(draw('rect', { class: 'edge', x: left, y: top, width: size, height: size }))
      holder.textContent = ''
      holder.appendChild(svg)
      const parts = cols * rows, dark = c * r
      out.textContent = r + '/' + rows + ' of ' + c + '/' + cols + ': the square has ' + parts + (parts === 1 ? ' part and ' : ' small parts and ') + dark + (dark === 1 ? ' is dark. ' : ' are dark. ') +
        r + '/' + rows + ' × ' + c + '/' + cols + ' = ' + dark + '/' + parts +
        (fractionText(dark, parts) !== dark + '/' + parts ? ' = ' + fractionText(dark, parts) : '') + '.'
    }
    ;[an, ad, bn, bd].forEach(function (box) { box.input.addEventListener('input', render) })
    stage.appendChild(holder)
    stage.appendChild(row([bn.wrap, bd.wrap]))
    stage.appendChild(row([an.wrap, ad.wrap]))
    stage.appendChild(out)
    render()
  }

  // A hundred square: per cent, decimal and fraction of the same share.
  LABS.percent = function (stage, p) {
    const share = slider('Squares shaded', p.p === undefined ? 25 : p.p, 0, 100, 1)
    const amount = p.of === undefined ? null : numberBox('Find this percentage of', p.of, 1, 10000)
    const holder = make('div'), out = readout()
    function render() {
      const n = share.value()
      const svg = picture(214, 214, 'A square of 100 small squares. ' + n + ' are shaded.')
      for (let i = 0; i < 100; i += 1) {
        svg.appendChild(draw('rect', { class: i < n ? 'cell shade' : 'cell', x: 7 + (i % 10) * 20, y: 7 + Math.floor(i / 10) * 20, width: 20, height: 20 }))
      }
      holder.textContent = ''
      holder.appendChild(svg)
      share.input.setAttribute('aria-valuetext', n + ' of 100')
      let text = n + ' out of 100 = ' + n + '% = ' + (n / 100).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + ' = ' + n + '/100'
      if (fractionText(n, 100) !== n + '/100') text += ' = ' + fractionText(n, 100)
      text += '.'
      if (amount) {
        const whole = amount.value()
        const part = Math.round(whole * n) / 100
        text += ' ' + n + '% of ' + group(whole) + ' = ' + String(part) + '.'
      }
      out.textContent = text
    }
    share.input.addEventListener('input', render)
    if (amount) amount.input.addEventListener('input', render)
    stage.appendChild(holder)
    stage.appendChild(share.wrap)
    if (amount) stage.appendChild(row([amount.wrap]))
    stage.appendChild(out)
    render()
  }

  // A budget bar: the reserve, the spending limit and the costs.
  LABS.budget = function (stage, p) {
    const budget = numberBox('Budget', p.budget || 150, 10, 5000, 1)
    const plain = !!p.no_reserve     // a budget with nothing kept back: only costs against the total
    const reserve = slider('Reserve, per cent', plain ? 0 : p.reserve === undefined ? 20 : p.reserve, 0, 50, 5)
    const costs = (p.costs || [['First cost', 55.4], ['Second cost', 61.35]]).map(function (c) { return numberBox(c[0], c[1], 0, 5000, 0.05) })
    const holder = make('div'), out = make('div', { class: 'readout', 'aria-live': 'polite' })
    function render() {
      const total = Math.round(budget.value() * 100)
      const values = costs.map(function (c) { return Math.round(c.value() * 100) })
      const sum = budgetSummary(total, reserve.value(), values)
      const scale = 320 / Math.max(total, sum.spent)
      const svg = picture(340, 96, 'A bar for the budget of ' + money(total) + '. The reserve of ' + money(sum.reserve) +
        ' is at the right-hand end. The costs come to ' + money(sum.spent) + '.')
      svg.appendChild(draw('rect', { class: 'cell', x: 10, y: 30, width: (total * scale).toFixed(1), height: 30 }))
      if (!plain) svg.appendChild(draw('rect', { class: 'reserve', x: (10 + sum.limit * scale).toFixed(1), y: 30, width: (sum.reserve * scale).toFixed(1), height: 30 }))
      let x = 10
      values.forEach(function (v, i) {
        svg.appendChild(draw('rect', { class: i % 2 ? 'cost c1' : 'cost', x: x.toFixed(1), y: 36, width: (v * scale).toFixed(1), height: 18 }))
        x += v * scale
      })
      const limitX = 10 + sum.limit * scale
      svg.appendChild(draw('line', { class: 'limit', x1: limitX.toFixed(1), y1: 22, x2: limitX.toFixed(1), y2: 68 }))
      svg.appendChild(draw('text', { class: 'lab', x: Math.min(Math.max(limitX, 60), 280).toFixed(1), y: 16, 'text-anchor': 'middle' }, (plain ? 'budget ' : 'spending limit ') + money(sum.limit)))
      svg.appendChild(draw('text', { class: 'lab', x: 10, y: 84 }, 'costs ' + money(sum.spent)))
      if (!plain) svg.appendChild(draw('text', { class: 'lab', x: 330, y: 84, 'text-anchor': 'end' }, 'reserve ' + money(sum.reserve)))
      holder.textContent = ''
      holder.appendChild(svg)
      reserve.input.setAttribute('aria-valuetext', reserve.value() + ' per cent')
      out.textContent = ''
      const lines = plain
        ? ['Budget: ' + money(total) + '.', 'Costs: ' + money(sum.spent) + '.',
            sum.spent <= total ? 'Left: ' + money(total) + ' − ' + money(sum.spent) + ' = ' + money(total - sum.spent) + '.'
              : 'The costs are ' + money(sum.spent - total) + ' more than the budget.']
        : ['Reserve: ' + reserve.value() + '% of ' + money(total) + ' = ' + money(sum.reserve) + '.',
            'Spending limit: ' + money(total) + ' − ' + money(sum.reserve) + ' = ' + money(sum.limit) + '.',
            'Costs: ' + money(sum.spent) + '.', sum.verdict]
      lines.forEach(function (line) { out.appendChild(make('p', { text: line })) })
      out.className = 'readout' + (sum.spent > sum.limit ? ' over' : '')
    }
    ;[budget].concat(costs).forEach(function (box) { box.input.addEventListener('input', render) })
    reserve.input.addEventListener('input', render)
    stage.appendChild(holder)
    stage.appendChild(row([budget.wrap]))
    if (!plain) stage.appendChild(reserve.wrap)
    stage.appendChild(row(costs.map(function (c) { return c.wrap })))
    stage.appendChild(out)
    render()
  }

  // Two rules of the form "start, then add the same amount each time".
  LABS.rules = function (stage, p) {
    const names = p.names || ['Rule A', 'Rule B'], steps = p.steps || 8, counted = p.counted || 'Count'
    const a = p.a || [0, 5], b = p.b || [6, 2]
    const a0 = numberBox(names[0] + ': start at', a[0], 0, 60), a1 = numberBox('add each time', a[1], 0, 20)
    const b0 = numberBox(names[1] + ': start at', b[0], 0, 60), b1 = numberBox('add each time', b[1], 0, 20)
    const holder = make('div'), table = make('table', { class: 'data' }), out = readout()
    function render() {
      const sum = rulesSummary([a0.value(), a1.value()], [b0.value(), b1.value()], steps, names)
      const top = Math.max.apply(null, sum.rows.map(function (r) { return Math.max(r[1], r[2]) }).concat([1]))
      const left = 34, base = 168, width = 290, height = 150
      const svg = picture(340, 196, 'A graph of the two rules for counts from 0 to ' + steps + '. ' + sum.text)
      svg.appendChild(draw('line', { class: 'axis', x1: left, y1: base, x2: left + width, y2: base }))
      svg.appendChild(draw('line', { class: 'axis', x1: left, y1: base, x2: left, y2: base - height }))
      svg.appendChild(draw('text', { class: 'tick', x: left - 5, y: base - height + 4, 'text-anchor': 'end' }, String(top)))
      svg.appendChild(draw('text', { class: 'tick', x: left - 5, y: base + 4, 'text-anchor': 'end' }, '0'))
      function px(n) { return left + n / steps * width }
      function py(v) { return base - v / top * height }
      ;[1, 2].forEach(function (col) {
        svg.appendChild(draw('polyline', { class: col === 1 ? 'path' : 'path second', points: sum.rows.map(function (r) { return px(r[0]).toFixed(1) + ',' + py(r[col]).toFixed(1) }).join(' ') }))
        sum.rows.forEach(function (r) {
          if (col === 1) svg.appendChild(draw('circle', { class: 'dot', cx: px(r[0]).toFixed(1), cy: py(r[1]).toFixed(1), r: 3.5 }))
          else svg.appendChild(draw('rect', { class: 'dot second', x: (px(r[0]) - 3.5).toFixed(1), y: (py(r[2]) - 3.5).toFixed(1), width: 7, height: 7 }))
        })
      })
      sum.rows.forEach(function (r) { svg.appendChild(draw('text', { class: 'tick', x: px(r[0]).toFixed(1), y: base + 14, 'text-anchor': 'middle' }, String(r[0]))) })
      svg.appendChild(draw('text', { class: 'lab', x: left + 8, y: 12 }, '● ' + names[0] + '   ■ ' + names[1]))
      holder.textContent = ''
      holder.appendChild(svg)
      table.textContent = ''
      table.appendChild(make('caption', { text: 'The two rules as a table' }))
      table.appendChild(make('thead', {}, [make('tr', {}, [make('th', { scope: 'col', text: counted }), make('th', { scope: 'col', text: names[0] }), make('th', { scope: 'col', text: names[1] })])]))
      table.appendChild(make('tbody', {}, sum.rows.map(function (r) {
        return make('tr', { class: r[1] === r[2] ? 'meet' : '' }, r.map(function (v) { return make('td', { text: String(v) }) }))
      })))
      out.textContent = sum.text
    }
    ;[a0, a1, b0, b1].forEach(function (box) { box.input.addEventListener('input', render) })
    stage.appendChild(row([a0.wrap, a1.wrap]))
    stage.appendChild(row([b0.wrap, b1.wrap]))
    stage.appendChild(holder)
    stage.appendChild(out)
    stage.appendChild(make('div', { class: 'scroll' }, [table]))
    render()
  }

  // A box of unit cubes, layer by layer.
  LABS.boxlab = function (stage, p) {
    const l = numberBox('length', p.l || 5, 1, 8), w = numberBox('width', p.w || 4, 1, 8), h = numberBox('height', p.h || 3, 1, 8)
    const holder = make('div'), out = readout()
    function render() {
      const L = Math.round(l.value()), W = Math.round(w.value()), H = Math.round(h.value())
      root.FutureSchool.drawBox(holder, L, W, H)
      out.textContent = 'One layer has ' + L + ' × ' + W + ' = ' + (L * W) + ' cubes. There ' + (H === 1 ? 'is 1 layer' : 'are ' + H + ' layers') +
        ', so the box holds ' + (L * W) + ' × ' + H + ' = ' + (L * W * H) + ' cubes.'
    }
    ;[l, w, h].forEach(function (box) { box.input.addEventListener('input', render) })
    stage.appendChild(holder)
    stage.appendChild(row([l.wrap, w.wrap, h.wrap]))
    stage.appendChild(out)
    render()
  }

  // Counters dealt into sets: complete sets, what is left over, and the exact share.
  LABS.sharing = function (stage, p) {
    const noun = p.noun || 'counters'
    const total = numberBox('How many ' + noun, p.total || 29, 1, 60), size = numberBox('In sets of', p.size || 4, 2, 12)
    const holder = make('div'), out = make('div', { class: 'readout', 'aria-live': 'polite' })
    function render() {
      const n = Math.round(total.value()), k = Math.round(size.value())
      const sets = Math.floor(n / k), left = n - sets * k, rows = sets + (left ? 1 : 0)
      const step = Math.min(24, 300 / k)
      const svg = picture(340, rows * 24 + 14, n + ' ' + noun + ' in rows of ' + k + '. ' + sets + ' rows are complete and ' + left + ' are left over.')
      for (let i = 0; i < n; i += 1) {
        const r = Math.floor(i / k), c = i % k
        svg.appendChild(draw('circle', { class: r < sets ? 'dot' : 'dot spare', cx: (20 + c * step).toFixed(1), cy: 18 + r * 24, r: 7 }))
      }
      for (let r = 0; r < sets; r += 1) {
        svg.appendChild(draw('rect', { class: 'edge', x: 9, y: 7 + r * 24, width: ((k - 1) * step + 22).toFixed(1), height: 22, rx: 11 }))
      }
      holder.textContent = ''
      holder.appendChild(svg)
      out.textContent = ''
      sharingSummary(n, k, noun).forEach(function (line) { out.appendChild(make('p', { text: line })) })
    }
    ;[total, size].forEach(function (box) { box.input.addEventListener('input', render) })
    stage.appendChild(row([total.wrap, size.wrap]))
    stage.appendChild(holder)
    stage.appendChild(out)
    render()
  }

  // A coordinate grid. Click, or type a point, to build a route and count its steps.
  LABS.route = function (stage, p) {
    const xmax = p.xmax || 8, ymax = p.ymax || 6
    let points = (p.points || []).map(function (q) { return [q[0], q[1]] })
    const left = 40, top = 12, cell = Math.min(264 / xmax, 230 / ymax), plotH = cell * ymax, plotW = cell * xmax
    const width = Math.round(left + plotW + 16), height = Math.round(top + plotH + 36)
    const holder = make('div'), out = readout()
    const xs = numberBox('across', 0, 0, xmax), ys = numberBox('up', 0, 0, ymax)
    const add = button('Add this point'), undo = button('Undo'), clear = button('Clear')
    function px(x) { return left + x * cell }
    function py(y) { return top + plotH - y * cell }
    function render() {
      const svg = picture(width, height, 'A grid from 0 to ' + xmax + ' across and 0 to ' + ymax + ' up. ' + routeSummary(points))
      for (let i = 0; i <= xmax; i += 1) {
        svg.appendChild(draw('line', { class: 'grid', x1: px(i), y1: py(0), x2: px(i), y2: py(ymax) }))
        svg.appendChild(draw('text', { class: 'tick', x: px(i), y: py(0) + 14, 'text-anchor': 'middle' }, String(i)))
      }
      for (let j = 0; j <= ymax; j += 1) {
        svg.appendChild(draw('line', { class: 'grid', x1: px(0), y1: py(j), x2: px(xmax), y2: py(j) }))
        if (j) svg.appendChild(draw('text', { class: 'tick', x: px(0) - 6, y: py(j) + 4, 'text-anchor': 'end' }, String(j)))
      }
      svg.appendChild(draw('line', { class: 'axis', x1: px(0), y1: py(0), x2: px(xmax), y2: py(0) }))
      svg.appendChild(draw('line', { class: 'axis', x1: px(0), y1: py(0), x2: px(0), y2: py(ymax) }))
      if (points.length > 1) svg.appendChild(draw('polyline', { class: 'path', points: points.map(function (q) { return px(q[0]).toFixed(1) + ',' + py(q[1]).toFixed(1) }).join(' ') }))
      points.forEach(function (q, i) {
        svg.appendChild(draw('circle', { class: 'marker', cx: px(q[0]).toFixed(1), cy: py(q[1]).toFixed(1), r: 6 }))
        svg.appendChild(draw('text', { class: 'lab strong', x: (px(q[0]) + 8).toFixed(1), y: (py(q[1]) - 7).toFixed(1) }, String.fromCharCode(65 + i % 26)))
      })
      svg.addEventListener('click', function (event) {
        const box = svg.getBoundingClientRect()
        const x = Math.round(((event.clientX - box.left) / box.width * width - left) / cell)
        const y = Math.round((top + plotH - (event.clientY - box.top) / box.height * height) / cell)
        if (x < 0 || y < 0 || x > xmax || y > ymax) return
        points.push([x, y]); render()
      })
      holder.textContent = ''
      holder.appendChild(svg)
      out.textContent = routeSummary(points)
    }
    add.addEventListener('click', function () { points.push([Math.round(xs.value()), Math.round(ys.value())]); render() })
    undo.addEventListener('click', function () { points.pop(); render() })
    clear.addEventListener('click', function () { points = []; render() })
    stage.appendChild(holder)
    stage.appendChild(row([xs.wrap, ys.wrap, add]))
    stage.appendChild(row([undo, clear]))
    stage.appendChild(out)
    render()
  }

  // A line plot you build: crosses over values, with the total, the spread and the equal share.
  LABS.dots = function (stage, p) {
    const values = p.values || ['1/2', '5/8', '3/4', '7/8'], unit = p.unit || ''
    const counts = values.map(function (_, i) { return (p.counts || [])[i] || 0 })
    const holder = make('div'), out = make('div', { class: 'readout', 'aria-live': 'polite' })
    const adders = make('div', { class: 'adders', style: '--n:' + values.length })
    const outputs = []
    values.forEach(function (label, i) {
      const less = make('button', { type: 'button', class: 'less', 'aria-label': 'Remove a cross at ' + label, text: '−' })
      const more = make('button', { type: 'button', class: 'more', 'aria-label': 'Add a cross at ' + label, text: '+' })
      const shown = make('output', { text: String(counts[i]) })
      outputs.push(shown)
      less.addEventListener('click', function () { counts[i] = Math.max(0, counts[i] - 1); render() })
      more.addEventListener('click', function () { counts[i] = Math.min(8, counts[i] + 1); render() })
      adders.appendChild(make('span', { class: 'adder' }, [less, shown, more]))
    })
    function render() {
      const tall = Math.max(4, Math.max.apply(null, counts))
      const height = 54 + tall * 17 + (p.caption ? 16 : 0), base = height - 34 - (p.caption ? 16 : 0)
      const gap = (340 - 48) / Math.max(values.length - 1, 1)
      const svg = picture(340, height, 'A line plot. ' + values.map(function (v, i) { return v + ': ' + counts[i] }).join(', ') + '.')
      svg.appendChild(draw('line', { class: 'axis', x1: 14, y1: base, x2: 326, y2: base }))
      values.forEach(function (label, i) {
        const x = 24 + i * gap
        svg.appendChild(draw('line', { class: 'axis', x1: x.toFixed(1), y1: base - 5, x2: x.toFixed(1), y2: base + 5 }))
        svg.appendChild(draw('text', { class: 'tick', x: x.toFixed(1), y: base + 20, 'text-anchor': 'middle' }, label))
        for (let k = 0; k < counts[i]; k += 1) {
          const y = base - 14 - k * 17
          svg.appendChild(draw('path', { class: 'cross', d: 'M' + (x - 5).toFixed(1) + ' ' + (y - 5) + 'L' + (x + 5).toFixed(1) + ' ' + (y + 5) + 'M' + (x - 5).toFixed(1) + ' ' + (y + 5) + 'L' + (x + 5).toFixed(1) + ' ' + (y - 5) }))
        }
        outputs[i].textContent = String(counts[i])
      })
      if (p.caption) svg.appendChild(draw('text', { class: 'lab', x: 170, y: height - 6, 'text-anchor': 'middle' }, p.caption))
      holder.textContent = ''
      holder.appendChild(svg)
      out.textContent = ''
      dotsSummary(values, counts, unit).forEach(function (line) { out.appendChild(make('p', { text: line })) })
    }
    stage.appendChild(holder)
    stage.appendChild(adders)
    stage.appendChild(out)
    render()
  }

  // Four-sided shapes: choose what is true of the shape and see every name it has earned.
  LABS.shapes = function (stage, p) {
    serial += 1
    const name = 'lab-pairs-' + serial
    const radios = [0, 1, 2].map(function (n) {
      const input = make('input', { type: 'radio', name: name, value: n })
      if (n === (p.pairs === undefined ? 2 : p.pairs)) input.checked = true
      return input
    })
    const labels = ['No parallel sides', 'One pair of parallel sides', 'Two pairs of parallel sides']
    const group = make('fieldset', { class: 'opts' }, [make('legend', { text: 'Parallel sides' })].concat(radios.map(function (r, i) {
      return make('label', { class: 'opt' }, [r, doc.createTextNode(' ' + labels[i])])
    })))
    const right = make('input', { type: 'checkbox' }), equal = make('input', { type: 'checkbox' })
    if (p.right) right.checked = true
    if (p.equal) equal.checked = true
    const holder = make('div'), out = readout()
    const drawings = {
      'a quadrilateral with no parallel sides': [[70, 40], [235, 25], [270, 150], [40, 120]],
      'a trapezium': [[115, 40], [225, 40], [285, 150], [40, 150]],
      'a parallelogram': [[95, 40], [290, 40], [225, 150], [30, 150]],
      'a rectangle': [[45, 40], [275, 40], [275, 150], [45, 150]],
      'a rhombus': [[160, 15], [255, 95], [160, 175], [65, 95]],
      'a square': [[95, 25], [225, 25], [225, 155], [95, 155]]
    }
    function render() {
      const pairs = Number(radios.find(function (r) { return r.checked }).value)
      const sum = shapeSummary(pairs, right.checked, equal.checked)
      if (sum.pairs !== pairs) radios[2].checked = true
      const svg = picture(320, 190, 'A drawing of ' + sum.name + '.')
      svg.appendChild(draw('polygon', { class: 'edge fill', points: drawings[sum.name].map(function (q) { return q[0] + ',' + q[1] }).join(' ') }))
      holder.textContent = ''
      holder.appendChild(svg)
      out.textContent = sum.text + (sum.pairs !== pairs ? ' Four right angles, or four equal sides, always bring two pairs of parallel sides with them.' : '')
    }
    radios.concat([right, equal]).forEach(function (input) { input.addEventListener('change', render) })
    stage.appendChild(holder)
    stage.appendChild(group)
    stage.appendChild(make('label', { class: 'opt' }, [right, doc.createTextNode(' Four right angles')]))
    stage.appendChild(make('label', { class: 'opt' }, [equal, doc.createTextNode(' Four equal sides')]))
    stage.appendChild(out)
    render()
  }

  // Metric units: type an amount, choose two units, and see why you multiply or divide.
  LABS.convert = function (stage, p) {
    const family = UNIT_FAMILIES[p.family] ? p.family : 'length'
    const units = UNIT_FAMILIES[family].map(function (u) { return u[0] })
    serial += 1
    const amountBox = make('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: p.value || '0.18', id: 'lab-conv-' + serial })
    function chooser(label, chosen) {
      return make('select', { 'aria-label': label }, units.map(function (u) { const o = make('option', { value: u, text: u }); if (u === chosen) o.selected = true; return o }))
    }
    const from = chooser('From this unit', p.start || units[1] || units[0]), to = chooser('To this unit', p.target || units[units.length - 1])
    const out = readout(), table = make('table', { class: 'data' })
    function render() {
      const text = convertSummary(family, amountBox.value, from.value, to.value)
      out.textContent = text || 'Type an amount, such as 0.18 or 250.'
      table.textContent = ''
      if (!text) return
      table.appendChild(make('caption', { text: 'The same amount in every unit' }))
      table.appendChild(make('tbody', {}, units.map(function (u) {
        const line = convertSummary(family, amountBox.value, from.value, u)
        const value = u === from.value ? amountBox.value.trim() : line.slice(line.lastIndexOf('= ') + 2, line.lastIndexOf(' '))
        return make('tr', { class: u === to.value ? 'meet' : '' }, [make('td', { text: value }), make('td', { text: u })])
      })))
    }
    amountBox.addEventListener('input', render)
    from.addEventListener('change', render)
    to.addEventListener('change', render)
    stage.appendChild(row([make('label', { class: 'ans', for: amountBox.id }, [make('span', { text: 'Amount' }), amountBox]), from,
      make('span', { text: 'to' }), to]))
    stage.appendChild(out)
    stage.appendChild(make('div', { class: 'scroll' }, [table]))
    render()
  }

  // Three number lines, each a closer look at the one above: tenths, hundredths, thousandths.
  LABS.zoom = function (stage, p) {
    const whole = p.whole || 0
    const start = Math.max(0, Math.min(1000, Math.round((p.value === undefined ? 0.47 : Number(p.value) - whole) * 1000)))
    const move = slider('Move the marker', start, 0, 1000, 1)
    const fine = [button('− 0.001'), button('+ 0.001')]
    const holder = make('div'), out = make('div', { class: 'readout', 'aria-live': 'polite' })
    function line(svg, y, lo, span, value, label) {
      const L = 26, W = 288
      svg.appendChild(draw('text', { class: 'lab', x: L, y: y - 20 }, label))
      svg.appendChild(draw('line', { class: 'axis', x1: L - 8, y1: y, x2: L + W + 8, y2: y }))
      for (let i = 0; i <= 10; i += 1) {
        const x = L + i / 10 * W
        svg.appendChild(draw('line', { class: 'axis', x1: x.toFixed(1), y1: y - 6, x2: x.toFixed(1), y2: y + 6 }))
        if (i % 5 === 0 || span >= 1000) svg.appendChild(draw('text', { class: 'tick', x: x.toFixed(1), y: y + 20, 'text-anchor': 'middle' }, thousandthsText(whole * 1000 + lo + i * span / 10)))
      }
      svg.appendChild(draw('circle', { class: 'marker', cx: (L + (value - lo) / span * W).toFixed(1), cy: y, r: 6 }))
    }
    function render() {
      const v = move.value()
      const tenth = Math.min(Math.floor(v / 100), 9) * 100, hundredth = Math.min(Math.floor(v / 10), 99) * 10
      const svg = picture(340, 236, 'Three number lines showing ' + thousandthsText(whole * 1000 + v) + ': the whole line in tenths, one tenth in hundredths, and one hundredth in thousandths.')
      line(svg, 44, 0, 1000, v, 'In tenths')
      line(svg, 122, tenth, 100, v, 'A closer look: hundredths')
      line(svg, 200, hundredth, 10, v, 'Closer still: thousandths')
      holder.textContent = ''
      holder.appendChild(svg)
      move.input.setAttribute('aria-valuetext', thousandthsText(whole * 1000 + v))
      out.textContent = ''
      zoomSummary(whole, v).forEach(function (text) { out.appendChild(make('p', { text: text })) })
    }
    move.input.addEventListener('input', render)
    fine[0].addEventListener('click', function () { move.input.value = String(Math.max(0, move.value() - 1)); render() })
    fine[1].addEventListener('click', function () { move.input.value = String(Math.min(1000, move.value() + 1)); render() })
    stage.appendChild(holder)
    stage.appendChild(move.wrap)
    stage.appendChild(row(fine))
    stage.appendChild(out)
    render()
  }

  doc.querySelectorAll('.movelab[data-lab]').forEach(function (lab) {
    const build = LABS[lab.dataset.lab]
    const stage = lab.querySelector('.stage')
    if (!build || !stage) return
    let params = {}
    try { params = JSON.parse(lab.dataset.params || '{}') } catch (e) { params = {} }
    stage.textContent = ''
    try { build(stage, params); lab.classList.add('ready') } catch (error) {
      stage.textContent = 'This part could not start. Use the paper way below.'
    }
  })
})(typeof window !== 'undefined' ? window : globalThis)
