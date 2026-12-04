(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const units = ['0', '¼', '½', '¾', '1', '1¼', '1½', '1¾', '2'];
  const palette = ['#edaa82', '#9ad1bd', '#f0c56e', '#a9cadd', '#d8b0cb'];
  const jobs = [
    ['Mend the parade kite', 'The tail must be one metre long with a join a quarter-metre from one end. Make a cut, then drag or tap the two pieces to attach them.'],
    ['Fit the little storm kite', 'Its pattern calls for three quarters of a metre. Use exactly two of the scraps. You can unpick a join and keep trying.'],
    ['Sort the leftovers', 'Five scraps came back from the parade. Hang each over its matching hook to make a line plot. Each dot will stand for one real scrap.']
  ];
  const fresh = () => ({ job: 0, done: false, cut: [], joined: [], selected: -1, sorted: [], notes: [] });
  const saveKey = 'bramble-kite-loft-v1';
  function resume() {
    try {
      const entry = JSON.parse(localStorage.getItem(saveKey));
      if (!entry || !Number.isInteger(entry.job) || entry.job < 0 || entry.job > 2 || typeof entry.done !== 'boolean') return fresh();
      if (!Array.isArray(entry.cut) || (entry.cut.length && (entry.cut.length !== 2 || !entry.cut.every(n => [1,2,3].includes(n)) || entry.cut[0]+entry.cut[1] !== 4))) return fresh();
      const length = entry.job === 0 ? entry.cut.length : entry.job === 1 ? 3 : 5;
      if (![entry.joined,entry.sorted].every(list => Array.isArray(list) && new Set(list).size === list.length && list.every(i => Number.isInteger(i) && i >= 0 && i < length))) return fresh();
      if (!Array.isArray(entry.notes) || !entry.notes.every(n => typeof n === 'string')) return fresh();
      return {...entry, selected:-1};
    } catch { return fresh(); }
  }
  let state = resume();
  const stock = () => state.job === 0 ? state.cut : state.job === 1 ? [2, 1, 3] : [1, 2, 1, 2, 1];
  const used = index => state.job === 2 ? state.sorted.includes(index) : state.joined.includes(index);
  const total = () => state.joined.reduce((sum, index) => sum + stock()[index], 0);
  const button = (label, action) => {
    const item = document.createElement('button');
    item.type = 'button'; item.textContent = label; item.addEventListener('click', action);
    return item;
  };
  function say(message) { get('reply').textContent = message; }
  function render() {
    try { localStorage.setItem(saveKey, JSON.stringify(state)); } catch { /* The visit also works without storage. */ }
    get('stage').textContent = 'Job ' + (state.job + 1) + ' of 3';
    get('title').textContent = jobs[state.job][0]; get('brief').textContent = jobs[state.job][1];
    get('cutting').hidden = state.job !== 0 || state.cut.length > 0;
    get('recut').hidden = state.job !== 0 || !state.cut.length || state.done;
    get('plot').hidden = state.job !== 2; get('build').hidden = state.job === 2;
    get('next').hidden = !state.done || state.job === 2; get('record').hidden = !(state.done && state.job === 2);
    get('tray').replaceChildren(); get('joined').replaceChildren(); get('tail').replaceChildren(); get('hooks').replaceChildren();
    if (state.job === 0 && !state.cut.length) get('tray').textContent = 'Your first cut makes two pieces.';
    stock().forEach((value, index) => {
      const piece = button(units[value] + ' m', () => {
        if (state.job === 2) { state.selected = index; say('Choose the hook for this ' + units[value] + ' m scrap.'); }
        else { state.joined.push(index); say('Joined. Your tail measures ' + units[total()] + ' m.'); }
        render();
        if (state.job === 2) get('hooks').querySelector('button')?.focus();
        else get('fly').focus();
      });
      piece.className = 'ribbon'; piece.style.background = palette[index];
      piece.dataset.index = index; piece.draggable = !used(index) && !state.done;
      piece.addEventListener('dragstart', event => { event.dataTransfer.setData('text/plain','kite-scrap-'+index); event.dataTransfer.effectAllowed='move'; });
      piece.style.width = (49 + value * 14) + 'px'; piece.disabled = used(index) || state.done;
      piece.setAttribute('aria-label', 'Scrap ' + (index + 1) + ', ' + units[value] + ' metre' + (used(index) ? ', used' : ''));
      if (state.job === 2) piece.setAttribute('aria-pressed', String(index === state.selected));
      get('tray').append(piece);
    });
    const quartersOnRail = Math.max(4, total());
    get('joined').style.backgroundSize = (100 / quartersOnRail) + '% 100%';
    get('rail-scale').textContent = 'Measuring rail: 0 to ' + units[quartersOnRail] + ' m. Each division is ¼ m.';
    for (const index of state.joined) {
      const part = document.createElement('i'); part.style.background = palette[index]; part.style.width = (100 * stock()[index] / quartersOnRail) + '%'; get('joined').append(part);
      for (let k = 0; k < stock()[index]; k++) {
        const bow = document.createElement('i'); bow.style.setProperty('--swatch', palette[index]); get('tail').append(bow);
      }
    }
    get('length').textContent = units[total()] + ' m'; get('undo').disabled = state.done || !state.joined.length;
    get('fly').disabled = state.done || !state.joined.length;
    if (state.job === 2) [1, 2, 3].forEach(value => {
      const count = state.sorted.filter(i => stock()[i] === value).length;
      const hook = button(units[value] + ' m', () => {
        const index = state.selected;
        if (index < 0) { say('Pick a scrap from the tray first.'); return; }
        if (stock()[index] !== value) { say('Hold the ends against the rail. The scrap and this hook show different lengths. Try another hook.'); return; }
        state.sorted.push(index); state.selected = -1;
        if (state.sorted.length === stock().length) {
          state.done = true; state.notes.push('Sorted five scraps. Three were quarter-metres and two were half-metres.');
          say('Five scraps are accounted for. The taller stack means more scraps of that length.'); 
        } else say('One scrap makes one dot. Pick another from the tray.');
        render(); (state.done ? get('record') : get('tray').querySelector('button:not([disabled])'))?.focus();
      });
      hook.className = 'hook'; hook.disabled = state.done;
      acceptScrap(hook, index => { state.selected = index; hook.click(); });
      const marks = document.createElement('b'); marks.textContent = '●'.repeat(count) || '—'; marks.setAttribute('aria-hidden', 'true'); hook.prepend(marks);
      hook.setAttribute('aria-label', units[value] + ' metre hook, ' + count + ' scraps'); get('hooks').append(hook);
    });
  }
  function acceptScrap(target, attach) {
    target.addEventListener('dragover', event => { if (!state.done) event.preventDefault(); });
    target.addEventListener('drop', event => {
      event.preventDefault();
      const match=/^kite-scrap-(\d+)$/.exec(event.dataTransfer.getData('text/plain'));
      if (!match || state.done) return;
      const index=Number(match[1]); if(index>=stock().length || used(index)) return;
      attach(index);
    });
  }
  acceptScrap(get('joined'),index=>get('tray').querySelector('[data-index="'+index+'"]').click());
  [1, 2, 3].forEach(value => {
    const cut = button('✂', () => {
      state.cut = [value, 4 - value]; say('Two scraps from one metre. Select a scrap to attach it.'); render(); get('tray').querySelector('button').focus();
    });
    cut.setAttribute('aria-label', 'Cut at ' + units[value] + ' metre'); cut.style.left = (value * 25) + '%'; get('rail').append(cut);
  });
  get('fly').addEventListener('click', () => {
    const target = state.job === 0 ? 4 : 3;
    if (state.job === 0 && state.cut[0] === 2 && state.joined.length === 2) {
      say('Two halves do make one metre. The keeper also needs the join at one quarter so it clears the clip. Fetch a fresh strip and move the cut.'); return;
    }
    if (total() !== target || state.joined.length !== 2) {
      say('The pattern needs two pieces totalling ' + units[target] + ' m. Your ' + state.joined.length + ' piece(s) measure ' + units[total()] + ' m. Change the join and try again.'); return;
    }
    state.done = true;
    state.notes.push(jobs[state.job][0] + ' — ' + state.joined.map(i => units[stock()[i]] + ' m').join(' + ') + ' = ' + units[target] + ' m.');
    get('rig').parentElement.classList.remove('lift'); void get('rig').offsetWidth; get('rig').parentElement.classList.add('lift');
    say('The tail fits the pattern. Watch it rise!'); render(); get('next').focus();
  });
  get('undo').addEventListener('click', () => { state.joined.pop(); say('Last scrap returned to the tray.'); render(); get('tray').querySelector('button:not([disabled])')?.focus(); });
  get('recut').addEventListener('click', () => { state.cut=[]; state.joined=[]; say('Fresh metre on the cutting rail.'); render(); get('rail').querySelector('button').focus(); });
  get('next').addEventListener('click', () => { state.job++; state.done = false; state.joined = []; say(''); render(); get('tray').querySelector('button')?.focus(); });
  get('restart').addEventListener('click', () => { state = fresh(); say('Your rail is ready for a new job.'); render(); get('rail').querySelector('button').focus(); });
  get('record').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob(['THE KITE LOFT\n\n' + state.notes.join('\n') + '\n\nTry on paper: lay out six fresh scraps and ask a partner to rebuild their plot.'], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'kite-loft-makers-note.txt'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  render();
})();
