(() => {
  const $=id=>document.getElementById(id);
  const years=window.SchoolCalendar, subjects=window.SchoolAvailability||{};
  const profiles=[
    ['Story makers','Play with sounds and picture stories. Count real things, build a shelter and tell someone how it works.'],
    ['The planning crew','Give instructions a friend can follow. Share shapes fairly, draw a map and revise a plan.'],
    ['Island investigators','Compare a prediction with something you can see. Make a field guide and show which clue changed your mind.'],
    ['The measuring crew','Use scales, diagrams, rhythms and repeat tests to make something another person can use.'],
    ['The testing workshop','Price a model order, investigate a system and improve a design after someone tries it.'],
    ['The founding crew','Run the harbour council, build for a customer and repair a rover. Five school days accompany every mission.'],
    ['Design for someone else','Map an accessible library, build a museum exhibit and spend a town budget on the people it must serve.'],
    ['The systems studio','Compare offers, control a model room and test a river decision against a dry year.'],
    ['The product studio','Find where two offers cross, investigate waves and run a fair test of a sign classifier.'],
    ['The prototype lab','Test a public claim, explain uncertainty in an investigation and defend your prototype to its users.'],
    ['The decisions lab','Examine a system under pressure. Use evidence to choose between explanations and account for risk.'],
    ['Independent investigation','Choose a field, set a brief, gather original or supplied evidence and lead a review of the result.'],
    ['The capstone year','Carry an investigation, commissioned design or independent venture from a proposal to a written or spoken defence.']
  ];
  const names=['Monday','Tuesday','Wednesday','Thursday','Friday'];
  function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
  function anchor(text,url){const a=el('a',text);a.href=url;return a;}
  function route(age,w,d=1){return '#age-'+age+'-week-'+w+'-day-'+d;}
  function studio(a,w){if(a===10)return (w<=12?'council':w<=23?'workshop':'robot-yard')+'.html#week-'+w;return (a<10?'little-islands':a<14?'tide-table':'capstone-lab')+'.html#age-'+a+'-week-'+w;}
  const movement=['Make a three-move signal. Look away and repeat it.','Trace a route with your hand or feet, turn the map, then retrace it.','Tap or draw a four-beat rhythm. Move the pause and try it again.','Show a change in the model with a movement, sound or sketch.','Repeat one movement or sound from memory. Compare your two versions.'];
  function dayView(a,w,d,c){
    const wrap=$('daily');wrap.replaceChildren();
    const titles=['Look and predict','Run one test','Change one thing','Try the visitor’s point of view','Do it again from memory'];
    const directions=a<=7?[
      'Look or listen. Point to what you think will happen.','Move one piece. Watch or listen for what changes.','Try a different move. See what stays the same.','Open the pretend visitor below, ask for a clue and try a change.','Look away from the first example. Try the new round. Draw or tell yourself what helped.'
    ]:[
      'Predict one result before touching the controls. Save a sketch or a sentence if you like.','Run the first trial. Find the mark, count or reading that settles your prediction.','Change one input, run again and compare both results. Explain the first place they differ.','Try the fictional visitor below. Test one response, inspect its consequence and revise it.','Use the new case or a different input without the example. Explain what still works and record one limit.'
    ];
    const h=el('h3',titles[d-1]),step=el('p',directions[d-1]);
    wrap.append(h,step,window.SoloStation.talkButton(()=>[c.goal,directions[d-1]].join('. ')));
    const help=el('details');help.className='fieldHint';const summary=el('summary','Show me a starting clue');help.append(summary,el('p',c.clue));wrap.append(help);
    if(a===10){const log=anchor('Open '+names[d-1]+' in the full crew logbook →','year.html#week-'+w+'-day-'+d);wrap.append(log);}
    const move=el('p');move.append(el('b','Movement break. '),document.createTextNode(movement[d-1]));wrap.append(move);
    if(a!==10&&window.schoolDailyPractice)wrap.append(window.schoolDailyPractice(a,w,d));
    if(a!==10){const resources=el('nav');resources.className='resources';for(const [strand,label] of [['maths','Extended maths studio'],['reading','Extended reading studio']]){if(subjects[strand]?.[a]?.includes(w))resources.append(anchor(label,'../'+strand+'/age-'+a+'/week-'+w+'.html'));}wrap.append(resources);}
    wrap.append(window.SoloStation.render(a,w,d,c));
  }
  function draw(){
    const match=/^#age-(\d+)(?:-week-(\d+)(?:-day-([1-5]))?)?$/.exec(location.hash);
    const a=match&&years[+match[1]]?+match[1]:10,w=Math.max(1,Math.min(34,Number(match?.[2])||1)),d=+(match?.[3]||1),row=window.SoloBriefs[a][w-1];
    document.querySelector('.hero').style.setProperty('--year-art',"url('../art/"+(a<=6?'story-cove':a<=9?'bramble-bay':a===10?'robot-yard-scene':a<=13?'tidal-observatory':'design-dock')+".jpg')");
    $('ages').replaceChildren();for(let i=5;i<=17;i++){const tab=anchor(i+'–'+(i+1),route(i,1));tab.setAttribute('aria-label','Ages '+i+' to '+(i+1));if(a===i)tab.setAttribute('aria-current','true');$('ages').append(tab);}
    $('week').replaceChildren(...Array.from({length:34},(_,i)=>new Option(String(i+1),String(i+1))));$('week').value=w;$('week').onchange=()=>location.hash=route(a,+$('week').value);
    for(const [id,delta] of [['prev',-1],['next',1]]){const b=$(id);b.disabled=w+delta<1||w+delta>34;b.onclick=()=>location.hash=route(a,w+delta);}
    $('ageTitle').textContent='Ages '+a+'–'+(a+1);$('yearTitle').textContent=profiles[a-5][0];$('yearDesc').textContent=profiles[a-5][1];
    $('outline').href='../curriculum/levels-'+(a<11?'younger':'older')+'.html#age-'+a+(a<11?'-w':'-week-')+w;
    $('skills').href='../curriculum/skills.html#age-'+a;$('evidence').href='../curriculum/evidence-studio.html#age-'+a+'-week-'+w;
    $('job').textContent=row.title;$('assignment').textContent=row.goal;const resume=window.SoloStation.resume();$('resume').hidden=!resume;if(resume)$('resume').href=resume;$('play').href=studio(a,w);$('play').onclick=()=>{try{sessionStorage.setItem('bay-visit-day',route(a,w,d));}catch{}};$('fullDay').hidden=a!==10;$('fullDay').href='year.html#week-'+w+'-day-'+d;
    $('days').replaceChildren();names.forEach((n,i)=>{const link=anchor(n,route(a,w,i+1));if(d===i+1)link.setAttribute('aria-current','true');$('days').append(link);});dayView(a,w,d,row);
  }
  window.addEventListener('hashchange',draw);draw();
})();
