/* Future School · Reading, writing and speaking. Marks the activities on a week
   page and remembers the learner's answers on this device. Four kinds:
     choice   pick one of several (sorting activities and language questions)
     find     pick the paragraph that shows something; the page shows how it begins
     order    move events or steps into the right order
   It also adds a Listen button to each text, where the browser can read aloud.
   judge() is a pure function and is tested with Node (staff/reading/src/test_marking.js). */
(function (root) {
  'use strict'

  // kind: choice | find | order.  answer and given are strings.  Returns {ok, reason}
  function judge(kind, answer, given) {
    if (given === null || given === undefined || given === '') return { ok: false, reason: 'empty' }
    if (kind === 'find') {
      return answer.split('|').indexOf(String(given)) >= 0 ? { ok: true, reason: '' } : { ok: false, reason: 'wrong' }
    }
    return String(given) === String(answer) ? { ok: true, reason: '' } : { ok: false, reason: 'wrong' }
  }

  // The first words of a paragraph, for "Paragraph 5 begins: …"
  function opening(text, count) {
    const all = String(text).replace(/\s+/g, ' ').trim().split(' ')
    return all.slice(0, count).join(' ') + (all.length > count ? ' …' : '')
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { judge, opening }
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
  addListen(doc.querySelectorAll('.passage'), 'Listen to the text')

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
  if (Number(doc.body.dataset.age) && Number(doc.body.dataset.age) <= 7) addHear(doc.querySelectorAll('.q'))

  const items = Array.from(doc.querySelectorAll('.item[data-a]'))
  if (!items.length) return
  const pathParts = root.location.pathname.split('/')
  const pageName = pathParts.pop()
  const folder = pathParts.pop() || ''
  const storeKey = 'future-school-reading:' + (/^age-\d+$/.test(folder) ? folder + '/' : '') + pageName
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
    box.textContent = right + ' of ' + items.length + ' correct on this page'
  }
  function kindOf(item) { return item.dataset.kind || 'choice' }

  function given(item) {
    const kind = kindOf(item)
    if (kind === 'find') return item.querySelector('select').value
    if (kind === 'order') {
      if (!item.fsMoved) return ''
      return Array.from(item.querySelectorAll('.cards li')).map(function (li) { return li.dataset.i }).join(',')
    }
    const picked = item.querySelector('input[type=radio]:checked')
    return picked ? picked.value : ''
  }

  // Show the learner what they picked: mark the paragraph and say how it begins.
  function showParagraph(item) {
    const value = item.querySelector('select').value
    const line = item.querySelector('.begins')
    doc.querySelectorAll('.passage p.picked').forEach(function (p) { p.classList.remove('picked') })
    if (!value) { line.textContent = ''; return }
    const paragraph = doc.getElementById(item.dataset.text + '-p' + value)
    if (!paragraph) { line.textContent = ''; return }
    paragraph.classList.add('picked')
    const clone = paragraph.cloneNode(true)
    const number = clone.querySelector('.pn')
    if (number) number.remove()
    line.textContent = 'Number ' + value + ' begins: “' + opening(clone.textContent, 9) + '”'
  }

  function mark(item, quiet) {
    const feedback = item.querySelector('.fb')
    const result = judge(kindOf(item), item.dataset.a, given(item))
    item.classList.toggle('right', result.ok)
    item.classList.toggle('wrong', !result.ok && !quiet && result.reason === 'wrong')
    if (result.ok) feedback.textContent = 'Correct.'
    else if (!quiet) {
      if (result.reason === 'empty') {
        feedback.textContent = kindOf(item) === 'order' ? 'Move the cards first.' : 'Choose one first.'
      } else {
        const group = item.closest('.sort')
        feedback.textContent = 'Not yet. ' + (group && group.dataset.hint ? group.dataset.hint : 'Read it again slowly.')
      }
    }
    score()
  }

  items.forEach(function (item, index) {
    const id = 'q' + index
    const kind = kindOf(item)
    const before = saved[id]
    function keep() {
      saved[id] = { c: given(item) || null, ok: item.classList.contains('right') }
      remember()
    }
    function changed() {
      item.classList.remove('right', 'wrong')
      item.querySelector('.fb').textContent = ''
      keep()
      score()
    }
    if (kind === 'find') {
      const select = item.querySelector('select')
      if (before && typeof before.c === 'string') { select.value = before.c; showParagraph(item) }
      select.addEventListener('change', function () { showParagraph(item); changed() })
      select.addEventListener('focus', function () { showParagraph(item) })
    } else if (kind === 'order') {
      const list = item.querySelector('.cards')
      if (before && typeof before.c === 'string') {
        before.c.split(',').forEach(function (i) {
          const li = list.querySelector('li[data-i="' + i + '"]')
          if (li) list.appendChild(li)
        })
        item.fsMoved = true
      }
      list.addEventListener('click', function (event) {
        const button = event.target.closest('button')
        if (!button) return
        const li = button.closest('li')
        if (button.classList.contains('up') && li.previousElementSibling) list.insertBefore(li, li.previousElementSibling)
        else if (button.classList.contains('down') && li.nextElementSibling) list.insertBefore(li.nextElementSibling, li)
        item.fsMoved = true
        button.focus()
        changed()
      })
    } else {
      if (before && typeof before.c === 'string') {
        const radio = item.querySelector('input[type=radio][value="' + before.c + '"]')
        if (radio) radio.checked = true
      }
      item.querySelectorAll('input[type=radio]').forEach(function (radio) { radio.addEventListener('change', changed) })
    }
    if (before && before.ok) mark(item, true)
    item.querySelector('.check').addEventListener('click', function () { mark(item, false); keep() })
    // for the browser test: set a right or a wrong answer the way a learner would leave it
    item.fsSet = function (right) {
      if (kind === 'find') {
        const select = item.querySelector('select')
        const good = item.dataset.a.split('|')
        const bad = Array.from(select.options).map(function (o) { return o.value }).filter(function (v) { return v && good.indexOf(v) < 0 })
        select.value = right ? good[0] : bad[0]
        showParagraph(item)
      } else if (kind === 'order') {
        const list = item.querySelector('.cards')
        const sequence = item.dataset.a.split(',')
        if (!right) sequence.reverse()
        sequence.forEach(function (i) { list.appendChild(list.querySelector('li[data-i="' + i + '"]')) })
        item.fsMoved = true
      } else {
        const radios = Array.from(item.querySelectorAll('input[type=radio]'))
        const pick = radios.find(function (r) { return (r.value === item.dataset.a) === right })
        pick.checked = true
      }
      changed()
    }
  })
  score()
})(typeof window !== 'undefined' ? window : globalThis)
