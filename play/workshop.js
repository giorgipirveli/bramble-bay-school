"use strict";

const component=(name,...values)=>({name,values});
const mission=(week,title,customer,brief,source,model,button,parts,initial)=>({week,title,customer,brief,source,model,button,parts,initial});
const missions=[
  mission(13,"The timing wall","Ferry waiting room","Set a peg for every recorded journey. A waiting family wants to see which time occurred most often.","A recorder timed four separate journeys at 6, 8, 8 and 11 minutes. Each peg stands for one journey. A later group could have a different distribution.","Journey-time display","Invite a reader",[
    component("6-minute rail","0 pegs","1 peg","2 pegs","3 pegs"),component("8-minute rail","0 pegs","1 peg","2 pegs","3 pegs"),component("11-minute rail","0 pegs","1 peg","2 pegs","3 pegs")],[1,1,0]),
  mission(14,"The gatefold trail","Harbor walking club","Build three directions from the dock to the lookout. The east gate is shut. One visitor follows written directions without the map.","Start at (0,0). Move one square per arrow. The closed gate is at (2,0), the lookout at (2,1). A field tester needs the directions in words as well as symbols.","Lookout route card","Walk the route",[
    component("First turn","East","North"),component("Second turn","East","North"),component("Third turn","East","North"),component("Legend","Arrows only","Arrows and words")],[0,0,1,0]),
  mission(15,"The pencil pocket","Hill-room makers","Make a sleeve that holds a pencil and has a readable label. Spend at most 1.00 credit per sleeve.","A plain blank costs 0.35 credit and a reinforced blank 0.55. Cutting a flat slip costs 0.20, a pocket 0.35 and a gusset 0.60. Small print costs 0.15 and the large symbol label 0.25. The trial user needs the large label.","Pencil-sleeve pattern","Try a pencil",[
    component("Blank","Plain card","Reinforced card"),component("Shape","Flat slip","Folded pocket","Wide gusset"),component("Label","Small print","Large symbol")],[1,0,0]),
  mission(16,"The pop-up bench","Island badge club","Forecast three rushes. Build enough places for 3, 6 and 9 visitors while keeping operating costs within 12 credits.","One station serves one visitor per minute. Opening costs 2 credits once. Each station-minute costs 1 credit, even when a station is empty. Test three separate forecasts under the same schedule.","Fold-out service bench","Run three forecasts",[
    component("Working stations","1 station","2 stations","3 stations"),component("Opening time","2 minutes","3 minutes","4 minutes")],[0,0]),
  mission(17,"Start here!","First Venture · Tuesday","Five visitors open the tool bench. Change the first instruction so all five can begin by themselves. Watch who reaches the first tool.","Four of eight people earlier ticked “I might try it.” At the original rehearsal, five visitors opened the workshop, three began and two finished. The two groups measured different actions. The model replays the same five fictional visitor profiles.","Welcome placard","Observe five visitors",[
    component("Start marker","No marker","Arrow","Word and arrow"),component("Marker position","After the panels","Beside first tool")],[1,0]),
  mission(18,"The pocket guide","First Venture · Wednesday","Fit a two-step guide inside a pocket. At least three of four visitors must finish, including the reader who uses captions. Keep each guide within 3 credits.","Four simulated starters take the same two steps in every trial. A one-panel guide uses 1 credit, extra folding adds 1 and combining a picture with words adds 1. A pause is free. Different real participants might give different results.","Pocket instruction guide","Test four starters",[
    component("Page shape","Single panel","Accordion fold"),component("Step label","Picture","Short caption","Picture + caption"),component("Timing cue","Continuous","Pause between steps")],[0,0,0]),
  mission(19,"The quiet counter","First Venture · Thursday","The price of printed guides doubled. Keep the quiet service for three visitors, including a visitor who can only come late. Stay within 9 credits.","The old print quote was 1 credit per guide. Today it is 2. One reusable board costs 4 total. A written or dual cue adds 1. An early-only or late-only opening costs 1; opening both windows costs 3. Two visitors come early, one comes late.","Service timetable","Rehearse the new quote",[
    component("Guide material","3 printed guides","Reusable board"),component("Opening","Early only","Both windows","Late only"),component("Instructions","Spoken","Written","Spoken + written")],[0,0,0]),
  mission(20,"The handoff desk","First Venture · Friday","Deliver a two-step kit to live and offline visitors. Give the host a count that can be traced to completed handoffs.","The rehearsal contains four visits by D, D, E and F. E can open only a cached copy; F can join only live. D can use either. A start mark alone gives no confirmation that the final step was delivered.","Delivery board","Run the handoff",[
    component("Delivery copies","Live only","Cached only","Live + cached"),component("Proof marks","Start mark","Start + finish stamp"),component("Report counter","Visits","Distinct visitors","Finished handoffs")],[0,0,0]),
  mission(21,"The paper crossing","New team · repair request","A display bridge collapsed. Repair it and retest at the marked span. It must hold four display cards in each of three trials.","At the reference span, the flat strip held 1, 2 and 1 cards. Small folding ridges and deep accordion folds change the model. A shorter span adds support but changes the test. These capacity readings belong to this fictional batch.","Fold-profile rig","Load three specimens",[
    component("Fold profile","Flat strip","One ridge","Accordion"),component("Support span","Shorter","Reference mark","Wider")],[0,1]),
  mission(22,"The listening post","Visitors and hosts","Build an anonymous service counter. Catch all ten arrivals and offer early leavers a way to respond. Keep separate counts for arrivals and replies.","The host counted ten arrivals; two left before the exit survey. Four later answered an optional question, three choosing audio. That result describes four respondents. Test a new layout against the same ten simulated visitors.","Listening kiosk","Open the listening post",[
    component("Station sites","Exit only","Entrance only","Entrance + exit"),component("Record type","Message tally","Anonymous attempt","Named card"),component("Reply signal","Sound only","Written symbols","Sound + symbols")],[0,0,0]),
  mission(23,"The night gallery","New client · Lantern Museum","A group of four wants to sit together. The gate must wait when 3 seats remain, admit at exactly 4, and admit at 5. A late visitor needs a visible signal.","Fresh transfer case. The gallery has room for up to five seats in a row. The three records are separate trials with 3, 4 and 5 seats available. The group stays together. Prove what the prototype does at the boundary.","Museum seat gate","Send the gallery group",[
    component("Seat rail","3 seats","4 seats","5 seats"),component("Gate catch","Keep one spare","Allow exact fit"),component("Arrival signal","Chime","Pictured sign","Chime + sign")],[0,0,0])
];
const result=(pass,metrics,note)=>({pass,metrics,note});
function traceRoute(s){
  let x=0,y=0,blocked=false;const path=[[x,y]];
  for(let i=0;i<3;i++){const nx=x+(s[i]===0?1:0),ny=y+(s[i]===1?1:0);path.push([nx,ny]);if((nx===2&&ny===0)||nx>2||ny>1){blocked=true;break;}x=nx;y=ny;}
  return {x,y,blocked,path};
}
function trial(week,s){
  const [a,b,c]=s;
  switch(week){
    case 13:{const needed=[1,2,1],error=needed.reduce((n,t,i)=>n+Math.abs(t-s[i]),0),total=a+b+c;
      return result(!error,[["Pegs",total],["Correct rails",s.filter((v,i)=>v===needed[i]).length+" / 3"]],error?"A reader counted "+a+", "+b+" and "+c+" journeys on the rails. Replay 6, 8, 8, 11 and follow each journey to its own peg.":"All four visits appear once. The eight-minute rail is tallest with two journeys.");}
    case 14:{const r=traceRoute(s),arrived=!r.blocked&&r.x===2&&r.y===1,readable=!!s[3];
      return result(arrived&&readable,[["Walker",arrived?"at lookout":"stopped"],["Text route",readable?"available":"absent"]],r.blocked?"The walker reached a closed gate or the edge of the map. Move a turn earlier.":!arrived?"The walker stopped short of the lookout.":!readable?"The map reader arrived. The visitor using words had no route to follow.":"Both visitors traced the same safe route to the lookout.");}
    case 15:{const cost=[35,55][a]+[20,35,60][b]+[15,25][c];
      return result(cost<=100&&b>0&&c===1,[["Cost per sleeve",(cost/100).toFixed(2)],["Pencil",b?"held":"slipped"],["Label",c?"read":"missed"]],!b?"The pencil slipped from the flat piece. Try shaping the card.":!c?"The pencil stayed in, but the large-print reader missed the label.":cost>100?"The sleeve works, but each one exceeds the unit budget. Simplify one layer.":"The pencil stayed, the label was read, and one sleeve fits the budget.");}
    case 16:{const capacity=(a+1)*(b+2),served=[3,6,9].map(n=>Math.min(capacity,n)),cost=2+capacity;
      return result(capacity>=9&&cost<=12,[["Low",served[0]+" / 3"],["Middle",served[1]+" / 6"],["High",served[2]+" / 9"],["Credits",cost]],capacity<9?"At the high forecast, "+(9-capacity)+" visitors would still be waiting when the bench folds.":cost>12?"The high rush cleared, but paying for the open station-minutes exhausted the budget.":"All three forecast groups fit. These are predictions under the one-visitor-per-station-minute assumption.");}
    case 17:{const starts=Math.min(5,2+a+(b&&a?2:0)),finish=starts-1;
      return result(starts===5,[["Opened",5],["Started",starts],["Finished",finish]],starts<5?(5-starts)+" visitors looked for the first action and stopped. Move the cue toward the first tool or make it more explicit.":"All five began in this rehearsal. One starter still did not finish. The start result answers the customer’s question.");}
    case 18:{const finishes=Math.min(4,2+(b>0?1:0)+(a||c?1:0)),cost=1+a+(b===2?1:0),caption=b>0;
      return result(finishes>=3&&caption&&cost<=3,[["Started",4],["Finished",finishes],["Unit credits",cost],["Caption",caption?"read":"missing"]],!caption?"The picture gave some visitors a cue. The visitor using captions could not read the step.":finishes>=3?"The caption reader followed the step. Compare completions out of the same four starters.":"At least one step needs a clearer pause or another panel.");}
    case 19:{const paid=(a?4:6)+(c?1:0)+(b===1?3:1),quiet=c>0?(b===0?2:b===1?3:1):0;
      return result(paid<=9&&quiet===3,[["Quiet visitors served",quiet+" / 3"],["Cost today",paid],["Late window",b?"open":"closed"]],!c?"The spoken instructions missed all three quiet-service requests.":b!==1?"One opening window leaves part of the promised group outside.":paid>9?"The quiet service runs, but the updated print quote puts it over budget.":"The reusable guide reached all three visitors within today’s budget.");}
    case 20:{const reached=a===2?3:2,finished=b?reached:0,claimed=[4,reached,finished][c];
      return result(reached===3&&finished===3&&c===2,[["Recorded visits",4],["Reached",reached+" / 3"],["Verified handoffs",finished],["Reported",claimed]],a!==2?"One visitor could not open this delivery route. Keep a live handoff and an offline copy.":!b?"The start marks show openings. The host still needs evidence of a finished handoff.":c!==2?"The counter labels visits or people. Attach it to finished handoffs so its meaning will survive a future incomplete visit.":"Three distinct visitors finished. The repeated visit stayed in the visit log without becoming a fourth delivery.");}
    case 21:{const lift=[2,0,-2][b],loads=[[1,2,1],[3,3,4],[4,4,5]][a].map(n=>Math.max(0,n+lift));
      return result(b===1&&Math.min(...loads)>=4,loads.map((n,i)=>["Trial "+(i+1),n+" cards"]),b!==1?"The support moved off the reference mark. Restore the span before comparing the fold.":Math.min(...loads)<4?"At least one specimen bent before the fourth card. Keep the failed reading and change the fold.":"All three specimens held at least four cards at the marked span. The result applies to this batch and span.");}
    case 22:{const arrivals=a===0?8:10,early=a===0?0:c===0?1:2,complete=a===2?8:a===1?0:8;
      return result(arrivals===10&&early===2&&b===1&&a===2,[["Arrivals seen",arrivals+" / 10"],["Early voices reached",early+" / 2"],["Exit contacts",complete],["Records",["messages","anonymous","named"][b]]],a===0?"The two early leavers missed the exit-only post.":a===1?"The entrance saw arrivals, but the later response station disappeared.":b!==1?"Use anonymous attempt records. Message totals can repeat a visitor, and names add an unnecessary field.":early<2?"One early visitor could not use the sound-only signal.":"The two stations separate arrivals from optional replies. The older 3-of-4 audio preference still describes only those four respondents.");}
    default:{const seats=a+3,admit=[3,4,5].map(free=>Math.min(free,seats)>=(b?4:5)),visible=c>0;
      return result(!admit[0]&&admit[1]&&admit[2]&&visible,[...admit.map((yes,i)=>[(i+3)+" free",yes?"admit":"wait"]),["Signal",visible?"visible":"sound only"]],!admit[1]?"At exactly four free seats the group still waits. Inspect the length of the rail and the spare-seat catch.":!visible?"The gate opened correctly, but the late visitor could not see the signal.":"The gallery waited at three, then admitted at four and five. The visible cue reached the late visitor.");}
  }
}

const pen="#443445",gold="#edbd59",tomato="#c16c52",violet="#80648c",green="#668b7f",cream="#ffedbc";
function shape(c,p,fill,edge=pen,width=1.6){c.beginPath();c.moveTo(...p[0]);for(const v of p.slice(1))c.lineTo(...v);c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}}
function stroke(c,p,fill=pen,width=2){c.beginPath();c.moveTo(...p[0]);for(const v of p.slice(1))c.lineTo(...v);c.strokeStyle=fill;c.lineWidth=width;c.stroke();}
function circle(c,x,y,rx,ry,fill,edge=pen,width=1.4){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}}
function panel(c,x,y,w,h,r,fill,edge=pen){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.6;c.stroke();}}
function textAt(c,text,x,y,size=14,fill=pen,align="center"){c.fillStyle=fill;c.font="bold "+size+"px Consolas,monospace";c.textAlign=align;c.fillText(text,x,y);}
function dash(c,x,y,x2,y2){c.setLineDash([4,3]);stroke(c,[[x,y],[x2,y2]],"#937f6c",1.4);c.setLineDash([]);}
function person(c,x,y,s,color=violet){c.save();c.translate(x,y);c.scale(s,s);stroke(c,[[-4,0],[-5,7]],pen,2.5);stroke(c,[[4,0],[5,7]],pen,2.5);shape(c,[[-6,0],[-5,-10],[-2,-13],[4,-12],[7,-1]],color);circle(c,0,-16,4.5,5,"#deb592");stroke(c,[[-4,-19],[-1,-22],[3,-20]],pen,2);c.restore();}
function screw(c,x,y){circle(c,x,y,3,3,"#c2a781","#826d64",.8);stroke(c,[[x-1,y+1],[x+1,y-1]],"#78635a",.7);}
function box(c,x,y,w,h,fill=cream){shape(c,[[x,y],[x+7,y-6],[x+w+7,y-6],[x+w,y]],"#e9cb91");shape(c,[[x+w,y],[x+w+7,y-6],[x+w+7,y+h-7],[x+w,y+h]],"#be9e78");panel(c,x,y,w,h,2,fill);}
function arrow(c,x,y,dir,s=1){c.save();c.translate(x,y);c.scale(s,s);if(dir)c.rotate(-Math.PI/2);shape(c,[[-15,-4],[3,-4],[3,-10],[16,0],[3,10],[3,4],[-15,4]],tomato);c.restore();}
function screen(c,x,y,w,h,fill="#d6e0b7"){panel(c,x,y,w,h,5,fill);screw(c,x+5,y+5);screw(c,x+w-5,y+h-5);}
function structure(c,week,s,run,t){
  const [a,b,z]=s,active=t>0,step=Math.min(1,t);
  const people=(n,x,y,spacing=20)=>{for(let i=0;i<n;i++)person(c,x+i*spacing,y,.72,[violet,green,tomato][i%3]);};
  if(week===13){
    box(c,132,65,316,129,"#c19970");screen(c,140,73,300,110,"#e9d4a6");
    for(let i=0;i<3;i++){const x=206+i*84;stroke(c,[[x,161],[x,91]],"#b19973",4);for(let j=0;j<s[i];j++){circle(c,x,147-j*21,9,9,[tomato,green,violet][i]);circle(c,x-2,144-j*21,2,2,cream,null);}textAt(c,[6,8,11][i]+" MIN",x,176,11);}
    textAt(c,"RECORDER    6  ·  8  ·  8  ·  11",290,224,15);if(active)person(c,117+step*70,215,.9);
  }else if(week===14){
    box(c,135,55,306,154,"#dcddae");
    const xy=(x,y)=>[181+x*95,167-y*72];
    for(let i=0;i<3;i++)stroke(c,[xy(i,0),xy(i,1)],"#acb493",5);
    for(let j=0;j<2;j++)stroke(c,[xy(0,j),xy(2,j)],"#acb493",5);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)circle(c,...xy(i,j),7,7,"#efdeb0");
    const {path}=traceRoute(s),points=path.map(([x,y])=>xy(x,Math.min(y,1.3)));stroke(c,points,"#735978",4);
    const blocked=xy(2,0);stroke(c,[[blocked[0]-10,blocked[1]-9],[blocked[0]+10,blocked[1]+9]],tomato,5);stroke(c,[[blocked[0]+10,blocked[1]-9],[blocked[0]-10,blocked[1]+9]],tomato,5);
    const goal=xy(2,1);stroke(c,[[goal[0],goal[1]],[goal[0],goal[1]-24]],pen);shape(c,[[goal[0],goal[1]-24],[goal[0]+17,goal[1]-20],[goal[0],goal[1]-15]],gold);
    const visit=active?Math.min(points.length-1,Math.floor(step*points.length)):0;person(c,points[visit][0],points[visit][1]-4,.72);
    for(let i=0;i<3;i++){arrow(c,220+i*70,227,s[i],.63);if(s[3])textAt(c,s[i]?"NORTH":"EAST",220+i*70,251,10);}
  }else if(week===15){
    const shade=a?"#ae9673":"#d3af72",slip=z?"PENCIL KIT":"kit";
    shape(c,[[170,91],[351,73],[398,171],[214,196]],shade,pen,2);
    if(a)for(let i=0;i<12;i++)stroke(c,[[185+i*13,102-i],[217+i*13,179-i]],"#8b7864",1);
    if(b){shape(c,[[179,130],[359,111],[395,171],[215,196]],b===2?"#ad8294":"#ba9164");dash(c,213,188,388,166);}
    if(b===2){shape(c,[[178,128],[191,131],[217,188],[208,186]],"#947187");}
    c.save();const d=active&&!b?step*88:0;c.translate(263+d,90+d*1.3);c.rotate(-.33);shape(c,[[-5,-30],[5,-30],[5,21],[0,30],[-5,21]],gold);shape(c,[[-5,21],[5,21],[0,31]],"#d3ad83");stroke(c,[[0,29],[0,31]],pen,2.5);stroke(c,[[-2,-24],[-2,18]],"#f8da8a",1.4);panel(c,-5,-34,10,6,1,tomato);stroke(c,[[-5,-26],[5,-26]],"#b5b2a3",2);c.restore();
    c.save();c.translate(279,151);c.rotate(-.13);panel(c,-43,-13,86,26,3,cream);textAt(c,slip,0,4,z?15:8);c.restore();
    textAt(c,"BLANK  +  SHAPE  +  LABEL",289,228,14);
  }else if(week===16){
    const n=a+1;for(let i=0;i<n;i++){let x=290-(n-1)*48+i*96;box(c,x-39,116,73,42,[green,tomato,violet][i]);stroke(c,[[x-32,158],[x-38,192]],pen,5);stroke(c,[[x+28,157],[x+34,192]],pen,5);circle(c,x,119,13,8,gold);person(c,x,112,.9);}
    screen(c,150,56,278,34,cream);textAt(c,"OPEN FOR "+(b+2)+" MINUTES",289,78,15);
    people(active?Math.min(9,Math.round(step*9)):3,202,221,22);
  }else if(week===17||week===18){
    if(week===17){
      box(c,145,84,292,101,"#d8b98d");
      for(let i=0;i<3;i++){screen(c,157+i*91,97,78,74,["#e3e0b7","#dde5ca","#e9c3a1"][i]);textAt(c,["TOOL","TURN","DONE"][i],195+i*91,146,13);}
      let px=b?167:368;panel(c,px-10,68,69,31,3,a?gold:"#bfae8d");if(a)arrow(c,px+7,82,0,.55);if(a===2)textAt(c,"GO",px+38,86,11);
      people(active?Number(run.metrics[1][1]):5,205,217);
    }else{
      if(a){shape(c,[[147,92],[225,74],[297,95],[375,74],[421,94],[421,176],[375,156],[297,180],[225,158],[147,178]],cream);stroke(c,[[225,76],[225,158]],"#b09c7b",2);stroke(c,[[297,96],[297,179]],"#b09c7b",2);}
      else box(c,166,91,246,86,cream);
      if(b!==1){circle(c,224,122,15,15,green);arrow(c,284,122,0,.72);shape(c,[[337,104],[355,135],[321,135]],violet);}
      if(b>0){textAt(c,"1  LIFT",219,b===1?137:154,12);textAt(c,"2  TURN",348,b===1?137:154,12);}
      if(z){stroke(c,[[282,142],[282,157]],tomato,4);stroke(c,[[290,142],[290,157]],tomato,4);}
      people(active?run.metrics[1][1]:4,249,220,25);
    }
  }else if(week===19){
    box(c,146,74,286,113,"#e0ceaa");
    for(let i=0;i<2;i++){const x=163+i*129,isOpen=b===1||b===(i?2:0);screen(c,x,91,119,73,isOpen?"#c1d3ad":"#c3b2a4");textAt(c,i?"LATE":"EARLY",x+60,112,13);textAt(c,isOpen?"OPEN":"CLOSED",x+60,151,18);}
    for(let i=0;i<(a?1:3);i++)panel(c,215+i*7,192-i*3,a?145:104,27,2,a?"#c2d2ae":cream);
    textAt(c,["VOICE","WORDS","VOICE + WORDS"][z],a?286:278,209,11);
    if(active)people(run.metrics[0][1].charAt(0),243,242,30);
  }else if(week===20){
    for(let i=0;i<2;i++){const on=a===2||a===i;box(c,169+i*141,86,100,84,on?"#b9d1b3":"#cbbcac");textAt(c,i?"CACHE":"LIVE",218+i*141,117,16);textAt(c,on?"READY":"OFF",218+i*141,147,13);}
    stroke(c,[[218,173],[218,185],[361,185],[361,173]],pen,2);
    panel(c,195,196,188,30,3,cream);textAt(c,["COUNT VISITS","COUNT VISITORS","COUNT FINISHES"][z],289,216,12);
    if(b)for(let i=0;i<2;i++)circle(c,217+i*141,76,9,9,gold);
    if(active)textAt(c,String(run.metrics[2][1])+" SIGNED",290,248,12);
  }else if(week===21){
    const left=[190,157,127][b],right=578-left,y=144;
    box(c,left-22,150,39,47,"#bb956f");box(c,right-18,150,39,47,"#bb956f");
    const sag=active&&parseInt(run.metrics[0][1],10)<4?15*step:0;
    if(!a)shape(c,[[left-12,y],[289,y+sag],[right+12,y],[right+12,y+5],[289,y+5+sag],[left-12,y+5]],cream);
    else{let folds=a===1?2:9;for(let i=0;i<folds;i++){let x=left+(right-left)*i/folds,dx=(right-left)/folds,sy=y+Math.sin(Math.PI*i/folds)*sag;
      shape(c,[[x,sy],[x+dx/2,sy-15],[x+dx,sy],[x+dx,sy+5],[x,sy+5]],i%2?gold:"#d0b485");}}
    dash(c,157,210,421,210);textAt(c,"REFERENCE SPAN",289,229,12);
    if(active)for(let i=0;i<Math.max(1,Math.ceil(step*4));i++){panel(c,257+i*2,126+sag-i*5,61,7,2,[violet,tomato,green,gold][i]);}
  }else if(week===22){
    const signs=[[168,"ENTRY",a!==0],[339,"EXIT",a!==1]];for(const [x,label,on] of signs){stroke(c,[[x+29,163],[x+29,195]],pen,5);screen(c,x,85,65,79,on?"#cad9b7":"#c9bca8");textAt(c,label,x+32,104,12);textAt(c,on?["TALK","CODE","NAME"][b]:"OFF",x+32,143,12);}
    stroke(c,[[195,202],[369,202]],"#8e8a73",3);arrow(c,289,202,0,.7);textAt(c,["SOUND","SYMBOLS","SOUND + SYMBOLS"][z],290,231,13);
    if(active)people(5,224,182,24);
  }else{
    const n=a+3;for(let i=0;i<n;i++){let x=290-(n-1)*24+i*48;panel(c,x-16,101,32,41,6,violet);panel(c,x-18,134,36,13,4,gold);stroke(c,[[x-14,147],[x-14,164]],pen,3);stroke(c,[[x+13,147],[x+13,164]],pen,3);}
    box(c,163,186,42,25,"#bd9974");stroke(c,[[184,182],[184+(active&&run.metrics[1][1]==="admit"?29:59),active&&run.metrics[1][1]==="admit"?144:182]],tomato,7);
    textAt(c,b?"EXACT-FIT CATCH":"SPARE-SEAT CATCH",302,230,12);if(z){screen(c,363,172,45,35,"#c0d7ba");textAt(c,"SEAT",385,194,10);}
    if(active)people(4,220+step*25,196,19);
  }
}

const points=[
  [[172,147],[256,119],[339,147]],[[191,223],[260,223],[330,223],[396,210]],[[168,96],[371,127],[330,165]],
  [[187,150],[433,70]],[[202,85],[410,157]],[[159,85],[357,151],[275,179]],[[183,207],[411,99],[364,220]],
  [[161,103],[383,73],[388,212]],[[257,121],[419,192]],[[162,173],[230,116],[356,225]],[[402,121],[211,183],[395,173]]
];
function drawTable(c,w,h,mission,s,run,t){
  c.clearRect(0,0,w,h);
  const scale=Math.min((w-12)/486,(h*.80)/251),ox=w/2-287*scale,oy=h*.60-143*scale;
  c.save();c.translate(ox,oy);c.scale(scale,scale);c.lineJoin="round";c.lineCap="round";
  // The edge of the workbench carries a fabric swatch ring, a scale ruler and loose clips.
  c.save();c.translate(53,113);c.rotate(-.24);
  for(let i=0;i<3;i++){c.save();c.rotate((i-1)*.13);shape(c,[[-11,0],[9,0],[9,47],[4,43],[0,47],[-4,43],[-11,47]],[violet,green,tomato][i],"#795d57",1);dash(c,-6,6,-6,39);c.restore();}
  circle(c,-1,1,4,4,"#b9a072",pen,1);circle(c,-1,1,1.3,1.3,cream,null);c.restore();
  c.save();c.translate(515,76);c.rotate(.15);panel(c,-7,0,14,115,2,"#cda864","#947954");for(let i=1;i<19;i++)stroke(c,[[-6,i*6],[-6+(i%3?4:8),i*6]],"#785f52",1);circle(c,0,5,1.7,1.7,"#947954",null);c.restore();
  c.save();c.translate(50,207);c.rotate(.4);for(let i=0;i<2;i++){c.strokeStyle=i?"#85786c":"#aea38b";c.lineWidth=2;c.beginPath();c.roundRect(-3+i*6,-9+i*3,7,19,3);c.stroke();}c.restore();
  shape(c,[[84,53],[477,40],[496,223],[93,242]],"#bfa47b70",null);
  shape(c,[[79,45],[479,38],[487,215],[88,232]],"#f3e5c4","#ac9271",1.2);
  shape(c,[[82,43],[121,43],[119,52],[84,51]],"#c3a4789c",null);shape(c,[[451,210],[483,208],[483,218],[450,219]],"#d0b1819e",null);
  for(let i=0;i<28;i++){const x=93+(i*73)%368,y=57+(i*37)%144;stroke(c,[[x,y],[x+2+(i%4),y-.6]],"#cdbd972d",.6);}
  structure(c,mission.week,s,run,t);
  c.restore();
  return {scale,ox,oy};
}
function validParts(m,s){return Array.isArray(s)&&s.length===m.parts.length&&s.every((v,i)=>Number.isInteger(v)&&v>=0&&v<m.parts[i].values.length);}
function describe(m,s){return m.parts.map((p,i)=>p.name+" = "+p.values[s[i]]).join(" · ");}
function compare(m,t,earlier){
  if(!earlier)return "Keep this version as a baseline. Change one part and repeat the same test to see its effect.";
  const parts=m.parts.flatMap((p,i)=>t.s[i]===earlier.s[i]?[]:[p.name+" from "+p.values[earlier.s[i]]+" to "+p.values[t.s[i]]]);
  const prior=trial(m.week,earlier.s),now=trial(m.week,t.s);
  const changes=now.metrics.flatMap(([label,val],i)=>String(prior.metrics[i][1])===String(val)?[]:[label+" went from "+prior.metrics[i][1]+" to "+val]);
  const a=parts.length?"Changed "+parts.join(", ")+". ":"Repeated the same build. ";
  return a+(changes.length?changes.join(". ")+".":"The recorded measures stayed the same.");
}
function exportRecord(m,r,prev){
  const v=trial(m.week,r.s);
  return ["THE SIGNAL WORKS","Week "+m.week+" — "+m.title,"Customer: "+m.customer,"Trial "+r.n,"",
    "CUSTOMER REQUEST",m.brief,"","BUILT",...m.parts.map((p,i)=>p.name+": "+p.values[r.s[i]]),"",
    "FIXED TRIAL CONDITIONS",m.source,"","OBSERVED",...v.metrics.map(([k,val])=>k+": "+val),v.note,
    v.pass?"Brief met.":"Revision needed.","","COMPARED WITH PRECEDING TRIAL",compare(m,r,prev),"",
    "This record describes a simulated trial with fictional island customers.",""].join("\r\n");
}
function initWorkshop(){
  const $=id=>document.getElementById(id),c=$("board").getContext("2d"),nav=[],parts=[],markers=[];
  let m,s,history=[],version=0,serial=0,frame=0,started=0,progress=0,running=false,viewWidth=0,viewHeight=0,ratio=1;
  const memories=new Map(),motion=matchMedia("(prefers-reduced-motion: reduce)");
  let still=motion.matches,storage;
  try{storage=localStorage;still=still||storage.getItem("signal-works-motion-v1")==="pause";}catch{}
  function node(parent,tag,cls,value){const a=document.createElement(tag);a.className=cls;if(value!==undefined)a.textContent=value;parent.append(a);return a;}
  function button(parent,cls,label,click){const b=node(parent,"button",cls,label);b.type="button";b.addEventListener("click",click);return b;}
  function store(){
    const state={s:[...s],history:history.slice(-4),version,serial};memories.set(m.week,state);
    try{storage?.setItem("signal-works-week-v1-"+m.week,JSON.stringify(state));}catch{}
  }
  function restore(){
    let state=memories.get(m.week);
    if(!state)try{state=JSON.parse(storage?.getItem("signal-works-week-v1-"+m.week)||"null");}catch{}
    s=state&&validParts(m,state.s)?[...state.s]:[...m.initial];
    history=Array.isArray(state?.history)?state.history.filter(r=>r&&validParts(m,r.s)&&Number.isSafeInteger(r.n)&&r.n>0).slice(-4):[];
    serial=Number.isSafeInteger(state?.serial)&&state.serial>=0?state.serial:0;serial=Math.max(serial,history.at(-1)?.n||0);
    version=Number.isSafeInteger(state?.version)&&state.version>=0?state.version:0;
  }
  function paint(){
    if(!viewWidth||!m)return;
    c.setTransform(ratio,0,0,ratio,0,0);
    const pos=drawTable(c,viewWidth,viewHeight,m,s,trial(m.week,s),progress),p=points[m.week-13];
    markers.forEach((a,i)=>{a.style.left=(pos.ox+p[i][0]*pos.scale)+"px";a.style.top=(pos.oy+p[i][1]*pos.scale)+"px";});
  }
  function resize(){
    const bounds=$("board").getBoundingClientRect();viewWidth=bounds.width;viewHeight=bounds.height;ratio=Math.min(devicePixelRatio||1,2);
    $("board").width=Math.round(viewWidth*ratio);$("board").height=Math.round(viewHeight*ratio);paint();
  }
  function summary(){
    const record=history.at(-1),box=$("report");box.hidden=!record;
    if(!record)return;
    const v=trial(m.week,record.s),draft=s.some((val,i)=>val!==record.s[i]);box.classList.toggle("pass",v.pass);
    $("trial-id").textContent="Trial "+record.n+(draft?" · earlier build":" · current build");
    $("report-title").textContent=v.pass?"The design met the brief.":"Back to the bench.";
    $("outcome").textContent=v.note;$("measurements").replaceChildren();
    v.metrics.forEach(([label,value])=>node($("measurements"),"li","measure",label+" · "+value));
    const prev=history.at(-2);$("comparison").textContent=compare(m,record,prev);
    $("download").href="data:text/plain;charset=utf-8,"+encodeURIComponent(exportRecord(m,record,prev));$("download").download="signal-works-week-"+m.week+"-trial-"+record.n+".txt";
    $("next-week").textContent=m.week<23?"Week "+(m.week+1)+" →":"Island map →";$("next-week").href=m.week<23?"#week-"+(m.week+1):"../index.html";
  }
  function update(){
    $("revision").textContent="BUILD "+String(version+1).padStart(2,"0");
    $("caption").textContent=describe(m,s);$("board").setAttribute("aria-label",m.model+". "+describe(m,s));
    parts.forEach((p,i)=>{p.value.textContent=m.parts[i].values[s[i]];p.minus.disabled=p.plus.disabled=running;markers[i].disabled=running;markers[i].setAttribute("aria-label",m.parts[i].name+", "+m.parts[i].values[s[i]]+". Cycle this part.");});
    $("test").disabled=running;$("test").textContent=running?"Running trial…":m.button+" →";
    $("motion").textContent=still?"Play motion":"Pause motion";$("motion").setAttribute("aria-pressed",String(still));summary();paint();
  }
  function adjust(i,d){
    if(running)return;
    const size=m.parts[i].values.length;s[i]=(s[i]+d+size)%size;version++;progress=0;store();update();$("announcer").textContent=m.parts[i].name+" now "+m.parts[i].values[s[i]]+".";
  }
  function open(){
    if(frame)cancelAnimationFrame(frame);frame=0;running=false;progress=0;
    const match=location.hash.match(/^#week-(1[3-9]|2[0-3])$/);m=missions[(match?Number(match[1]):13)-13];restore();
    $("week-mark").textContent=m.week;$("client").textContent=m.customer;$("name").textContent=m.title;$("request").textContent=m.brief;$("source").textContent=m.source;
    $("note-label").textContent=m.week===13?"Ferry log · 6, 8, 8 and 11 minutes":"Read the customer’s field note";
    $("note-label").parentElement.open=false;
    $("drawing-name").textContent=m.model;$("studio").href="../curriculum/founding-studios.html#week-"+m.week;$("lesson").href="../founding-level-ages-10-11.html#week-"+m.week;
    nav.forEach((a,i)=>{if(i===m.week-13)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
    parts.length=0;markers.length=0;$("parts").replaceChildren();$("handles").replaceChildren();
    m.parts.forEach((p,i)=>{
      const row=node($("parts"),"div","part");node(row,"span","part-label",(i+1)+" · "+p.name);const wrapper=node(row,"div","wheel");
      const minus=button(wrapper,"","‹",()=>adjust(i,-1)),value=node(wrapper,"strong",""),plus=button(wrapper,"","›",()=>adjust(i,1));
      minus.setAttribute("aria-label","Previous "+p.name);plus.setAttribute("aria-label","Next "+p.name);parts.push({minus,plus,value});
      let down=null,dragged=false;const mark=button($("handles"),"handle",String(i+1),()=>{if(!dragged)adjust(i,1);dragged=false;});
      mark.addEventListener("keydown",e=>{
        if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();adjust(i,e.key==="ArrowRight"?1:-1);}
      });
      mark.addEventListener("pointerdown",e=>{down=e.clientX;dragged=false;mark.setPointerCapture(e.pointerId);});
      mark.addEventListener("pointerup",e=>{if(down!==null&&Math.abs(e.clientX-down)>12){dragged=true;adjust(i,e.clientX>down?1:-1);}down=null;});
      mark.addEventListener("pointercancel",()=>{down=null;dragged=false;});markers.push(mark);
    });
    if(history.length&&s.every((val,i)=>val===history.at(-1).s[i]))progress=1;
    resize();update();
  }
  function finish(){
    if(!running)return;running=false;progress=1;if(frame)cancelAnimationFrame(frame);frame=0;
    history.push({n:++serial,s:[...s]});history=history.slice(-4);store();update();$("announcer").textContent="Trial finished. "+$("report-title").textContent;
    $("report-title").focus({preventScroll:true});$("report").scrollIntoView({block:"nearest",behavior:"instant"});
  }
  function animate(now){
    progress=Math.min(1,(now-started)/900);paint();if(progress>=1){finish();return;}frame=requestAnimationFrame(animate);
  }
  $("test").addEventListener("click",()=>{if(running)return;running=true;progress=0;started=performance.now();update();if(still)finish();else frame=requestAnimationFrame(animate);});
  $("edit").addEventListener("click",()=>{parts[0].plus.focus();$("announcer").textContent="Choose a part, change it, and repeat the trial.";});
  $("motion").addEventListener("click",()=>{still=!still;if(still&&running)finish();update();try{storage?.setItem("signal-works-motion-v1",still?"pause":"play");}catch{}});
  motion.addEventListener("change",e=>{still=e.matches;if(still&&running)finish();update();});
  for(const item of missions)nav.push($("week-"+item.week));
  window.addEventListener("hashchange",open);window.addEventListener("resize",resize);open();
}
if(typeof document!=="undefined")initWorkshop();
