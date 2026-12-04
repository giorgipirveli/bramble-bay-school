(() => {
  'use strict';
  // Each visitor has a brief, two observable clues, three design choices and their consequences.
  const visitors={
    story:['Milo, the story fox','I missed the middle of your story. Help me tell it back.','I remember the fox leaving home.','I remember the boat arriving. Which picture shows the crossing?','Draw the crossing|Make the cover bigger|Add a second ending','Now I can put the three events in order.|I see the title, but I still skip the middle.|Now I have two endings and no crossing.',0],
    beat:['Nia, the drummer','Give me a cue I can follow with my eyes.','I lose the rest when the room is noisy.','A silent beat takes the same space as a clap.','Play louder|Show a blank beat tile|Remove the rest','The silent beat still has no cue.|I can hold my hand still for one beat and rejoin.|The next beat arrives too early.',1],
    deal:['Pip, the picnic keeper','I need one cup for each guest.','Three guests sit here. One cup is already on the mat.','I can touch each guest and its cup to check.','Add three cups|Keep one cup|Add two cups','There is a spare cup.|Two guests still need a cup.|All three guests now have one.',2],
    route:['Luz, the map reader','Help me reach the blue pier using a map I can turn.','The phrase “go left” changes when I turn the map.','The tower and the pier stay in the same places.','Add a landmark at the turn|Repeat “left” twice|Hide the tower','I can turn beside the tower and still reach the pier.|I still use my own left.|I have lost the place to check my turn.',0],
    gauge:['Ari, the measurer','Help me repeat your measurement.','Two marks are labelled 0 and 4 centimetres.','There are four equal spaces between the marks.','Start from the paper edge|Measure from zero|Count both ends as spaces','Moving the paper changes my result.|The same length spans the same four spaces.|Four spaces have five boundary marks.',1],
    circuit:['Remi, the signal keeper','I need to know the lamp responds to the switch.','When I closed the switch the lamp lit.','A lamp stuck on also lights with a closed switch.','Photograph the lit lamp|Try closed again|Test with the switch open','That photo fits both explanations.|The repeat cannot tell the two faults apart.|An open-switch reading can reveal a lamp stuck on.',2],
    lab:['Bo, the field observer','Help me decide whether the shade changed the reading.','At the window, the open shade gave 30 units.','At the same window, the closed shade gave 18. A sheltered rack read 16.','Compare the two window readings|Compare 30 with the rack|Discard the 30','One setting changed; the observed difference is 12 units.|Changing the rack and the shade mixes two effects.|Without the open reading I cannot compare the shade settings.',0],
    data:['Mina, the record keeper','Which display can I use to compare two trials?','The device took three readings at noon.','The original log records 4, 4 and 7 units.','Keep only 7|Show all three marks with units|Report four different readings','The unusual reading hides the two repeats.|The repeated 4 and the larger 7 are both visible.|That adds an observation the device never made.',1],
    order:['Lea, taking over the job','I need to know which step can start this process.','The final label must describe what was measured.','There is no reading in the log yet.','Print a result first|File the empty log|Take and label a reading','There is no result to print.|Filing saves an empty record.|The next person can match a result to a measurement.',2],
    source:['Sol, the archive editor','Help me choose a caption the source can support.','A time-stamped log says six visitors tried a prototype.','One visitor wrote “I found the entrance.” We heard nothing from the other five.','All six found it|One visitor reported finding it|Five visitors got lost','The log counts attempts, not successes.|That claim is supported by the one quotation.|Silence does not tell us where the others went.',1],
    trade:['Paz, the stall keeper','I promised eight kits and have ten credits.','A pack of four kits costs five credits.','A pack of ten kits costs twelve credits and has a lower cost per kit.','Buy two small packs|Buy one large pack|Buy one small pack','Eight kits fit the ten-credit budget.|The unit rate is lower, but I cannot pay twelve.|The order is four kits short.',0],
    cash:['Uma, the treasurer','The invoice must be paid on day two. Can the desk afford a new tool?','We open with 8 credits and owe 10 on day two. A receipt of 7 arrives on day three.','If we agree to receive the 7 on day one, the supplier keeps its original due date.','Count the day-three receipt early|Buy the tool now|Arrange the earlier receipt first','The balance still reaches −2 on day two.|Spending early increases the shortfall.|The day-two closing balance becomes 5 before any optional purchase.',2],
    prototype:['Tao, the prototype tester','I want to start without guessing which part to move.','I can see the handle and two identical slots.','My first attempt stopped because neither slot showed where to begin.','Change the background colour|Mark the first slot and replay|Hide the spare parts','I still have to guess between the slots.|Now I can test whether the first step is clear.|I still cannot identify the first slot.',1],
    rule:['Aster, the logger operator','The rule must hold missing readings for review.','A reading of 0 is a real measurement.','A blank field means the instrument sent no measurement.','Treat a blank as zero|Discard genuine zeroes|Give blanks their own branch','A missing record is silently converted to a measurement.|A valid measurement disappears.|Missing and measured zero now follow different paths.',2],
    access:['Ivo, the display reader','I need to use this display without distinguishing red from green.','Both indicators have the same shape.','I can distinguish a triangle from a circle by its outline.','Add two distinct symbols and a key|Increase colour saturation|Enlarge identical circles','I can now recover the state from its symbol.|The shape still carries no information.|Both states still look alike to me.',0],
    research:['Morgan, the commissioning editor','I need a decision rule before the evidence comes in.','A handover must take at most four minutes on every trial.','Three trials took 3, 4 and 5 minutes; the median is 4.','Approve using the median|Revise the slow trial and retest|Drop the 5-minute trial','The median conceals one missed deadline.|That decision uses the agreed every-trial rule.|The missing trial changes the evidence after the fact.',1]
  };
  const themes={beat:'beat',deal:'deal',sort:'source',order:'order',experiment:'lab',route:'route',scene:'story',gauge:'gauge',patch:'order',shop:'trade',place:'deal',clock:'gauge',circuit:'circuit',supply:'trade',cards:'source',cash:'cash',rule:'rule',lab:'lab',fit:'data',access:'access',shape:'gauge',mass:'lab',stand:'prototype',index:'source',sample:'data',source:'source',allocate:'trade',risk:'research',growth:'data',sight:'route',control:'circuit',protocol:'research',council:'trade',prototype:'prototype',rover:'rule'};
  const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
  function load(key){try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}}
  function store(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
  const route=(a,w,d)=>'#age-'+a+'-week-'+w+'-day-'+d;
  function next(a,w,d){return d<5?route(a,w,d+1):w<34?route(a,w+1,1):a<17?route(a+1,1,1):'';}
  function theme(a,w,c){
    if(a===5&&w===12)return 'story';
    if(a===6&&w===23)return 'lab';
    if(a<=7&&['sort','order'].includes(c.kind))return 'story';
    if(a===10&&w>=24)return [29,30,31,33,34].includes(w)?'rule':'circuit';
    if(a===17&&w>=7&&w!==13&&w!==14&&w!==23&&w!==24)return 'research';
    return themes[c.kind]||'prototype';
  }
  function speak(text){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en';u.rate=.9;window.speechSynthesis.speak(u);}
  function talkButton(words){const b=el('button','♪ Hear this');b.type='button';b.onclick=()=>speak(words());b.hidden=!('speechSynthesis' in window);return b;}
  function render(a,w,d,c){
    const k='bay-solo-v1/'+a+'/'+w+'/'+d,data=load(k),wrap=el('section');wrap.className='soloStation';
    const summary=el('h3',a<=7?'Try it by yourself':'Your independent workbench');
    const booth=el('details'),label=el('summary',a<=7?'Meet a pretend visitor':'Try a simulated visitor brief');booth.append(label);
    const v=visitors[theme(a,w,c)],card=el('div');card.className='visitorCard';
    card.append(el('small','Practice case · fictional visitor'),el('h4',v[0]),el('p',v[1]));
    const message=el('p');message.setAttribute('role','status');
    const clues=el('div');clues.className='soloActions';
    for(const [index,title] of [[2,'What happened?'],[3,'Show me a clue']]){
      const b=el('button',title);b.type='button';b.onclick=()=>{message.textContent=v[index];data.clue=index;store(k,data);};clues.append(b);
    }
    card.append(clues,message,el('p',a<=7?'What would you try?':'Choose a change and inspect its consequence.'));
    const choices=el('div'),outcome=el('p');choices.className='soloActions';outcome.setAttribute('role','status');
    function answer(i){data.answer=i;outcome.textContent=v[5].split('|')[i]+' '+(i===v[6]?'You met this visitor’s stated need.':'Try a different design.');}
    v[4].split('|').forEach((word,i)=>{const b=el('button',word);b.type='button';b.onclick=()=>{answer(i);store(k,data);};choices.append(b);});
    if([2,3].includes(data.clue))message.textContent=v[data.clue];if(Number.isInteger(data.answer)&&data.answer>=0&&data.answer<3)answer(data.answer);
    card.append(choices,outcome,talkButton(()=>[v[0],v[1],message.textContent,...v[4].split('|'),outcome.textContent].join('. ')));booth.append(card);
    const paper=el('details'),pLabel=el('summary',a<=7?'Make a picture note':'Keep a sketch or note');paper.append(pLabel);
    const canvas=el('canvas');canvas.width=480;canvas.height=164;canvas.setAttribute('aria-label','Sketch pad. You can also use the shape buttons or type your note.');
    const ctx=canvas.getContext('2d');let strokes=Array.isArray(data.strokes)?data.strokes.filter(line=>Array.isArray(line)&&line.length>0):[],active=null;
    function redraw(){ctx.clearRect(0,0,480,164);ctx.lineWidth=3;ctx.strokeStyle='#184f50';ctx.lineCap='round';ctx.lineJoin='round';for(const line of strokes){ctx.beginPath();line.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}}
    function point(e){const r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*480/r.width),Math.round((e.clientY-r.top)*164/r.height)];}
    canvas.onpointerdown=e=>{if(strokes.length>=120)return;const p=point(e);active=[p,[p[0]+.5,p[1]]];strokes.push(active);canvas.setPointerCapture(e.pointerId);redraw();};
    canvas.onpointermove=e=>{if(active&&active.length<550){active.push(point(e));redraw();}};
    canvas.onpointerup=canvas.onpointercancel=()=>{active=null;data.strokes=strokes;store(k,data);};
    const marks=el('div');marks.className='soloActions';
    for(const [name,shape] of [['Add circle',0],['Add triangle',1],['Undo mark',2]]){
      const b=el('button',name);b.type='button';b.onclick=()=>{const x=28+(strokes.length%9)*48,y=44+Math.floor(strokes.length/9)%2*65;
        if(shape===2)strokes.pop();else if(strokes.length<120){strokes.push(shape===1?[[x,y-14],[x+17,y+13],[x-17,y+13],[x,y-14]]:Array.from({length:25},(_,i)=>[x+15*Math.cos(i*Math.PI/12),y+15*Math.sin(i*Math.PI/12)]));}
        redraw();data.strokes=strokes;store(k,data);};marks.append(b);
    }
    const note=el('textarea');note.rows=2;note.maxLength=1600;note.placeholder='My prediction, result or revision';note.setAttribute('aria-label','My own learning note');note.value=typeof data.note==='string'?data.note:'';
    const storage=el('small','Saved on this device when browser storage is available.');note.oninput=()=>{data.note=note.value;if(!store(k,data))storage.textContent='Storage is unavailable. Download this page of your notebook to keep it.';};
    const download=el('button','Download this notebook page');download.type='button';download.onclick=()=>{
      const file={age:a,week:w,day:d,mission:c.title,note:note.value,sketch:strokes.length?canvas.toDataURL('image/png'):null,visitor:data.answer===undefined?null:{fictional:true,choice:v[4].split('|')[data.answer],result:v[5].split('|')[data.answer]}};
      const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));const link=el('a');link.href=url;link.download='my-notebook-'+a+'-'+w+'-'+d+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1200);};
    paper.append(canvas,marks,note,storage,download);redraw();
    const advance=el('a',next(a,w,d)?'Finish this day and continue →':'Finish this year and open my portfolio →');advance.className='soloNext';
    advance.href=next(a,w,d)||'../curriculum/evidence-studio.html#age-'+a+'-week-'+w;advance.onclick=()=>{data.finished=true;store(k,data);if(next(a,w,d))store('bay-solo-resume',{route:next(a,w,d)});};
    wrap.append(summary,booth,paper,advance);return wrap;
  }
  window.SoloStation={render,talkButton,resume(){const value=load('bay-solo-resume').route;return /^#age-(?:[5-9]|1[0-7])-week-(?:[1-9]|[12]\d|3[0-4])-day-[1-5]$/.test(value)?value:null;}};
})();
