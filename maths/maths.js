/* Future School · Mathematics. Marks the practice pages: typed answers, and
   questions answered by moving a marker, shading parts, placing points,
   building a box, ordering cards or adding crosses to a line plot.
   parseValue, check, parsePoints and judgeState are pure functions and are
   tested with Node (staff/maths/src/test_marking.js). */
(function (root) {
  'use strict'

  function gcd(a, b) {
    if (a < 0n) a = -a
    if (b < 0n) b = -b
    while (b) { const t = a % b; a = b; b = t }
    return a
  }

  // "12", "12.50", "12,5", "1,250", "3/4", "1 3/4"  ->  {num, den, form, simplest}
  function parseValue(text) {
    if (typeof text !== 'string') return null
    let s = text.replace(/[−–]/g, '-').replace(/ /g, ' ').trim()
    s = s.replace(/\s*%$/, '').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ')
    let m
    if ((m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s))) {
      const whole = BigInt(m[2]), n = BigInt(m[3]), d = BigInt(m[4])
      if (d === 0n) return null
      let num = whole * d + n
      if (m[1]) num = -num
      return { num, den: d, form: 'mixed', simplest: n < d && gcd(n, d) === 1n }
    }
    if ((m = /^(-?\d+)\/(\d+)$/.exec(s))) {
      const num = BigInt(m[1]), den = BigInt(m[2])
      if (den === 0n) return null
      return { num, den, form: 'fraction', simplest: gcd(num, den) === 1n }
    }
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '')
    else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.')
    if ((m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s))) {
      const frac = m[3] || ''
      const den = 10n ** BigInt(frac.length)
      let num = BigInt(m[2] + frac)
      if (m[1]) num = -num
      return { num, den, form: frac ? 'decimal' : 'int', simplest: !frac }
    }
    return null
  }

  // kind: value | int | money | simplest | mixed.  Returns {ok, reason}
  function check(kind, expected, typed) {
    const want = parseValue(expected)
    const got = parseValue(typed)
    if (!want) return { ok: false, reason: 'key' }
    if (!got) return { ok: false, reason: 'format' }
    const equal = got.num * want.den === want.num * got.den
    if (!equal) return { ok: false, reason: 'wrong' }
    if (kind === 'simplest') {
      if (got.form === 'decimal') return { ok: false, reason: 'fraction' }
      if (!got.simplest) return { ok: false, reason: 'simplify' }
    }
    if (kind === 'mixed') {       // "3 3/4", not "15/4" or "3.75"; a whole number is fine as it stands
      if (got.form !== 'mixed' && got.form !== 'int') return { ok: false, reason: 'mixed' }
      if (!got.simplest) return { ok: false, reason: 'simplify' }
    }
    return { ok: true, reason: '' }
  }

  // "(4, 2) (1,1)" or "4,2; 1,1"  ->  [[4, 2], [1, 1]]   (null if it cannot be read)
  function parsePoints(text) {
    if (typeof text !== 'string') return null
    const clean = text.replace(/[()\[\]]/g, ' ').replace(/;/g, ' ').trim()
    if (!clean) return []
    const numbers = clean.split(/[\s,]+/)
    if (numbers.length % 2 !== 0 || !numbers.every(function (n) { return /^\d+$/.test(n) })) return null
    const points = []
    for (let i = 0; i < numbers.length; i += 2) points.push([Number(numbers[i]), Number(numbers[i + 1])])
    return points
  }

  function sameList(a, b) {
    return a.length === b.length && a.every(function (value, i) { return String(value) === String(b[i]) })
  }

  function pointSet(points) {
    return Array.from(new Set(points.map(function (p) { return p[0] + ',' + p[1] }))).sort()
  }

  // The interactive kinds. `answer` comes from the page, `state` from the widget.
  // Returns {ok, reason, note}; note says what the learner's own move produced.
  function judgeState(kind, answer, state) {
    if (kind === 'place') {
      if (!state.t) return { ok: false, reason: 'move' }
      const note = 'Your marker is at ' + answer.labels[state.i] + '.'
      return state.i === answer.index ? { ok: true, reason: '', note: note } : { ok: false, reason: 'wrong', note: note }
    }
    if (kind === 'shade') {
      const note = 'You shaded ' + state.n + ' of ' + answer.cells + ' parts.'
      if (state.n === 0 && answer.count !== 0) return { ok: false, reason: 'move' }
      return state.n === answer.count ? { ok: true, reason: '', note: note } : { ok: false, reason: 'wrong', note: note }
    }
    if (kind === 'plot') {
      if (!state.pts || !state.pts.length) return { ok: false, reason: 'move' }
      const ok = sameList(pointSet(state.pts), pointSet(answer.points))
      return { ok: ok, reason: ok ? '' : 'wrong', note: 'Go across first, then up.' }
    }
    if (kind === 'build') {
      const volume = state.l * state.w * state.h
      const note = state.l + ' × ' + state.w + ' × ' + state.h + ' = ' + volume + (volume === 1 ? ' cube.' : ' cubes.')
      if (volume === 1 && answer.volume !== 1) return { ok: false, reason: 'move' }
      if (volume !== answer.volume) return { ok: false, reason: 'wrong', note: 'Your box holds ' + volume + ' cubes.' }
      const fits = Object.keys(answer.fix || {}).every(function (key) { return state[key] === answer.fix[key] })
      return fits ? { ok: true, reason: '', note: note } : { ok: false, reason: 'fix', note: note }
    }
    if (kind === 'order') {
      const ok = sameList(state.order, answer.order)
      return { ok: ok, reason: ok ? '' : 'wrong', note: 'Compare two cards at a time.' }
    }
    if (kind === 'tally') {
      const total = state.counts.reduce(function (a, b) { return a + b }, 0)
      if (!total) return { ok: false, reason: 'move' }
      const ok = sameList(state.counts, answer.counts)
      return { ok: ok, reason: ok ? '' : 'wrong', note: 'You have ' + total + (total === 1 ? ' cross.' : ' crosses.') + ' Use one cross for each measurement.' }
    }
    return { ok: false, reason: 'key' }
  }

  // The right answer in words, for "Show the answer".
  function revealState(kind, answer) {
    if (kind === 'place') return answer.labels[answer.index] + ', which is mark ' + answer.index + ' counting from the left end'
    if (kind === 'shade') return answer.count + ' of the ' + answer.cells + ' parts'
    if (kind === 'plot') return answer.points.map(function (p) { return '(' + p[0] + ', ' + p[1] + ')' }).join(' and ')
    if (kind === 'build') return 'a box such as ' + answer.example.join(' × ')
    if (kind === 'order') return answer.order.map(function (i) { return answer.labels[i] }).join(', ')
    if (kind === 'tally') return answer.labels.map(function (label, i) { return label + ': ' + answer.counts[i] }).join(', ')
    return ''
  }

  const INTERACTIVE = ['place', 'shade', 'plot', 'build', 'order', 'tally']

  const MESSAGES = {
    format: 'Type a number, such as 12, 3.5 or 3/4.',
    wrong: 'Not yet. Read the question again and check each step.',
    fraction: 'The value is right. Write it as a fraction.',
    simplify: 'The value is right. Now write it in simplest form.',
    mixed: 'The value is right. Write it as a mixed number, such as 3 3/4.',
    empty: 'Type your answer first.',
    pick: 'Choose one answer first.',
    move: 'Make your answer on the picture first.',
    fix: 'The number of cubes is right. Now check the rest of the question.',
    key: 'This question cannot be marked. Tell your teacher.'
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseValue, check, parsePoints, judgeState, revealState, MESSAGES }
    return
  }

  const doc = root.document

  // Listen: read a passage aloud, one paragraph at a time, where the browser can speak.
  // It is a help for a learner who follows better by ear. Nothing depends on it.
  function addListen(blocks, label) {
    const synth = root.speechSynthesis
    if (!synth || !root.SpeechSynthesisUtterance) return
    Array.from(blocks).forEach(function (block) {
      const parts = Array.from(block.querySelectorAll('p'))
      if (!parts.length) return
      const bar = doc.createElement('p')
      bar.className = 'listen'
      const play = doc.createElement('button')
      play.type = 'button'
      play.className = 'tool'
      play.textContent = label
      const stop = doc.createElement('button')
      stop.type = 'button'
      stop.className = 'tool'
      stop.textContent = 'Stop'
      stop.hidden = true
      bar.appendChild(play)
      bar.appendChild(stop)
      block.parentNode.insertBefore(bar, block)
      let index = -1
      let running = false
      function clear() { parts.forEach(function (p) { p.classList.remove('speaking') }) }
      function finish() { running = false; index = -1; clear(); play.textContent = label; stop.hidden = true }
      function next() {
        clear()
        index += 1
        if (index >= parts.length) { finish(); return }
        const part = parts[index]
        part.classList.add('speaking')
        const copy = part.cloneNode(true)
        const number = copy.querySelector('.pn')
        if (number) number.remove()
        const words = new root.SpeechSynthesisUtterance(copy.textContent)
        words.lang = 'en-GB'
        words.rate = 0.9
        words.onend = function () { if (running) next() }
        synth.speak(words)
      }
      play.addEventListener('click', function () {
        if (running && synth.paused) { synth.resume(); play.textContent = 'Pause'; return }
        if (running) { synth.pause(); play.textContent = 'Carry on'; return }
        synth.cancel()
        running = true
        stop.hidden = false
        play.textContent = 'Pause'
        next()
      })
      stop.addEventListener('click', function () { running = false; synth.cancel(); finish() })
    })
  }
  addListen(doc.querySelectorAll('.explain'), 'Listen to this part')

  // On the pages for the youngest ages every question can be heard, so that a child who cannot read it can still work.
  function addHear(prompts) {
    const synth = root.speechSynthesis
    if (!synth || !root.SpeechSynthesisUtterance) return
    Array.from(prompts).forEach(function (prompt) {
      const button = doc.createElement('button')
      button.type = 'button'
      button.className = 'hear'
      button.textContent = 'Hear it'
      button.addEventListener('click', function () {
        synth.cancel()
        const copy = prompt.cloneNode(true)
        copy.querySelectorAll('button').forEach(function (b) { b.remove() })
        const words = new root.SpeechSynthesisUtterance(copy.textContent)
        words.lang = 'en-GB'
        words.rate = 0.85
        synth.speak(words)
      })
      prompt.appendChild(doc.createTextNode(' '))
      prompt.appendChild(button)
    })
  }
  if (Number(doc.body.dataset.age) && Number(doc.body.dataset.age) <= 7) addHear(doc.querySelectorAll('.item .q, .worked .problem'))

  const items = Array.from(doc.querySelectorAll('.item[data-kind]'))
  // week-5.html for the founding year, age-7/week-5.html for a studio of another age
  const pathParts = root.location.pathname.split('/')
  const pageName = pathParts.pop()
  const folder = pathParts.pop() || ''
  const storeKey = 'future-school-maths:' + (/^age-\d+$/.test(folder) ? folder + '/' : '') + pageName
  let saved = {}
  try { saved = JSON.parse(root.localStorage.getItem(storeKey) || '{}') || {} } catch (e) { saved = {} }

  function remember() {
    try { root.localStorage.setItem(storeKey, JSON.stringify(saved)) } catch (e) { /* private mode */ }
  }

  function score() {
    const box = doc.getElementById('score')
    if (!box) return
    const right = items.filter(function (item) { return item.classList.contains('right') }).length
    box.hidden = false
    box.textContent = right + ' of ' + items.length + ' questions correct on this page'
  }

  function judge(item) {
    if (item.fsWidget) return judgeState(item.dataset.kind, item.fsAnswer, item.fsWidget.state())
    if (item.dataset.kind === 'choice') {
      const picked = item.querySelector('input[type=radio]:checked')
      if (!picked) return { ok: false, reason: 'pick' }
      return picked.value === item.dataset.a ? { ok: true, reason: '' } : { ok: false, reason: 'wrong' }
    }
    const boxes = Array.from(item.querySelectorAll('input[type=text]'))
    if (boxes.some(function (box) { return !box.value.trim() })) return { ok: false, reason: 'empty' }
    let worst = { ok: true, reason: '' }
    boxes.forEach(function (box) {
      const result = check(box.dataset.kind, box.dataset.a, box.value)
      box.classList.toggle('off', !result.ok)
      if (!result.ok && worst.ok) worst = result
    })
    return worst
  }

  function reveal(item) {
    if (item.fsWidget) return revealState(item.dataset.kind, item.fsAnswer)
    if (item.dataset.kind === 'choice') {
      const right = item.querySelector('input[type=radio][value="' + item.dataset.a + '"]')
      return right ? right.parentElement.textContent.trim() : ''
    }
    return Array.from(item.querySelectorAll('input[type=text]')).map(function (box) {
      const label = box.parentElement.querySelector('span')
      const hidden = label && label.classList.contains('visually-hidden')
      return box.dataset.a + (label && !hidden ? ' ' + label.textContent : '')
    }).join(', ')
  }

  function mark(item, quiet) {
    const feedback = item.querySelector('.fb')
    const result = judge(item)
    item.classList.toggle('right', result.ok)
    item.classList.toggle('wrong', !result.ok && !quiet && ['empty', 'pick', 'move'].indexOf(result.reason) < 0)
    if (result.ok) {
      feedback.textContent = 'Correct.' + (result.note && item.dataset.kind === 'build' ? ' ' + result.note : '') +
        (item.dataset.why ? ' ' + item.dataset.why : '')
    } else if (!quiet) {
      feedback.textContent = result.reason === 'wrong' && result.note ? 'Not yet. ' + result.note
        : (MESSAGES[result.reason] || MESSAGES.wrong) + (result.reason === 'fix' && result.note ? ' ' + result.note : '')
      if (result.reason === 'wrong' || result.reason === 'fix') {
        item.dataset.tries = String(Number(item.dataset.tries || 0) + 1)
        if (Number(item.dataset.tries) >= 2 && !item.querySelector('.show')) {
          const button = doc.createElement('button')
          button.type = 'button'
          button.className = 'show'
          button.textContent = 'Show the answer'
          button.addEventListener('click', function () {
            feedback.textContent = 'The answer is ' + reveal(item) + '. ' +
              (item.dataset.why ? item.dataset.why : 'Work out why, then try a new one.')
            button.remove()
          })
          item.querySelector('.check').after(button)
        }
      }
    }
    score()
    return result.ok
  }


  // ------------------------------------------------------------ widgets
  const SVG = 'http://www.w3.org/2000/svg'
  function shapeOf(name, attrs) {
    const node = doc.createElementNS(SVG, name)
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]) })
    return node
  }
  function clamp(value, low, high) { return Math.max(low, Math.min(high, value)) }

  // Draws one box of unit cubes. Also used by the box lab (labs.js).
  function drawBox(stage, l, d, h) {
    const kx = 0.5, ky = 0.36
    const u = Math.min(250 / (l + d * kx), 150 / (h + d * ky), 30)
    const dx = d * u * kx, dy = d * u * ky
    const fx = 40, fy = 12 + dy
    const height = Math.ceil(fy + h * u + 12)
    const svg = shapeOf('svg', { class: 'chart', viewBox: '0 0 340 ' + height, role: 'img',
      'aria-label': 'A box ' + l + ' cubes long, ' + d + ' cubes wide and ' + h + ' cubes high.' })
    function poly(cls, pts) {
      svg.appendChild(shapeOf('polygon', { class: cls, points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1) }).join(' ') }))
    }
    function line(x1, y1, x2, y2) { svg.appendChild(shapeOf('line', { class: 'thin', x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1) })) }
    poly('face', [[fx, fy], [fx + l * u, fy], [fx + l * u, fy + h * u], [fx, fy + h * u]])
    poly('face top', [[fx, fy], [fx + dx, fy - dy], [fx + l * u + dx, fy - dy], [fx + l * u, fy]])
    poly('face side', [[fx + l * u, fy], [fx + l * u + dx, fy - dy], [fx + l * u + dx, fy + h * u - dy], [fx + l * u, fy + h * u]])
    for (let i = 1; i < l; i += 1) { line(fx + i * u, fy, fx + i * u, fy + h * u); line(fx + i * u, fy, fx + i * u + dx, fy - dy) }
    for (let j = 1; j < h; j += 1) { line(fx, fy + j * u, fx + l * u, fy + j * u); line(fx + l * u, fy + j * u, fx + l * u + dx, fy + j * u - dy) }
    for (let k = 1; k < d; k += 1) {
      const ox = k * u * kx, oy = k * u * ky
      line(fx + ox, fy - oy, fx + l * u + ox, fy - oy); line(fx + l * u + ox, fy - oy, fx + l * u + ox, fy + h * u - oy)
    }
    stage.textContent = ''
    stage.appendChild(svg)
  }
  root.FutureSchool = { drawBox: drawBox, shapeOf: shapeOf }

  const SETUP = {
    place: function (item, answer, changed) {
      const svg = item.querySelector('svg'), range = item.querySelector('input[type=range]')
      const W = 340, L = 22, R = 22, Y = 44
      const dot = shapeOf('circle', { class: 'marker', r: 7, cy: Y })
      svg.appendChild(dot)
      let touched = false
      function draw() {
        const i = Number(range.value)
        dot.setAttribute('cx', (L + i / answer.ticks * (W - L - R)).toFixed(1))
        range.setAttribute('aria-valuetext', 'mark ' + i + ' of ' + answer.ticks)
      }
      range.addEventListener('input', function () { touched = true; draw(); changed() })
      svg.addEventListener('click', function (event) {
        const box = svg.getBoundingClientRect()
        const x = (event.clientX - box.left) / box.width * W
        range.value = String(clamp(Math.round((x - L) / (W - L - R) * answer.ticks), 0, answer.ticks))
        touched = true; draw(); changed()
      })
      draw()
      return {
        state: function () { return { i: Number(range.value), t: touched } },
        restore: function (s) { range.value = String(s.i || 0); touched = !!s.t; draw() },
        solve: function () { range.value = String(answer.index); touched = true; draw() },
        spoil: function () { range.value = String(answer.index === answer.ticks ? answer.index - 1 : answer.index + 1); touched = true; draw() }
      }
    },
    shade: function (item, answer, changed) {
      const widget = item.querySelector('.widget'), live = item.querySelector('.live')
      const cells = Array.from(item.querySelectorAll('.cell')), range = item.querySelector('input[type=range]')
      function count() { return cells.filter(function (c) { return c.classList.contains('on') }).length }
      function say() { live.textContent = count() + ' of ' + cells.length + ' shaded' }
      function fill(n) {
        cells.forEach(function (c, i) { c.classList.toggle('on', i < n); if (c.tagName === 'BUTTON') c.setAttribute('aria-pressed', String(i < n)) })
        if (range) range.value = String(n)
        say()
      }
      if (widget.dataset.mode === 'fill') {
        range.addEventListener('input', function () { fill(Number(range.value)); changed() })
      } else {
        cells.forEach(function (cell) {
          cell.addEventListener('click', function () {
            const on = !cell.classList.contains('on')
            cell.classList.toggle('on', on); cell.setAttribute('aria-pressed', String(on)); say(); changed()
          })
        })
      }
      return {
        state: function () { return { n: count(), on: cells.map(function (c) { return c.classList.contains('on') ? 1 : 0 }).join('') } },
        restore: function (s) {
          if (typeof s.on === 'string' && s.on.length === cells.length) {
            cells.forEach(function (c, i) { const on = s.on[i] === '1'; c.classList.toggle('on', on); if (c.tagName === 'BUTTON') c.setAttribute('aria-pressed', String(on)) })
            if (range) range.value = String(count())
            say()
          }
        },
        solve: function () { fill(answer.count) },
        spoil: function () { fill(answer.count === cells.length ? answer.count - 1 : answer.count + 1) }
      }
    },
    plot: function (item, answer, changed) {
      const widget = item.querySelector('.widget'), svg = item.querySelector('svg'), input = item.querySelector('.pts')
      const frame = JSON.parse(widget.dataset.frame), xmax = Number(widget.dataset.xmax), ymax = Number(widget.dataset.ymax)
      const many = answer.points.length > 1
      const layer = shapeOf('g', {})
      svg.appendChild(layer)
      let pts = []
      function draw(keepText) {
        layer.textContent = ''
        pts.forEach(function (p) {
          layer.appendChild(shapeOf('circle', { class: 'marker', r: 6, cx: (frame.left + p[0] * frame.cell).toFixed(1), cy: (frame.top + frame.plot_h - p[1] * frame.cell).toFixed(1) }))
        })
        if (!keepText) input.value = pts.map(function (p) { return '(' + p[0] + ', ' + p[1] + ')' }).join(' ')
      }
      svg.addEventListener('click', function (event) {
        const box = svg.getBoundingClientRect(), view = svg.viewBox.baseVal
        const vx = (event.clientX - box.left) / box.width * view.width, vy = (event.clientY - box.top) / box.height * view.height
        const x = Math.round((vx - frame.left) / frame.cell), y = Math.round((frame.top + frame.plot_h - vy) / frame.cell)
        if (x < 0 || y < 0 || x > xmax || y > ymax) return
        const at = pts.findIndex(function (p) { return p[0] === x && p[1] === y })
        if (!many) pts = [[x, y]]
        else if (at >= 0) pts.splice(at, 1)
        else pts.push([x, y])
        draw(false); changed()
      })
      input.addEventListener('input', function () {
        const read = parsePoints(input.value)
        if (read) pts = read.filter(function (p) { return p[0] <= xmax && p[1] <= ymax })
        draw(true); changed()
      })
      item.querySelector('.clear').addEventListener('click', function () { pts = []; draw(false); changed() })
      return {
        state: function () { return { pts: pts.slice() } },
        restore: function (s) { if (Array.isArray(s.pts)) { pts = s.pts.slice(); draw(false) } },
        solve: function () { pts = answer.points.map(function (p) { return p.slice() }); draw(false) },
        spoil: function () { const p = answer.points[0]; pts = [[p[0] === xmax ? p[0] - 1 : p[0] + 1, p[1]]]; draw(false) }
      }
    },
    build: function (item, answer, changed) {
      const stage = item.querySelector('.stage'), live = item.querySelector('.live')
      const inputs = {}
      item.querySelectorAll('input[data-dim]').forEach(function (input) { inputs[input.dataset.dim] = input })
      function read() {
        const out = {}
        Object.keys(inputs).forEach(function (key) { out[key] = clamp(Math.round(Number(inputs[key].value) || 1), 1, answer.max) })
        return out
      }
      function draw() {
        const s = read()
        drawBox(stage, s.l, s.w, s.h)
        const volume = s.l * s.w * s.h
        live.textContent = s.l + ' long, ' + s.w + ' wide, ' + s.h + ' high: ' + s.l + ' × ' + s.w + ' × ' + s.h + ' = ' + volume + (volume === 1 ? ' cube' : ' cubes')
      }
      function set(l, w, h) { inputs.l.value = String(l); inputs.w.value = String(w); inputs.h.value = String(h); draw() }
      Object.keys(inputs).forEach(function (key) { inputs[key].addEventListener('input', function () { draw(); changed() }) })
      draw()
      return {
        state: read,
        restore: function (s) { set(s.l || 1, s.w || 1, s.h || 1) },
        solve: function () { set(answer.example[0], answer.example[1], answer.example[2]) },
        spoil: function () { const e = answer.example; set(e[0] === answer.max ? e[0] - 1 : e[0] + 1, e[1], e[2]) }
      }
    },
    order: function (item, answer, changed) {
      const list = item.querySelector('.cards')
      function order() { return Array.from(list.children).map(function (li) { return Number(li.dataset.i) }) }
      function arrange(sequence) {
        sequence.forEach(function (i) { list.appendChild(list.querySelector('li[data-i="' + i + '"]')) })
      }
      list.addEventListener('click', function (event) {
        const button = event.target.closest('button')
        if (!button) return
        const li = button.closest('li')
        if (button.classList.contains('up') && li.previousElementSibling) list.insertBefore(li, li.previousElementSibling)
        else if (button.classList.contains('down') && li.nextElementSibling) list.insertBefore(li.nextElementSibling, li)
        button.focus(); changed()
      })
      return {
        state: function () { return { order: order() } },
        restore: function (s) { if (Array.isArray(s.order) && s.order.length === list.children.length) arrange(s.order) },
        solve: function () { arrange(answer.order) },
        spoil: function () { arrange(answer.order.slice().reverse()) }
      }
    },
    tally: function (item, answer, changed) {
      const widget = item.querySelector('.widget'), svg = item.querySelector('svg')
      const room = Number(widget.dataset.room), titled = widget.dataset.title === '1'
      const n = answer.labels.length, gap = (340 - 48) / Math.max(n - 1, 1)
      const base = 54 + room * 17 + (titled ? 16 : 0) - 34 - (titled ? 16 : 0)
      const layer = shapeOf('g', {})
      svg.appendChild(layer)
      const counts = answer.labels.map(function () { return 0 })
      const outputs = Array.from(item.querySelectorAll('.adder output'))
      function draw() {
        layer.textContent = ''
        counts.forEach(function (count, i) {
          const x = 24 + i * gap
          for (let k = 0; k < count; k += 1) {
            const y = base - 14 - k * 17
            layer.appendChild(shapeOf('path', { class: 'cross', d: 'M' + (x - 5).toFixed(1) + ' ' + (y - 5) + 'L' + (x + 5).toFixed(1) + ' ' + (y + 5) + 'M' + (x - 5).toFixed(1) + ' ' + (y + 5) + 'L' + (x + 5).toFixed(1) + ' ' + (y - 5) }))
          }
          outputs[i].textContent = String(count)
        })
      }
      Array.from(item.querySelectorAll('.adder')).forEach(function (adder, i) {
        adder.querySelector('.more').addEventListener('click', function () { counts[i] = Math.min(counts[i] + 1, room); draw(); changed() })
        adder.querySelector('.less').addEventListener('click', function () { counts[i] = Math.max(counts[i] - 1, 0); draw(); changed() })
      })
      draw()
      function set(values) { values.forEach(function (v, i) { counts[i] = v }); draw() }
      return {
        state: function () { return { counts: counts.slice() } },
        restore: function (s) { if (Array.isArray(s.counts) && s.counts.length === n) set(s.counts) },
        solve: function () { set(answer.counts) },
        spoil: function () { set(answer.counts.map(function (v, i) { return i === 0 ? v + 1 : v })) }
      }
    }
  }

  items.forEach(function (item, index) {
    const id = 'q' + index
    const interactive = INTERACTIVE.indexOf(item.dataset.kind) >= 0
    const boxes = interactive ? [] : Array.from(item.querySelectorAll('input[type=text]'))
    function changed() {
      item.classList.remove('right', 'wrong')
      item.querySelector('.fb').textContent = ''
      keep()
      score()
    }
    if (interactive) {
      item.fsAnswer = JSON.parse(item.dataset.answer)
      item.fsWidget = SETUP[item.dataset.kind](item, item.fsAnswer, changed)
    }
    const before = saved[id]
    if (before && interactive && before.s) {
      try { item.fsWidget.restore(before.s) } catch (e) { /* an older saved shape */ }
      if (before.ok) mark(item, true)
    } else if (before && Array.isArray(before.v)) {
      boxes.forEach(function (box, i) { if (typeof before.v[i] === 'string') box.value = before.v[i] })
      if (typeof before.c === 'string') {
        const radio = item.querySelector('input[type=radio][value="' + before.c + '"]')
        if (radio) radio.checked = true
      }
      if (before.ok) mark(item, true)
    }
    function keep() {
      const picked = item.querySelector('input[type=radio]:checked')
      saved[id] = {
        v: boxes.map(function (box) { return box.value }),
        c: picked ? picked.value : null,
        ok: item.classList.contains('right')
      }
      if (interactive) saved[id].s = item.fsWidget.state()
      remember()
    }
    item.querySelector('.check').addEventListener('click', function () { mark(item, false); keep() })
    boxes.forEach(function (box) {
      box.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); mark(item, false); keep() }
      })
      box.addEventListener('input', function () {
        item.classList.remove('right', 'wrong')
        box.classList.remove('off')
        item.querySelector('.fb').textContent = ''
        keep()
        score()
      })
    })
    item.querySelectorAll('input[type=radio]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        item.classList.remove('right', 'wrong')
        item.querySelector('.fb').textContent = ''
        keep()
        score()
      })
    })
  })
  if (items.length) score()
})(typeof window !== 'undefined' ? window : globalThis)
