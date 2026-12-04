"use strict";

const weeks = [
  { name: "Start with evidence", role: "Harbour listener", place: "Arrival quay", kind: "evidence", rounds: [
    {title:"The missing first step",person:"Noa, dock host",ask:"Three visitors stopped at the entrance. What would help them take their first step?",fund:12,
      file:["Host’s tally · Three arrivals paused at the sign. Two said they could not find the first instruction.","Poster poll · Nine people liked the festival colours.","Rumour · Someone thinks a louder bell would bring a crowd."],proof:0,
      offers:[["Bigger flags",7,"The entrance looks brighter.",0],["Test a first-step sign",9,"New arrivals can try a visible first instruction.",1],["A second bell",12,"The bell rings at the same confusing sign.",0]]},
    {title:"After the last ferry",person:"Ina, evening usher",ask:"The daytime sign worked. Tonight’s visitors arrive after the opening speech. Pick evidence for a different promise.",fund:11,
      file:["Colour vote · Six visitors liked the green banners.","Arrival log · Four late arrivals missed the spoken start. Three asked for instructions they could reopen.","Old layout · The first event used two doors."],proof:1,
      offers:[["Longer opening speech",8,"Late arrivals still miss the start.",0],["Paint the entrance",6,"The doorway is visible.",0],["A replayable welcome",10,"Late arrivals can open the instructions on demand.",1]]}]},
  { name:"Read a budget",role:"Quote checker",place:"Print stall",kind:"quotes",rounds:[
    {title:"The cheapest-looking board",person:"Lio, sign painter",ask:"Order at least 12 direction cards. The stall is across the water. Keep at least 2 credits in the purse.",fund:18,reserve:2,need:12,
      file:["Delivery sheet · All listed freight is payable once per order.","Packing list · Whole packs only. Each column shows cards per pack, pack price and freight."],
      offers:[["Dock press",6,6,5],["Hill printer",4,4.5,2],["Quay studio",12,16,2]]},
    {title:"One late shipment",person:"Tala, quiet-room host",ask:"Buy 15 cards for a bigger session. Leave 1.50 credits for a last-minute correction.",fund:23,reserve:1.5,need:15,
      file:["New booking · Fifteen desks need one card each.","Supplier update · Freight is charged even if a single pack already contains enough cards."],
      offers:[["Dock press",8,9.5,2],["Hill printer",5,6.5,3],["Quay studio",15,21.5,1]]}]},
  { name:"Scale a plan",role:"Supply dispatcher",place:"Packing shed",kind:"packs",rounds:[
    {title:"A boatload of kits",person:"Paz, workshop leader",ask:"Send 17 seats’ worth of making kits today, with no more than two spare kits to store.",fund:25,need:17,spare:2,packs:[["Small case",4,6],["Large case",7,9]],
      file:["Manifest · Small cases carry four kits. Large cases carry seven.","Shed note · Empty shelf space holds only two spare kits."]},
    {title:"An extra table opens",person:"Emil, storekeeper",ask:"Twenty-three makers are coming. The shed can hold one leftover kit, and no more.",fund:34,need:23,spare:1,packs:[["Small case",5,7],["Large case",8,11]],
      file:["New manifest · Suppliers changed the pack sizes. Read both labels again.","Storage note · Any order beyond 24 kits blocks the returning boat."]}]},
  { name:"The same whole",role:"Banner designer",place:"Signal wall",kind:"shares",rounds:[
    {title:"Half of which banner?",person:"Ada, guide maker",ask:"Buy a banner design giving at least 8 panels to directions and 4 to the welcome picture.",fund:15,minA:8,minB:4,
      file:["Maker’s key · Every banner panel is one equal square. The whole banner can change size.","Wayfinding trial · Readers need eight full panels for directions. The illustration needs four."],
      offers:[["Half of a 12-panel banner",12,6,10],["Half of a 16-panel banner",16,8,14],["Three quarters of 12 panels",12,9,12]]},
    {title:"The welcome picture grows",person:"Mina, illustrator",ask:"Reserve at least 8 direction panels and 6 picture panels. Compare shares using the size of each whole.",fund:14,minA:8,minB:6,
      file:["Printer · A small banner has 12 panels. A large one has 16.","Art desk · The new picture needs six panels for labels."],
      offers:[["Two thirds of 12 panels",12,8,10],["Three quarters of 16 panels",16,12,13],["Half of 16 panels",16,8,14]]}]},
  { name:"Add shares fairly",role:"Public-space delegate",place:"Festival floor",kind:"allocation",rounds:[
    {title:"One floor, two promises",person:"Iri, floor steward",ask:"Divide twelve equal tiles. Give signs at least one third and quiet making at least one quarter. Keep four or more tiles open for walking.",fund:13,units:12,minA:4,minB:3,free:4,prices:[2,1],names:["Signs","Quiet making"],
      file:["Floor plan · There are 12 equal tiles in the whole room.","Booking · Walking space stays unallocated. Sign tiles cost two credits, quiet tiles one."]},
    {title:"Room for audio guides",person:"Ved, access delegate",ask:"A different room has 16 equal tiles. Signs need at least one quarter, quiet making needs three eighths, and the path needs six.",fund:17,units:16,minA:4,minB:6,free:6,prices:[2,1.5],names:["Signs","Quiet making"],
      file:["Survey · Four tiles make a quarter of this room. Two tiles make an eighth.","New quote · Each quiet tile costs 1.50 credits to equip."]}]},
  { name:"Decide with mixed amounts",role:"Session conductor",place:"Listening hall",kind:"schedule",rounds:[
    {title:"Half an hour by the tide clock",person:"Rafi, hall host",ask:"Fit two activities into half an hour. Allow a ten-minute demonstration and at least fifteen minutes of quiet practice, plus the fixed changeover.",fund:15,slots:6,setup:1,minA:2,minB:3,prices:[3,2],names:["Demo","Practice"],
      file:["Tide clock · Each segment is five minutes. The changeover uses one segment.","Room hire · Each demo segment costs 3 credits and practice costs 2."]},
    {title:"The ferry leaves earlier",person:"Jia, ferry host",ask:"The hall is available for 25 minutes. Arrange ten minutes of demo, ten minutes of practice and the changeover.",fund:12,slots:5,setup:1,minA:2,minB:2,prices:[3.5,2],names:["Demo","Practice"],
      file:["Revised booking · Available time is five five-minute segments.","Host · One segment still belongs to the changeover even for a shorter session."]}]},
  { name:"Find a part of a part",role:"Print plate maker",place:"Map workshop",kind:"overlay",rounds:[
    {title:"A window inside the map",person:"Nuri, map artist",ask:"The reusable plate has 24 panels. Choose the map area and a patterned part inside it so exactly 6 panels carry the direction key.",fund:20,goal:6,rates:[1,0.5],
      file:["Printer · Ink for each map panel costs 1 credit. A patterned key panel adds half a credit.","Plate · Choose the share of the whole for the map, then the share of that map for the key."]},
    {title:"A smaller reading window",person:"Ona, caption editor",ask:"Use the same plate to mark exactly 4 key panels. Today the whole map may use at most 12 panels.",fund:14,goal:4,maxMap:12,rates:[0.75,1],
      file:["Editor · Four high-contrast key panels will fit the new caption.","Supplier · Map ink now costs 0.75 credits per panel and overprinting costs one extra."]}]},
  { name:"Share unit fractions",role:"Material librarian",place:"Ribbon store",kind:"kits",rounds:[
    {title:"Quarter-roll flags",person:"Timo, flag librarian",ask:"Prepare eight separate ribbons, each exactly one quarter of a roll. Choose the number of whole rolls and the cut size.",fund:12,need:8,denom:4,price:5,spare:0,
      file:["Flag pattern · Each completed ribbon must be one quarter of an original roll.","Librarian · Whole rolls cost 5 credits. No spare cut pieces can be stored."]},
    {title:"A third for each crew",person:"Eli, crew coordinator",ask:"Nine crews each need exactly one third of a roll. Leave at least 2 credits unspent.",fund:20,reserve:2,need:9,denom:3,price:6,spare:0,
      file:["Pattern change · A third-roll ribbon is wide enough for each new flag.","Counter · Count the whole rolls bought separately from the pieces produced."]}]},
  { name:"Build a reserve",role:"Contingency keeper",place:"Harbour office",kind:"reserve",rounds:[
    {title:"A gust before opening",person:"Sia, reserve keeper",ask:"Open a workshop with instructions and a welcome host. Protect one quarter of the 24-credit fund against a surprise repair.",fund:24,reserve:6,shock:5,services:[["Readable guide",8,"directions"],["Welcome host",9,"welcome"],["Decorative bunting",6,"decoration"]],needs:["directions","welcome"],
      file:["Council minute · Hold back six credits until the late inspection.","Visitor note · A welcome and instructions are promised. Decorations are optional."]},
    {title:"The event gets larger",person:"Rua, repair steward",ask:"Provide directions and a way to join without sound. Protect 20% of the 30-credit fund.",fund:30,reserve:6,shock:6,services:[["Marked route",11,"directions"],["Music leader",8,"music"],["Caption relay",12,"captions"]],needs:["directions","captions"],
      file:["Promise · A marked route and captions are required for the new event.","Repair rule · The reserve is set before a late cost arrives."]}]},
  { name:"Measure what fits",role:"Access planner",place:"Passage gate",kind:"fit",rounds:[
    {title:"The narrow turn",person:"Koa, trolley driver",ask:"Move a 4 by 2 tile trolley through one rectangular checkpoint. You may give the trolley a quarter turn before entering.",fund:12,cart:[4,2],
      file:["Survey · All dimensions are in the same 10 cm grid units. Match width and depth separately.","Permit · The route fee pays only for the checkpoint you choose."],
      offers:[["Market door",3,3,6],["Quiet passage",2,5,8],["Cargo arch",5,4,15]]},
    {title:"A longer equipment crate",person:"Ari, maker",ask:"Move a 5 by 2 tile crate. A 4 by 4 space has plenty of area but check both edges.",fund:11,cart:[5,2],
      file:["Survey · Measure the crate edges after rotating it.","Fee board · The main arch now charges 14 credits."],offers:[["Square court",4,4,5],["Main arch",6,3,14],["Side gate",2,5,10]]}]},
  { name:"Build for volume",role:"Model engineer",place:"Store loft",kind:"volume",rounds:[
    {title:"A cupboard for twelve cubes",person:"Bea, loft keeper",ask:"Choose one storage model for at least 12 supply cubes. The shelf is 4 wide, 3 deep and 2 high. Keep the marked front facing out.",fund:14,space:[4,3,2],need:12,
      file:["Model scale · Each box is shown as width × depth × height in cubes.","Shelf rule · The marked front and lid must stay in their indicated positions."],offers:[["Tower",2,2,3,9],["Flat bay",3,2,2,13],["Narrow tray",4,2,1,8]]},
    {title:"The low shelf",person:"Bo, supply keeper",ask:"Store at least 18 supply cubes in a shelf 4 wide, 3 deep and 2 high. Keep the same orientation.",fund:17,space:[4,3,2],need:18,
      file:["Booking · Eighteen supplies need covered space.","New offer · The tallest model has enough volume, but the shelf still has a low ceiling."],offers:[["High rack",3,2,3,13],["Long case",4,2,2,12],["Square locker",3,3,2,16]]}]},
  { name:"Defend a budget",role:"Council chair",place:"Council chamber",kind:"hearing",rounds:[
    {title:"Let both groups through",person:"Mara, session chair",ask:"Choose a proposal that serves both late arrivals and readers who need a quiet start, while retaining 4 credits. State which evidence your decision uses.",fund:28,reserve:4,
      file:["Arrival trial · A replayable first step helped three late arrivals. A quiet text start let all four test readers begin.","Poster poll · Ten voters wanted a painted arch.","Sponsor note · A bigger banner might attract more visitors."],proof:0,
      offers:[["Big banner and speech",19,"An opening speech still misses late arrivals.",0],["Text guide and replay",22,"Both groups can start, and a reserve remains.",1],["Quiet guide and live encore",27,"Both groups have a route, but the reserve is too small.",1]]},
    {title:"An independent final hearing",person:"Jo, incoming chair",ask:"The replay service has lost its connection. Choose an affordable plan that lets both late and offline visitors start, and leave 5 credits.",fund:30,reserve:5,
      file:["Old minutes · The live replay worked last term.","New joint trial · Downloadable and preprinted guides worked offline. Two late arrivals used a posted first step unaided.","Store advert · A new speaker has more volume."],proof:1,
      offers:[["Repeat the live stream",21,"Offline visitors still cannot load the instructions.",0],["Audio loop and a mural",28,"A mural points out the room but gives no offline instructions.",0],["Downloadable guide and posted start",24,"Late and offline visitors can keep the first step. Downloading it in advance takes preparation.",1],["Posted start and preprinted guide",25,"The ferry can deliver a guide offline. One extra credit goes to printing.",1]]}]}
];


const pick = (list, index) => Number.isInteger(index) && index >= 0 && index < list.length ? list[index] : undefined;
const money = value => Number(value.toFixed(2));
const credits = value => String(money(value));
const initialPlan = () => ({choice:-1, proof:-1, a:0, b:0, flags:0});
const parts = [[1,3],[1,2],[2,3]];
const portions = [[1,4],[1,3],[1,2],[3,4]];
const cutSizes = [2,3,4,6];
const fraction = pair => pair[0] + "/" + pair[1];

function assess(week, item, plan) {
  const result = {cost:0, reserve:item.reserve || 0, problems:[], facts:[], consequence:"", model:{type:"blank"}};
  const {a,b,choice,proof,flags} = plan;
  const offer = pick(item.offers || [], choice);
  const requirePlan = (condition, message) => { if (!condition) result.problems.push(message); };
  const add = message => result.facts.push(message);
  switch (week.kind) {
    case "evidence":
    case "hearing": {
      requirePlan(proof >= 0, "Choose the evidence your council will rely on.");
      if (proof >= 0) requirePlan(proof === item.proof, "The selected record does not establish the resident’s stated need. Compare who was observed and what they did.");
      requirePlan(!!offer, "Bring one proposal to the council.");
      if (offer) {
        result.cost = offer[1];
        result.consequence = offer[2];
        requirePlan(offer[3] === 1, offer[2]);
        add(offer[0] + " · " + credits(offer[1]) + " credits");
      }
      if (proof >= 0) add("Evidence selected · " + item.file[proof].split(" · ")[0]);
      result.model = {type:"votes", labels:item.offers.map(o=>o[0]), selected:choice};
      break;
    }
    case "quotes": {
      requirePlan(!!offer, "Select the printer to commission.");
      const totals = item.offers.map(o => money(Math.ceil(item.need/o[1])*o[2] + o[3]));
      result.model = {type:"bars", labels:item.offers.map(o=>o[0]), values:totals, scale:item.fund};
      if (offer) {
        const packs = Math.ceil(item.need / offer[1]);
        const goods = money(packs * offer[2]);
        result.cost = totals[choice];
        add(packs + " whole packs × " + offer[1] + " cards = " + packs*offer[1] + " cards.");
        add(credits(goods) + " goods + " + credits(offer[3]) + " freight = " + credits(result.cost) + " credits.");
        result.consequence = "The printer can send " + packs*offer[1] + " cards. Any extra cards stay at the stall.";
      }
      break;
    }
    case "packs": {
      const [small,large] = item.packs;
      const count = a*small[1] + b*large[1];
      result.cost = money(a*small[2] + b*large[2]);
      add(count + " kits for " + item.need + " makers. Storage for " + item.spare + " spare.");
      requirePlan(count >= item.need, (item.need-count) + " makers would be left without a kit.");
      requirePlan(count <= item.need+item.spare, "There are " + (count-item.need) + " spare kits. Only " + item.spare + " can stay in the shed.");
      result.model = {type:"cargo", a,b,labels:[small[1]+" kits",large[1]+" kits"]};
      result.consequence = "Every maker can take a kit. " + (count-item.need) + " remain on the shelf.";
      break;
    }
    case "shares": {
      requirePlan(!!offer, "Choose the banner you want to print.");
      if (offer) {
        const [,total,directions,cost] = offer;
        const picture = total-directions;
        result.cost = cost;
        result.model = {type:"tiles",total,a:directions,b:picture,cols:total%4===0?4:6};
        add(directions + " direction panels and " + picture + " picture panels in a whole of " + total + ".");
        requirePlan(directions >= item.minA, "The guide needs " + item.minA + " direction panels. This whole supplies " + directions + ".");
        requirePlan(picture >= item.minB, "The artist needs " + item.minB + " picture panels. This design leaves " + picture + ".");
        result.consequence = "The guide and the illustrator both have their promised area.";
      }
      break;
    }
    case "allocation": {
      const clear = item.units-a-b;
      result.cost = money(a*item.prices[0]+b*item.prices[1]);
      result.model = {type:"tiles",total:item.units,a,b,cols:4};
      add(a + " sign tiles · " + b + " quiet tiles · " + clear + " path tiles.");
      requirePlan(a>=item.minA,"The direction display needs at least " + item.minA + " tiles.");
      requirePlan(b>=item.minB,"Quiet making needs at least " + item.minB + " tiles.");
      requirePlan(clear>=item.free,"The walking path needs " + item.free + " clear tiles.");
      result.consequence = "Visitors can follow the signs, make in a quiet space and use a clear path.";
      break;
    }
    case "schedule": {
      const booked = a+b+item.setup;
      result.cost=money(a*item.prices[0]+b*item.prices[1]);
      result.model = {type:"tiles",total:Math.max(item.slots,booked),a,b,fixed:item.setup,cols:6};
      add((a*5) + " min demo + " + (b*5) + " min practice + " + (item.setup*5) + " min changeover.");
      requirePlan(a>=item.minA,"The demonstration needs " + (item.minA*5) + " minutes.");
      requirePlan(b>=item.minB,"Practice needs " + (item.minB*5) + " minutes.");
      requirePlan(booked<=item.slots,"The booking runs " + ((booked-item.slots)*5) + " minutes past closing.");
      result.consequence = "Both groups finish by closing, including the changeover.";
      break;
    }
    case "overlay": {
      const map = pick(parts,choice), key=pick(portions,proof);
      requirePlan(!!map && !!key, "Choose both the map share and the patterned share of that map.");
      const area = map ? 24*map[0]/map[1] : 0;
      const patterned = key ? area*key[0]/key[1] : 0;
      result.cost=money(area*item.rates[0]+patterned*item.rates[1]);
      result.model={type:"overlay", total:24, a:area, b:patterned,cols:6};
      add("Map " + area + " panels. Patterned key " + credits(patterned) + " panels. Plate 24 panels.");
      if(map && key) {
        requirePlan(Number.isInteger(patterned),"This cut divides a physical panel. Choose a combination using whole panels.");
        requirePlan(patterned===item.goal,"The key needs exactly " + item.goal + " whole panels.");
        if(item.maxMap)requirePlan(area<=item.maxMap,"The editor allows at most " + item.maxMap + " map panels.");
      }
      result.consequence="The direction key prints inside the map, with " + item.goal + " whole panels.";
      break;
    }
    case "kits": {
      const cut=pick(cutSizes,choice);
      result.cost=money(a*item.price);
      requirePlan(a>0 && !!cut,"Choose how many rolls to buy and how to cut each one.");
      const pieces=cut?a*cut:0;
      if(cut){
        requirePlan(cut===item.denom,"Each ribbon must be exactly 1/" + item.denom + " of a roll.");
        requirePlan(pieces>=item.need,"You have " + pieces + " cut pieces for " + item.need + " recipients.");
        requirePlan(pieces<=item.need+item.spare,"The order leaves more pieces than the store can keep.");
      }
      add(a + " whole rolls → " + pieces + " pieces" + (cut?" of 1/"+cut+" roll each.":"."));
      result.model={type:"ribbons",a,b:cut||0};
      result.consequence = item.need + " crews each receive a ribbon of the promised size.";
      break;
    }
    case "reserve": {
      const selected = item.services.filter((_,i)=>flags & (1<<i));
      result.cost = selected.reduce((sum,row)=>sum+row[1],0);
      const supplied = selected.map(row=>row[2]);
      item.needs.forEach(need=>requirePlan(supplied.includes(need),"The promise includes " + need + ". Pick a service that delivers it."));
      result.model={type:"votes",labels:item.services.map(s=>s[0]),bits:flags};
      add("Promises funded · " + (supplied.join(", ")||"none") + ".");
      result.consequence="A late repair costs " + item.shock + " credits. The promised services stay open. After repair, " + credits(item.fund-result.cost-item.shock) + " credits remain.";
      break;
    }
    case "fit": {
      requirePlan(!!offer,"Choose a checkpoint to inspect.");
      const [width,depth] = b ? [item.cart[1],item.cart[0]] : item.cart;
      if (offer) {
        result.cost=offer[3];
        result.model={type:"gate",gate:[offer[1],offer[2]],load:[width,depth]};
        add("Trolley " + width + " × " + depth + " · checkpoint " + offer[1] + " × " + offer[2] + " tiles.");
        requirePlan(width<=offer[1] && depth<=offer[2],"An edge projects outside the checkpoint. Turn the trolley or choose a different passage.");
        result.consequence = "The trolley clears the checkpoint in its chosen orientation.";
      } else add("Trolley " + width + " × " + depth + " tiles.");
      break;
    }
    case "volume": {
      requirePlan(!!offer,"Choose a storage model to build.");
      if (offer) {
        const [,width,depth,height,cost]=offer, capacity=width*depth*height;
        result.cost=cost;
        result.model={type:"layers",width,depth,height};
        add(width + " × " + depth + " × " + height + " = " + capacity + " cube spaces.");
        add("Shelf limit " + item.space.join(" × ") + " cubes.");
        requirePlan(capacity>=item.need,"The selected model holds " + capacity + " of " + item.need + " needed supplies.");
        requirePlan([width,depth,height].every((n,i)=>n<=item.space[i]),"At least one edge projects outside the shelf. Compare each fixed dimension.");
        result.consequence = "All " + item.need + " supplies fit under the shelf in the marked orientation.";
      }
      break;
    }
  }
  result.remain = money(item.fund-result.cost);
  requirePlan(result.remain>=0,"The proposal exceeds the fund by " + credits(-result.remain) + " credits.");
  if(result.remain>=0 && result.reserve)requirePlan(result.remain>=result.reserve,
    "The remaining balance is " + credits(result.remain) + ". Residents agreed to protect at least " + credits(result.reserve) + " credits.");
  result.success=result.problems.length===0;
  return result;
}


const storeKey = "bramble-bay.council.minutes.v1";
const $ = id => document.getElementById(id);
const textOf = (tag, content, className) => {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
};
const makeButton = (name, action, className) => {
  const button = textOf("button", name, className);
  button.type = "button";
  button.addEventListener("click", action);
  return button;
};
const weeksOnMap = [[67,54,53],[54,47,56],[38,47,54],[38,47,46],[42,44,48],[57,53,44],[50,49,53],[38,54,55],[62,51,49],[64,52,54],[41,46,50],[55,46,50]];
const safeInt = (n,min,max) => Number.isInteger(n) && n>=min && n<=max;
const normalPlan = raw => {
  const clean=initialPlan();
  if(!raw || typeof raw!=="object")return clean;
  for(const key of ["choice","proof"])if(safeInt(raw[key],-1,4))clean[key]=raw[key];
  for(const key of ["a","b"])if(safeInt(raw[key],0,24))clean[key]=raw[key];
  if(safeInt(raw.flags,0,7))clean.flags=raw.flags;
  return clean;
};
function checkedPlan(week,item,raw) {
  const p=normalPlan(raw);
  if(["quotes","shares","volume","fit","evidence","hearing"].includes(week.kind))p.choice=pick(item.offers,p.choice)?p.choice:-1;
  if(["evidence","hearing"].includes(week.kind))p.proof=pick(item.file,p.proof)?p.proof:-1;
  if(week.kind==="fit")p.b=p.b===1?1:0;
  if(week.kind==="allocation") {p.a=Math.min(p.a,item.units);p.b=Math.min(p.b,item.units-p.a);}
  if(week.kind==="schedule"){p.a=Math.min(p.a,item.slots);p.b=Math.min(p.b,item.slots);}
  if(week.kind==="packs"){p.a=Math.min(p.a,8);p.b=Math.min(p.b,8);}
  if(week.kind==="kits")p.a=Math.min(p.a,6);
  return p;
}
function parseMinutes(raw) {
  if(!raw || raw.game!=="bramble-bay-council" || raw.version!==1 || !Array.isArray(raw.entries))throw new Error("This file is not a Harbour Council record.");
  const entries=[];
  raw.entries.slice(-200).forEach(row=>{
    if(!row || !safeInt(row.week,1,12)||!safeInt(row.round,0,1)||typeof row.time!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(row.time)||!Number.isFinite(Date.parse(row.time))||!row.plan)return;
    const w=weeks[row.week-1], c=w.rounds[row.round], plan=checkedPlan(w,c,row.plan);
    const result=assess(w,c,plan);
    entries.push({week:row.week,round:row.round,time:row.time,plan,approved:result.success,spent:result.cost,left:result.remain,
      decision:result.facts.join(" "),consequence:result.success?result.consequence:result.problems.join(" ")});
  });
  if(raw.entries.length && !entries.length)throw new Error("No readable council decisions were found.");
  return entries;
}
function byDateUnique(rows) {
  const distinct=new Map();
  for(const row of rows) distinct.set([row.time,row.week,row.round,JSON.stringify(row.plan)].join("|"),row);
  return [...distinct.values()].sort((x,y)=>x.time.localeCompare(y.time)).slice(-200);
}
let entries=[], drafts={}, memoryOnly=false;
try {
  const stored=localStorage.getItem(storeKey);
  if(stored){const obj=JSON.parse(stored);entries=parseMinutes(obj);drafts=(obj.drafts&&typeof obj.drafts==="object"&&!Array.isArray(obj.drafts))?obj.drafts:{};}
} catch { memoryOnly=true; }
let active=0, round=0, plan=initialPlan(), lastOutcome=null, cursorKey="";
const archive=()=>({game:"bramble-bay-council",version:1,entries});
const save=()=>{
  try {localStorage.setItem(storeKey,JSON.stringify({...archive(),drafts}));memoryOnly=false;}
  catch {memoryOnly=true;}
};
const approved=(n,r)=>entries.some(e=>e.week===n && e.round===r && e.approved);
const keyFor=(a,r)=>"w"+(a+1)+"r"+r;
function remember() {
  if(!cursorKey)return;
  drafts[cursorKey]=checkedPlan(weeks[active],weeks[active].rounds[round],plan);
  save();
}
function currentItem(){return weeks[active].rounds[round];}
function listProposals(parent,title,labels,field){
  parent.append(textOf("h3", title, "control-title"));
  const group=document.createElement("div");group.className="pickset";group.setAttribute("role","group");group.setAttribute("aria-label",title);
  labels.forEach((label,i)=>{
    const button=makeButton(label,()=>{plan[field]=i;editDecision();},"pick");
    button.dataset.field=field;button.dataset.value=i;
    button.setAttribute("aria-pressed",String(plan[field]===i));
    group.append(button);
  });
  parent.append(group);
}
function counter(parent,key,label,hint,maxValue){
  const row=document.createElement("div");row.className="step";
  const name=textOf("strong",label);name.append(textOf("small",hint));
  const out=textOf("output",String(plan[key]));out.dataset.counter=key;out.setAttribute("aria-label",label);
  const change=delta=>{
    plan[key]=Math.max(0,Math.min(maxValue(),plan[key]+delta));
    editDecision();
  };
  const minus=makeButton("−",()=>change(-1)),plus=makeButton("+",()=>change(1));minus.setAttribute("aria-label","Remove one "+label);plus.setAttribute("aria-label","Add one "+label);
  minus.dataset.step=key;minus.dataset.dir="-";plus.dataset.step=key;plus.dataset.dir="+";plus._limit=maxValue;
  row.append(name,minus,out,plus);parent.append(row);
}
function controls() {
  const week=weeks[active], c=currentItem(), el=$("choices");el.replaceChildren();
  switch(week.kind){
    case "evidence":case "hearing":
      listProposals(el,"Choose the evidence",c.file.map(f=>f.split(" · ")[0]),"proof");
      listProposals(el,"Fund one proposal",c.offers.map(o=>o[0]+" · "+credits(o[1])),"choice");break;
    case "quotes":
      listProposals(el,"Commission a printer",c.offers.map(o=>o[0]+" · "+o[1]+" per pack at "+credits(o[2])+" + "+credits(o[3])+" freight"),"choice");break;
    case "packs":
      c.packs.forEach((x,i)=>counter(el,i?"b":"a",x[0],x[1]+" kits · "+credits(x[2])+" credits",()=>8));break;
    case "shares":
      listProposals(el,"Lay out a banner",c.offers.map(o=>o[0]+" · "+credits(o[3])+" credits"),"choice");break;
    case "allocation":case "schedule":
      c.names.forEach((name,i)=>counter(el,i?"b":"a",name,credits(c.prices[i])+" credits per "+(week.kind==="schedule"?"five minutes":"tile"),
        ()=>week.kind==="schedule"?c.slots:c.units-plan[i?"a":"b"]));break;
    case "overlay":
      listProposals(el,"Map share of the whole plate",parts.map(fraction),"choice");
      listProposals(el,"Patterned share inside the map",portions.map(fraction),"proof");break;
    case "kits":
      counter(el,"a","Whole rolls",credits(c.price)+" credits each",()=>6);
      listProposals(el,"Size of each cut piece",cutSizes.map(n=>"1/"+n+" of a roll"),"choice");break;
    case "reserve": {
      el.append(textOf("h3","Commission the services","control-title"));const g=document.createElement("div");g.className="pickset";g.setAttribute("role","group");g.setAttribute("aria-label","Commission services");
      c.services.forEach((x,i)=>{const button=makeButton(x[0]+" · "+credits(x[1]),()=>{plan.flags^=1<<i;editDecision();},"pick");
        button.dataset.flag=i;g.append(button);});el.append(g);break;
    }
    case "fit":
      listProposals(el,"Choose a checkpoint",c.offers.map(o=>o[0]+" · "+o[1]+" × "+o[2]+" · "+credits(o[3])+" credits"),"choice");
      listProposals(el,"Orient the trolley",["Marked front forward","Turn one quarter"],"b");break;
    case "volume":
      listProposals(el,"Build one storage model",c.offers.map(o=>o[0]+" · "+o.slice(1,4).join(" × ")+" · "+credits(o[4])+" credits"),"choice");break;
  }
}
function syncControls() {
  $("choices").querySelectorAll("[data-field]").forEach(b=>b.setAttribute("aria-pressed",String(plan[b.dataset.field]===Number(b.dataset.value))));
  $("choices").querySelectorAll("[data-flag]").forEach(b=>b.setAttribute("aria-pressed",String(!!(plan.flags&(1<<Number(b.dataset.flag))))));
  $("choices").querySelectorAll("[data-counter]").forEach(o=>{o.value=String(plan[o.dataset.counter]);o.textContent=String(plan[o.dataset.counter]);});
  $("choices").querySelectorAll("[data-step]").forEach(b=>{b.disabled=b.dataset.dir==="-"?plan[b.dataset.step]<=0:plan[b.dataset.step]>=b._limit();});
}
function setModel(result) {
  const m=result.model,target=$("model");target.replaceChildren();
  target.setAttribute("aria-hidden","true");
  const group=(kind)=>{const g=document.createElement("div");g.className=kind;return g;};
  const grid=(total,cols,cell)=>{
    const g=group("tiles");g.style.setProperty("--cols",String(cols));
    for(let i=0;i<total;i++)g.append(textOf("span","","tile "+cell(i)));return g;
  };
  switch(m.type){
    case "tiles":target.append(grid(m.total,m.cols,i=>i<m.a?"a":i<m.a+m.b?"b":i<m.a+m.b+(m.fixed||0)?"fixed":"blank"));break;
    case "overlay":target.append(grid(m.total,m.cols,i=>i<Math.floor(m.b)?"b":i<m.a?"a":"blank"));break;
    case "cargo":{const g=group("cargo");for(let i=0;i<m.a;i++)g.append(textOf("span",m.labels[0],"parcel a"));for(let i=0;i<m.b;i++)g.append(textOf("span",m.labels[1],"parcel b"));target.append(g);break;}
    case "votes":{const g=group("votes");m.labels.forEach((x,i)=>g.append(textOf("span",x,"vote-chip"+((m.selected===i||m.bits&(1<<i))?" on":""))));target.append(g);break;}
    case "ribbons":{const g=group("layers");for(let i=0;i<m.a;i++)g.append(grid(Math.max(m.b,1),Math.max(m.b,1),j=>j%2?"b":"a"));target.append(g);break;}
    case "layers":{const g=group("layers");for(let i=0;i<m.height;i++)g.append(grid(m.width*m.depth,m.width,()=>(i%2?"b":"a")));target.append(g);break;}
    case "gate":{const g=group("schematic"),cols=Math.max(m.gate[0],m.load[0]),rows=Math.max(m.gate[1],m.load[1]);g.style.setProperty("--cols",String(cols));
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const inside=x<m.gate[0]&&y<m.gate[1],load=x<m.load[0]&&y<m.load[1];g.append(textOf("span","","gate-cell "+(load?(inside?"load":"over"):inside?"inside":"")));}target.append(g);break;}
    case "bars":{const g=group("coin-bars");m.labels.forEach((label,i)=>{const row=group("coin-row");const track=group("track");const bar=document.createElement("i");bar.style.width=Math.min(100,100*m.values[i]/Math.max(...m.values,m.scale))+"%";track.append(bar);row.append(textOf("span",label),track,textOf("b",credits(m.values[i])));g.append(row);});target.append(g);break;}
  }
  $("model-note").textContent=result.facts.join(" ")||"Choose materials or a proposal to see the plan take shape.";
}
function updateBudget(result){
  const c=currentItem();$("ledger").value=credits(result.remain)+" left";$("ledger").textContent=credits(result.remain)+" left";
  $("ledger").closest(".purse").classList.toggle("over",result.remain<0);
  const used=Math.max(0,Math.min(100,100*result.cost/c.fund)),reserve=Math.max(0,Math.min(100-used,100*result.reserve/c.fund));
  $("spent-bar").style.width=used+"%";$("reserve-bar").style.width=reserve+"%";
  $("budget-line").textContent=credits(result.cost)+" spent of "+credits(c.fund)+" credits"+(result.reserve?" · protect "+credits(result.reserve)+" before opening.":".");
}


function paintResult() {
  const result=assess(weeks[active],currentItem(),plan);
  syncControls();setModel(result);updateBudget(result);
  const response=$("response");response.replaceChildren();response.classList.toggle("good",!!lastOutcome?.success);
  $("scene").dataset.outcome=lastOutcome?(lastOutcome.success?"open":"revise"):"planning";
  $("ask").textContent=lastOutcome?(lastOutcome.success?lastOutcome.consequence:lastOutcome.problems[0]):currentItem().ask;
  let signal=$("harbour-signal");
  if(!signal){signal=textOf("span","","harbour-signal");signal.id="harbour-signal";$("scene").append(signal);}
  signal.textContent=lastOutcome?(lastOutcome.success?"Approved for the island":"Revision requested"):"Council in session";
  $("next").hidden=!lastOutcome?.success;
  $("next").textContent=round===0?"Open the changed brief":active===11?"Return to Bramble Bay":"Take the next council seat";
  $("back-round").hidden=round!==1;
  if(lastOutcome){
    response.append(textOf("strong",lastOutcome.success?(round?"Independent decision entered":"Council motion carried"):"Council returns the proposal"));
    response.append(textOf("p",lastOutcome.success?lastOutcome.consequence:lastOutcome.problems.join(" ")));
    if(lastOutcome.success && round===0)response.append(textOf("p","A new dispatch has arrived. Make the next decision independently."));
    if(lastOutcome.success && round===1 && active===11)response.append(textOf("p","Tell the next chair which group benefits and what your plan gives up. Your decision is in the minutes."));
  }
}
function editDecision() {
  lastOutcome=null;remember();paintResult();
}
function updateMinutes() {
  const n=weeks.reduce((v,_,i)=>v+(approved(i+1,1)?1:0),0);
  $("record-count").textContent=n+" of 12 independent council decisions recorded. The residents and prices belong to this simulation. "+(memoryOnly?"This browser cannot save automatically. Download to keep your record.":"Decisions stay on this device. Download a copy to take them with you.");
  const journal=$("journal");journal.replaceChildren();
  if(!entries.length){journal.append(textOf("li","Your first presented plan will appear here."));return;}
  [...entries].reverse().forEach(row=>{
    const li=document.createElement("li");li.append(textOf("strong","Week "+row.week+" · "+(row.round?"Independent decision":"Council brief")+" · "+(row.approved?"approved":"returned")));
    li.append(document.createTextNode(" — "+credits(row.spent)+" spent, "+credits(row.left)+" left. "+row.decision+" "+row.consequence));
    journal.append(li);
  });
}
function renderWeek(shouldFocus=false) {
  const week=weeks[active],c=currentItem();
  cursorKey=keyFor(active,round);
  const previous=[...entries].reverse().find(e=>e.week===active+1 && e.round===round);
  plan=checkedPlan(week,c,drafts[cursorKey] || previous?.plan || initialPlan());
  lastOutcome=previous && JSON.stringify(previous.plan)===JSON.stringify(plan)?assess(week,c,plan):null;
  $("week-no").textContent="Week "+(active+1)+" · "+week.name;
  $("place").textContent=week.place;
  const [mapx,pinx,piny]=weeksOnMap[active];$("scene").style.setProperty("--map-x",mapx+"%");$("scene").style.setProperty("--pin-x",pinx+"%");$("scene").style.setProperty("--pin-y",piny+"%");
  $("speaker").textContent=c.person;$("ask").textContent=c.ask;
  $("stage").textContent=round?"Second dispatch · Independent decision":"First dispatch · Council brief";
  $("role").textContent="Your seat · "+week.role+"   /   Available fund · "+credits(c.fund)+" credits";
  $("mission").textContent=c.title;
  $("lesson").href="../curriculum/founding-studios.html#week-"+(active+1);
  $("lesson").textContent="Open week "+(active+1)+" studio work";
  const evidence=$("evidence");evidence.replaceChildren();c.file.forEach(source=>{const parts=source.split(" · ");const line=document.createElement("p");line.append(textOf("strong",parts.shift()+" · "),document.createTextNode(parts.join(" · ")));evidence.append(line);});
  $("fieldbook").open=true;
  document.querySelectorAll("#week-links a").forEach((link,i)=>{if(i===active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");});
  controls();paintResult();updateMinutes();
  if(shouldFocus)$("table").focus({preventScroll:false});
}
function openHash(shouldFocus=false){
  const m=location.hash.match(/^#week-([1-9]|1[0-2])(?:-(first|fresh))?$/);
  active=m?Number(m[1])-1:0;
  round=m?.[2]==="fresh"?Number(approved(active+1,0)):m?.[2]==="first"?0:Number(approved(active+1,0)&&!approved(active+1,1));
  renderWeek(shouldFocus);
}
function changeLocation(anchor) {
  if(location.hash===anchor)openHash(true);
  else location.hash=anchor;
}
function initCouncil() {
  const links=$("week-links");
  const chooser=$("choose-week");
  function showWeeks(open) {
    links.hidden=!open;
    chooser.setAttribute("aria-expanded",String(open));
  }
  chooser.addEventListener("click",()=>showWeeks(links.hidden));
  chooser.parentElement.addEventListener("keydown",event=>{
    if(event.key==="Escape" && !links.hidden){showWeeks(false);chooser.focus();}
  });
  links.addEventListener("click",event=>{
    const anchor=event.target.closest("a");
    if(anchor){showWeeks(false);if(anchor.hash===location.hash)openHash(true);}
  });
  $("submit").addEventListener("click",()=>{
    plan=checkedPlan(weeks[active],currentItem(),plan);
    const result=assess(weeks[active],currentItem(),plan);
    lastOutcome=result;
    const row={week:active+1,round,time:new Date().toISOString(),plan:{...plan},approved:result.success,spent:result.cost,left:result.remain,decision:result.facts.join(" "),consequence:result.success?result.consequence:result.problems.join(" ")};
    const last=entries[entries.length-1];
    if(!last || last.week!==row.week || last.round!==round || JSON.stringify(last.plan)!==JSON.stringify(row.plan))entries=byDateUnique([...entries,row]);
    remember();paintResult();updateMinutes();
  });
  $("reset").addEventListener("click",()=>{plan=initialPlan();editDecision();});
  $("next").addEventListener("click",()=>{
    if(!lastOutcome?.success)return;
    if(round===0)changeLocation("#week-"+(active+1)+"-fresh");
    else if(active===11)location.href="../index.html";
    else changeLocation("#week-"+(active+2));
  });
  $("back-round").addEventListener("click",()=>changeLocation("#week-"+(active+1)+"-first"));
  $("download").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(archive(),null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="bramble-bay-council-minutes.json";document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $("file-status").textContent="A portable copy of the council minutes is ready.";
  });
  $("upload").addEventListener("change",async event=>{
    const file=event.target.files[0];if(!file)return;
    try {
      if(file.size>2_000_000)throw Error("This file is too large for a council record.");
      const imported=parseMinutes(JSON.parse(await file.text()));entries=byDateUnique([...entries,...imported]);
      save();openHash();$("file-status").textContent="Restored the decisions alongside the minutes already on this device.";
    } catch(err){$("file-status").textContent=err instanceof SyntaxError?"Choose a valid council minutes JSON file.":err.message;}
    event.target.value="";
  });
  addEventListener("hashchange",()=>openHash(true));openHash();
}
if(typeof document!=="undefined")initCouncil();
