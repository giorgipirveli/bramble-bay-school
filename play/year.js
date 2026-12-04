(() => {
  const weeks = [...document.querySelectorAll('.week')];
  const routes = [...document.querySelectorAll('.terms a')];
  document.documentElement.classList.add('has-logbook');
  let previousHash = '';
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-solo-choice]');if(!button)return;
    const card=button.closest('.solo-ticket'), fits=button.dataset.soloChoice==='fits';
    card.querySelectorAll('[data-solo-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const result=card.querySelector('.solo-result');
    result.textContent=fits?'This choice fits the message. Try the changed case and keep your own observation.':'Read the message again or compare the worked example, then try the other response.';
    result.dataset.result=fits?'fits':'revise';
    card.querySelector('.solo-model').hidden=false;
  });
  document.addEventListener('input',event=>{
    const field=event.target.closest('[data-note]');if(!field)return;
    try{localStorage.setItem('bramble-solo-note-'+field.dataset.note,field.value.slice(0,2600));}catch{}
  });
  function show() {
    const route = /^#week-(\d+)(?:-day-([1-5]))?$/.exec(location.hash);
    const number = route && Number(route[1]) >= 1 && Number(route[1]) <= weeks.length ? Number(route[1]) : 1;
    const day = route ? Number(route[2] || 1) : 1;
    const week = weeks[number-1];
    const field=week.querySelector('[data-note="w'+number+'d'+day+'"]');
    if(field&&!field.value){try{field.value=localStorage.getItem('bramble-solo-note-'+field.dataset.note)||'';}catch{}}
    for (const item of weeks) item.hidden = item !== week;
    for (const panel of week.querySelectorAll('.day')) panel.hidden = Number(panel.dataset.day) !== day;
    for (const link of routes) {
      if (link.hash === '#week-'+number) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    for (const [index,link] of [...week.querySelectorAll('.day-tab')].entries()) {
      if (index+1 === day) link.setAttribute('aria-current','date');
      else link.removeAttribute('aria-current');
    }
    for (const [id,other] of [['previous',number-1],['following',number+1]]) {
      const link=document.getElementById(id); link.hidden=other<1||other>weeks.length;
      if (!link.hidden) link.href='#week-'+other;
    }
    if (previousHash && previousHash !== location.hash) {
      week.setAttribute('tabindex','-1'); week.focus({preventScroll:true});
      if (week.getBoundingClientRect().top<0 || week.getBoundingClientRect().top>innerHeight*.75) week.scrollIntoView({block:'start'});
    }
    previousHash=location.hash || '#week-1';
  }
  show(); addEventListener('hashchange',show);
})();

document.addEventListener('click',event=>{const launch=event.target.closest('a.launch');if(!launch)return;const entry=launch.closest('article.day');if(!entry)return;const key=entry.id.match(/^week-(\d+)-day-([1-5])$/);if(key){try{sessionStorage.setItem('bay-visit-day','#age-10-week-'+key[1]+'-day-'+key[2]);}catch{}}});
