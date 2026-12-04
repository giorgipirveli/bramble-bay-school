/* Future School · shows, beside each week on the index page, how much of it has been
   answered correctly on this device. It reads what the week pages saved. */
(function () {
  'use strict'
  const list = document.querySelector('[data-store]')
  if (!list) return
  let any = false
  list.parentNode.querySelectorAll('li[data-week]').forEach(function (row) {
    let saved = {}
    const key = row.dataset.key || ('week-' + row.dataset.week + '.html')     // age-7/week-5.html on the every-age page
    try { saved = JSON.parse(localStorage.getItem(list.dataset.store + key) || '{}') || {} } catch (e) { saved = {} }
    const right = Object.keys(saved).filter(function (key) { return saved[key] && saved[key].ok }).length
    const total = Number(row.dataset.total)
    if (!right || !total) return
    any = true
    const bar = document.createElement('span')
    bar.className = 'bar'
    const fill = document.createElement('span')
    fill.style.width = Math.min(100, Math.round(right / total * 100)) + '%'
    bar.appendChild(fill)
    const words = document.createElement('span')
    words.className = 'progress'
    words.textContent = right >= total ? 'All ' + total + ' correct' : right + ' of ' + total + ' correct so far'
    row.appendChild(bar)
    row.appendChild(words)
  })
  const note = document.getElementById('progress-note')
  if (note && any) note.hidden = false
})()
