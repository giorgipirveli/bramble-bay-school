"use strict";

const instruments=["Lens","Scale","Compare"];
const times=["Before","30 s","5 min"];
const conclusions=["Dissolving fits","A new material is likely","The evidence is inconclusive"];
const observations=(tag,text)=>({tag,text});
const cases=[
  {
    name:"The missing crystals",mark:"Crystal file",mission:"Where did the crystals go? Move the recording to 5 min and investigate.",
    brief:"An archive photograph shows crystals in one compartment and water in the other. In the last photograph the liquid looks clear.",
    rumor:"The crystals vanished, so the sealed vial must weigh less.",
    lead:"Pin a scale reading after mixing and compare the follow-up dishes.",
    mass:124,correct:0,required:[["1-2"],["2-2"]],hint:["Check the sealed vial on the scale at 5 min.","Compare the two follow-up dishes at 5 min."],
    finding:"The sealed vial stayed at 124 g to the nearest gram. A separate matching sample left crystal-like grains in the dry dish. Its water-only comparison left no visible grains. The observations fit crystals dissolving in the water.",
    limit:"Matching shapes support an explanation. They do not identify the grains with certainty.",
    clues:[
      [observations("Grains before mixing","Clear grains lie beside the water in separate compartments of one sealed vial."),observations("Grains shrinking","At 30 s only a few smaller grains are visible."),observations("Clear at 5 min","At 5 min the liquid looks clear. The camera can no longer pick out individual grains.")],
      [observations("Start mass · 124 g","Before mixing, the sealed vial and all its contents read 124 g."),observations("30 s mass · 124 g","At 30 s the same sealed vial reads 124 g, the same as the first reading."),observations("Final mass · 124 g","The start and 5 min readings are both 124 g. The whole sealed vial stayed on the same scale.")],
      [observations("Blank comparison","Two extra samples were set aside. One had the same water and crystals. The other had the same amount of water only."),observations("Both samples look clear","In the extra pair, the water-only sample is clear. The crystal sample has just a few grains left."),observations("Dry dishes differ","Next-day follow-up on the extra pair. The crystal-and-water dish dried with small grains resembling the originals. The water-only dish dried with no visible grains.")]
    ]
  },
  {
    name:"Dust from clear liquids",mark:"Cloud file",mission:"Two clear liquids left a white trail. Compare the mix with both controls.",
    brief:"The archive labels the two liquids A and B. The camera recorded them before mixing, then recorded the sealed mixture.",
    rumor:"The first bubbles tell us exactly which new material formed.",
    lead:"Pin a late observation of the mixture and compare the two controls at the same time.",
    mass:142,correct:1,required:[["0-2"],["2-2"]],hint:["Examine the mixture with the lens at 5 min.","At 5 min compare A with A and B with B."],
    finding:"A white solid settled in all three A-and-B trials. Neither control left a visible solid under matching conditions. A material with a different observable property may have formed.",
    limit:"This record cannot name the solid. Bubbles alone give much weaker evidence.",
    clues:[
      [observations("Two clear starting liquids","Both starting liquids look clear, with no visible solid in either compartment."),observations("A cloudy trail","At 30 s the mixture is cloudy. The camera records a few bubbles moving upward."),observations("Settled solid at 5 min","At 5 min the liquid above looks clearer. White grains remain on the bottom in all three mixture trials.")],
      [observations("Start mass · 142 g","Before mixing, this sealed vial reads 142 g."),observations("30 s mass · 142 g","At 30 s the closed vial still reads 142 g."),observations("Final mass · 142 g","Start and final masses are both 142 g. Equal readings alone cannot distinguish dissolving from a reaction.")],
      [observations("Two matched controls","The comparison vials contain A with A and B with B. The archive used equal volumes, the same containers and the same motion."),observations("Controls at 30 s","A few bubbles appear in both controls after the same motion. Both liquids stay clear."),observations("Controls stay clear","Final count of vials with a settled solid: A with B, 3 of 3. A with A, 0 of 3. B with B, 0 of 3.")]
    ]
  },
  {
    name:"The bubble rumor",mark:"Unmarked file",mission:"A fresh file has only bubbles. Decide how much the record can tell you.",
    brief:"A recorder counted bubbles in a coded sample. A second recorder watched a matching comparison containing water only. The sealed vials experienced the same motion.",
    rumor:"Eight bubbles prove that the mixture made a new gas.",
    lead:"Pin the early bubble comparison and a later observation. Check whether the sample did anything the control failed to do.",
    mass:96,correct:2,required:[["2-1"],["0-2","2-2"]],hint:["Use Compare at 30 s to see the two bubble counts.","Inspect the mixture or its comparison at 5 min."],
    finding:"At 30 s the coded sample had eight visible bubbles and the water-only control had nine. By 5 min both had zero, with no visible deposit. Bubbles from the same motion could explain the observation.",
    limit:"The records neither establish a new gas nor rule out every possible change. A test of another property would help.",
    clues:[
      [observations("No starting bubbles","The coded liquid is clear. The camera records no bubbles before the vial moves."),observations("Eight bubbles","At 30 s the coded sample has eight visible bubbles. This is one recorded count."),observations("No late deposit","At 5 min the coded sample has zero visible bubbles. The liquid looks clear, with no visible solid on the bottom.")],
      [observations("Start mass · 96 g","The entire sealed sample vial reads 96 g before the recording begins."),observations("30 s mass · 96 g","While the bubbles are visible, the sealed sample still reads 96 g."),observations("Final mass · 96 g","The sealed sample begins and ends at 96 g. This measurement cannot identify a gas.")],
      [observations("Matched motion","The coded sample and a water-only comparison begin in identical closed vials. The recorder applies the same motion to both."),observations("Bubble counts · 8 and 9","At the same instant, the coded sample has eight visible bubbles and the water-only control has nine."),observations("Both settle clear","At 5 min both vials have zero visible bubbles. Neither has a visible settled solid.")]
    ]
  }
];
function assess(record,pins,choice){
  const missing=record.required.findIndex(group=>!group.some(key=>pins.has(key)));
  if(missing!==-1)return {done:false,message:record.hint[missing]};
  if(choice!==record.correct){
    const replies=[
      "The unchanged mass and recovered grains fit material still being present. Look for the claim that explains both.",
      "Compare the late solid with the two clear controls. Choose a claim that allows a new material without naming it.",
      "The comparison bubbled too. The records cannot tell which gas was present or whether a reaction occurred."
    ];
    return {done:false,message:replies[cases.indexOf(record)]};
  }
  return {done:true,message:record.finding};
}

const brass="#dbaf65",sharp="#1e4140";
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function poly(c,points,fill,stroke,width=1.4){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function oval(c,x,y,rx,ry,fill,stroke,width=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function line(c,x1,y1,x2,y2,color,width=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function rand(i){const n=Math.sin(i*163.2+32.82)*1857.4;return n-Math.floor(n);}
function word(c,s,x,y,size,fill,align="center",bold=true){c.fillStyle=fill;c.textAlign=align;c.font=(bold?"bold ":"")+size+"px Consolas, monospace";c.fillText(s,x,y);}
function round(c,x,y,w,h,r,fill,stroke,width=1){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}}
function crystal(c,x,y,s,light=false){
  c.save();c.translate(x,y);c.scale(s,s);
  const a=light?"#fff4dc":"#d8e9d1",b=light?"#d2caa9":"#a7d2c7",edge=light?"#a39e82":"#718f88";
  poly(c,[[-4,-1],[0,-5],[4,-2],[3,3],[-2,4]],a,edge,.65);
  poly(c,[[0,-5],[1,0],[4,-2]],"#fffbe5");
  poly(c,[[1,0],[4,-2],[3,3],[-2,4]],b);c.restore();
}
function vial(c,x,y,scale,kind,caseIndex,moment,t){
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap="round";c.lineJoin="round";
  oval(c,0,8,63,11,"#0c272a70");
  // A sealed rectangular viewing bottle, drawn from its liquid layer outward.
  function shape(){
    c.beginPath();c.moveTo(-20,-125);c.lineTo(-20,-110);c.bezierCurveTo(-21,-101,-46,-103,-48,-84);
    c.lineTo(-48,-8);c.quadraticCurveTo(-48,0,-37,1);c.quadraticCurveTo(0,7,37,1);
    c.quadraticCurveTo(48,0,48,-9);c.lineTo(48,-83);c.bezierCurveTo(47,-101,21,-101,20,-110);c.lineTo(20,-125);c.closePath();
  }
  shape();c.fillStyle="#c2eddd45";c.fill();c.save();c.clip();
  const liquid=c.createLinearGradient(-40,-70,38,6);liquid.addColorStop(0,"#85c9b2");liquid.addColorStop(.55,"#bce6c8");liquid.addColorStop(1,"#78b4ab");
  if(caseIndex===0&&kind==="sample"&&moment===0){
    rect(c,-53,-65,53,75,liquid);oval(c,-25,-65,25,3.5,"#caede0","#7fb4a6");
  }else{rect(c,-53,-65,106,75,liquid);oval(c,0,-65,55,4,"#caede0","#7fb4a6");}
  const cloudy=caseIndex===1&&kind==="sample"&&moment===1;
  if(cloudy){
    for(let i=0;i<195;i++){const sx=-44+rand(i+33)*88,sy=-57+rand(i+351)*62;oval(c,sx,sy+Math.sin(i+t)*.45,1.1+rand(i+111),1.2,"#fff8dd8c");}
  }
  if(caseIndex===0&&kind==="sample"&&moment<2){
    const count=moment===0?46:7;
    for(let i=0;i<count;i++){
      const xpos=moment===0?1+rand(i+2)*40:-26+rand(i+2)*52;
      const ypos=-3-rand(i+60)*(moment===0?12:4);
      crystal(c,xpos,ypos,.55+rand(i+97)*.5);
    }
  }
  if(caseIndex===1&&kind==="sample"&&moment===2){
    for(let i=0;i<105;i++)crystal(c,-43+rand(i+11)*86,-3-rand(i+111)*6,.24+rand(i+90)*.44,true);
  }
  const bubbleCount=moment!==1?0:caseIndex===2?(kind==="sample"?8:9):caseIndex===1?4:0;
  for(let i=0;i<bubbleCount;i++){
    const bx=-33+(i*19)%64,by=-12-(i*13)%44+Math.sin(t*.9+i)*1.3,rad=2+rand(i+13)*2;
    oval(c,bx,by,rad,rad,"#eff9df88","#568e8a",.8);oval(c,bx-1,by-1,rad*.29,rad*.29,"#fffde6");
  }
  if(moment===0&&kind==="sample"&&(caseIndex===0||caseIndex===1))line(c,0,-99,0,4,"#5f8b85",2);
  const gleam=c.createLinearGradient(-46,0,46,0);gleam.addColorStop(0,"#f6ffe9a6");gleam.addColorStop(.16,"#f5ffec45");gleam.addColorStop(.36,"#eefee500");gleam.addColorStop(.85,"#37666312");gleam.addColorStop(1,"#f4ffe98c");rect(c,-49,-124,99,134,gleam);
  c.restore();shape();c.strokeStyle="#d5edd2";c.lineWidth=2;c.stroke();
  line(c,-39,-82,-39,-18,"#fbffe0b3",3);line(c,-32,-88,-32,-57,"#faffe07a",1.2);
  for(let i=0;i<5;i++)line(c,35,-17-i*12,41,-17-i*12,"#527a71",1);
  round(c,-23,-133,46,13,3,"#a88850","#d9c18a",1.4);rect(c,-22,-124,44,3,"#7e693f");
  for(let i=0;i<9;i++)line(c,-19+i*4.6,-131,-19+i*4.6,-125,"#d8b77d",1.05);
  c.restore();
}
function dish(c,x,y,s,grains){
  c.save();c.translate(x,y);c.scale(s,s);
  oval(c,0,9,57,12,"#0e2d2b77");
  oval(c,0,1,52,14,"#9fbdae","#d7ddbb",2);
  oval(c,0,-3,52,14,"#d1ddc3","#eff0ce",1.5);oval(c,0,-3,47,10,"#9fbbae","#80a896",1);
  if(grains)for(let i=0;i<37;i++){const dx=-30+rand(i+12)*60,dy=-7+rand(i+60)*9;crystal(c,dx,dy,.44+rand(i+4)*.45);}
  c.restore();
}
function meter(c,x,y,s,amount){c.save();c.translate(x,y);c.scale(s,s);
  poly(c,[[-80,-25],[-57,-36],[66,-36],[85,-25],[85,13],[-80,13]],"#8b9075","#162e2d",2);
  poly(c,[[-80,-25],[85,-25],[81,15],[-82,15]],"#b79b6a","#3c4c43",1.6);
  round(c,-46,-18,74,24,3,"#2d4c45","#e0c894",1.8);word(c,amount+" g",-8,0,15,"#e3edb5");
  oval(c,49,-5,7,7,"#51665b",sharp);line(c,49,-9,49,-2,"#e3d6a5",1.4);c.restore();}
function plaque(c,x,y,title,available){const width=Math.min(available,Math.max(54,title.length*6+14));round(c,x-width/2,y-10,width,18,2,"#e7d29e","#9a7b4f");word(c,title,x,y+3,Math.min(10,(width-7)/Math.max(1,title.length)*1.55),"#38463a");}

function drawBench(c,w,t,which,tool,moment,lens,pixels){
  const h=320;
  const shade=c.createRadialGradient(w*.48,135,8,w*.48,151,Math.max(340,w*.7));
  shade.addColorStop(0,"#729a7a");shade.addColorStop(.35,"#4b7566");shade.addColorStop(.78,"#284a44");shade.addColorStop(1,"#183636");rect(c,0,0,w,h,shade);
  for(let x=0;x<w;x+=21)line(c,x,0,x,h,"#d9e6bc0b");
  for(let y=10;y<h;y+=21)line(c,0,y,w,y,"#d9e6bc0b");
  // Brass rail and shallow archive shelf.
  rect(c,0,35,w,2,"#233e38");rect(c,0,37,w,1,"#c8b78385");
  for(let x=9;x<w;x+=15)line(c,x,39,x,39+(x%3?3:7),"#c0c6996b",1);
  const tabletop=c.createLinearGradient(0,216,0,320);tabletop.addColorStop(0,"#53776a");tabletop.addColorStop(1,"#314b42");
  poly(c,[[0,231],[w,214],[w,320],[0,320]],tabletop);line(c,0,230,w,213,"#a3ad83",1.4);
  for(let i=0;i<52;i++){const x=rand(i+17)*w,y=240+rand(i+70)*78;line(c,x,y,x+4+rand(i)*16,y-.7,"#9caa7e47",.8);}
  // Registration marks frame the part of the recording under inspection.
  for(const x of [16,w-16])for(const y of [62,294]){
    const sx=x<w/2?1:-1,sy=y<150?1:-1;
    line(c,x,y,x+11*sx,y,"#e0d1a575",1.2);line(c,x,y,x,y+11*sy,"#e0d1a575",1.2);
  }
  if(tool===0||tool===1){
    const scale=Math.min(1.43,w/223),x=w*.49,y=tool===1?222:240;
    if(tool===0){
      oval(c,x,245,86*scale,15*scale,"#23463d66");
      oval(c,x,241,85*scale,13*scale,"#bba77c","#40564a",2);
      oval(c,x,237,86*scale,13*scale,"#9eb29a","#c8c69a",1.5);
    }else meter(c,x,258,scale*.95,cases[which].mass);
    vial(c,x,y,scale,"sample",which,moment,t);
    if(w>400){
      const left=Math.min(w*.18,115),right=w-Math.min(w*.16,95);
      // Faint parallel pencil marks on the recording plate.
      word(c,"FRAME",left,129,8,"#dbe6b4", "center",false);word(c,["01","02","03"][moment],left,155,24,"#e2dbb7");
      for(let i=0;i<5;i++)line(c,right-11,123+7*i,right+(i%2?9:3),123+7*i,"#d8ddae88",.8);
    }
    plaque(c,x,291,tool===1?"SEALED VIAL + CONTENTS":"CODED SAMPLE",w*.65);
    if(tool===0){
      const r=Math.min(51,Math.max(35,w*.13)),lx=lens.x*w,ly=lens.y*h;
      // Magnify the already-painted canvas under the lens. The scale marks and glass remain aligned when moved.
      const zoom=1.62,src=r/zoom;
      c.save();c.beginPath();c.arc(lx,ly,r,0,Math.PI*2);c.clip();
      c.drawImage(c.canvas,(lx-src)*pixels,(ly-src)*pixels,src*2*pixels,src*2*pixels,lx-r,ly-r,r*2,r*2);
      oval(c,lx,ly,r,r,"#faeeb30e");c.restore();
      line(c,lx+r*.73,ly+r*.73,lx+r*1.33,ly+r*1.33,"#2f4032",12);
      line(c,lx+r*.75,ly+r*.75,lx+r*1.31,ly+r*1.31,"#bc9460",7);
      c.beginPath();c.arc(lx,ly,r,0,Math.PI*2);c.lineWidth=6;c.strokeStyle="#725a3e";c.stroke();
      c.beginPath();c.arc(lx,ly,r,0,Math.PI*2);c.lineWidth=3;c.strokeStyle="#e2c08b";c.stroke();
      c.beginPath();c.arc(lx,ly,r-5,3.48,4.65);c.lineWidth=2;c.strokeStyle="#fff1bf9e";c.stroke();
    }
  }else{
    const n=which===1?3:2,step=Math.min(158,(w-24)/n),start=w*.5-(n-1)*step*.5;
    const scale=Math.min(1.12,step/132),titles=which===1?["A + B","A + A","B + B"]:which===2?["CODED SAMPLE","WATER ONLY"]:["CRYSTAL SAMPLE","WATER ONLY"];
    for(let i=0;i<n;i++){
      const x=start+i*step;
      if(which===0&&moment===2){dish(c,x,216,scale*1.05,i===0);}
      else vial(c,x,237,scale,i===0?"sample":"control",which,moment,t);
      plaque(c,x,267,titles[i],step-5);
      let label="";
      if(which===2&&moment===1)label=i===0?"8 BUBBLES":"9 BUBBLES";
      if(which===1&&moment===2)label=i===0?"3/3 DEPOSIT":"0/3 DEPOSIT";
      if(which===0&&moment===2)label=i===0?"GRAINS":"EMPTY";
      if(label)word(c,label,x,289,Math.min(11,step/10),"#eae4b7");
    }
  }
}

function initBureau(){
  const $=id=>document.getElementById(id),canvas=$("glass"),c=canvas.getContext("2d");
  const tag=location.hash.match(/^#case-([1-3])$/);
  let current=tag?Number(tag[1])-1:0,tool=0,moment=0,lens={x:.52,y:current===0?.7:.58},animation=0,time=0,lastFrame=0;
  const systemMotion=matchMedia("(prefers-reduced-motion: reduce)");
  let still=systemMotion.matches;
  let filePins=cases.map(()=>new Set()),solved=new Set();
  try{
    const stored=JSON.parse(localStorage.getItem("matter-bureau-files-v1")||"{}");
    filePins=cases.map((_,i)=>new Set((Array.isArray(stored.pins?.[i])?stored.pins[i]:[]).filter(k=>typeof k==="string"&&/^[0-2]-[0-2]$/.test(k))));
    solved=new Set((Array.isArray(stored.solved)?stored.solved:[]).filter(k=>Number.isInteger(k)&&k>=0&&k<cases.length));
    still=still||stored.still===true;
  }catch{/* Local investigations also run without browser storage. */}
  let showClosing=false,w=0,ratio=1,viewW=0,listening=false;
  const fileButtons=[],toolButtons=[],timeButtons=[];
  function save(){try{localStorage.setItem("matter-bureau-files-v1",JSON.stringify({pins:filePins.map(s=>[...s]),solved:[...solved],still}));}catch{}}
  function add(id,text,cls,run){
    const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=text;b.addEventListener("click",run);$(id).append(b);return b;
  }
  const key=()=>tool+"-"+moment;
  const clue=()=>cases[current].clues[tool][moment];
  const say=s=>{$("feedback").textContent=s;};
  function draw(){if(!w)return;c.setTransform(ratio,0,0,ratio,0,0);drawBench(c,viewW,time,current,tool,moment,lens,ratio);}
  function resize(){
    const bounds=canvas.getBoundingClientRect();w=bounds.width;if(!w||!bounds.height)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);ratio=dpr*bounds.height/320;viewW=w*320/bounds.height;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(bounds.height*dpr);draw();
  }
  function motion(){
    $("motion").setAttribute("aria-pressed",String(still));$("motion").textContent=still?"Play motion":"Pause motion";
    if(animation)cancelAnimationFrame(animation);animation=0;lastFrame=0;draw();
    if(!still&&!document.hidden)animation=requestAnimationFrame(tick);
  }
  function tick(now){
    animation=0;if(still||document.hidden)return;
    if(!lastFrame||now-lastFrame>=80){if(lastFrame)time+=Math.min(130,now-lastFrame)/1000;lastFrame=now;draw();}
    // Only bubbles and the cloudy trail change inside a recorded frame.
    if(moment===1&&tool!==1&&current>0)animation=requestAnimationFrame(tick);
  }
  function render(){
    const record=cases[current],pins=filePins[current],code="0"+(current+1);
    $("case-title").textContent=record.name;$("case-tab").textContent=record.mark;
    $("file-number").textContent="FILE "+code+" / 03";$("mission-lede").textContent=record.mission;
    $("brief").textContent=record.brief;$("rumor").textContent=record.rumor;$("lead").textContent=record.lead;
    $("rumor").parentElement.classList.toggle("replaced",solved.has(current));
    $("rumor").previousElementSibling.textContent=solved.has(current)?"First report · revised":"The first report";
    $("view-stamp").textContent=tool===2&&current===0&&moment===2?"FOLLOW-UP / NEXT DAY":instruments[tool].toUpperCase()+" / "+times[moment].toUpperCase();
    $("readout").textContent=clue().text;
    const pinned=pins.has(key());$("pin").textContent=pinned?"Unpin this clue":"Pin this clue";$("pin").setAttribute("aria-pressed",String(pinned));
    $("pins").replaceChildren();$("empty").hidden=pins.size>0;
    for(const p of pins){
      const [a,b]=p.split("-").map(Number),entry=record.clues[a][b];
      const li=document.createElement("li"),button=document.createElement("button");
      button.type="button";button.className="pin-tag";button.textContent=entry.tag+" ↗";
      button.setAttribute("aria-label","Reopen pinned clue, "+entry.tag);
      button.addEventListener("click",()=>{tool=a;moment=b;say("");render();$("readout").focus();});
      li.append(button);$("pins").append(li);
    }
    fileButtons.forEach((b,i)=>{b.textContent="File 0"+(i+1)+(solved.has(i)?" ✓":"");b.setAttribute("aria-label","File "+(i+1)+", "+cases[i].name+(solved.has(i)?", solved":""));if(i===current)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");});
    toolButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===tool)));timeButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===moment)));
    $("review").textContent=solved.has(current)?"Reopen conclusion →":"Revise the report →";
    $("solved").hidden=!showClosing;
    if(showClosing){$("closing").textContent=conclusions[record.correct];$("finding").textContent=record.finding;$("limit").textContent=record.limit;$("next-file").textContent=current===2?"Back to the island →":"Open file 0"+(current+2)+" →";}
    canvas.setAttribute("aria-label",tool===0?"Specimen lens. Drag or use arrow keys to move the magnifier. "+clue().text:"Illustration. "+clue().text);
    motion();
  }
  function open(i){
    current=i;tool=0;moment=0;lens={x:.52,y:i===0?.7:.58};showClosing=false;$("verdict").hidden=true;say("");render();
  }
  function selectFile(i){
    const hash="#case-"+(i+1);
    if(location.hash!==hash)location.hash=hash;
    if(current!==i)open(i);
  }
  function instrument(i){tool=i;say("");render();}
  function frame(i){moment=i;say("");render();}
  function investigate(){
    if(solved.has(current)){showClosing=true;$("verdict").hidden=true;render();$("closing").focus();return;}
    if(filePins[current].size<2){
      say("Pin at least two observations from the workbench. "+cases[current].lead);$("pin").focus({preventScroll:true});return;
    }
    $("verdict").hidden=false;showClosing=false;say("");render();$("verdict-title").focus();
  }
  function file(i){
    const answer=assess(cases[current],filePins[current],i);
    if(!answer.done){say(answer.message);$("feedback").scrollIntoView({block:"nearest",behavior:"instant"});return;}
    solved.add(current);save();showClosing=true;$("verdict").hidden=true;say("");render();$("closing").focus();
  }
  cases.forEach((_,i)=>fileButtons.push(add("files","","case-nav",()=>selectFile(i))));
  instruments.forEach((label,i)=>toolButtons.push(add("tools",label,"",()=>instrument(i))));
  times.forEach((label,i)=>timeButtons.push(add("times",label,"",()=>frame(i))));
  conclusions.forEach((label,i)=>add("claims",label,"",()=>file(i)));
  $("pin").addEventListener("click",()=>{
    const pins=filePins[current],k=key(),was=pins.has(k);if(was)pins.delete(k);else pins.add(k);save();
    say((was?"Unpinned ":"Pinned ")+clue().tag+".");render();
  });
  $("review").addEventListener("click",investigate);
  $("next-file").addEventListener("click",()=>{if(current<2){selectFile(current+1);fileButtons[current].focus();}else location.href="../index.html";});
  $("motion").addEventListener("click",()=>{still=!still;motion();save();});
  systemMotion.addEventListener("change",e=>{still=e.matches;motion();});
  function setLens(x,y){
    if(tool!==0)return;
    lens={x:Math.max(.19,Math.min(.81,x)),y:Math.max(.25,Math.min(.72,y))};draw();
  }
  function point(e){const rect=canvas.getBoundingClientRect();setLens((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);}
  canvas.addEventListener("pointerdown",e=>{if(tool!==0)return;listening=true;canvas.setPointerCapture(e.pointerId);point(e);});
  canvas.addEventListener("pointermove",e=>{if(listening)point(e);});
  canvas.addEventListener("pointerup",()=>{listening=false;});
  canvas.addEventListener("pointercancel",()=>{listening=false;});
  canvas.addEventListener("keydown",e=>{
    const d={ArrowLeft:[-.055,0],ArrowRight:[.055,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key];if(!d||tool!==0)return;e.preventDefault();setLens(lens.x+d[0],lens.y+d[1]);
  });
  window.addEventListener("resize",resize);document.addEventListener("visibilitychange",motion);
  window.addEventListener("hashchange",()=>{const t=location.hash.match(/^#case-([1-3])$/),i=t?Number(t[1])-1:0;if(i!==current)open(i);});
  resize();render();
}
if(typeof document!=="undefined")initBureau();
