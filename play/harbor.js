"use strict";

const goods = [
  { id: "bread", name: "Bread", weight: 2, handling: 1 },
  { id: "mail", name: "Mail", weight: 1, handling: 1 },
  { id: "timber", name: "Timber", weight: 4, handling: 2 },
  { id: "lamps", name: "Lanterns", weight: 3, handling: 2 }
];
const crossings = [
  { name: "Breakfast on Gull Isle", place: "Gull Isle", brief: "The bakery oven is cold. Bring bread and earn at least 7 coins after costs.", weather: "Morning tide", capacity: 6, fuel: 4, need: ["bread"], target: 7, pay: [6, 4, 10, 9], hue: ["#92d8df","#ffe7b0","#48a5a2","#145565"] },
  { name: "Light the fog pier", place: "Beacon Pier", brief: "Lanterns must reach the fog pier. Earn 5 coins after costs. Watch the wind flag as you load.", weather: "Wind picking up", capacity: 7, weatherCapacity: 5, fuel: 6, need: ["lamps"], target: 5, pay: [6, 4, 10, 10], hue: ["#abcbd1","#eedfc3","#729d9b","#315c6b"] },
  { name: "Rebuild the landing", place: "Hearth Quay", brief: "Builders need timber for the landing and bread for lunch. Their budget leaves you a target of 3 coins after costs.", weather: "Evening tide", capacity: 6, fuel: 10, need: ["timber","bread"], target: 3, pay: [6, 6, 10, 13], hue: ["#b1b4d5","#ffbf82","#8fa9a2","#345870"] }
];
function balance(voyage, holds, gust) {
  const load = holds.filter(Boolean).map(id => goods.find(item => item.id === id));
  const weight = load.reduce((total, item) => total + item.weight, 0);
  const handling = load.reduce((total, item) => total + item.handling, 0);
  const gross = load.reduce((total, item) => total + voyage.pay[goods.indexOf(item)], 0);
  const limit = gust && voyage.weatherCapacity ? voyage.weatherCapacity : voyage.capacity;
  const net = gross - handling - voyage.fuel;
  const missing = voyage.need.filter(id => !holds.includes(id));
  return {weight, limit, handling, gross, net, missing, win: !missing.length && weight <= limit && net >= voyage.target};
}

const logPrefix="harbor-run-receipt-v1:";
const logLimit=12;
const cargoNames=ids=>ids.map(id=>goods.find(item=>item.id===id).name.toLowerCase()).join(" and ");
const signedCoins=n=>n<0?"−"+Math.abs(n):String(n);
const gameCoins=n=>signedCoins(n)+" game "+(Math.abs(n)===1?"coin":"coins");
function crossingRecord(crossing,holds,gust){
  const v=crossings[crossing],b=balance(v,holds,gust),time=Date.now();
  const id=globalThis.crypto?.randomUUID?.()||time.toString(36)+"-"+Math.random().toString(36).slice(2);
  return {id,time,crossing,holds:[...holds],weather:gust?"Strong gusts":v.weather,weight:b.weight,limit:b.limit,
    gross:b.gross,handling:b.handling,fuel:v.fuel,net:b.net,target:v.target,need:[...v.need],missing:[...b.missing]};
}
function isReceipt(r){
  if(!r||typeof r.id!=="string"||r.id.length>80||!Number.isSafeInteger(r.time)||r.time<0||r.time>8640000000000000)return false;
  if(!Number.isInteger(r.crossing)||!crossings[r.crossing]||typeof r.weather!=="string"||r.weather.length>80)return false;
  const known=id=>goods.some(item=>item.id===id);
  if(!Array.isArray(r.holds)||r.holds.length!==3||!r.holds.every(id=>id===null||known(id)))return false;
  const cargo=r.holds.filter(Boolean);
  if(!cargo.length||new Set(cargo).size!==cargo.length||!Array.isArray(r.need)||!r.need.length||!r.need.every(known)||!Array.isArray(r.missing))return false;
  const expected=r.need.filter(id=>!cargo.includes(id));
  if(r.missing.length!==expected.length||!expected.every(id=>r.missing.includes(id)))return false;
  return [r.weight,r.limit,r.gross,r.handling,r.fuel,r.target].every(n=>Number.isSafeInteger(n)&&n>=0)&&r.weight<=r.limit&&r.net===r.gross-r.handling-r.fuel;
}
function needOutcome(r){return r.missing.length?"Still needed "+cargoNames(r.missing)+".":"All requested cargo arrived.";}
function compareRuns(r,previous){
  if(!previous||previous.crossing!==r.crossing)return "Sail this crossing again with a different load to compare the two decisions.";
  const cargo=r.holds.filter(Boolean),old=previous.holds.filter(Boolean);
  const added=cargo.filter(id=>!old.includes(id)),removed=old.filter(id=>!cargo.includes(id));
  const change=[added.length?"added "+cargoNames(added):"",removed.length?"left "+cargoNames(removed)+" at the quay":""].filter(Boolean).join(" and ");
  let summary=change?"On this crossing you "+change+". ":"You carried the same cargo on both runs. ";
  summary+="Coins after costs went from "+signedCoins(previous.net)+" to "+signedCoins(r.net)+". ";
  if(previous.missing.length&&!r.missing.length)summary+="The island now has everything it asked for.";
  else if(!previous.missing.length&&r.missing.length)summary+="This time the island still needs "+cargoNames(r.missing)+".";
  else summary+=needOutcome(r);
  return summary;
}
function logText(r,previous){
  const v=crossings[r.crossing];
  return ["HARBOR RUN — MY SHIP’S LOG","M.V. Wren · Bramble Bay Ferry Co.","",
    "Crossing "+(r.crossing+1)+" — "+v.name,"Destination: "+v.place,"Recorded: "+new Date(r.time).toISOString(),
    "Weather: "+r.weather,"Cargo (holds 1–3): "+r.holds.map(id=>id?cargoNames([id]):"empty").join(" | "),
    "Deck: "+r.weight+" of "+r.limit+" weight units","",
    "Island paid: "+gameCoins(r.gross),"Handling: "+gameCoins(r.handling),"Fuel: "+gameCoins(r.fuel),
    "Balance: "+r.gross+" − "+r.handling+" − "+r.fuel+" = "+gameCoins(r.net),
    "Earnings target: "+gameCoins(r.target)+" ("+(r.net>=r.target?"met":"below target")+")","",
    "Island requested: "+cargoNames(r.need),"Community outcome: "+needOutcome(r),"",
    "Compared with the preceding saved run to this island:",compareRuns(r,previous),""].join("\r\n");
}

const ink = "#203c44";
function poly(ctx, points, fill, edge, width = 1.5) {
  ctx.beginPath();ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();ctx.fillStyle = fill;ctx.fill();
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
}
function line(ctx, points, color, width = 1) {
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function oval(ctx,x,y,rx,ry,fill,edge) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=1.4;ctx.stroke();}
}
function rect(ctx,x,y,w,h,fill) {ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}
function arc(ctx,x,y,r,start,end,stroke,width=1) {ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
function cargoArt(ctx,id,x,y,scale=1) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineCap="round";ctx.lineJoin="round";
  if(id==="bread"){
    for(let i=0;i<3;i++){
      ctx.save();ctx.translate(-10+i*9,-1+(i%2)*3);ctx.rotate(-.32+i*.19);
      oval(ctx,0,-7,6,16,["#e7aa53","#ffd481","#dc9747"][i],"#78523c");
      for(let j=0;j<3;j++)line(ctx,[[-3,-14+j*5],[1,-12+j*5]],"#fff0ad",1.5);
      ctx.restore();
    }
    poly(ctx,[[-20,-4],[11,-4],[19,-9],[18,9],[9,15],[-18,12]],"#bc8044",ink);
    poly(ctx,[[11,-4],[19,-9],[18,9],[9,15]],"#99653b",ink);
    for(let i=0;i<3;i++)line(ctx,[[-16,0+i*4],[9,2+i*4]],"#f3c978",1.3);
    for(let i=0;i<4;i++)line(ctx,[[-14+i*7,-3],[-11+i*6,12]],"#805332",1);
  }else if(id==="mail"){
    poly(ctx,[[-15,11],[-18,2],[-9,-13],[-8,-17],[-12,-21],[-4,-23],[1,-21],[7,-23],[9,-20],[6,-16],[15,-4],[19,7],[15,13],[0,16]],"#c65d48",ink,1.7);
    poly(ctx,[[4,-15],[11,-5],[16,6],[10,12],[3,14],[6,5]],"#a34842");
    line(ctx,[[-9,-16],[-1,-14],[7,-16]],"#ffe399",2.7);
    line(ctx,[[4,-15],[12,-11],[11,-7]],"#ffe399",1.5);
    poly(ctx,[[-11,-4],[4,-3],[4,6],[-11,5]],"#ffe6af","#704635",1);
    line(ctx,[[-11,-4],[-4,2],[4,-3]],"#8e6045",1);
  }else if(id==="timber"){
    for(let i=0;i<5;i++){
      const bx=[-16,-3,10,-10,3][i],by=[7,8,8,-3,-3][i];
      poly(ctx,[[bx-5,by-4],[bx+8,by-14],[bx+17,by-12],[bx+18,by-4],[bx+5,by+6],[bx-5,by+5]],i%2?"#bd8149":"#c79356",ink,1.1);
      line(ctx,[[bx+2,by-3],[bx+15,by-11]],"#e7b675",1);
      oval(ctx,bx,by,5.2,5,"#e9bc7b","#6b493e");arc(ctx,bx,by,2.4,-2.3,2.4,"#a36c43",.85);
    }
    line(ctx,[[4,-14],[10,-12],[10,-5]],"#4d6e62",2.5);
  }else{
    arc(ctx,0,-12,8,Math.PI,2*Math.PI,ink,2);
    poly(ctx,[[-12,-11],[-7,-16],[6,-16],[12,-11],[9,-8],[-10,-8]],"#355b5c",ink);
    poly(ctx,[[-9,-8],[9,-8],[11,8],[7,12],[-7,12],[-11,8]],"#ffd975",ink,1.5);
    poly(ctx,[[1,-6],[7,-6],[8,7],[3,9]],"#ffb755");
    poly(ctx,[[-3,6],[0,-1],[3,6],[0,9]],"#fff9be");
    line(ctx,[[-9,-8],[-7,9],[5,11],[8,-8]],"#597778",2);
    poly(ctx,[[-10,9],[8,9],[13,13],[10,16],[-12,16],[-13,13]],"#487577",ink);
    line(ctx,[[-8,13],[7,13]],"#9cbdb0",1.2);
  }
  ctx.restore();
}
function hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function cloud(ctx,x,y,s,shade){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle=shade;ctx.beginPath();ctx.moveTo(-48,6);
  ctx.bezierCurveTo(-48,0,-40,-4,-32,-2);ctx.bezierCurveTo(-28,-15,-13,-16,-6,-10);
  ctx.bezierCurveTo(-3,-29,21,-27,25,-11);ctx.bezierCurveTo(41,-14,52,-4,52,2);
  ctx.bezierCurveTo(62,1,69,4,73,6);ctx.closePath();ctx.fill();ctx.restore();
}
function hill(ctx,x,y,s,variant){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  poly(ctx,[[-148,0],[-130,-8],[-105,-11],[-92,-22],[-72,-20],[-56,-37],[-41,-41],[-32,-53],[-15,-58],[4,-44],[20,-48],[39,-36],[52,-38],[72,-22],[86,-19],[110,-9],[134,-7],[152,0]],variant?"#72a49a":"#97b7a3");
  poly(ctx,[[-72,-20],[-56,-37],[-41,-41],[-32,-53],[-15,-58],[-29,-37],[-37,-37],[-59,-17]],variant?"#a4bf9f":"#c5c6a6");
  for(let k=0;k<13;k++){const v=-70+k*12;line(ctx,[[v,-5-hash(k)*10],[v+5,-3-hash(k)*9]],variant?"#638f85":"#88a99a",1);}
  ctx.restore();
}
function pine(ctx,x,y,s,shade){ctx.save();ctx.translate(x,y);ctx.scale(s,s);poly(ctx,[[-2,0],[-1,-10],[-7,-9],[-3,-17],[-5,-16],[0,-29],[5,-15],[3,-16],[8,-7],[2,-9],[2,0]],shade);ctx.restore();}
function house(ctx,x,y,s,roof){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  poly(ctx,[[-16,-12],[0,-24],[18,-12],[17,0],[-16,0]],"#efcb8b",ink,1);
  poly(ctx,[[4,-17],[19,-11],[17,0],[4,0]],"#c5956c");
  poly(ctx,[[-20,-12],[-3,-28],[13,-25],[22,-11],[2,-14],[-5,-23],[-14,-11]],roof,ink,1);
  rect(ctx,-11,-10,5,6,"#38595b");rect(ctx,-1,-8,4,8,"#6b6656");rect(ctx,9,-8,4,4,"#485e5b");ctx.restore();
}
function lighthouse(ctx,x,y,s,t){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  poly(ctx,[[-103,0],[-90,-8],[-70,-9],[-60,-17],[-39,-15],[-17,-22],[27,-20],[48,-15],[73,-13],[94,-2],[104,0]],"#746f62",ink,1);
  poly(ctx,[[-81,-8],[-56,-19],[-33,-17],[-19,-24],[26,-23],[53,-18],[72,-14],[41,-13],[-8,-18],[-29,-11]],"#7e995f");
  house(ctx,-36,-17,.67,"#a46145");
  poly(ctx,[[-11,-22],[-7,-76],[5,-76],[12,-22]],"#f4e0a8",ink,1.3);
  poly(ctx,[[-9,-42],[-8,-55],[7,-55],[9,-42]],"#c45c48");
  poly(ctx,[[3,-76],[5,-76],[12,-22],[6,-22]],"#79837766");
  rect(ctx,-9,-84,16,11,"#35525c");rect(ctx,-6,-82,4,7,"#ffdc83");rect(ctx,0,-82,4,7,"#ffefb0");
  poly(ctx,[[-13,-84],[-2,-93],[11,-84],[9,-82],[-11,-82]],"#bd5643",ink);
  line(ctx,[[-2,-93],[-2,-98]],ink,1.6);
  line(ctx,[[-11,-74],[10,-74]],ink,2.4);line(ctx,[[-11,-72],[10,-72]],ink,.85);
  rect(ctx,-3,-35,3,5,ink);rect(ctx,-3,-64,3,5,ink);
  if(Math.cos(t*.8)>.5)poly(ctx,[[6,-81],[74,-86],[74,-77],[6,-78]],"#ffefaa3b");
  for(let i=0;i<7;i++)pine(ctx,23+i*6,-17+i*.8,.4+hash(i)*.24,"#487767");
  ctx.restore();
}
function skiff(ctx,x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  poly(ctx,[[-17,-3],[21,-3],[15,2],[-11,2]],"#5e5948");
  line(ctx,[[2,-4],[2,-36]],"#6f6652",1.4);
  poly(ctx,[[0,-34],[-14,-7],[0,-6]],"#fff0cb","#b8a98c",.7);
  poly(ctx,[[4,-30],[16,-8],[4,-7]],"#e4a26d","#b18d73",.7);ctx.restore();
}
function drawShip(ctx,x,y,s,holds,t,run){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineJoin="round";ctx.lineCap="round";
  oval(ctx,0,32,170,10,"#113f514d");
  if(run>.02){for(let i=0;i<4;i++)line(ctx,[[-126-i*4,17+i*4],[-153-i*6,22+i*3],[-175-i*8,18+i*4]],"#e7f3cc",2-i*.34);}
  // Raised stern, wheelhouse and patched canopy.
  poly(ctx,[[-134,-10],[-131,-48],[-79,-50],[-69,-10]],"#ddc39a",ink,2.4);
  poly(ctx,[[-126,-43],[-113,-44],[-113,-28],[-126,-27]],"#76b4ad",ink,1.4);
  poly(ctx,[[-108,-45],[-89,-46],[-85,-29],[-108,-28]],"#73a9a6",ink,1.4);
  line(ctx,[[-105,-41],[-100,-42],[-104,-35]],"#e2eece",1.4);
  poly(ctx,[[-139,-48],[-140,-53],[-80,-56],[-72,-52],[-73,-48]],"#c46c47",ink,2);
  rect(ctx,-125,-67,9,13,"#36505b");rect(ctx,-127,-69,13,4,"#bc6a4c");
  for(let i=0;i<3;i++){let r=(t*.45+i*.32)%1;oval(ctx,-121-r*22,-71-r*17,2+r*5,2+r*3,"rgba(102,120,119,"+((1-r)*.32)+")");}
  // Signal mast, pulleys and pennant.
  line(ctx,[[-63,-9],[-65,-99]],ink,3.6);line(ctx,[[-64,-97],[-62,-13]],"#ead09b",1.2);
  poly(ctx,[[-64,-97],[-48,-95+Math.sin(t*2)],[-39,-98],[-44,-91],[-64,-89]],"#d65b42",ink,.9);
  line(ctx,[[-65,-86],[-138,-11]],"#586461",1);line(ctx,[[-65,-88],[108,-13]],"#526660",1);
  line(ctx,[[-71,-75],[-57,-76]],ink,2);
  poly(ctx,[[-160,-11],[-139,-6],[100,-8],[141,-25],[160,-27],[153,-6],[129,15],[93,28],[-116,28],[-147,13]],"#346b75",ink,2.8);
  poly(ctx,[[-153,4],[-126,12],[97,12],[138,0],[151,-10],[147,-2],[127,17],[93,29],[-116,29],[-145,15]],"#bc6650",ink,1.2);
  poly(ctx,[[-160,-12],[-139,-8],[99,-9],[140,-26],[160,-28],[158,-22],[143,-20],[105,-4],[-139,-3],[-158,-7]],"#f3d491",ink,1.5);
  line(ctx,[[-139,5],[-113,10],[82,9],[111,5]],"#9fc3a9",1.3);
  for(let i=0;i<3;i++)oval(ctx,-121+i*15,0.5,3.2,3.2,"#ebe1b1",ink);
  for(let i=0;i<2;i++){const px=-77+i*158;line(ctx,[[px,-8],[px,0]],ink,1.5);oval(ctx,px,4,5.4,7.6,"#293f45",ink);oval(ctx,px,4,2.2,3.5,"#a08f70");}
  for(let i=0;i<3;i++)if(holds[i])cargoArt(ctx,holds[i],-38+i*57,-25,1);
  ctx.restore();
}

function paintHarbor(ctx,w,t,voyage,holds,progress,layout,gust){
  const colors=voyage.hue, h=420, drift=progress*180;
  const sky=ctx.createLinearGradient(0,0,0,205);sky.addColorStop(0,colors[0]);sky.addColorStop(1,colors[1]);rect(ctx,0,0,w,207,sky);
  const sunX=w*.68-drift*.07;
  oval(ctx,sunX,77,34,34,"#fff3c78c");oval(ctx,sunX,77,28,28,"#fff2bc");
  for(let i=0;i<7;i++){let cx=((i*206+52+t*1.6-drift*.07+250)%(w+300))-120;cloud(ctx,cx,45+hash(i+2)*56,.34+hash(i+11)*.55,"#fff4dba1");}
  for(let i=-1;i<w/150+1;i++)hill(ctx,i*170-drift*.12,188,.87+hash(i+10)*.5,false);
  for(let i=-1;i<w/200+1;i++)hill(ctx,i*220+30-drift*.23,200,.57+hash(i+24)*.73,true);
  const sea=ctx.createLinearGradient(0,193,0,h);sea.addColorStop(0,colors[2]);sea.addColorStop(1,colors[3]);rect(ctx,0,195,w,225,sea);
  rect(ctx,0,194,w,2,"#e4dfad");
  for(let i=0;i<165;i++){
    const yy=199+hash(i+308)*221, factor=(yy-195)/225;
    const range=w+100,xx=((hash(i+45)*range+t*(2+factor*2)*(i%2?1:-.6)-drift*(.26+factor)+range*4)%range)-30;
    const length=2+hash(i+100)*18*(.4+factor),shade=i%4?"#c5e2cd6b":"#265f7085";
    line(ctx,[[xx,yy],[xx+length*.45,yy+Math.sin(t+i)*.65],[xx+length,yy]],shade,.65+factor*1.2);
  }
  for(let i=0;i<18;i++){
    const yy=202+i*4.1,xx=sunX+Math.sin(i*3.3+t*.3)*(4+i*1.7);
    line(ctx,[[xx-4-i*.4,yy],[xx+4+i*.5,yy]],"#ffe6ad80",.9);
  }
  // The offshore town and rocky headland have distinct depths as the ferry moves.
  const village=w*.09-drift*.34;
  poly(ctx,[[village-104,202],[village-60,176],[village+3,162],[village+48,176],[village+88,191],[village+124,203]],"#819b79",ink,.8);
  for(let i=0;i<10;i++){const vx=village-48+i*10;pine(ctx,vx,184+Math.abs(4-i),.6+hash(i+23)*.72,"#4e786a");}
  for(let i=0;i<5;i++)house(ctx,village-54+i*24,202-i%3*4,.48+hash(i+8)*.2,["#a66454","#797767","#ab7855"][i%3]);
  lighthouse(ctx,w*.85-drift*.32,208,Math.min(1.1,Math.max(.72,w/950)),t);
  skiff(ctx,w*.61-drift*.44+Math.sin(t*.1)*4,219+Math.sin(t)*.6,.56);
  for(let i=0;i<4;i++){const bx=w*.36+i*12+Math.sin(t*.2+i)*4-drift*.12,by=89+i%3*7+Math.cos(t*.4+i);line(ctx,[[bx-4,by-1],[bx-1,by],[bx,by+2],[bx+2,by],[bx+4,by-.5]],"#526e70",1.3);}
  // Foreground quay, broad wood grain, weathered mooring rope, floats and a harbor crane.
  const edge=Math.min(188,w*.19)-drift*1.55;
  if(edge>-35){
    const top=298;ctx.save();ctx.translate(edge,top);
    poly(ctx,[[-310,-3],[-81,-15],[6,-3],[0,3],[-313,20]],"#d1a16b",ink,2);
    poly(ctx,[[-310,17],[0,0],[-1,14],[-311,30]],"#8d6851",ink,2);
    for(let i=0;i<15;i++)line(ctx,[[-i*20,-10+i*.7],[-i*20+9,1+i*.8]],"#7b6650",1);
    for(let i=0;i<5;i++){let px=-11-i*40;poly(ctx,[[px,-3],[px+7,-4],[px+5,61],[px-2,64]],"#7c6852",ink,1.6);line(ctx,[[px+2,0],[px+1,55]],"#b69768",1);}
    poly(ctx,[[-37,-10],[-33,-90],[-27,-94],[-27,-11]],"#937d57",ink,2);
    line(ctx,[[-31,-87],[-63,-109],[-103,-117]],ink,5);line(ctx,[[-31,-82],[-63,-105],[-102,-114]],"#e0b56d",2);
    line(ctx,[[-33,-87],[-50,-56],[-79,-111]],"#56685d",1.2);line(ctx,[[-101,-115],[-104,-62]],"#465752",1.1);arc(ctx,-103,-60,3,0,2.8,ink,1.5);
    cargoArt(ctx,"timber",-52,-22,.8);cargoArt(ctx,"mail",-84,-27,.75);
    line(ctx,[[-19,-9],[-16,-17],[-12,-17],[-12,-9]],ink,3.6);ctx.restore();
  }
  const buoyX=w*.88-drift*.84;
  ctx.save();ctx.translate(buoyX,340+Math.sin(t*1.5)*1.5);ctx.rotate(Math.sin(t)*.04);
  oval(ctx,0,7,12,2,"#143f504d");poly(ctx,[[-7,3],[-3,-12],[3,-12],[8,3],[4,6],[-4,6]],"#d8774f",ink,1.4);
  rect(ctx,-2,-19,4,8,"#e5d3a0");oval(ctx,0,-20,3,3,"#d16d4b",ink);ctx.restore();
  if(progress>.38){
    const dockX=w+(1-progress)*100-w*.21;
    poly(ctx,[[dockX,272],[w+40,269],[w+40,276],[dockX,280]],"#d8ad79",ink,2);
    for(let i=0;i<5;i++)rect(ctx,dockX+4+i*35,278,5,34,"#775f52");
  }
  drawShip(ctx,layout.x,layout.y,layout.scale,holds,t,progress);
  if(gust){for(let i=0;i<13;i++){const x=(w+Math.floor(t*25)+i*83)%(w+40)-25,y=80+(i*29)%148;line(ctx,[[x,y],[x+8,y+2],[x+15,y+2]],"#f9f9d7a8",1);}}
}

function startGame(){
  const el=id=>document.getElementById(id);
  const stage=el("scene"), canvas=el("waterfront"), ctx=canvas.getContext("2d");
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  let storage;
  try{storage=window.localStorage;}catch{/* Storage is optional on local files. */}
  let completed=0,paused=motionQuery.matches;
  try{
    const value=Number(storage?.getItem("harbor-run-completed-v1")||0);
    if(Number.isInteger(value)&&value>=0&&value<=crossings.length)completed=value;
    const saved=storage?.getItem("harbor-run-motion-v1");
    if(saved==="pause")paused=true;
  }catch{/* Play continues without a saved log. */}
  let current=Math.min(completed,crossings.length-1),holds=[null,null,null],pending=null,gust=false;
  let phase="dock",progress=0,lastSail=0,sceneTime=0,previousTime=0,frame=0,dragged=null;
  let records=[],savedLocally=!!storage;
  const pendingSaves=new Map();
  let cssW=0,cssH=0,pixelRatio=1;
  const routeButtons=[],cargoButtons=[],holdButtons=[];
  const format=n=>n<0?"−"+Math.abs(n):String(n);
  const coins=n=>format(n)+" "+(Math.abs(n)===1?"coin":"coins");
  const names=ids=>ids.map(id=>goods.find(g=>g.id===id).name.toLowerCase()).join(" and ");
  const voice=s=>{el("feedback").textContent=s;};
  function newButton(box,cls,callback){
    const b=document.createElement("button");b.type="button";b.className=cls;b.addEventListener("click",callback);box.append(b);return b;
  }
  function part(parent,tag,cls,txt){const a=document.createElement(tag);a.className=cls;if(txt!==undefined)a.textContent=txt;parent.append(a);return a;}
  function readLog(){
    const found=[];
    if(!storage)return found;
    try{
      for(let n=0;n<storage.length;n++){
        const key=storage.key(n);if(!key?.startsWith(logPrefix))continue;
        try{const value=JSON.parse(storage.getItem(key));if(isReceipt(value)&&key===logPrefix+value.id)found.push(value);}catch{/* Ignore a damaged entry. */}
      }
    }catch{savedLocally=false;}
    return found;
  }
  function recent(list){
    return [...new Map(list.map(r=>[r.id,r])).values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
  }
  function remember(r){
    const all=recent([...readLog(),...records]);
    if(all.length)r.time=Math.max(r.time,all[all.length-1].time+1);
    all.push(r);records=all.slice(-logLimit);pendingSaves.set(r.id,r);
    for(const old of all.slice(0,-logLimit))pendingSaves.delete(old.id);
    if(storage){
      try{
        for(const entry of pendingSaves.values()){
          storage.setItem(logPrefix+entry.id,JSON.stringify(entry));pendingSaves.delete(entry.id);
        }
        for(const old of all.slice(0,-logLimit))storage.removeItem(logPrefix+old.id);
        savedLocally=true;
      }catch{savedLocally=false;}
    }
  }
  function prior(record){const i=records.findIndex(r=>r.id===record.id);return records.slice(0,i).reverse().find(r=>r.crossing===record.crossing);}
  function download(link,r,prev){
    link.href="data:text/plain;charset=utf-8,"+encodeURIComponent(logText(r,prev));
    link.download="harbor-run-crossing-"+(r.crossing+1)+"-"+r.id.slice(0,8)+".txt";
  }
  function renderLog(){
    const box=el("voyage-log"),rows=el("log-entries");box.hidden=records.length===0;
    if(!records.length)return;
    el("log-storage").textContent=savedLocally?"Your last 12 crossings stay on this device. Open an entry to keep a copy.":"This tab holds your last 12 crossings. Download an entry to keep it after you leave.";
    const expanded=new Set([...rows.querySelectorAll("details[open]")].map(d=>d.dataset.run));
    rows.replaceChildren();
    for(const r of [...records].reverse()){
      const previous=prior(r),d=part(rows,"details",""),v=crossings[r.crossing];d.dataset.run=r.id;d.open=expanded.has(r.id);
      const date=new Date(r.time).toLocaleString(undefined,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
      part(d,"summary","",v.place+" · "+date+" · "+gameCoins(r.net));
      part(d,"p","","Cargo: "+cargoNames(r.holds.filter(Boolean))+". "+r.weather+". Deck weight "+r.weight+" of "+r.limit+".");
      part(d,"p","","The island paid "+r.gross+". Handling cost "+r.handling+" and fuel cost "+r.fuel+". Balance: "+signedCoins(r.net)+". Target: "+r.target+".");
      part(d,"p","","The island requested "+cargoNames(r.need)+". "+needOutcome(r));
      part(d,"p","",compareRuns(r,previous));
      const a=part(d,"a","download","Download this crossing");download(a,r,previous);
    }
  }
  function drawIcon(icon,id){
    const p=Math.min(window.devicePixelRatio||1,2),w=icon.clientWidth,h=icon.clientHeight;if(!w||!h)return;
    icon.width=Math.ceil(w*p);icon.height=Math.ceil(h*p);const c=icon.getContext("2d");c.scale(p,p);
    const s=Math.min(w/52,h/48,1.36);oval(c,w/2,h*.74,19*s,3*s,"#8e774030");cargoArt(c,id,w/2,h*.56,s);
  }
  for(let i=0;i<crossings.length;i++){
    const b=newButton(el("routes"),"route",()=>reset(i));
    part(b,"span","route-number",String(i+1).padStart(2,"0"));part(b,"span","route-meta");routeButtons.push(b);
  }
  for(const [i,item] of goods.entries()){
    const b=newButton(el("cargo"),"crate",()=>choose(item.id));
    b.setAttribute("aria-describedby","load-help");
    const icon=part(b,"canvas","");icon.setAttribute("aria-hidden","true");
    part(b,"span","crate-name",item.name);part(b,"span","crate-stats");part(b,"span","crate-money");part(b,"span","cargo-tag");
    cargoButtons[i]=b;
  }
  for(let i=0;i<3;i++)holdButtons.push(newButton(el("slots"),"hold",()=>visitHold(i)));
  function dragSource(btn,findCargo){
    btn.addEventListener("dragstart",event=>{
      dragged=phase==="dock"?findCargo():null;
      if(!dragged){event.preventDefault();return;}
      event.dataTransfer.effectAllowed="move";
      event.dataTransfer.setData("text/plain",dragged);
      stage.classList.add("placing");
    });
    btn.addEventListener("dragend",()=>{dragged=null;stage.classList.remove("placing");});
  }
  cargoButtons.forEach((btn,i)=>dragSource(btn,()=>goods[i].id));
  holdButtons.forEach((btn,i)=>{
    dragSource(btn,()=>holds[i]);
    btn.addEventListener("dragover",event=>{if(dragged&&phase==="dock"){event.preventDefault();event.dataTransfer.dropEffect="move";}});
    btn.addEventListener("drop",event=>{
      if(!dragged||phase!=="dock")return;
      event.preventDefault();
      const id=dragged,old=holds.indexOf(id),displaced=holds[i];dragged=null;pending=null;stage.classList.remove("placing");
      if(old===i)return;
      if(old!==-1)holds[old]=displaced;
      holds[i]=id;
      let note="Placed "+names([id])+" in hold "+(i+1)+".";
      if(displaced)note+=" "+names([displaced])+(old===-1?" went back to the quay.":" moved to hold "+(old+1)+".");
      afterLoad(note);
    });
  });
  el("cargo").addEventListener("dragover",event=>{if(dragged&&holds.includes(dragged))event.preventDefault();});
  el("cargo").addEventListener("drop",event=>{
    if(!dragged||!holds.includes(dragged)||phase!=="dock")return;
    event.preventDefault();const id=dragged;dragged=null;stage.classList.remove("placing");choose(id);
  });
  function show(){
    const v=crossings[current],b=balance(v,holds,gust);
    el("crossing").textContent="Crossing "+String(current+1).padStart(2,"0")+" / 03";
    el("mission").textContent=v.name;el("order").textContent=v.brief;
    el("port").textContent=phase==="arrived"?v.place:phase==="sailing"?"On the water":"East Quay";
    el("weather").textContent=gust?"Strong gusts · limit 5":v.weather;
    el("weight").textContent=b.weight+" / "+b.limit+" units";el("weight").className=b.weight>b.limit?"over":"";
    el("gross").textContent=b.gross;el("cost").textContent=b.handling+" + "+v.fuel;el("net").textContent=format(b.net);
    el("sail").disabled=phase!=="dock";el("sail").firstChild.textContent=phase==="arrived"?"Moored ":phase==="sailing"?"Crossing… ":"Set sail ";
    el("motion").setAttribute("aria-pressed",String(paused));el("motion").textContent=paused?"Play scene motion":"Pause scene motion";
    routeButtons.forEach((btn,i)=>{
      btn.disabled=i>completed||phase==="sailing";btn.setAttribute("aria-label","Crossing "+(i+1)+", "+crossings[i].name+(i>completed?", locked":""));
      if(i===current)btn.setAttribute("aria-current","step");else btn.removeAttribute("aria-current");
      btn.lastChild.textContent=i<completed?"Landed":i>completed?"Locked":"Open";
    });
    goods.forEach((item,i)=>{
      const btn=cargoButtons[i],loaded=holds.includes(item.id),tag=btn.querySelector(".cargo-tag");
      btn.disabled=phase!=="dock";btn.draggable=phase==="dock";btn.setAttribute("aria-pressed",String(loaded));btn.classList.toggle("pending",pending===item.id);
      btn.querySelector(".crate-stats").textContent=item.weight+" wt · pays "+v.pay[i];
      btn.querySelector(".crate-money").textContent="Handling "+item.handling;
      tag.textContent=loaded?"Aboard":pending===item.id?"Swap":"";
      tag.hidden=!tag.textContent;
      btn.setAttribute("aria-label",item.name+", weight "+item.weight+", island pays "+v.pay[i]+", handling "+item.handling+(loaded?", aboard, unload":", load"));
    });
    holdButtons.forEach((btn,i)=>{
      btn.disabled=phase!=="dock";btn.draggable=phase==="dock"&&!!holds[i];btn.classList.toggle("filled",!!holds[i]);btn.classList.toggle("swap",!!pending);
      btn.textContent=holds[i]?"":"+";btn.setAttribute("aria-label","Hold "+(i+1)+", "+(holds[i]?names([holds[i]]):"empty")+(pending?", place "+names([pending]):holds[i]?", unload":""));
    });
    el("load-help").textContent=pending?"Choose the hold to swap with "+names([pending])+".":"Tap a crate to load it, or drag it to a hold. Tap a loaded hold to unload.";
    stage.classList.toggle("sailing",phase==="sailing");stage.classList.toggle("arrived",phase==="arrived");
    draw();
  }
  function afterLoad(message){
    if(current===1&&!gust&&holds.some(Boolean)){
      gust=true;message+=" The wind flag snaps! Deck limit drops from 7 to 5 units.";
    }
    voice(message);show();
  }
  function flyCargo(id,hold,aboard){
    if(paused||!Element.prototype.animate)return;
    const card=cargoButtons[goods.findIndex(g=>g.id===id)].querySelector("canvas");
    const start=(aboard?card:holdButtons[hold]).getBoundingClientRect();
    const end=(aboard?holdButtons[hold]:card).getBoundingClientRect();
    const from={x:start.left+start.width/2-27,y:start.top+start.height/2-27};
    const to={x:end.left+end.width/2-27,y:end.top+end.height/2-27};
    if(Math.min(from.y,to.y)<-54||Math.max(from.y,to.y)>innerHeight)return;
    const icon=document.createElement("canvas");icon.width=108;icon.height=108;icon.className="travelling-crate";icon.setAttribute("aria-hidden","true");
    document.body.append(icon);const c=icon.getContext("2d");cargoArt(c,id,54,62,2.45);
    const path=(x,y,a)=>"translate("+x+"px,"+y+"px) rotate("+a+"deg)";
    const anim=icon.animate([{transform:path(from.x,from.y,0)},{transform:path((from.x+to.x)/2,(from.y+to.y)/2-45,-9),offset:.5},{transform:path(to.x,to.y,0)}],{duration:420,easing:"ease-in-out"});
    anim.onfinish=anim.oncancel=()=>icon.remove();
  }
  function choose(id){
    if(phase!=="dock")return;
    const old=holds.indexOf(id);
    if(old!==-1){holds[old]=null;pending=null;afterLoad(names([id])+" returned to the quay.");flyCargo(id,old,false);return;}
    const open=holds.indexOf(null);
    if(open!==-1){holds[open]=id;pending=null;afterLoad("Loaded "+names([id])+" into hold "+(open+1)+".");flyCargo(id,open,true);return;}
    pending=pending===id?null:id;
    voice(pending?"All holds are full. Tap a hold to trade its cargo for "+names([id])+".":"Swap cancelled.");show();
  }
  function visitHold(i){
    if(phase!=="dock")return;
    if(pending){const old=holds[i];holds[i]=pending;pending=null;afterLoad("Swapped "+names([old])+" for "+names([holds[i]])+".");flyCargo(holds[i],i,true);}
    else if(holds[i])choose(holds[i]);
    else{voice("Hold "+(i+1)+" is empty. Pick a crate from the quay.");cargoButtons[0].focus();}
  }
  function reset(i,keep=false){
    if(phase==="sailing")return;
    current=i;
    phase="dock";progress=0;holds=[null,null,null];pending=null;gust=false;
    el("receipt").hidden=true;voice(keep?"Same crossing, fresh load. Try a different cargo decision.":"");show();wake();
  }
  function sail(){
    if(phase!=="dock")return;
    const b=balance(crossings[current],holds,gust);
    if(!b.weight){voice("The deck is empty. Choose a crate on the quay to take aboard.");cargoButtons[0].focus();return;}
    if(b.weight>b.limit){voice("Too heavy by "+(b.weight-b.limit)+" weight "+(b.weight-b.limit===1?"unit.":"units.")+" Tap a loaded hold to lighten the ferry.");holdButtons[holds.findIndex(Boolean)].focus();return;}
    pending=null;phase="sailing";lastSail=performance.now();progress=0;voice("Lines off. The Wren is crossing to "+crossings[current].place+".");show();
    if(paused)arrive();else wake();
  }
  function arrive(){
    if(phase!=="sailing")return;
    const v=crossings[current],b=balance(v,holds,gust);
    phase="arrived";progress=1;
    if(b.win){completed=Math.max(completed,current+1);try{storage?.setItem("harbor-run-completed-v1",String(completed));}catch{}}
    el("receipt").hidden=false;el("destination").textContent=v.place+" · Delivery receipt";
    el("result-title").textContent=b.win?(current===2?"The landing crew can start!":"The island has its delivery!"):"The ferry made it. Try a new load.";
    let outcome=b.missing.length?"The island still needs "+names(b.missing)+". ":b.win?"":"The delivery arrived. ";
    outcome+="You collected "+b.gross+", paid "+b.handling+" for handling and "+v.fuel+" for fuel. ";
    outcome+=b.net<0?"You lost "+coins(Math.abs(b.net))+".":"You kept "+coins(b.net)+".";
    if(!b.win&&b.net<v.target)outcome+=" Look for a cargo swap that reaches "+v.target+".";
    el("result-note").textContent=outcome;
    const record=crossingRecord(current,holds,gust);remember(record);
    const previous=prior(record);
    el("comparison").textContent=compareRuns(record,previous);download(el("save-run"),record,previous);renderLog();
    el("next").hidden=!b.win;el("next").textContent=current===2?"Return to the harbor map →":"Open crossing "+(current+2)+" →";
    el("replay").textContent="Change my cargo";voice("");show();el("result-title").focus({preventScroll:true});el("receipt").scrollIntoView({block:"nearest",behavior:"instant"});
  }
  function layout(){
    const w=cssW/cssH*420,s=cssW<550?1.35:Math.min(1.25,Math.max(1.06,w/900));
    const x=w*(.51+progress*.12);
    const y=295+(paused?0:Math.sin(sceneTime*1.35)*1.35);
    return {w,x,y,scale:s};
  }
  function draw(){
    if(!cssW||!cssH)return;
    const {w,x,y,scale}=layout();
    ctx.setTransform(pixelRatio*cssH/420,0,0,pixelRatio*cssH/420,0,0);
    paintHarbor(ctx,w,sceneTime,crossings[current],holds,progress,{x,y,scale},gust);
    // Keep accessible hit targets aligned with the physical cargo, including on narrow screens.
    holdButtons.forEach((btn,i)=>{
      const px=(x+(-38+i*57)*scale)*cssH/420,py=(y-24*scale)*cssH/420;
      const size=Math.max(40,Math.min(50,51*scale*cssH/420));
      btn.style.left=px+"px";btn.style.top=py+"px";btn.style.width=size+"px";btn.style.height=size+"px";
    });
  }
  function resize(){
    const bounds=stage.getBoundingClientRect();cssW=bounds.width;cssH=bounds.height;pixelRatio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(cssW*pixelRatio);canvas.height=Math.round(cssH*pixelRatio);
    goods.forEach((item,i)=>drawIcon(cargoButtons[i].querySelector("canvas"),item.id));draw();
  }
  function tick(now){
    frame=0;if(document.hidden)return;
    if(previousTime&&now-previousTime<32){wake();return;}
    if(previousTime)sceneTime+=Math.min(now-previousTime,96)/1000;
    previousTime=now;
    if(phase==="sailing"){const p=Math.min(1,(now-lastSail)/2500);progress=p*p*(3-2*p);if(p===1){arrive();}}
    draw();wake();
  }
  function wake(){if(!frame&&!document.hidden&&!paused)frame=requestAnimationFrame(tick);}
  function motion(value){
    paused=value;if(frame)cancelAnimationFrame(frame);frame=0;previousTime=0;
    if(paused&&phase==="sailing")arrive();
    show();wake();
  }
  el("sail").addEventListener("click",sail);
  el("replay").addEventListener("click",()=>{reset(current,true);cargoButtons[0].focus();});
  el("next").addEventListener("click",()=>{
    if(current<2){reset(current+1);cargoButtons[0].focus();}
    else window.location.href="../index.html";
  });
  el("motion").addEventListener("click",()=>{motion(!paused);try{storage?.setItem("harbor-run-motion-v1",paused?"pause":"play");}catch{}});
  motionQuery.addEventListener("change",e=>motion(e.matches));
  document.addEventListener("visibilitychange",()=>{previousTime=0;if(!document.hidden)wake();});
  window.addEventListener("resize",resize);
  records=recent(readLog()).slice(-logLimit);renderLog();
  window.addEventListener("storage",event=>{
    if(event.key===null||event.key.startsWith(logPrefix)){records=recent([...readLog(),...pendingSaves.values()]).slice(-logLimit);renderLog();}
  });
  resize();show();wake();
}
if(typeof document!=="undefined")startGame();
