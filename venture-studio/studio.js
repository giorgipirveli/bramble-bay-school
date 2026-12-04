const stages = [...document.querySelectorAll('[data-stage]')]
const panels = [...document.querySelectorAll('.stage')]
const notes = [...document.querySelectorAll('[data-note]')]
const storageKey = 'future-school-venture-studio-v1'
let storageAvailable = true
let previous = {}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}')
  if (saved && typeof saved === 'object') previous = saved
} catch {
  storageAvailable = false
}
const notesBefore = previous.notes && typeof previous.notes === 'object' ? previous.notes : {}
const completed = new Set(Array.isArray(previous.completed)
  ? previous.completed.filter(id => stages.some(button => button.dataset.stage === id))
  : [])

const byId = id => document.getElementById(id)

function keepProgress() {
  if (!storageAvailable) return
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      completed: [...completed],
      notes: Object.fromEntries(notes.map(field => [field.dataset.note, field.value])),
      launchDecision: byId('next-test').value
    }))
  } catch {
    storageAvailable = false
    byId('storage-status').textContent = 'This browser cannot save notes here. Download a copy before closing the page.'
  }
}

function drawProgress() {
  byId('progress').value = completed.size
  byId('progress-count').textContent = completed.size + ' / 4'
  for (const button of stages) {
    button.classList.toggle('solved', completed.has(button.dataset.stage))
  }
}

function complete(id) {
  completed.add(id)
  drawProgress()
  keepProgress()
}

function moveTo(id, focus) {
  for (const panel of panels) {
    const selected = panel.id === id
    panel.hidden = !selected
    panel.classList.toggle('enter', selected)
  }
  for (const button of stages) {
    if (button.dataset.stage === id) button.setAttribute('aria-current', 'step')
    else button.removeAttribute('aria-current')
  }
  if (focus) byId(id + '-title').focus({preventScroll:true})
}

function showFeedback(id, message, good = false) {
  const feedback = byId(id)
  feedback.textContent = message
  feedback.classList.toggle('good',good)
}

for (const button of stages) {
  button.addEventListener('click', () => moveTo(button.dataset.stage, true))
}
const requested = location.hash.slice(1)
moveTo(panels.some(panel => panel.id === requested) ? requested : 'evidence', false)
drawProgress()

byId('need-form').addEventListener('submit', event => {
  event.preventDefault()
  const answer = new FormData(event.currentTarget).get('need')
  if (answer === 'card') {
    complete('evidence')
    showFeedback('need-feedback', 'You matched two clues. Eight beginners asked for first steps, and the rehearsal showed users getting stuck before starting. Challenge complete. Try the budget lab next.', true)
  } else {
    showFeedback('need-feedback', 'Open the poll and rehearsal cards. What problem appears in both? Choose something small that could test whether that problem changes.')
  }
})

const money = wholeCents => (wholeCents / 100).toFixed(2)
function makerPlan() {
  const quantity = Number(byId('quantity').value)
  const price = Number(byId('price').value)
  const demand = price === 325 ? 14 : 10
  const filled = Math.min(quantity, demand)
  const cost = 1250 + 175 * quantity
  const sales = filled * price
  return {quantity, demand, filled, cost, sales, remaining: sales - cost}
}

function drawBudget() {
  const plan = makerPlan()
  byId('quantity-label').value = String(plan.quantity)
  byId('cost').value = money(plan.cost)
  byId('sales').value = money(plan.sales)
  byId('balance').value = money(Math.abs(plan.remaining))
  byId('balance-label').textContent = plan.remaining < 0 ? 'Shortfall' : 'Left after costs'
  byId('orders').textContent = plan.filled + ' of ' + plan.demand + ' projected orders can be filled.'
  byId('cost-bar').style.width = (plan.cost / 7000 * 100) + '%'
  byId('sales-bar').style.width = (plan.sales / 7000 * 100) + '%'
}

for (const id of ['quantity', 'price']) {
  byId(id).addEventListener(id === 'quantity' ? 'input' : 'change', () => {
    drawBudget()
    showFeedback('budget-feedback', '')
  })
}

byId('budget-form').addEventListener('submit', event => {
  event.preventDefault()
  const {cost, filled, demand, remaining} = makerPlan()
  if (cost > 4600) {
    showFeedback('budget-feedback', 'This plan is ' + money(cost - 4600) + ' over the spending limit. Try a smaller batch.')
  } else if (filled < demand) {
    showFeedback('budget-feedback', 'You are within the budget. Your batch still leaves ' + (demand-filled) + ' expected orders unfilled.')
  } else if (remaining <= 0) {
    showFeedback('budget-feedback', 'All expected orders can be filled. Try to find a plan with some funds left after costs.')
  } else {
    complete('budget')
    showFeedback('budget-feedback', 'All three conditions are met. Test one other plan and explain which you would actually choose. Then try the changed quote.', true)
  }
})

byId('audit-form').addEventListener('submit', event => {
  event.preventDefault()
  const cost = Math.round(byId('print-cost').valueAsNumber * 100)
  const claim = byId('check-claim').value
  if (cost !== 2700) {
    showFeedback('audit-feedback', 'Check just the per-card part. What is 12 × 2.25 before you add setup? Try 10 cards and 2 cards separately.')
  } else if (claim !== 'demand') {
    showFeedback('audit-feedback', '27.00 is correct. Which part depends on what people will choose to do in the future?')
  } else {
    complete('shock')
    showFeedback('audit-feedback', 'You corrected the printing cost to 27.00. The team needs evidence about higher-price demand. With setup, the twelve-card batch costs 39.50. You are ready to check the launch.', true)
  }
})

if (typeof previous.launchDecision === 'string') byId('next-test').value = previous.launchDecision
byId('next-test').addEventListener('input', keepProgress)
byId('launch-form').addEventListener('submit', event => {
  event.preventDefault()
  const answer = new FormData(event.currentTarget).get('result')
  if (answer !== 'gap') {
    showFeedback('launch-feedback', 'Compare the two counts. The request for a clearer picture is a clue worth testing. It does not tell us why each missing order happened.')
  } else if (!byId('next-test').value.trim()) {
    showFeedback('launch-feedback', 'Write one change you would try and a result you could count.')
  } else {
    complete('launch')
    showFeedback('launch-feedback', 'You reported the four-order gap accurately and recorded a test idea. Ask someone to name the thing you change and the result you measure.', true)
  }
})

for (const field of notes) {
  if (typeof notesBefore[field.dataset.note] === 'string') field.value = notesBefore[field.dataset.note]
  field.addEventListener('input', keepProgress)
}
if (!storageAvailable) byId('storage-status').textContent = 'This browser cannot save notes here. Download a copy before closing the page.'

byId('download').addEventListener('click', () => {
  const entries = notes.map(field => document.querySelector('label[for="' + field.id + '"]').textContent + '\n' + field.value.trim())
  const contents = ['Future School · First Venture evidence notebook', ...entries, 'Simulation next test\n' + byId('next-test').value.trim()].join('\n\n')
  const url = URL.createObjectURL(new Blob([contents], {type:'text/plain;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'first-venture-notebook.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})

drawBudget()
