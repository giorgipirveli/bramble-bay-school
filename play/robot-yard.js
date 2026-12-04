'use strict';
const directions = {N:[0,-1], E:[1,0], S:[0,1], W:[-1,0]};
const names = {N:'↑ Up',E:'→ Right',S:'↓ Down',W:'← Left',READ:'Read sensor',DROP:'Drop model',RAIN:'Send rain',MATTER:'Tag matter',ENERGY:'Tag energy',STRICT:'If below',INCLUSIVE:'If below or equal',TEST:'Test rule',OVER:'Set reading to 55',REPORT:'Report register',CLASS:'Classify',FLAG:'Flag mismatch',CONFIRM:'Claim measured',HOLD:'Hold claim',SET:'Set new cutoff',OLD:'Use old cutoff',SEND:'Send handoff'};
// Every object is drawn in local coordinates so the working field scales offline.
function paintPart(canvas,kind){
  const c=canvas.getContext('2d'),ink='#363a36',cream='#ffe3a0',wood='#ae764a',dark='#405753',mint='#b9dabe',light='#e9d7b3';
  c.clearRect(0,0,120,90);c.lineJoin='round';c.lineCap='round';
  function poly(points,fill,stroke=ink,width=2){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function rect(x,y,w,h,r,fill,edge=ink){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke();}
  }
  function oval(x,y,rx,ry,fill,edge=null){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke();}
  }
  function line(points,color=ink,width=2){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  oval(61,72,43,7,'#28392f33');
  if(kind==='rover'){
    line([[78,35],[83,10]],ink,3);oval(84,8,5,5,'#df6244',ink);
    for(const x of [31,72]){rect(x,48,18,23,6,'#263e42');for(let y=53;y<68;y+=5)line([[x+3,y],[x+14,y]],'#758381',2);}
    poly([[28,43],[43,29],[84,33],[97,47],[86,62],[36,57]],'#c46c38');
    poly([[28,43],[71,47],[84,33],[43,29]],'#ffd18a');
    poly([[28,43],[71,47],[70,65],[30,59]],'#f4a04b');
    rect(35,45,31,13,5,'#334952');oval(43,50,3,3,'#b4f5e6');oval(58,51,3,3,'#b4f5e6');
    poly([[71,47],[96,40],[96,54],[70,65]],'#cb743c');
    oval(84,61,10,11,'#293c42',ink);oval(84,61,5,6,'#9db3a6',ink);
    oval(35,62,8,9,'#293c42',ink);oval(35,62,3.5,4.5,'#a7bca9',ink);
    rect(48,27,25,9,4,'#ffdf9e');line([[51,30],[66,31]],'#a27644',2);return;
  }
  if(kind==='crate'){
    poly([[27,39],[49,24],[88,32],[66,47]],'#e0b478');
    poly([[27,39],[66,47],[66,74],[27,63]],'#ae754b');
    poly([[66,47],[88,32],[88,60],[66,74]],'#815c44');
    line([[33,45],[60,65]],cream,4);line([[33,60],[60,49]],'#d3a268',3);
    line([[72,62],[83,42]],'#c79660',3);line([[39,33],[75,39]],wood,2);return;
  }
  if(['raw','test','claim'].includes(kind)){
    poly([[25,66],[46,55],[89,58],[75,70],[38,74]],'#7a9283');rect(45,24,33,39,3,'#707d6c');
    poly([[40,24],[46,19],[83,22],[78,28]],cream);poly([[77,26],[83,22],[82,58],[77,63]],wood);
    rect(39,25,38,34,4,'#d4a46b');rect(44,29,28,16,3,mint);
    if(kind==='raw'){oval(57,41,9,8,'#dbe6c7',ink);line([[57,41],[62,35]],'#b44034',2.5);}
    else if(kind==='test'){line([[47,39],[52,39],[55,34],[59,41],[62,35],[69,35]],'#3b7367',2);}
    else{line([[48,33],[65,33]],dark);line([[48,38],[60,38]],dark);}
    for(const x of [46,54,64])oval(x,51,2.3,2.3,x===64?'#c65538':cream,ink);
    line([[72,55],[82,64],[87,59]],dark,2);return;
  }
  if(kind==='clock'||kind==='sun'){
    poly([[29,65],[54,53],[86,60],[62,72]],wood);
    line([[58,57],[58,33]],dark,5);oval(58,31,18,17,'#f3c76a',ink);
    if(kind==='clock'){line([[58,21],[58,32],[68,35]],ink,2.5);for(const x of [46,70])oval(x,31,1.5,1.5,ink);}
    else{for(let i=0;i<8;i++){const a=i*Math.PI/4;line([[58+Math.cos(a)*19,31+Math.sin(a)*19],[58+Math.cos(a)*24,31+Math.sin(a)*24]],'#ce8946',3);}}return;
  }
  if(kind==='drop'){
    poly([[28,65],[47,54],[88,62],[69,74]],wood);line([[40,62],[40,20],[75,20]],dark,5);
    line([[43,57],[43,33],[57,20]],cream,2);line([[72,22],[72,43]],ink,1.5);oval(72,48,6,7,'#cf7446',ink);return;
  }
  if(['hard','soil','class'].includes(kind)){
    poly([[26,47],[49,34],[91,46],[67,62]],'#a58157');poly([[26,47],[67,62],[67,71],[26,55]],'#be9063');poly([[67,62],[91,46],[91,56],[67,71]],wood);
    for(const [x,y] of [[42,46],[57,43],[61,53],[74,48]]){
      if(kind==='hard'){poly([[x-5,y],[x,y-3],[x+5,y],[x,y+3]],'#9eaaa0');}
      else{line([[x,y],[x,y-12]],'#48634b',2);oval(x-3,y-9,4,2.5,'#76a470');oval(x+3,y-13,4,2.5,'#a1b775');}
    }return;
  }
  if(kind==='air'||kind==='water'){
    rect(37,30,44,36,7,kind==='water'?'#78a99d':'#b6b4a2');oval(59,30,21,5,cream,ink);
    if(kind==='air'){for(let i=0;i<4;i++)line([[46,39+i*5],[72,39+i*5]],dark,2);}
    else{rect(62,38,7,18,2,'#d9e5c4');line([[65,49],[65,53]],'#3b726f',3);}
    return;
  }
  if(kind==='paper'||kind==='send'){
    rect(29,49,59,15,3,wood);
    for(let i=0;i<(kind==='paper'?4:1);i++)poly([[33,45-i*4],[54,34-i*4],[85,41-i*4],[67,53-i*4]],i%2?'#f6d6a0':light);
    if(kind==='send'){line([[34,44],[58,45],[83,41]],wood,2);rect(73,20,3,15,1,wood);poly([[75,19],[88,23],[75,27]],'#cd6950');}
  }
}
function point(at,id,label,type,data={}){return {at,id,label,type,...data};}
function scene(start,walls,points,extra={}){return {start,walls:walls.split(' '),points,...extra};}
const missions = [
 {week:24,title:'Catch a shadow',kind:'sky',ops:['READ'],brief:'Drive to the sun post and take three readings without moving the sensor. Build the day’s shadow record.',science:'Each read advances the model clock. The lengths are recorded observations at this post.',hint:'Up moves one row toward 1. A Read sensor block can appear more than once on your strip.',reflect:'At which time was the shadow shortest? Use two measurements to explain why three readings cannot tell you every later length.',
 scenes:[scene('A3','B2 D3',[point('C3','post','Sun post','clock',{values:[94,47,65],times:['09:00','12:00','15:00']})]),scene('E4','D4 C2',[point('B2','post','East post','clock',{values:[82,39,57],times:['09:30','12:30','15:30']})])]},
 {week:25,title:'Two drop towers',kind:'gravity',ops:['DROP'],brief:'Drive between two model towers. Release a marker at each and compare the modelled landing times.',science:'Both simulated markers fall from rest under the same gravity, with air resistance omitted. Each field step represents one metre on the yard plan.',hint:'Inspect both tower tiles for mass and height. Drop model runs a calculation at the tower where Rover stands.',reflect:'Which change affected the modelled time? Which features of a real paper drop did this model leave out?',
 scenes:[scene('A4','B3 D2',[point('B4','a','Tower A','drop',{height:2,mass:10}),point('E3','b','Tower B','drop',{height:2,mass:30})]),scene('E1','C1 B3',[point('D2','a','High dock','drop',{height:3,mass:20}),point('A3','b','Low dock','drop',{height:1,mass:20})])]},
 {week:26,title:'Rain on the quay',kind:'water',ops:['RAIN'],brief:'Send the same virtual rain shower onto two surfaces. Track how much goes into the ground and how much flows away.',science:'The game assigns an infiltration fraction to each surface. Every water token must end up in infiltration or runoff.',hint:'The shower size is fixed for both surfaces. Inspect a surface for its rule, predict two amounts, then send rain.',reflect:'How much water moved across each surface? Give a reason these model proportions might differ on a real day.',
 scenes:[scene('A3','B2 C3',[point('B3','a','Stone quay','hard',{share:[0,1]}),point('D2','b','Garden soil','soil',{share:[2,3]})],{tokens:6}),scene('D4','C4 B2',[point('E2','a','Packed path','hard',{share:[1,3]}),point('A3','b','Rain bed','soil',{share:[2,3]})],{tokens:9})]},
 {week:27,title:'What feeds a leaf?',kind:'garden',ops:['MATTER','ENERGY'],brief:'Visit each garden input and tag what it supplies to a growing plant. Each label goes into the keeper’s diagram.',science:'Air supplies carbon dioxide and roots take in water. Sunlight supplies energy for the plant’s work.',hint:'Move onto an input before tagging it. If the keeper disputes a label, select that block and replace it.',reflect:'Explain where some material in a new leaf came from. What did light contribute?',
 scenes:[scene('A4','C3 D3',[point('A2','air','Air','air',{tag:'MATTER'}),point('C2','water','Water','water',{tag:'MATTER'}),point('E2','sun','Sunlight','sun',{tag:'ENERGY'})]),scene('D1','B1 C3',[point('E3','water','Rain tank','water',{tag:'MATTER'}),point('C2','sun','Skylight','sun',{tag:'ENERGY'}),point('A3','air','Air vent','air',{tag:'MATTER'})])]},
 {week:28,title:'The cutoff contract',kind:'spec',ops:['STRICT','INCLUSIVE','TEST'],brief:'Write a rule for the monitor. Its lamp should say CHECK below the cutoff and OK at the cutoff or above. Run all three boundary cases.',science:'A specification can be tested by choosing a value below, equal to and above the cutoff.',hint:'Rover arrives with a “below or equal” rule. Try the test rig before and after your change.',reflect:'Which single input distinguishes the two comparison blocks? Explain with your trace.',
 scenes:[scene('A4','B3 B2',[point('D3','rig','Test rig','test')],{cutoff:60}),scene('E4','C4 D2',[point('B2','rig','Spare rig','test')],{cutoff:45})]},
 {week:29,title:'The misplaced reading',kind:'trace',ops:['READ','OVER','REPORT'],brief:'Record one true reading from each bench and report the alert that goes with it. A register can hold the wrong value.',science:'The register stores the last value read. The tool marked Set reading to 55 overwrites it. The cutoff is 55 demo units.',hint:'Read and report while at the same station. Try the old overwrite instruction and inspect the raw and stored numbers.',reflect:'Show a raw value, a stored value and an alert. How would someone trace a wrong output to the exact instruction?',
 scenes:[scene('A3','B2 D3',[point('B3','a','Bench A','raw',{value:47}),point('D2','b','Bench B','raw',{value:67})],{cutoff:55}),scene('E2','D3 C2',[point('D2','a','Window','raw',{value:55}),point('B3','b','Shade','raw',{value:34})],{cutoff:55})]},
 {week:30,title:'Catch a classifier mistake',kind:'classifier',ops:['CLASS','FLAG'],brief:'Run the fixed classifier on both held-out trays. Compare its labels with the caretaker’s observations and flag a disagreement.',science:'The supplied classifier calls a reading under 50 “dry”. Its training examples came from another bench. The caretaker provides a separate comparison label.',hint:'Classify both trays. On a mismatched tray, add Flag mismatch after Classify. Flagging every tray creates a false report.',reflect:'Which held-out example exposed a mistake? Give the number correct out of the number tested and one limit of that result.',
 scenes:[scene('A4','B3 C2',[point('A2','a','Tray A','class',{value:42,truth:'dry'}),point('D3','b','Tray B','class',{value:46,truth:'damp'})]),scene('E3','C3 D2',[point('D3','a','Tray C','class',{value:55,truth:'dry'}),point('A2','b','Tray D','class',{value:62,truth:'damp'})])]},
 {week:31,title:'Repeat the boundary trial',kind:'repeat',ops:['STRICT','INCLUSIVE','TEST'],brief:'Run the same three boundary tests twice at each of two rigs. Give the next operator a repeatable record of all twelve comparisons.',science:'Two rigs receive identical case values in a different order. Repeating isolates the behavior of the rule.',hint:'Use If below. A single Test rule block runs three cases. Repeat it at each rig.',reflect:'Find two results for the equality case from different runs. What evidence suggests that the rule behaved consistently?',
 scenes:[scene('A4','D3 C2',[point('B3','a','Rig A','test'),point('E2','b','Rig B','test',{reverse:true})],{cutoff:55}),scene('E1','C1 B3',[point('D2','a','Rig C','test'),point('A3','b','Rig D','test',{reverse:true})],{cutoff:70})]},
 {week:32,title:'How far does evidence reach?',kind:'limits',ops:['READ','CONFIRM','HOLD'],brief:'Read two bench records. Mark what the evidence supports for that exact place and time, then hold a claim that needs a new test.',science:'A reading from another bench or an old time cannot establish the present reading here.',hint:'Read the source on a bench first. Claim measured accepts a matched record. Hold claim requests more evidence.',reflect:'Write one narrow claim alongside the measurement that supports it. What missing observation would let you say more?',
 scenes:[scene('A2','C2 D3',[point('B2','a','Bench A','claim',{record:'A at 09:00 measured 48. Asked about A at 09:00.',valid:true}),point('D4','b','Bench B','claim',{record:'Only A at 09:00 measured 48. Asked about B at 09:00.',valid:false})]),scene('E4','D2 C3',[point('D3','a','Noon tray','claim',{record:'Window at 09:00 measured 52. Asked about the window at noon.',valid:false}),point('B2','b','Shade tray','claim',{record:'Shade at noon measured 61. Asked about shade at noon.',valid:true})])]},
 {week:33,title:'The paper shelf',kind:'paper',ops:['SET','OLD','STRICT','INCLUSIVE','TEST'],brief:'Repurpose the plant monitor for an art-room stock shelf. Use the new count cutoff, then test when to show REFILL or READY.',science:'The input is a count of paper packs. Reuse the boundary-testing method and replace the plant units and cutoff.',hint:'Set new cutoff before testing. If below or equal will mistakenly request a refill at exactly the agreed count.',reflect:'What transferred from the plant monitor, and what had to change for a paper count?',
 scenes:[scene('A3','B2 D3',[point('D2','a','Paper shelf','paper')],{cutoff:8}),scene('E2','C2 B3',[point('A3','a','Card store','paper')],{cutoff:12})]},
 {week:34,title:'Handoff at the greenhouse',kind:'defend',ops:['STRICT','INCLUSIVE','TEST','SEND'],brief:'Show a caretaker the old boundary failure, retest your repair on the same rig, and drive to the handoff desk with both traces.',science:'The exhibition needs a reproducible failure, a passing revision, the tested input range and an honest claim.',hint:'At the rig, test If below or equal, then test If below. At the desk, send the record. Keep both demonstrations in one program.',reflect:'Which block did you change, what result changed, and what remains untested? Put your answer in the downloaded notebook.',
 scenes:[scene('A4','C3 D2',[point('B3','rig','Monitor','test'),point('E3','desk','Handoff','send')],{cutoff:55}),scene('E4','C3 B2',[point('D3','rig','New rig','test'),point('A2','desk','Keeper','send')],{cutoff:64})]}
];function xy(at){return [at.charCodeAt(0)-65,Number(at[1])-1];}
function square(x,y){return String.fromCharCode(65+x)+(y+1);}
function startState(m,s){return {at:s.start,moves:0,variable:null,origin:null,mode:'inclusive',cut:m.kind==='paper'?55:(s.cutoff??null),counts:{},checked:[],seen:{},mismatches:[],flagged:[],hadWrong:false,repaired:false,sent:false,failed:false,steps:[],trail:[s.start],cursor:0};}
function goodOnce(arr,value){if(!arr.includes(value))arr.push(value);}
function classified(value,cutoff,strict,labels){
  return (strict?value<cutoff:value<=cutoff)?labels[0]:labels[1];
}
function act(m,s,state,op) {
  const station=s.points.find(p=>p.at===state.at);
  if(directions[op]){
    const [x,y]=xy(state.at),[dx,dy]=directions[op],fx=x+dx,fy=y+dy,at=square(fx,fy);
    if(fx<0||fy<0||fx>4||fy>3||s.walls.includes(at)){state.failed=true;return 'Blocked going '+names[op].slice(2)+' from '+state.at+'. Change this move or go around the crate.';}
    state.at=at;state.moves++;state.trail.push(at);return 'Moved to '+at+'.';
  }
  if(op==='STRICT'||op==='INCLUSIVE'){state.mode=op==='STRICT'?'strict':'inclusive';return 'Rule set to '+(op==='STRICT'?'below (<)':'below or equal (≤)')+'.';}
  if(op==='SET'||op==='OLD'){state.cut=op==='SET'?s.cutoff:55;return 'Count cutoff set to '+state.cut+' packs.';}
  if(op==='OVER'){state.variable=55;return 'Register overwritten with 55.';}
  if(!station){state.failed=true;return 'This tile has no station. Move to a labeled tile before using '+names[op]+'.';}
  const id=station.id;
  const fail=why=>{state.failed=true;return why;};
  if(m.kind==='sky'&&op==='READ'){
    const n=state.counts[id]||0,look=n%station.values.length;state.counts[id]=n+1;
    return station.times[look]+' at '+station.label+': '+station.values[look]+' cm. Observation '+(n+1)+'.';
  }
  if(m.kind==='gravity'&&op==='DROP'){
    goodOnce(state.checked,id);const t=Math.sqrt(2*station.height/9.8).toFixed(2);
    return station.label+': '+station.mass+' g released from '+station.height+' m. Modelled time '+t+' s. Rover travelled '+state.moves+' model metres so far.';
  }
  if(m.kind==='water'&&op==='RAIN'){
    goodOnce(state.checked,id);const inSoil=s.tokens*station.share[0]/station.share[1];
    return station.label+': '+s.tokens+' rain tokens = '+inSoil+' entering the surface + '+(s.tokens-inSoil)+' moving over it.';
  }
  if(m.kind==='garden'&&(op==='MATTER'||op==='ENERGY')){
    if(op!==station.tag)return fail(station.label+' was tagged '+op.toLowerCase()+'. The input supplies '+station.tag.toLowerCase()+'. Revise this block.');
    goodOnce(state.checked,id);return station.label+' tagged as '+op.toLowerCase()+'.';
  }
  if(m.kind==='trace'&&op==='READ'){state.variable=station.value;state.origin=id;return station.label+' raw '+station.value+' → register '+state.variable+'.';}
  if(m.kind==='trace'&&op==='REPORT'){
    if(state.origin!==id)return fail('Read this station first. The register belongs to a different source or is empty.');
    const output=classified(state.variable,s.cutoff,true,['CHECK','OK']);
    if(state.variable!==station.value)return fail('Raw '+station.value+', register '+state.variable+', output '+output+'. The stored reading changed before reporting.');
    goodOnce(state.checked,id);return station.label+' raw '+station.value+', register '+state.variable+', cutoff '+s.cutoff+' → '+output+'.';
  }
  if(m.kind==='classifier'&&op==='CLASS'){
    const guess=station.value<50?'dry':'damp';state.seen[id]=guess;
    if(guess!==station.truth)goodOnce(state.mismatches,id);
    return station.label+' input '+station.value+', classifier '+guess+', caretaker '+station.truth+' → '+(guess===station.truth?'match.':'mismatch.');
  }
  if(m.kind==='classifier'&&op==='FLAG'){
    if(!state.seen[id])return fail('Classify this held-out example before flagging it.');
    if(!state.mismatches.includes(id))return fail('The two labels agree here. A mismatch flag would be misleading.');
    goodOnce(state.flagged,id);return 'Filed the mismatch from '+station.label+'.';
  }
  if(m.kind==='limits'&&op==='READ'){state.seen[id]=true;return station.record;}
  if(m.kind==='limits'&&(op==='CONFIRM'||op==='HOLD')){
    if(!state.seen[id])return fail('Read this tile’s actual record before making a claim.');
    if(station.valid!==(op==='CONFIRM'))return fail(station.valid?'This record names the matching place and time. Review your hold.':'This record cannot support the requested place and time. Ask for another observation.');
    goodOnce(state.checked,id);return station.label+(station.valid?': matched observation confirmed.':': claim held for a matching measurement.');
  }
  if(op==='TEST'&&station.type!=='send'){
    const offset=station.reverse?[1,0,-1]:[-1,0,1],labels=m.kind==='paper'?['REFILL','READY']:['CHECK','OK'];
    const cases=offset.map(delta=>{const v=s.cutoff+delta;return {v,expected:classified(v,s.cutoff,true,labels),actual:classified(v,state.cut,state.mode==='strict',labels)};});
    const ok=cases.every(t=>t.expected===t.actual);
    state.verifiedRule=ok?state.mode+'/'+state.cut:null;
    if(ok){state.counts[id]=(state.counts[id]||0)+1;if(state.hadWrong)state.repaired=true;}
    else if(m.kind==='defend')state.hadWrong=true;
    return (ok?'PASS ':'FAIL ')+station.label+' · '+cases.map(t=>t.v+' → '+t.actual+(t.actual===t.expected?'':' (expected '+t.expected+')')).join(' / ')+'.';
  }
  if(m.kind==='defend'&&op==='SEND'&&station.type==='send'){
    if(!state.hadWrong||!state.repaired||state.verifiedRule!=='strict/'+s.cutoff||state.mode!=='strict')return fail('The keeper needs the old failing test followed by a passing repair on the same input range.');
    state.sent=true;return 'Handoff received. Tested range '+(s.cutoff-1)+'–'+(s.cutoff+1)+' demo units. Other inputs and real plants remain untested.';
  }
  return fail('This station cannot perform '+names[op]+'. Inspect its label and try a different block.');
}
function remaining(m,s,st){
  if(st.failed)return 'Debug the stopped block using the trace.';
  if(m.kind==='sky')return (st.counts.post||0)>=3?'':'Read the same post at all three model times.';
  if(['gravity','water','garden','trace','limits'].includes(m.kind)){
    const todo=s.points.filter(p=>!st.checked.includes(p.id));
    return todo.length?'Still needed: '+todo.map(p=>p.label).join(', ')+'.':'';
  }
  if(m.kind==='spec'||m.kind==='paper')return st.verifiedRule==='strict/'+s.cutoff&&st.mode==='strict'&&st.cut===s.cutoff?'':'Run the correct rule on all three cases and inspect equality.';
  if(m.kind==='repeat'){
    const todo=s.points.filter(p=>(st.counts[p.id]||0)<2);
    if(st.mode!=='strict'||st.verifiedRule!=='strict/'+s.cutoff)return 'Run and check the active rule at equality.';
    return todo.length?'Each rig needs two passing runs. '+todo.map(p=>p.label+' has '+(st.counts[p.id]||0)).join(' · ')+'.':'';
  }
  if(m.kind==='classifier'){
    if(Object.keys(st.seen).length!==s.points.length)return 'Classify every held-out tray.';
    return st.mismatches.every(id=>st.flagged.includes(id))?'':'Return to the mismatched tray and flag the disagreement.';
  }
  return st.sent?'':'Bring the failed and repaired traces to the handoff desk.';
}
function executeStep(m,s,st,program){
  const op=program[st.cursor],before=st.at,message=act(m,s,st,op);
  st.steps.push({step:st.cursor+1,block:names[op],from:before,to:st.at,result:message});st.cursor++;
}
function stationInfo(p,s){
  if(p.values)return p.label+' measures the same shadow at '+p.times.join(', ')+'.';
  if(p.height)return p.label+' releases a '+p.mass+' g marker from '+p.height+' m.';
  if(p.share)return p.label+' receives '+s.tokens+' water tokens. '+p.share.join('/')+' enters the surface.';
  if(p.tag)return p.label+' supplies '+(p.id==='air'?'carbon dioxide':p.id==='sun'?'sunlight':'water')+' to the garden.';
  if(p.truth)return p.label+' is a held-out input of '+p.value+'. Run the classifier to compare the caretaker’s label.';
  if(Number.isFinite(p.value))return p.label+' has a supplied reading. Use Read sensor to store the value.';
  if(p.record)return p.label+' holds a place-and-time record. Use Read sensor to inspect it.';
  if(p.type==='send')return 'Handoff desk. Deliver evidence of the original failure and the revised test.';
  return p.label+' tests '+(s.cutoff-1)+', '+s.cutoff+' and '+(s.cutoff+1)+(p.type==='paper'?' packs.':' demo units.');
}
function initRobotYard(){
  const el=id=>document.getElementById(id);
  const pick=el('mission-pick'),field=el('field'),bot=el('bot'),palette=el('palette'),strip=el('strip');
  const key='future-school-robot-yard-v1',reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let saved={},storageOK=true;
  try {const data=JSON.parse(localStorage.getItem(key)||'{}');if(data&&typeof data==='object'&&!Array.isArray(data))saved=data;}catch{storageOK=false;}
  let m,s,variant=0,program=[],chosen=-1,undo=[],machine=null,timer=0,running=false,selectedCell='',dragFrom=null;
  function keyFor(){return 'week-'+m.week+'-'+variant;}
  function record(){
    const id=keyFor();
    if(!saved[id]||typeof saved[id]!=='object'||Array.isArray(saved[id]))saved[id]={};
    if(!Array.isArray(saved[id].runs))saved[id].runs=[];
    return saved[id];
  }
  function save(){
    const r=record();r.blocks=program.slice();r.note=el('note').value.slice(0,1000);
    try{localStorage.setItem(key,JSON.stringify(saved));storageOK=true;}catch{storageOK=false;}
    el('save-status').textContent=storageOK?'Programs, notes and the latest six runs per yard save in this browser.':'Browser storage is unavailable. Download the notebook before leaving.';
  }
  function text(id,value){el(id).textContent=value;}
  function editor(){
    strip.replaceChildren();
    program.forEach((op,i)=>{
      const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=names[op];b.className=kindClass(op);
      b.setAttribute('aria-label','Block '+(i+1)+', '+names[op]);b.setAttribute('aria-pressed',String(chosen===i));b.disabled=running;
      b.addEventListener('click',()=>{chosen=i;editor();strip.children[i].firstChild.focus();});
      li.draggable=!running;li.addEventListener('dragstart',e=>{dragFrom=i;e.dataTransfer.setData('text/plain',String(i));});
      li.addEventListener('dragover',e=>{if(dragFrom!==null)e.preventDefault();});
      li.addEventListener('drop',e=>{if(dragFrom!==null){e.preventDefault();move(dragFrom,i);dragFrom=null;}});
      li.addEventListener('dragend',()=>{dragFrom=null;});li.append(b);strip.append(li);
    });
    el('empty-strip').hidden=program.length>0;
    text('selection',chosen<0?'Select a block to edit it.':'Selected block '+(chosen+1)+' of '+program.length+'.');
    el('earlier').disabled=running||chosen<=0;el('later').disabled=running||chosen<0||chosen>=program.length-1;
    el('remove').disabled=running||chosen<0;el('undo').disabled=running||!undo.length;
    palette.querySelectorAll('button').forEach(b=>b.disabled=running||program.length>=36);
    el('run').hidden=!program.length;el('run').disabled=running;el('fast').hidden=!running;
    el('first-block').hidden=!!program.length;
    el('repair').hidden=running||!program.length||record().runs.at(-1)?.passed!==false;
    el('run').textContent=running?'Rover is moving…':m.week===29&&!variant&&!record().runs.length?'Try the starter ▶':'Run Rover ▶';
  }
  function kindClass(op){return op in directions?'travel':['STRICT','INCLUSIVE','SET','OLD','CONFIRM','HOLD','FLAG'].includes(op)?'logic':'sensor';}
  function edit(change){
    if(running)return;
    undo.push(program.slice());if(undo.length>24)undo.shift();change();
    chosen=Math.min(chosen,program.length-1);editor();save();
    text('feedback','Strip updated. Run it from '+s.start+' to test the change.');
  }
  function move(from,to){
    if(from<0||to<0||from>=program.length||to>=program.length||from===to)return;
    edit(()=>{const [op]=program.splice(from,1);program.splice(to,0,op);chosen=to;});
  }
  function drawField(){
    field.replaceChildren();
    for(let y=0;y<4;y++)for(let x=0;x<5;x++){
      const at=square(x,y),p=s.points.find(v=>v.at===at),wall=s.walls.includes(at),start=s.start===at;
      const b=document.createElement('button');b.className='tile'+(p?' station tile-'+p.type:'')+(wall?' wall':'')+(start?' start':'');b.type='button';b.dataset.at=at;
      const title=p?p.label:wall?'Crate':start?'Start':'Open tile';b.setAttribute('aria-label',at+' '+title);
      const coordinate=document.createElement('span');coordinate.className='coord';coordinate.textContent=at;
      b.tabIndex=start?0:-1;
      const icon=document.createElement('canvas');icon.className='part-art';icon.setAttribute('aria-hidden','true');icon.width=120;icon.height=90;
      if(p||wall)paintPart(icon,p?p.type:'crate');
      const label=document.createElement('span');label.className='tile-name';label.textContent=p?p.label:start?'Start':'';
      b.append(coordinate,icon,label);b.addEventListener('click',()=>{
        selectedCell=at;field.querySelectorAll('.tile').forEach(t=>t.tabIndex=t===b?0:-1);
        text('field-info',at+' · '+(p?stationInfo(p,s):wall?'Crate blocks movement.':start?'Rover starts every test here.':'Open floor. Rover can cross this tile.'));
        position();
      });field.append(b);
    }
  }
  function position(){
    const [x,y]=xy(machine?.at||s.start);bot.style.transform='translate('+x*100+'%, '+y*100+'%)';
    const station=s.points.find(p=>p.at===(machine?.at||s.start));
    text('instrument-name',m.kind==='trace'?'Raw sensor / memory':'Rover position / moves');
    text('dial-value',m.kind==='trace'?(station?.value??'—')+' / '+(machine?.variable??'—'):(machine?.at||s.start)+' / '+(machine?.moves||0));
    bot.classList.toggle('stopped',!!machine?.failed);
    field.querySelectorAll('.tile').forEach(t=>{
      t.classList.toggle('visited',!!machine?.trail.includes(t.dataset.at));
      t.classList.toggle('inspected',t.dataset.at===selectedCell);
      t.setAttribute('aria-label',t.getAttribute('aria-label').replace(' · Rover here','')+(t.dataset.at===(machine?.at||s.start)?' · Rover here':''));
    });
  }
  function showRun(st,pass,gap){
    const trace=el('trace');trace.replaceChildren();
    st.steps.forEach(row=>{const li=document.createElement('li');li.textContent=row.block+' · '+row.to+' · '+row.result;trace.append(li);});
    text('run-summary',(pass?'Mission complete. ':'Run recorded. ')+(gap||'All required evidence is in the trace.'));
  }
  function finish(){
    const focusOnConsole=document.activeElement===el('fast');clearTimeout(timer);running=false;
    const gap=remaining(m,s,machine),pass=!gap;
    const r=record();r.runs.push({when:new Date().toISOString(),passed:pass,program:program.slice(),steps:machine.steps.slice(),next:gap});
    if(r.runs.length>6)r.runs=r.runs.slice(-6);save();editor();showRun(machine,pass,gap);
    const last=machine.steps[machine.steps.length-1];
    const result=pass?(variant?'Fresh challenge complete. Explain your evidence below.':'Mission complete. Try the fresh challenge with a changed yard or test case.'):
      (machine.failed?'Stopped at block '+last.step+'. '+last.result:gap);
    text('feedback',result);text('field-info',result);el('field-info').dataset.result=pass?'pass':'retry';
    if(focusOnConsole)(pass?el('run'):el('repair')).focus({preventScroll:true});
  }
  function next(fast=false){
    if(!running)return;
    do {
      executeStep(m,s,machine,program);position();
      const last=machine.steps[machine.steps.length-1];text('field-info','Block '+last.step+' · '+last.block+' · '+last.result);
      Array.from(strip.children).forEach((li,i)=>li.firstChild.classList.toggle('executing',i===machine.cursor-1));
      if(machine.failed||machine.cursor===program.length){finish();return;}
    } while(fast);
    timer=setTimeout(()=>next(false),reduced.matches?240:530);
  }
  function start(){
    if(running||!program.length)return;
    const focusOnConsole=document.activeElement===el('run');
    machine=startState(m,s);running=true;selectedCell='';delete el('field-info').dataset.result;text('feedback','Rover is following the strip from '+s.start+'.');editor();position();
    if(focusOnConsole)el('fast').focus({preventScroll:true});
    timer=setTimeout(()=>next(false),reduced.matches?30:240);
  }
  function starter(){
    if(m.week===24&&!variant)return ['E'];
    if(m.week===29&&!variant)return ['E','READ','OVER','REPORT'];
    return [];
  }
  function choose(week,v=0){
    if(m)save();
    clearTimeout(timer);running=false;machine=null;undo=[];chosen=-1;selectedCell='';
    m=missions.find(item=>item.week===week)||missions[0];variant=v;s=m.scenes[v];
    const r=record(),allowed=[...Object.keys(directions),...m.ops];program=Array.isArray(r.blocks)?r.blocks.filter(b=>allowed.includes(b)).slice(0,36):starter();
    text('mission-title',m.title);text('week-label','Week '+m.week+' · '+(v?'Fresh challenge':'Practice yard'));text('version',v?'Fresh challenge':'Practice yard');
    text('objective',m.brief);text('scientific',m.science+(m.kind==='water'?' Shower size: '+s.tokens+' tokens.':s.cutoff&&m.kind!=='trace'?' This yard’s cutoff is '+s.cutoff+(m.kind==='paper'?' packs.':' demo units.'):''));
    text('hint',m.hint);text('reasoning',m.reflect);pick.value=m.week;
    el('weekly-link').href='../curriculum/founding-studios.html#week-'+m.week;
    el('practice').setAttribute('aria-pressed',String(!v));el('transfer').setAttribute('aria-pressed',String(!!v));
    el('note').value=typeof r.note==='string'?r.note:'';
    palette.replaceChildren();allowed.forEach(op=>{
      const b=document.createElement('button');b.type='button';b.dataset.op=op;b.className=kindClass(op);b.textContent=names[op];
      if(op==='SET')b.textContent='Set cutoff '+s.cutoff;if(op==='OLD')b.textContent='Keep plant cutoff 55';
      b.setAttribute('aria-label','Add '+b.textContent);b.addEventListener('click',()=>{if(program.length<36)edit(()=>{program.push(op);chosen=program.length-1;});});palette.append(b);
    });
    drawField();position();editor();delete el('field-info').dataset.result;
    text('field-info',m.week===29&&!v&&!r.runs.length?'Run the starter and watch the two numbers when Rover reaches Bench A.':'Start at '+s.start+'. '+s.points.map(p=>p.label+' '+p.at).join(' · ')+'. Click a tile or explore with arrow keys.');
    text('feedback',variant?'Fresh yard loaded. Check the changed stations or readings, then build your own test.':'Pick blocks to program Rover. Run the strip and use the trace to debug.');
    const last=r.runs[r.runs.length-1];if(last&&Array.isArray(last.steps))showRun(last,!!last.passed,last.next);
    else{text('run-summary','Run your program to see its trace.');el('trace').replaceChildren();}save();
  }
  el('earlier').addEventListener('click',()=>move(chosen,chosen-1));el('later').addEventListener('click',()=>move(chosen,chosen+1));
  el('remove').addEventListener('click',()=>{if(chosen>=0)edit(()=>{program.splice(chosen,1);});});
  el('undo').addEventListener('click',()=>{if(running||!undo.length)return;program=undo.pop();chosen=program.length-1;editor();save();text('feedback','Previous strip restored.');});
  paintPart(el('rover-art'),'rover');
  field.addEventListener('keydown',e=>{
    const cell=e.target.closest('.tile'),moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!cell||!Object.hasOwn(moves,e.key))return;
    e.preventDefault();const [x,y]=xy(cell.dataset.at),[dx,dy]=moves[e.key];
    const next=field.querySelector('[data-at="'+square(Math.min(4,Math.max(0,x+dx)),Math.min(3,Math.max(0,y+dy)))+'"]');
    next.focus({preventScroll:true});next.click();
  });
  el('first-block').addEventListener('click',()=>palette.firstElementChild?.focus());
  el('repair').addEventListener('click',()=>{
    const stopped=record().runs.at(-1)?.steps?.at(-1)?.step||1;
    strip.querySelectorAll('button')[Math.min(program.length,stopped)-1]?.focus();
  });
  el('back-to-yard').addEventListener('click',e=>{e.preventDefault();(program.length?el('run'):el('first-block')).focus();});
  el('run').addEventListener('click',start);el('fast').addEventListener('click',()=>{clearTimeout(timer);next(true);});
  el('note').addEventListener('input',save);
  el('practice').addEventListener('click',()=>{if(variant)choose(m.week,0);});el('transfer').addEventListener('click',()=>{if(!variant)choose(m.week,1);});
  el('export').addEventListener('click',()=>{
    save();const artifact={title:'Robot Yard field notebook',created:new Date().toISOString(),yards:{}};
    for(const mission of missions)for(const v of [0,1]){const id='week-'+mission.week+'-'+v,r=saved[id];if(r&&(r.note||r.blocks?.length||r.runs?.length))artifact.yards[id]={mission:mission.title,version:v?'Fresh challenge':'Practice yard',...r};}
    const url=URL.createObjectURL(new Blob([JSON.stringify(artifact,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='robot-yard-field-notebook.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
  function fromHash(){const found=/^#week-(2[4-9]|3[0-4])$/.exec(location.hash);choose(found?Number(found[1]):24);}
  pick.addEventListener('change',()=>{location.hash='week-'+pick.value;});
  window.addEventListener('hashchange',fromHash);fromHash();
}
if(typeof document!=='undefined')initRobotYard();
