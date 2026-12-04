(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const model = window.TideModel;
  const cases = window.TideTableCases;
  const bench = $('work');
  let age, week, fresh, c, s;
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, act, label, nextFocus) {
    const node = element('button', text);
    node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    node.onclick = () => {const message=act();paint(nextFocus?nextFocus():node.getAttribute('aria-label')||text);if(message)$('feedback').textContent=message;};
    return node;
  }
  function group(className, ...children) { const node = element('div', undefined, className); node.append(...children); return node; }
  const hint = text => element('p',text,'hint');
  const dataKey = (mode=fresh) => 'bay-tide-2-'+age+'-'+week+'-'+(mode?'fresh':'practice');
  const session=new Map();
  function read(mode=fresh) {
    if(session.has(dataKey(mode)))return session.get(dataKey(mode));
    try{return JSON.parse(localStorage.getItem(dataKey(mode)))||{};}catch{return {};}
  }
  function save(change) {
    const entry={...read(),...change};session.set(dataKey(),entry);
    try{localStorage.setItem(dataKey(),JSON.stringify(entry));return true;}catch{return false;}
  }
  function tableGraph(labels, values) {
    const wrap = group('graph'),scale=Math.max(1,...values.map(Math.abs)),signed=values.some(v=>v<0);
    if(signed)wrap.classList.add('signed');
    labels.forEach((label,i) => {
      const bar = element('i',undefined,'bar');
      bar.style.height = Math.max(3,Math.abs(values[i])*60/scale)+'px';
      if(values[i]<0)bar.classList.add('negative');
      wrap.append(group('',element('b',String(values[i])),signed?group('plot-axis',bar):bar,element('small',label)));
    });
    return wrap;
  }
  function route() {
    const floor=group('tiles'), pos=s.path.at(-1);
    for(let i=0;i<20;i++){
      const marker=i===pos?'●':i===c.via?'◆':i===c.end?'⚑':i===c.start?'⌂':s.path.includes(i)?'·':'';
      const name='Tile '+(i%5+1)+', '+(Math.floor(i/5)+1)+(i===c.via?', checkpoint':i===c.end?', destination':i===pos?', your marker':'');
      const tile=button(marker,()=>model.move(c,s,i)||'Moved to '+String.fromCharCode(65+i%5)+(Math.floor(i/5)+1)+'.',name);
      tile.className='tile'+(i===pos?' pawn':s.path.includes(i)?' visited':'');
      if(c.walls.includes(i)){tile.classList.add('wall');tile.textContent='×';tile.disabled=true;}
      tile.append(element('small',String.fromCharCode(65+i%5)+(Math.floor(i/5)+1)));
      tile.tabIndex=i===pos?0:-1;
      tile.onkeydown=e=>{
        const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key];
        if(dir===undefined)return;
        e.preventDefault();
        const reply=model.move(c,s,pos+dir);
        paint(); bench.querySelector('.pawn').focus(); $('feedback').textContent=reply||'Moved to '+bench.querySelector('.pawn small').textContent+'.';
      };
      floor.append(tile);
    }
    bench.append(hint('Click a neighbouring square or use the arrow keys. ● You   ◆ Stop   ⚑ Finish   × Closed'),floor,group('dock-controls',button('Step back',()=>{if(s.path.length>1)s.path.pop();}),element('span',(s.path.length-1)+' steps · '+((s.path.length-1)*c.unit)+' map units')));
  }
  function cards() {
    const deck=model.slips(c,fresh), tray=group('shelf'), bins=group('bins');
    deck.forEach((card,i)=>{
      const slip=button(card.word,()=>{s.active=i;},'Select '+card.word);
      slip.setAttribute('aria-pressed',s.active===i);slip.className='choice';tray.append(slip);
    });
    c.bins.forEach((name,i)=>{
      const rail=button('',()=>{const card=deck[s.active];s.piles[s.active]=i;const next=s.piles.indexOf(-1);if(next!==-1)s.active=next;
        return 'Filed “'+card.word+'” under '+name+'. '+(next>=0?'Next card: '+deck[next].word+'.':'All four are filed. Test your work.');},'Place selected card in '+name);
      rail.className='bin';rail.append(element('b',name));
      const filed=deck.filter((_,j)=>s.piles[j]===i);if(!filed.length)rail.append(element('span','Place selected card here'));
      filed.forEach(card=>rail.append(element('span','• '+card.word)));bins.append(rail);
    });
    bench.append(hint('Select a card, then the rail where it belongs. You can move a filed card.'),tray,bins);
  }
  function order() {
    const tray=group('shelf'),line=element('ol',undefined,'pipeline'),deck=fresh?[1,3,0,2]:[2,0,3,1];
    line.setAttribute('aria-label','Process in running order');
    const nextClip=()=>{const id=deck.find(id=>!s.sequence.includes(id));return id===undefined?'test':'Clip '+c.parts[id];};
    deck.filter(id=>!s.sequence.includes(id)).forEach(id=>tray.append(button(c.parts[id],()=>{
      s.sequence.push(id);return 'Stage '+s.sequence.length+' attached.';
    },'Clip '+c.parts[id],nextClip)));
    s.sequence.forEach((id,i)=>{
      const item=element('li');item.dataset.stage=i;
      const swap=dir=>{const next=i+dir;[s.sequence[i],s.sequence[next]]=[s.sequence[next],s.sequence[i]];return 'Moved “'+c.parts[id]+'” to stage '+(next+1)+'.';};
      const earlier=button('↑',()=>swap(-1),'Move earlier: '+c.parts[id],()=>i===1?'Move later: '+c.parts[id]:'Move earlier: '+c.parts[id]);
      const later=button('↓',()=>swap(1),'Move later: '+c.parts[id],()=>i===s.sequence.length-2?'Move earlier: '+c.parts[id]:'Move later: '+c.parts[id]);
      earlier.disabled=i===0;later.disabled=i===s.sequence.length-1;
      const remove=button('×',()=>{s.sequence.splice(i,1);return 'Returned “'+c.parts[id]+'” to the loose stages.';},'Unclip '+c.parts[id],()=>'Clip '+c.parts[id]);
      item.append(element('b',String(i+1)),element('span',c.parts[id]),group('stage-tools',earlier,later,remove));line.append(item);
    });
    if(!s.sequence.length)line.append(element('li','Your first stage goes here.','empty-stage'));
    const guide=hint(fresh?'Run the handover and watch where it stops. Use the arrows to move a stage earlier or later.':'Attach a loose stage. Use the arrows to change its place, then run the sequence.');
    guide.id='order-help';bench.append(guide,tray,line);
  }
  function supply() {
    const bins=group('bins');
    c.cost.forEach((cost,i)=>{const name='Batch '+(i?'B':'A'), count=s.counts[i], tokens=group('tokens');
      for(let n=0;n<Math.min(count,20);n++)tokens.append(element('i'));
      const minus=button('−',()=>{s.counts[i]--;},'Remove '+name),plus=button('+',()=>{s.counts[i]++;},'Add '+name);
      minus.disabled=count===0;plus.disabled=count>=99;
      bins.append(group('manifest',element('b',name),hint(c.load[i]+' '+c.unit+' per batch · '+cost+' '+(c.currency||'budget units')+'.'),group('dock-controls',minus,element('strong',String(count)),plus),tokens));
    });
    const fields=model.inspect(c,s,fresh).fields;
    bench.append(hint('Order at least '+c.target+' '+c.unit+' with a budget of '+c.limit+'.'),bins,tableGraph(['Delivered','Target'],[fields.Delivered,c.target]),hint('Budget used '+fields.Used+' of '+c.limit+' · Balance '+fields.Left+'.'));
  }
  function dial(label, options, key, after) {
    const box=group('dial'), id='dial-'+key, name=element('label',label), select=element('select');
    name.htmlFor=id;select.id=id;options.forEach(([value,text])=>select.add(new Option(text,String(value))));
    select.value=String(s[key]);
    select.onchange=()=>{s[key]=typeof s[key]==='boolean'?select.value==='true':Number(select.value);paint(id);if(after)after();};
    box.append(name,select);return box;
  }
  const days=[1,2,3].map(d=>[d,'Day '+d]);
  function cash() {
    bench.append(hint('Opening balance '+c.open+' credits. The '+c.bill+'-credit invoice falls on day '+c.due+'. Choose when money arrives and leaves.'),
      group('dials',dial('Receipt of '+c.income+' credits',days,'payday'),dial('Purchase of '+c.extra+' credits',days,'buyday')),
      tableGraph(['Day 1 close','Day 2 close','Day 3 close'],model.column(c,s)),hint('Red bars show a shortfall. Each closing balance must cover the day’s payments.'));
  }
  function rule() {
    const limits=[-2,-1,0,1,2].map(d=>[c.cut+d,String(c.cut+d)]);
    const outputs=group('numbers');
    c.values.forEach(v=>outputs.append(element('span',(v===null?'Missing':String(v))+' → '+model.flag(v,s.limit,s.inclusive,s.hold))));
    bench.append(hint('Specification: CHECK when '+c.label+' is '+(c.equals?'at or below ':'below ')+c.cut+'. HOLD a missing reading. CLEAR all others.'),
      group('dials',dial('Limit',limits,'limit'),dial('At the limit',[[true,'Check'],[false,'Clear']],'inclusive'),dial('Missing value',[[true,'Hold'],[false,'Clear']],'hold')),outputs);
  }
  const axisNames={
    'Label version':['Words','Words + arrow','Symbols'],'Reader group':['Group A','Group B','Group C'],'Release height':['Low','Middle','High'],'Surface':['Smooth','Cloth','Felt'],'Shade position':['Open','Half','Closed'],'Location':['Window','Wall','Shelter'],'Invitation layout':['First draft','Large type','Spaced type'],'Date':['January','February','March'],'Item':['Item A','Item B','Item C'],'Term in years':['1 year','2 years','3 years'],'Principal group':['100 credits','200 credits','400 credits'],'Shade setting':['Open','Half shaded','Fully shaded'],'Weather trace':['Mild','Warm','Hot'],'Control setting':['Always on','Timed','Sensor'],'Occupancy group':['Few','Some','Full'],'Controller':['Baseline','Timed','Responsive'],'Controller design':['Baseline','Timed','Responsive'],'Year type':['Dry','Typical','Wet'],'Season':['Spring','Summer','Autumn'],'Offer or difference':['Offer A','Offer B','A minus B'],'Batch size':['4 uses','8 uses','12 uses'],'Source setting':['Low','Middle','High'],'Fixed cost group':['24 credits','36 credits','48 credits'],'Contribution group':['2 credits','3 credits','4 credits'],'Contrast group':['Low','Medium','High'],'Weather group':['Mild','Warm','Hot']
  };
  function lab() {
    function values(axis){if(axis==='Sample size')return c.units==='marked tokens'?['8 tokens','16 tokens','32 tokens']:['10 draws','20 draws','40 draws'];return axisNames[axis]||[axis+' 1',axis+' 2',axis+' 3'];}
    const xs=values(c.x),ys=c.axisY||values(c.y),opts=arr=>arr.map((v,i)=>[i,v]);
    function record(x,y){
      s.x=x;s.y=y;s.readings.push({x,y,v:c.values[x][y]});
      return 'Recorded '+xs[x]+' / '+ys[y]+' · '+c.values[x][y]+' '+c.units+'.';
    }
    const sample=button('Take reading',()=>record(s.x,s.y));
    bench.append(hint(model.labBrief(c,fresh)),
      group('dials',dial(c.x,opts(xs),'x'),dial(c.y,opts(ys),'y')),group('dock-controls',sample,element('b','Meter: '+c.values[s.x][s.y]+' '+c.units)));
    const sheet=element('table',undefined,'sample-sheet'),top=element('tr'),head=element('thead'),body=element('tbody');
    sheet.append(element('caption','Tap a setting to take its reading · '+c.units));top.append(element('th',c.x+' / '+c.y));
    ys.forEach(label=>{const th=element('th',label);th.scope='col';top.append(th);});head.append(top);sheet.append(head,body);
    const recorded=new Set(s.readings.map(r=>r.x+','+r.y));
    xs.forEach((label,x)=>{
      const row=element('tr'),th=element('th',label);th.scope='row';row.append(th);
      ys.forEach((name,y)=>{
        const done=recorded.has(x+','+y),td=element('td'),measure=button(done?String(c.values[x][y]):'＋',()=>record(x,y),'Record '+label+' / '+name);
        measure.className=done?'recorded':'unrecorded';td.append(measure);row.append(td);
      });body.append(row);
    });bench.append(sheet);
  }
  function paint(focus) {
    bench.replaceChildren();({route,cards,order,supply,cash,rule,lab})[c.kind]();
    save({draft:s});
    $('result').replaceChildren();$('feedback').textContent='Make a change, then test your work.';
    if(focus){const target=Array.from(bench.querySelectorAll('select,button')).find(n=>!n.disabled&&(n.id===focus||n.getAttribute('aria-label')===focus||n.textContent===focus));
      if(target)target.focus({preventScroll:true});else if(focus==='test')$('test').focus();else if(c.kind==='route')bench.querySelector('.pawn').focus({preventScroll:true});}
  }
  function history() {
    const data=read();$('history').replaceChildren();
    (data.trials||[]).slice(-4).reverse().forEach(t=>$('history').append(element('li',(t.passed?'Passed':'Revision')+' · '+Object.entries(t.fields).map(([k,v])=>k+' '+v).join(' · '))));
    $('memory').textContent=(data.trials||[]).length+' recorded trials on this device.';
  }

  function independentCase(){
    const fields={
      route:["Simulated dispatcher","Visit the checkpoint before the finish while respecting closed cells.","The dispatcher asks how to verify the journey without looking at the map.","Give two coordinates, your step count and distance. Retrace them yourself as the recipient.","A valid explanation names the checkpoint and ending and calculates distance as steps × "+c.unit+" map units."],
      order:["Simulated handover desk","Make the sequence runnable by someone reading it in order.","The desk asks what evidence disappears when two dependent stages swap.","Run one ordering, swap two stages and cite the first change in its receipt. Write or speak both sides of the exchange.","Trace the first blocked stage and the prerequisite it lacked. The successful sequence begins with “"+(c.parts?.[0]||"the first prerequisite")+"”."],
      cards:["Simulated editor","Use the evidence on the cards to justify your filing decision.","The editor objects that a repeated assertion might be mistaken for a second observation.","Choose a doubtful card, defend its placement and write one fair objection using the actual wording.","Example form: quote one short phrase, explain which rail criterion it satisfies, then say what additional evidence could change the placement."],
      supply:["Simulated buyer","Supply at least "+c.target+" "+c.unit+" while keeping the order within "+c.limit+" budget units.","The buyer asks how an order can look affordable yet leave the job unfinished.","Compare two orders. Show delivered units, spending and one deliberately rejected option.","A defensible order shows both the delivered quantity and the remaining budget. One positive balance alone does not establish delivery."],
      cash:["Simulated treasurer","Keep every day’s closing balance at or above zero.","The treasurer objects that a positive end balance may hide a missed payment before payday.","Compare two schedules, find their lowest daily balance and defend your timing decision.","Compare the three daily balances. Name the earliest negative balance if one occurs and move a receipt or optional expense to test its effect."],
      rule:["Simulated test editor","Check each supplied input against its contract, including the boundary and missing value.","The test editor asks whether a rule that works on a normal value can fail at the boundary.","Predict a borderline case, run the model and record the first disagreement. Change a setting and replay the same input.","A sound report gives input, expected state, observed state and the rule setting that changed the result."],
      lab:["Simulated investigation desk","Keep a fair comparison and preserve all readings required by the case.","The investigator challenges a conclusion reached after changing two conditions together.","Run the comparison yourself. Name the variable you held fixed, then cite the two readings that changed your view.","A worked explanation names the controlled condition, includes the measured units and distinguishes a recorded difference from its proposed cause."]
    };
    const card=fields[c.kind].slice();
    if(age===11&&[6,7].includes(week)){card[2]="Simulated library visit. Visitor: “I had to go back to find the return box.” Desk log: two wrong turns among six routes.";card[3]="Write a neutral follow-up question. Answer using the visitor or desk record, label which one you used and mark what remains unknown.";}
    if(age===12&&week===32){card[2]="Fictional grower: “Five units early keeps the crop watered.” Fictional fishing crew: “Three units late keeps the channel flowing.” The weekly supply is "+(fresh?"seven":"eight")+" units.";card[3]="Write or record the clarifying question in your additional language. Supply both replies from this case, propose an early/late split and check it against the total.";card[4]=fresh?"Five early and two late leaves the crew one short. Four early and three late leaves the grower one short. State who bears the shortfall.":"Five early and three late uses all eight units and meets both statements. Try another split and identify the unmet claim.";}
    if(age===13&&week===24){card[2]="Fictional listener: “I see two bicycles. What shows that their owners were late?”";card[3]="Write or record a revised caption. Quote the visible detail, identify the separate interpretation and check your ending against the listener’s objection.";}
    return card;
  }
  function soloView(){
    const [who,contract,objection,task,example]=independentCase();
    $('solo-contract').textContent=who+" · "+c.title+". "+contract;
    $('solo-objection').textContent=objection;$('solo-task').textContent=task+" Feedback from a real person is optional.";
    $('solo-decision').value=read().selfReview||"";$('solo-model').open=false;
    $('solo-example').textContent=example;$('solo-transfer').textContent=fresh?"Return to original trial":"Open the changed trial";
    $('solo-record').href="../curriculum/evidence-studio.html#age-"+age+"-week-"+week;
    const prior=read(false).trials?.find(t=>t.testedAt),current=read(true).trials?.at(-1);
    if(prior?.testedAt&&current?.testedAt&&Date.parse(current.testedAt)>Date.parse(prior.testedAt)&&new Date(current.testedAt).toDateString()!==new Date(prior.testedAt).toDateString()){
      $('solo-time').textContent="A later-day changed-case run was recorded. Compare its evidence with the first run in your portfolio.";
    }else $('solo-time').textContent="Return on a later day and run the changed trial before reading your earlier note. A change tried today is same-day practice.";
  }
  function begin(mode,reset=false) {
    fresh=mode;c=model.variant(cases[age][week-1],fresh);s=model.restore(c,fresh,reset?null:read().draft);
    const actions=$('test').parentElement,topControls=c.kind==='order'&&fresh;
    if(topControls)bench.before(actions,$('feedback'),$('result'));else bench.after(actions,$('feedback'),$('result'));
    actions.classList.toggle('console-top',topControls);
    $('practice').setAttribute('aria-pressed',!fresh);$('fresh').setAttribute('aria-pressed',fresh);
    $('title').textContent=c.title;$('goal').textContent=c.goal;$('instruction').textContent='Play independently. The field brief supplies a fictional recipient and an objection you can answer yourself.';
    $('test').textContent=c.kind==='order'?'Run the sequence →':c.kind==='lab'?'Check my observations →':'Test my work →';
    $('counter').textContent='Ages '+age+'–'+(age+1)+' · Week '+week+' / 34';$('note').value=read().note||'';history();paint();soloView();
    const previous=read().trials?.at(-1);
    if(!reset&&previous&&JSON.stringify(previous.settings)===JSON.stringify(s))showOutcome(model.inspect(c,s,fresh));
  }
  function navigate() {
    const m=/^#age-(11|12|13)-week-([1-9]|[12]\d|3[0-4])(-fresh)?$/.exec(location.hash);
    age=m?+m[1]:11;week=m?+m[2]:1;$('age').value=age;$('week').replaceChildren();
    cases[age].forEach((item,i)=>$('week').add(new Option((i+1)+' · '+item.title,i+1)));$('week').value=week;
    $('map').href='../curriculum/levels-older.html#age-'+age+'-week-'+week;
    $('next').href=week<34?'#age-'+age+'-week-'+(week+1):age<13?'#age-'+(age+1)+'-week-1':'capstone-lab.html#age-14-week-1';begin(!!m?.[3]);
  }
  $('age').onchange=()=>location.hash='age-'+$('age').value+'-week-1';
  $('week').onchange=()=>location.hash='age-'+age+'-week-'+$('week').value;
  function mode(value){if(fresh!==value){window.history.pushState(null,'','#age-'+age+'-week-'+week+(value?'-fresh':''));begin(value);}}
  $('practice').onclick=()=>mode(false);$('fresh').onclick=()=>mode(true);$('reset').onclick=()=>begin(fresh,true);
  function showOutcome(r){
    $('feedback').textContent=(r.passed?'Trial passed. ':'Revise and try again. ')+r.note;
    if(c.kind==='order'){
      const complete=r.fields['Steps completed'];bench.querySelectorAll('[data-stage]').forEach((node,i)=>{node.dataset.outcome=i<complete?'done':i===complete?'stopped':'waiting';});
      if(r.passed)$('order-help').textContent='All four stages ran. Move one earlier to test which steps depend on it.';
    }
    $('result').replaceChildren(...Object.entries(r.fields).map(([k,v])=>element('span',k+' '+v)));
  }
  $('solo-decision').oninput=()=>save({selfReview:$('solo-decision').value});
  $('solo-transfer').onclick=()=>mode(!fresh);
  $('test').onclick=()=>{const r=model.inspect(c,s,fresh);showOutcome(r);
    const trials=read().trials||[];trials.push({...r,testedAt:new Date().toISOString(),settings:structuredClone(s)});const saved=save({trials:trials.slice(-20)});history();soloView();if(!saved)$('memory').textContent='Device storage is unavailable. Download this trial to keep it.';};
  $('note').oninput=()=>save({note:$('note').value});
  $('download').onclick=()=>{const data={age,week,title:c.title,mode:fresh?'fresh':'practice',recipientSource:'Simulated field case',recipientRequirements:independentCase(),earlierPracticeTrials:read(false).trials||[],...read(),note:$('note').value,current:{...model.inspect(c,s,fresh),settings:s}};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=element('a');a.href=url;a.download='tide-table-age-'+age+'-week-'+week+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);};
  window.addEventListener('hashchange',navigate);navigate();
})();
