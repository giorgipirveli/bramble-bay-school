/* Little Islands · all routes work from a local copy as well as a server. */
(() => {
  "use strict";
  const worlds = globalThis.LITTLE_WEEKS;
  const directions = {N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
  const arrow = {N:"↑", E:"→", S:"↓", W:"←"};
  const compass = {N:"North", E:"East", S:"South", W:"West"};
  const names = {beat:"Sound stage",deal:"Packing table",sort:"Clue sorter",order:"Story ribbon",experiment:"Trial bench",route:"Island paths",scene:"Stamp studio",patch:"Mosaic mat",shop:"Pack shop",gauge:"Measuring rail",place:"Bundle maker",clock:"Clock tower",circuit:"Signal works"};
  const hints = {beat:"Tap the instruments in order. Undo lifts the last sound.",deal:"Tap a mat to send one object there. The return button brings one back.",sort:"Read the top clue and tap the tray where it belongs. Undo takes it back.",order:"Tap each tile to add it to the ribbon. Tap a placed tile to take it back.",experiment:"Run two trials for each setup. Choose the setup that fits the brief.",route:"Move one open square at a time. Tap an arrow or use your arrow keys.",scene:"Choose a stamp, then tap a space. Choose it again to move it. Each stamp takes one space.",patch:"Tap squares to lay tiles or lift them. The fence count tracks exposed edges.",shop:"Add complete packs to the basket. Use the receipt to check the fund and any leftovers.",gauge:"Slide the pointer along the rail. The arrow keys also move one mark.",place:"Make tens with bundles. Place the leftover ones beside them.",clock:"Turn the hands with the buttons. Watch both hands and check the time.",circuit:"Tap the three wire contacts and the shortcut to repair the loop. Test with the control open and closed after your last edit."};
  const clean = x => String(x).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const numbers = value => value.split(",").map(Number);
  const clone = value => JSON.parse(JSON.stringify(value));
  const money = n => String(Number(n.toFixed(2)));
  const xy = p => p.split(",").map(Number);
  const coord = (x,y) => x+","+y;
  function deck(values,seed) {
    const output=values.map((label,id)=>({label,id}));
    let n=seed*2654435761>>>0;
    for(let i=output.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0; const j=n%(i+1); [output[i],output[j]]=[output[j],output[i]];}
    if(output.length>1 && output.every((v,i)=>v.id===i))output.push(output.shift());
    return output;
  }
  function mapPath(code) {
    let x=0,y=0;
    const cells=["0,0"];
    for(const step of code){const [dx,dy]=directions[step]; x+=dx; y+=dy; cells.push(coord(x,y));}
    const points=cells.map(xy);
    return {open:new Set(cells),end:cells.at(-1),x0:Math.min(...points.map(p=>p[0]))-1,x1:Math.max(...points.map(p=>p[0]))+1,y0:Math.min(...points.map(p=>p[1]))-1,y1:Math.max(...points.map(p=>p[1]))+1};
  }
  function border(squares,w) {
    const cells=new Set(squares);
    return squares.reduce((n,i)=>n+4-Number(i%w>0&&cells.has(i-1))-Number(i%w<w-1&&cells.has(i+1))-Number(cells.has(i-w))-Number(cells.has(i+w)),0);
  }
  function setup(m,r,seed) {
    const round=m.rounds[r], raw=round.data, kind=m.kind;
    const opt={m,r,raw,round,settings:m.settings,kind,seed};
    if(kind==="sort") {
      const sides=raw.split(";").map(s=>s.split(","));
      opt.labels=sides.flat(); opt.cut=sides[0].length; opt.deck=deck(opt.labels,seed);
    }
    if(kind==="order"){opt.labels=raw.split("~");opt.deck=deck(opt.labels,seed);}
    if(kind==="beat"||kind==="scene")opt.labels=m.settings[0].split(",");
    if(kind==="route")opt.map=mapPath(raw);
    if(kind==="patch"){const [w,h]=m.settings[1].split("x").map(Number);opt.w=w;opt.h=h; [opt.target,opt.perim]=raw.split("r").map(Number);opt.fullRows=/full rows|three rows of four/.test(round.prompt);}
    if(kind==="deal"||kind==="shop")opt.counts=numbers(raw);
    if(kind==="experiment")opt.readings=raw.split(";").map(numbers);
    if(kind==="circuit")opt.initialWire=[...raw].map(Number);
    return opt;
  }
  function initial(o) {
    return {a:0,b:0,seq:[],choices:[],active:0,spots:[-1,-1,-1],tiles:[],trail:["0,0"],reads:[0,0],pick:-1,hour:12,minute:0,wire:o.initialWire?.slice()||[],probes:[null,null]};
  }
  function current(wire,closed){return Boolean(wire[0]&&wire[1]&&wire[2]&&(closed||wire[3]));}
  function receipt(o,s){const [qa,pa,qb,pb,need,fund]=o.counts;return {qty:s.a*qa+s.b*qb,price:Number((s.a*pa+s.b*pb).toFixed(2)),need,fund};}
  function apply(o,s,action,value) {
    const side=Number(value), kind=o.kind;
    switch(action){
      case "beat": if(s.seq.length>=o.raw.length)return "Your phrase is full. Undo a sound to change it.";s.seq.push(side);break;
      case "send": if(s.a+s.b>=o.counts[0]+o.counts[1])return "The basket is empty. Return an object to move it."; s[value]++;break;
      case "take": if(!s[value])return "That mat is empty.";s[value]--;break;
      case "sort": if(s.choices.length>=o.deck.length)return "All the clues have a tray.";s.choices.push(side);break;
      case "order": if(s.seq.includes(side)){s.seq=s.seq.filter(x=>x!==side);}else{s.seq.push(side);}break;
      case "trial": if(s.reads[side]===2)return "Both repeat readings for this setup are in the log.";s.reads[side]++;break;
      case "choose": s.pick=side;break;
      case "move": {const [x,y]=xy(s.trail.at(-1)),[dx,dy]=directions[value],next=coord(x+dx,y+dy);if(!o.map.open.has(next))return "Rocky water. Your traveller stayed on the last open tile. Try another arrow.";if(s.trail.length>150)return "Your trail is long. Undo a few steps or start a fresh trace.";s.trail.push(next);break;}
      case "stamp": s.active=side;break;
      case "spot": {const previous=s.spots.indexOf(side);if(previous!==-1&&previous!==s.active)return "Another stamp lives here. Choose a free space or move that stamp first.";s.spots[s.active]=side;break;}
      case "tile": s.tiles=s.tiles.includes(side)?s.tiles.filter(i=>i!==side):[...s.tiles,side];break;
      case "plus": if(s[value]>= (kind==="place"?9:30))return kind==="place"?"That tray holds nine. Ten ones make a bundle.":"The basket has reached its pack limit.";s[value]++;break;
      case "minus": if(!s[value])return "That tray is empty.";s[value]--;break;
      case "gauge": s.a=side;break;
      case "hour": s.hour=(s.hour-1+side+12)%12+1;break;
      case "minute": {const total=(s.hour%12*60+s.minute+side+720)%720;s.hour=Math.floor(total/60)||12;s.minute=total%60;break;}
      case "wire": s.wire[side]=1-s.wire[side];s.probes=[null,null];break;
      case "probe": s.probes[side]=current(s.wire,side);s.active=side;break;
      default: return "Choose a tool on the board.";
    }
    return "";
  }
  function evaluate(o,s){
    const r=o.raw, c=o.counts, k=o.settings;
    const good=detail=>({ok:true,text:detail});
    const tryAgain=text=>({ok:false,text});
    switch(o.kind){
      case "beat": {const phrase=s.seq.join(""); if(phrase===r)return good("Your sound trail matches the signal.");const mismatch=[...phrase].findIndex((v,i)=>v!==r[i]);return tryAgain(mismatch>=0?"Listen to sound "+(mismatch+1)+" again. Undo back to that sound.":"The phrase still needs "+(r.length-phrase.length)+" sound(s).");}
      case "deal": return s.a===c[0]&&s.b===c[1]?good("Each mat has the share in the story. Everyone is served."):tryAgain("Count the objects on "+(s.a!==c[0]?k[1]:k[2])+" again. You can return one to the basket.");
      case "sort": {if(s.choices.length!==o.deck.length)return tryAgain("A clue is still waiting for a tray.");const i=o.deck.findIndex((v,i)=>s.choices[i]!==Number(v.id>=o.cut));return i===-1?good("All the clues have reached a matching tray."):tryAgain('Look again at “'+o.deck[i].label+'”. Undo back to that clue to move it.');}
      case "order": {if(s.seq.length!==o.labels.length)return tryAgain("There is an empty space on the ribbon.");const i=s.seq.findIndex((v,i)=>v!==i);return i===-1?good("The whole sequence now runs from first to last."):tryAgain("Revisit position "+(i+1)+". Tap a tile on the ribbon to lift it and rebuild.");}
      case "route":return s.trail.at(-1)===o.map.end?good("You reached "+k[1]+" in "+(s.trail.length-1)+" moves."):tryAgain("Your traveller is still on the trail. Find the flag and steer to it.");
      case "experiment":{if(s.reads.some(v=>v<2))return tryAgain("Test each setup twice so that both have repeat readings.");if(s.pick<0)return tryAgain("Select the setup supported by your readings.");const sum=o.readings.map(row=>row[0]+row[1]);const correct=Number(k[3]==="less"?sum[1]<sum[0]:sum[1]>sum[0]);return correct===s.pick?good(k[correct]+" has "+(k[3]==="less"?"fewer":"more")+" "+k[2]+" on average in these trials."):tryAgain("Compare the two pairs of readings. The brief asks for "+(k[3]==="less"?"fewer":"more")+" "+k[2]+".");}
      case "scene": {const [a,b]=s.spots;if(a<0||b<0)return tryAgain("Place both "+o.labels[0]+" and "+o.labels[1]+" on the scene.");const dx=a%3-b%3,dy=Math.floor(a/3)-Math.floor(b/3);return (r==="beside"?dy===0&&Math.abs(dx)===1:dx===0&&(r==="above"?dy===-1:dy===1))?good("Your two pictures show the requested positions."):tryAgain("Look at "+o.labels[0]+" in relation to "+o.labels[1]+". Move one stamp to a neighbouring square.");}
      case "patch":{if(s.tiles.length!==o.target)return tryAgain("You have "+s.tiles.length+" marked. Recount the requested part.");if(o.fullRows && Array.from({length:o.h},(_,y)=>s.tiles.filter(i=>Math.floor(i/o.w)===y).length).some(v=>v!==0&&v!==o.w))return tryAgain("The count works. Finish each row that you started.");if(o.perim){const cols=s.tiles.map(i=>i%o.w),rows=s.tiles.map(i=>Math.floor(i/o.w));if(border(s.tiles,o.w)!==o.perim||(Math.max(...cols)-Math.min(...cols)+1)*(Math.max(...rows)-Math.min(...rows)+1)!==o.target)return tryAgain("The area fits. Rearrange the tiles into one rectangle and check its outside fence.");}return good("Your mosaic fits the brief with "+s.tiles.length+" tiles.");}
      case "shop": {const cart=receipt(o,s);if(cart.price>cart.fund)return tryAgain("Your bill is "+money(cart.price-cart.fund)+" credits over the fund. Return a pack or try another size.");if(cart.qty<cart.need)return tryAgain((cart.need-cart.qty)+" supplies are still missing.");if(cart.qty-cart.need>c[6])return tryAgain("There are too many spare supplies. Try a different mix of packs.");return good("Order filled for "+money(cart.price)+" credits, with "+(cart.qty-cart.need)+" spare.");}
      case "gauge":return s.a===Number(r)?good("The marker lands on "+r+" "+k[0]+"."):tryAgain("The pointer reads "+s.a+" "+k[0]+". Compare that with the distance or turn in the brief.");
      case "place":return s.a*10+s.b===Number(r)?good("Your bundles and ones show "+r+"."):tryAgain("Your model shows "+(s.a*10+s.b)+". Count tens first, then ones.");
      case "clock": {const [h,m]=r.split(":").map(Number);return s.hour===h&&s.minute===m?good("The hands show "+r+"."):tryAgain("Check the short hour hand and the longer minute hand separately.");}
      case "circuit": {if(s.probes.includes(null))return tryAgain("Test the open control and the closed control after your last repair.");if(s.probes[0])return tryAgain("The open control still lights the signal. Trace the shortcut around it.");if(!s.probes[1])return tryAgain("The closed control stays dark. Trace the three wire contacts for a gap.");return good("The signal stays dark when open and lights when closed. Both tests support your repair.");}
    }
  }
  const core={setup,initial,apply,evaluate,names,border,mapPath,receipt,current};
  globalThis.LittleIslandsCore=core;
  if(typeof document==="undefined")return;
  const $=id=>document.getElementById(id);
  const labels=[
    [/puppet|helper|visitor|customer|guest|guide|explorer|child|reader|keeper|player/i,"🧑"],[/owl/i,"🦉"],[/fox/i,"🦊"],[/rabbit/i,"🐇"],[/bear/i,"🐻"],[/moth|butterfly/i,"🦋"],[/seed|plant|sprout|grass/i,"🌱"],[/bird|chick|fledg/i,"🐤"],[/ferry|sail|boat|quay|ship|bay|harbour/i,"⛵"],[/bread|loaf|bake/i,"🍞"],[/apple/i,"🍎"],[/pear/i,"🍐"],[/cheese/i,"🧀"],[/cup|glass/i,"🥛"],[/cake/i,"🧁"],[/rain|puddle|splash/i,"💧"],[/sun|daylight/i,"☀️"],[/cloud/i,"☁️"],[/wind|breeze|flutter/i,"🌬️"],[/nest/i,"🪺"],[/roof|stall|shop|shelter|door|house/i,"🏠"],[/drum|tap|knock/i,"🥁"],[/clap/i,"👏"],[/rest|pause|silence/i,"⏸"],[/wave|sweep/i,"👋"],[/bell|long/i,"🔔"],[/short/i,"•"],[/tree|wood/i,"🌳"],[/leaf/i,"🍃"],[/flower|petal|bloom/i,"🌸"],[/book|caption|menu|label|card/i,"📖"],[/brush|paint|ink/i,"🖌️"],[/scarf|flag/i,"🚩"],[/turn|arrow/i,"➜"],[/frog|tadpole/i,"🐸"],[/rope|cord/i,"🪢"],[/shell/i,"🐚"],[/stone|rock/i,"🪨"],[/ticket|receipt|bill/i,"🎟️"],[/lamp|light|signal/i,"💡"],[/gear|tool|machine/i,"⚙"],[/toy|block/i,"🧸"],[/coin|credit|token/i,"🟡"],[/map|route|landmark/i,"🗺️"],[/score|point/i,"🔵"],[/bread|dough|stir/i,"🥣"]];
  function icon(s,fallback="◆"){return labels.find(([re])=>re.test(s))?.[1]||fallback;}
  function picture(s,fallback){return '<span class="pic" aria-hidden="true">'+icon(s,fallback)+'</span>';}
  const puppet='<div class="fox-face" aria-hidden="true"><i class="ear l"></i><i class="ear r"></i><b class="face"></b><i class="eye l"></i><i class="eye r"></i><i class="snout"></i></div>';
  function bandLead(){
    if(age>6)return "";
    const name=age===5&&week===1?(round?"A · ma · ni":"Mi · lo"):"Watch the band";
    return '<div class="band-lead">'+puppet+'<div class="name-bubble">'+clean(name)+'</div></div>';
  }
  const button=(act,val,html,access,extra="")=>'<button type="button" data-act="'+act+'" data-value="'+clean(val)+'"'+(access?' aria-label="'+clean(access)+'"':"")+' '+extra+'>'+html+'</button>';
  const titleText=s=>'<span>'+clean(s)+'</span>';
  function tokenRow(label,count){return '<div class="tokens" aria-hidden="true">'+Array.from({length:Math.min(count,32)},()=>'<i>'+icon(label,"●")+'</i>').join("")+'</div>';}
  const summary=(a,b)=>'<div class="tally"><strong>'+clean(a)+'</strong> '+clean(b)+'</div>';
  function adjustment(side,count,label){
    return '<div class="adjust">'+button("minus",side,"−","Remove one "+label)+'<b aria-label="'+clean(count+" "+label)+'">'+count+'</b>'+button("plus",side,"+","Add one "+label)+'</div>';
  }
  let age=5,week=1,round=0,o,s,history=[],locked=false,audioContext,demoTimers=[];
  const key=()=>age+"-"+week;
  const board=$("surface");
  const lessons={
    beat:["🥁 → 👏","One drum followed by one clap makes a two-sound phrase. Touch them in that order.","Point to each part before you tap it."],
    deal:["🐻 🐻 → 🥛 🥛","Two bears need one cup each. Move two cups onto their mat.","Match one object to one guest or place."],
    sort:["🍎 🍐 | 🥛","Apple and pear go in the fruit tray. Milk goes in the drink tray.","Name the rule before you move the next clue."],
    order:["🌱 → 🌿 → 🌻","A sprout appears before a big plant; a flower comes later.","Find a tile that has to happen first."],
    experiment:["A  2 · 3     B  5 · 6","In these sample tests B held more on both runs. For a fewer-is-better brief, A would fit.","Look at the unit, the direction and both trials."],
    route:["⛵ → · → ⚑","Two open spaces to the east need two right arrows. A rock stops that move.","Locate the flag and choose one open neighbour."],
    scene:["🌳\n🧸","On this sample page the tree is directly above the bear. Put the first stamp one row higher.","Look at the position of the first stamp relative to the second."],
    patch:["■ ■ □ □","Two of four equal spaces show half. The unmarked spaces still belong to the whole.","Count the whole before marking its parts."],
    shop:["📦 × 2 → ● ● ● ● ● ●","Two packs of three deliver six pieces. If packs cost four credits each, the bill is eight.","Check pieces, price and spares separately."],
    gauge:["2 ├────┤ 6  →  4","A strip running from mark 2 to mark 6 is four units long. Subtract the start mark.","Read both marks before moving the pointer."],
    place:["〔10〕 + │ │ → 12","One bundle of ten and two single sticks build twelve.","Build bundles first. Add singles for the leftover part."],
    clock:["🕒 → 🕞","Half an hour after three is 3:30. Move the long hand six five-minute steps.","Check the hour first and minutes second."],
    circuit:["OPEN ◌     CLOSED ●","With a continuous loop and no shortcut the lamp is dark when open and lit when closed. Test both after every edit.","Find which switch position gives an unexpected result."]
  };
  // Independent substitutes for calendar activities that originally depended on another person.
  const benchNotes={
    "5-4":"Choose the fox. Blend /f/ with “ox”, say or point to fox, then play its entrance.",
    "5-5":"Draw a middle picture between a hungry chick and a full chick. Use your own drawing to retell the change.",
    "5-10":"Label your helper on a page. The pretend reader asks “What should I notice?” Point or speak to answer.",
    "5-12":"Make a page with two picture stamps below. The puppet asks a question about your own page.",
    "5-23":"Place the toy under a roof, then point out the change to the toy visitor on the screen.",
    "5-31":"The toy customer wants to point silently. Add a picture to choose from and try selecting it with one tap.",
    "5-34":"Serve the pretend guest in the game. Count its objects, then point to one market choice you made.",
    "6-4":"Lead the traveller token past two landmarks. Reset and guide it along your new route.",
    "6-8":"Play both roles. Make a crossing signal, then move a toy only after its go sign.",
    "6-12":"Take the visitor token from start to finish. Hide one cue, try again, and change the first unclear mark.",
    "6-17":"Draw two leaf records: first two smooth leaves, then four smooth leaves. Match a new four-leaf sketch to its record.",
    "6-23":"Compare the two dated plant drawings below. Tell the garden guide what changed and point to the two clues.",
    "6-33":"Pretend the order asks for two apples. Follow your own form using only its pictures, then improve one unclear mark.",
    "7-1":"Read the sound captions in the game or use Hear it. Make a postcard and underline a clue that places the sound.",
    "7-6":"Use the two recorded light setups on the board. Keep the simulated conditions alike and compare the readings.",
    "7-8":"Use your own finger as the start signal. Run the rhythm, change its repeat count and conduct it again.",
    "7-11":"Pretend the map reader has asked “Which door?” Revise one sentence so it names a visible landmark.",
    "7-12":"Start the token at the new entrance. Use only your drawings to reach a landmark. Answer “Which sign helped?”",
    "7-19":"Make two spotted and two plain cards. Keep one out of sight, choose a rule, then test it on the last card.",
    "7-23":"Choose the new barrier position yourself. Predict its effect, run both simulated trials and compare the results.",
    "7-26":"Write two endings. Cover the last line of each, predict the ending from its clue, then revise one clue.",
    "7-30":"Set three scene times on the clock. Play the stage manager and use your directions to start each scene.",
    "7-31":"Draw two possible endings and write one reason for each. Give both voices a turn, then choose your ending.",
    "7-33":"Run the story cards yourself with one frame duplicated. Locate the extra frame, remove it and replay.",
    "7-34":"Screen the tale for the imaginary editor. The editor asks “Which frame repeats?” Point to it, then debug a changed repeat count.",
    "8-6":"Use a folded card as an instruction sheet. Hide your sketch, follow the written steps, and mark where a cue is missing.",
    "8-10":"Compare two sign sketches using the board’s simulated visitor runs. Change a symbol and identify its measured effect.",
    "8-12":"Trace the fresh route with each sign. Use the simulated wrong-turn counts to report one problem still visible.",
    "8-15":"Play both delegates. One asks for more supplies, the other wants a reserve. Revise one allocation using its price and quantity.",
    "8-16":"Make a rhythm with a resting beat. The model listener asks for a clearer pause. Change one symbol and replay.",
    "8-19":"Plant one stage label in the wrong position. Trace the sequence and revise the label using the stage it describes.",
    "8-25":"Move your own token. Ask “¿Dónde está?” and respond with a direction or symbol. Test the route from a new starting square.",
    "8-28":"Use the game's spotted and striped examples. Set aside two cards, name the visible feature, then test the withheld cards.",
    "8-29":"Follow the new signal sequence on the board. Make the stop cue clearer and replay it.",
    "8-30":"Read both simulated movement-map trials. Revise one cue and compare the wrong-turn counts.",
    "8-33":"Run both routes yourself. Test the winning branch and one dead end, then mark the input that selected each.",
    "8-34":"Trace both maze starts. Imagine the visitor says “I missed the turn.” Change one cue and compare your two traces.",
    "9-4":"Label two sketches yourself. Cover the labels, distinguish the sketches and mark which visible clue helped.",
    "9-11":"Use the two simulated visitor runs. Identify where a visitor needed a hint and revise that exact cue.",
    "9-12":"Present the exhibit to the imaginary curator. Answer “Which interpretation changed when the second source appeared?”",
    "9-18":"Be the designer, then the tester. Use the instrument’s open and closed readings to locate and retest a fault.",
    "9-23":"Debug the planted signal fault. Save both probe results, explain the repair and retest after changing a contact.",
    "9-26":"Follow the Spanish directions with the on-screen visitor. Revise the route yourself after trying the changed entrance.",
    "9-27":"Use the board’s striped-card test log as a reference. Compare the claim about future trials with its actual sample.",
    "9-29":"Re-price both orders yourself. Name the goal your revised purchase protects and the expense you would defer.",
    "9-30":"Use the prepared stopping-distance readings in both trials. Plot each one, then compare their spread.",
    "9-34":"Run both virtual workshops yourself. Keep each receipt and explain the change to the imaginary organiser."
  };
  function soloText(value,weekKey){
    if(!value)return "";
    const direct=/\b(?:teacher|classmates?|peers?|partner|listener)\b|another (?:group|class|learner|child)|invite a visitor|guide a new visitor|guide another|serve a visitor|demonstrate one test to a visitor|hand the guide|give the maze to a new player|visitor’s action|visitors can read|visitor to copy|school audience|agreed audience|exchange roles|change roles|swap roles|hand the circuit/i;
    const copy=value.replace(/partner language/gi,"Spanish");
    return direct.test(copy)&&benchNotes[weekKey]?benchNotes[weekKey]:copy;
  }
  function showGuide(open){
    const btn=$("guide-toggle"),wrap=$("solo-guide"),spec=lessons[o.kind];
    btn.setAttribute("aria-expanded",String(open));wrap.hidden=!open;
    if(open)wrap.innerHTML=(round?'<p>'+clean(spec[2])+'</p>':'<div class="worked-picture" aria-hidden="true">'+clean(spec[0])+'</div><p>'+clean(spec[1])+'</p>');
    btn.textContent=round?"◉ One clue":"◉ Show one example";
  }
  function draw(){
    const k=o.settings;
    let html="";
    switch(o.kind){
      case "beat":{
        html=bandLead()+'<div class="sound-line" aria-label="Your sound sequence">'+Array.from({length:o.raw.length},(_,i)=>'<span class="'+(s.seq[i]?"on":"")+'">'+(s.seq[i]?picture(o.labels[s.seq[i]-1])+titleText(o.labels[s.seq[i]-1]):'<small>'+String(i+1)+'</small>')+'</span>').join("")+'</div><div class="instrument-bank">'+o.labels.map((l,i)=>button("beat",i+1,picture(l)+titleText(l),l,'class="instrument"')).join("")+'</div>'+(age<=6?'<button type="button" class="listen-phrase" data-model>♪ '+(round?'Show the first beat':'Show the phrase')+'</button><span class="demo-cue" role="status" aria-live="polite"></span>':"");break;
      }
      case "deal":{
        const left=o.counts[0]+o.counts[1]-s.a-s.b;
        const picnic=age===5&&week===2;
        html='<div class="basket">'+picture(k[0])+'<b>'+clean(k[0])+' basket</b><span>'+left+' left</span>'+tokenRow(k[0],left)+'</div><div class="pair">'+["a","b"].map((side,i)=>'<div class="mat">'+button("send",side,(picnic?'<span class="guests" aria-label="'+o.counts[i]+' guests">'+Array.from({length:o.counts[i]},()=>picture(k[i+1])).join("")+'</span>':picture(k[i+1],"🧺"))+titleText(k[i+1])+'<b>'+s[side]+'</b>'+tokenRow(k[0],s[side]),"Put one "+k[0]+" on "+k[i+1],'class="drop"')+button("take",side,"↶ Return one","Return one from "+k[i+1],'class="quiet"')+'</div>').join("")+'</div>';break;
      }
      case "sort":{
        const now=o.deck[s.choices.length];
        html='<div class="clue">'+(now?picture(now.label,"✉")+titleText(now.label):'<b>All clues delivered</b>')+'</div><div class="pair">'+k.map((name,i)=>'<div class="mat">'+button("sort",i,'<b>'+clean(name)+'</b><small>↓ Place clue</small>',"Place current clue in "+name,'class="drop"')+'<ul>'+o.deck.slice(0,s.choices.length).filter((_,j)=>s.choices[j]===i).map(x=>'<li>'+clean(x.label)+'</li>').join("")+'</ul></div>').join("")+'</div>';break;
      }
      case "order":{
        html='<div class="ribbon">'+o.labels.map((_,i)=>{const id=s.seq[i];return id===undefined?'<div class="empty-slot">'+(i+1)+'</div>':button("order",id,'<small>'+String(i+1)+'</small>'+picture(o.labels[id],"✦")+titleText(o.labels[id]),"Lift "+o.labels[id],'class="story-tile"');}).join("")+'</div><p class="small-label">Picture tiles</p><div class="pieces">'+o.deck.filter(t=>!s.seq.includes(t.id)).map(t=>button("order",t.id,picture(t.label,"✦")+titleText(t.label),t.label,'class="story-tile"')).join("")+'</div>';break;
      }
      case "experiment":{
        html='<div class="pair trials">'+[0,1].map(i=>{const n=s.reads[i],row=o.readings[i];return '<div class="rig"><div class="trial-window"><div class="column" style="height:'+Math.floor(n?20+55*row[n-1]/Math.max(...o.readings.flat(),1):8)+'%"></div><span>'+(n?row[n-1]:"?")+'</span></div><b>'+clean(k[i])+'</b>'+button("trial",i,"▶ Run trial","Run trial for "+k[i])+'<div class="log">'+row.map((v,j)=>'<span>Trial '+(j+1)+' <b>'+(j<n?v:"–")+'</b></span>').join("")+'</div>'+button("choose",i,s.pick===i?"✓ Selected":"Choose this setup","Choose "+k[i],'aria-pressed="'+(s.pick===i)+'"')+'</div>';}).join("")+'</div>'+summary("Reading",k[2]+" · seek "+k[3]);break;
      }
      case "route":{
        const map=o.map,cells=[],here=s.trail.at(-1);
        for(let y=map.y0;y<=map.y1;y++)for(let x=map.x0;x<=map.x1;x++){
          const p=coord(x,y),open=map.open.has(p),goal=p===map.end,start=p==="0,0",player=p===here;
          cells.push('<span role="img" aria-label="'+clean(player?k[0]:goal?k[1]:start?"Starting point":open?"Open trail":"Water")+'" class="map-cell '+(open?"land ":"water ")+(player?"traveller":"")+'">'+(player?picture(k[0],"⛵"):goal?"⚑":start?"⚓":s.trail.includes(p)?"•":open?"·":"≈")+'</span>');
        }
        const options=Object.keys(directions).filter(d=>{const [x,y]=xy(here),[dx,dy]=directions[d];return map.open.has(coord(x+dx,y+dy));}).map(d=>compass[d]);
        const [hx,hy]=xy(here),[gx,gy]=xy(map.end);
        html='<div class="map-pad"><div class="island-grid" style="--cols:'+(map.x1-map.x0+1)+'">'+cells.join("")+'</div><div class="dpad">'+["N","W","S","E"].map(d=>button("move",d,arrow[d],compass[d],'class="direction d-'+d+'"')).join("")+'</div></div><p class="map-key">⚑ '+clean(k[1])+' · '+(s.trail.length-1)+' moves</p><details class="route-text"><summary>Hear or read the trail</summary><p>Available from here: '+options.join(", ")+'. The flag is '+Math.abs(gx-hx)+' horizontal steps '+(gx<hx?"west":"east")+' and '+Math.abs(gy-hy)+' vertical steps '+(gy<hy?"north":"south")+' of here.</p></details>';break;
      }
      case "scene":{
        html='<div class="stamp-bank">'+o.labels.map((l,i)=>button("stamp",i,picture(l,"🟣")+titleText(l),"Choose "+l,'aria-pressed="'+(s.active===i)+'"')).join("")+'</div><div class="stamp-grid">'+Array.from({length:9},(_,i)=>{const j=s.spots.indexOf(i),pos="row "+(Math.floor(i/3)+1)+", column "+(i%3+1);return button("spot",i,j<0?"·":picture(o.labels[j],"🟣")+titleText(o.labels[j]),pos+(j<0?", empty":", "+o.labels[j]),'class="stamp-cell"');}).join("")+'</div>';break;
      }
      case "patch":{
        html='<div class="patch-grid" style="--cols:'+o.w+'">'+Array.from({length:o.w*o.h},(_,i)=>button("tile",i,s.tiles.includes(i)?picture(k[0],"◆"):"·",k[0]+", row "+(Math.floor(i/o.w)+1)+", column "+(i%o.w+1),'aria-pressed="'+s.tiles.includes(i)+'" class="patch"')).join("")+'</div>'+summary(s.tiles.length,"marked · "+border(s.tiles,o.w)+" outside edges");break;
      }
      case "shop":{
        const rec=receipt(o,s);html='<div class="pair">'+["a","b"].map((side,i)=>'<div class="market-pack">'+picture(k[i],"📦")+'<b>'+clean(k[i])+'</b><span>'+o.counts[2*i]+' per pack · '+money(o.counts[2*i+1])+' credits</span>'+adjustment(side,s[side],k[i])+'</div>').join("")+'</div><div class="receipt"><span>Basket <b>'+rec.qty+' supplies</b></span><span>Cost <b>'+money(rec.price)+' / '+money(rec.fund)+'</b></span><span>'+(rec.qty<rec.need?"Still needed":"Spare")+' <b>'+Math.abs(rec.qty-rec.need)+'</b></span></div>';break;
      }
      case "gauge":{
        const max=Number(k[1]),step=Number(k[2]);html='<div class="measuring"><output>'+s.a+' <small>'+clean(k[0])+'</small></output><input id="gauge-control" aria-label="'+clean("Marker in "+k[0])+'" type="range" min="0" max="'+max+'" step="'+step+'" value="'+s.a+'"><div class="ruler" style="--n:'+(max/step)+'"></div><div class="ends"><span>0</span><span>'+max+' '+clean(k[0])+'</span></div></div>';break;
      }
      case "place":{
        html='<div class="pair">'+["a","b"].map((side,i)=>'<div class="bundle"><span class="bundle-key" aria-hidden="true"><i class="'+(i?'one-key':'ten-key')+'"></i></span><b>'+clean(k[i])+'</b><div class="'+(i?"singles":"rods")+'" aria-hidden="true">'+Array.from({length:s[side]},()=>'<i></i>').join("")+'</div>'+adjustment(side,s[side],k[i])+'</div>').join("")+'</div>'+summary(s.a*10+s.b,"in your model");break;
      }
      case "clock":{
        html='<div class="clock-face" role="img" aria-label="'+s.hour+':'+String(s.minute).padStart(2,"0")+'">'+Array.from({length:12},(_,i)=>'<span style="--angle:'+((i+1)*30)+'deg">'+(i+1)+'</span>').join("")+'<i class="hour-hand" style="--angle:'+(s.hour%12*30+s.minute/2)+'deg"></i><i class="min-hand" style="--angle:'+(s.minute*6)+'deg"></i><i class="pin"></i></div><div class="pair clock-adjust">'+[["hour","Hour",1],["minute","Minutes",5]].map(([action,label,step])=>'<div><b>'+label+'</b><div class="adjust">'+button(action,-step,"−","Back "+step+" "+label)+button(action,step,"+","Forward "+step+" "+label)+'</div></div>').join("")+'</div>'+summary(s.hour+":"+String(s.minute).padStart(2,"0"),"on the clock");break;
      }
      case "circuit":{
        html='<div class="circuit"><div class="signal '+(current(s.wire,s.active)?"lit":"")+'"><span aria-hidden="true">💡</span>'+clean(k[0])+' · '+(current(s.wire,s.active)?"lit":"dark")+'</div><div class="contacts">'+["Feed","Lamp lead","Return","Shortcut"].map((l,i)=>button("wire",i,'<span>'+(s.wire[i]?"━":"╱")+'</span>'+clean(l)+'<small>'+(s.wire[i]?"Joined":"Gap")+'</small>',l+", "+(s.wire[i]?"joined":"gap")+", toggle",'aria-pressed="'+!!s.wire[i]+'"')).join("")+'</div></div><div class="pair">'+["Open control","Close control"].map((l,i)=>button("probe",i,clean(l)+'<small>'+(s.probes[i]===null?"Untested":s.probes[i]?"Light on":"Light off")+'</small>',l+", test lamp")).join("")+'</div>';break;
      }
    }
    board.innerHTML=html;board.dataset.kind=o.kind;
    $("undo").disabled=history.length===0||locked;
    $("test").hidden=locked;$("restart").hidden=locked;
    $("fresh").hidden=!(locked&&round===0);$("next").hidden=!(locked&&round===1);
    board.querySelectorAll("button,input").forEach(el=>el.disabled=locked);
  }
  const storageKey="little-islands-record-v1";
  function validRecord(value) {
    if(!value||value.format!=="little-islands/1"||!value.runs||Array.isArray(value.runs)||typeof value.runs!=="object"||Object.keys(value.runs).length>340)throw Error("This file is not a Little Islands expedition record.");
    const runs={};
    for(const [id,v] of Object.entries(value.runs)) {
      const found=/^([5-9])-(\d{1,2})-([01])$/.exec(id);
      if(!found||!worlds[found[1]]?.[Number(found[2])-1]||typeof v!=="object"||!v||typeof v.observation!=="string"||v.observation.length>1200||typeof v.work!=="string"||v.work.length>2400)throw Error("The saved record contains an unreadable entry.");
      runs[id]={observation:v.observation,work:v.work};
    }
    const exhibits={};
    if(value.exhibits&&typeof value.exhibits==="object")for(const id of ["5-12","6-23"]){const note=value.exhibits[id];if(typeof note==="string"&&note.length<=500)exhibits[id]=note;}
    return {format:"little-islands/1",runs,exhibits};
  }
  let record={format:"little-islands/1",runs:{},exhibits:{}};
  try{const prev=localStorage.getItem(storageKey);if(prev)record=validRecord(JSON.parse(prev));}catch{}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(record));}catch{$("record-note").textContent="This browser could not keep a local copy. Save the record to take it with you.";}}
  function countRecord(){
    const keys=Object.keys(record.runs);$("record-count").textContent=keys.length+" completed game round"+(keys.length===1?"":"s")+" and "+Object.keys(record.exhibits).length+" independent exhibition records in your book.";
  }
  function artifact(){
    switch(o.kind){
      case "beat":return s.seq.map(n=>o.labels[n-1]).join(" → ");
      case "order":return s.seq.map(n=>o.labels[n]).join(" → ");
      case "sort":return o.deck.map((t,i)=>t.label+" → "+o.settings[s.choices[i]]).join(" / ");
      case "deal":return o.settings[1]+" "+s.a+", "+o.settings[2]+" "+s.b;
      case "shop":return s.a+" × "+o.settings[0]+" + "+s.b+" × "+o.settings[1];
      case "patch":return "Marked positions (row, column): "+s.tiles.map(i=>[Math.floor(i/o.w)+1,i%o.w+1].join(",")).join(" / ");
      case "scene":return o.labels.map((l,i)=>l+" "+(s.spots[i]<0?"unused":"at row "+(Math.floor(s.spots[i]/3)+1)+", column "+(s.spots[i]%3+1))).join(" / ");
      case "route":return s.trail.join(" → ");
      case "clock":return s.hour+":"+String(s.minute).padStart(2,"0");
      case "gauge":return s.a+" "+o.settings[0];
      case "place":return s.a+" tens + "+s.b+" ones";
      case "circuit":return s.wire.join("")+" / Open control: "+s.probes[0]+" / Closed control: "+s.probes[1];
      case "experiment":return o.readings.map((row,i)=>o.settings[i]+" "+row.join(", ")).join(" / ")+" / Chose "+o.settings[s.pick];
    }
  }
  const exhibitBox=$("solo-exhibit");
  let exhibit={};
  const hasExhibit=()=>key()==="5-12"||key()==="6-23";
  const actors=["🦊 Fox","🦉 Owl","🐻 Bear"], places=["🌳 Tree","⛵ Boat","🏠 House"];
  const plants=[
    {first:"4 May",second:"8 May",a:2,b:4},
    {first:"10 June",second:"14 June",a:3,b:4}
  ];
  const exButton=(action,value,label,pressed=false)=>'<button type="button" data-ex="'+action+'" data-value="'+value+'" aria-pressed="'+pressed+'">'+clean(label)+'</button>';
  function saveExhibit(result){
    record.exhibits[key()]=result;save();countRecord();
    $("next").textContent=week<34?"Visit next week →":"Visit island routes →";
  }
  function drawExhibit(jump=false){
    exhibitBox.hidden=!hasExhibit();if(exhibitBox.hidden){exhibitBox.replaceChildren();return;}
    let content;
    const replay=record.exhibits[key()]?'<p class="ex-saved">A completed example is in your expedition record.</p>':'';
    if(age===5){
      const a=actors[exhibit.actor],p=places[exhibit.place];
      if(!exhibit.phase)content='<h3>Make one story page</h3><p>Choose who goes somewhere. Then choose a place.</p><div class="ex-picks">'+actors.map((v,i)=>exButton("actor",i,v,exhibit.actor===i)).join("")+'</div><div class="ex-picks">'+places.map((v,i)=>exButton("place",i,v,exhibit.place===i)).join("")+'</div><div class="ex-stage" aria-label="Your page">'+clean(a||"◌")+' <span>→</span> '+clean(p||"◌")+'</div>'+exButton("present",0,"📖 Show my page");
      else content='<h3>Your puppet’s page</h3><div class="ex-stage">'+clean(a)+' → '+clean(p)+'</div><p>🦊 The puppet asks, “Where did '+clean(a.split(" ")[1])+' go?” Point to the picture.</p><div class="ex-picks">'+places.map((v,i)=>exButton("reply",i,v)).join("")+'</div>'+exButton("reset",0,"↺ Make another page");
    }else{
      const t=plants[exhibit.case||0],plant=(date,n)=>'<div><strong>'+date+'</strong><span role="img" aria-label="'+n+' leaves">'+Array(n).fill("🍃").join(" ")+'</span><small>'+n+' leaves</small></div>';
      content='<h3>Two pages from the garden diary</h3><div class="ex-plants">'+plant(t.first,t.a)+plant(t.second,t.b)+'</div><p>First describe the change. Then show how the two dated pictures support your idea.</p><div class="ex-picks">'+["🌿 More leaves","🍂 Fewer leaves","＝ Same number"].map((v,i)=>exButton("claim",i,v,exhibit.claim===i)).join("")+'</div>';
      if(exhibit.claim===0)content+='<p>The pretend guide asks, “How many extra leaves can you see?”</p><div class="ex-picks">'+[1,2,3].map(v=>exButton("leaves",v,String(v)+" 🍃")).join("")+'</div>';
      content+=exButton("freshPlant",0,"↺ Try the other dates");
    }
    exhibitBox.innerHTML='<p class="kicker">Show it yourself · solo</p>'+content+exButton('hear',0,'🔊 Hear this page')+'<p id="ex-result" role="status" aria-live="polite">'+clean(exhibit.note||"")+'</p>'+replay;
    if(jump)exhibitBox.focus();
  }
  function exhibitAction(action,v){
    if(action==="hear"){
      const message=Array.from(exhibitBox.querySelectorAll("h3,p:not(.kicker),.ex-stage,.ex-plants")).map(n=>n.textContent).join(". ");
      if(window.speechSynthesis&&window.SpeechSynthesisUtterance){const voice=new SpeechSynthesisUtterance(message);voice.lang="en";voice.rate=.82;window.speechSynthesis.cancel();window.speechSynthesis.speak(voice);}
      else $("ex-result").textContent=age===5?"Choose one character picture and one place picture. Follow the arrow.":"Point at the leaves on each dated picture.";
      return;
    }
    if(action==="actor"||action==="place"){exhibit[action]=v;exhibit.note="";}
    if(action==="present"){if(exhibit.actor==null||exhibit.place==null){exhibit.note="Pick one character and one place.";}else{exhibit.phase=1;exhibit.note="Point, narrate or sign what happened on your page.";}}
    if(action==="reply"){if(v!==exhibit.place){exhibit.note="Look at the last picture on your page. Try again.";}else{exhibit.note="You made a page and answered the puppet’s question.";saveExhibit(actors[exhibit.actor]+" went to "+places[exhibit.place]+". Correct destination selected.");}}
    if(action==="reset")exhibit={};
    if(action==="claim"){exhibit.claim=v;exhibit.note=v===0?"Now compare the two leaf counts.":"Trace the leaves in each dated drawing, then try again.";}
    if(action==="leaves"){const t=plants[exhibit.case||0];if(v!==t.b-t.a)exhibit.note="Match one leaf from the first drawing to one leaf in the second. Count the ones left.";else{exhibit.note="You compared both dates and identified the extra leaves.";saveExhibit(t.first+": "+t.a+" leaves; "+t.second+": "+t.b+" leaves. Increase "+v+".");}}
    if(action==="freshPlant")exhibit={case:1-(exhibit.case||0)};
    drawExhibit();
    const next=action==="present"&&exhibit.phase?"reply":action==="claim"&&v===0?"leaves":action;
    (exhibitBox.querySelector('[data-ex="'+next+'"][data-value="'+v+'"]')||exhibitBox.querySelector('[data-ex="'+next+'"]')||exhibitBox.querySelector("button"))?.focus({preventScroll:true});
  }
  exhibitBox.addEventListener("click",e=>{const b=e.target.closest("[data-ex]");if(b)exhibitAction(b.dataset.ex,Number(b.dataset.value));});
  function showMapAge(n){
    document.querySelectorAll(".weeks").forEach(el=>el.hidden=Number(el.dataset.age)!==n);
    document.querySelectorAll("[data-pick]").forEach(el=>el.setAttribute("aria-pressed",String(Number(el.dataset.pick)===n)));
  }
  function readHash(){
    const [,a,w]=location.hash.match(/^#age-([5-9])-week-([1-9]|[12]\d|3[0-4])$/)||[];
    return a?[Number(a),Number(w)]:[5,1];
  }
  function openMap(open){
    $("map").hidden=!open;$("travel").setAttribute("aria-expanded",String(open));
    if(open){showMapAge(age);document.querySelector('[data-pick="'+age+'"]').focus();}
    else $("travel").focus();
  }
  function message(t,mode=""){$("feedback").textContent=t;$("feedback").className=mode;}
  function loadRound(focus=false){
    const m=worlds[age][week-1];
    o=setup(m,round,age*103+week*11+round);s=initial(o);history=[];locked=false;demoTimers.forEach(clearTimeout);demoTimers=[];
    document.body.classList.toggle("early",age<=6);
    $("test").textContent=age<=6?"✓ Check my work":"Check my work";
    $("undo").textContent=age<=6?"↶ Undo":"Undo";
    $("brief").hidden=age<=6;$("story").hidden=age>6;$("story").setAttribute("aria-expanded","false");$("controls-hint").hidden=age<=6;
    $("address").textContent="Entry age "+age+" · Week "+week+" of 34";$("title").textContent=m.title;
    $("brief").textContent=soloText(m.brief,key());$("round-label").textContent=round?"Round 2 · New challenge":"Round 1 · Try it";
    $("tool-name").textContent=names[o.kind];$("prompt").textContent=o.round.prompt;
    $("controls-hint").textContent=hints[o.kind];$("make").textContent=soloText(m.make,key());$("evidence").textContent=soloText(m.evidence,key());
    $("young-help").hidden=age>6;$("calendar").href="../curriculum/levels-younger.html#age-"+age+"-w"+week;
    $("next").textContent=hasExhibit()&&!record.exhibits[key()]?"Open my solo exhibition →":week<34?"Visit next week →":"Visit island routes →";
    const last=record.runs[key()+"-"+round];
    message(last?"You have played this round before. Try a new run.":"");
    if(document.title!==m.title+" · Little Islands")document.title=m.title+" · Little Islands";
    document.querySelectorAll(".weeks [aria-current]").forEach(el=>el.removeAttribute("aria-current"));
    $("age-"+age+"-week-"+week)?.setAttribute("aria-current","page");
    showGuide(false);exhibit={};drawExhibit();countRecord();draw();
    if(focus)$("title").focus({preventScroll:false});
  }
  function navigate(focus=false){[age,week]=readHash();round=0;$("map").hidden=true;$("travel").setAttribute("aria-expanded","false");loadRound(focus);}
  function sound(n){
    if(n===3&&/rest|silence/i.test(o.labels?.[2]||""))return;
    try{
      audioContext??=new (window.AudioContext||window.webkitAudioContext)();
      if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
      const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;
      osc.type=n===2?"triangle":"sine";osc.frequency.setValueAtTime([0,196,392,523][n],t);
      gain.gain.setValueAtTime(0.0001,t);gain.gain.exponentialRampToValueAtTime(0.12,t+0.012);gain.gain.exponentialRampToValueAtTime(0.0001,t+0.22);
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+0.24);
    }catch{}
  }
  function act(action,value){
    if(locked)return;
    const old=clone(s),error=apply(o,s,action,value);
    if(error){message(error,"retry");return;}
    if(action==="beat")sound(Number(value));
    history.push(old);
    if(history.length>180)history.shift();
    message(action==="trial"?"Trial "+s.reads[Number(value)]+" measured "+o.readings[Number(value)][s.reads[Number(value)]-1]+" "+o.settings[2]+".":action==="move"&&s.trail.at(-1)===o.map.end?"The flag is here. Check your route.":action==="probe"?(s.probes[Number(value)]?"The lamp lit.":"The lamp stayed dark."):"");
    const restoreFocus=board.contains(document.activeElement);
    draw();
    if(restoreFocus){
      const target=action==="gauge"?$("gauge-control"):Array.from(board.querySelectorAll("[data-act]")).find(el=>el.dataset.act===action&&el.dataset.value===String(value));
      (target||board.querySelector("button"))?.focus({preventScroll:true});
    }
  }
  function demonstrateBeat(){
    demoTimers.forEach(clearTimeout);demoTimers=[];const cue=board.querySelector(".demo-cue");
    if(!cue)return;
    const sample=round?o.raw.slice(0,1):o.raw;
    [...sample].forEach((digit,i)=>{
      const play=()=>{const btn=board.querySelector('[data-act="beat"][data-value="'+digit+'"]');if(!btn||!cue.isConnected)return;sound(+digit);cue.textContent=String(i+1)+" · "+o.labels[+digit-1];board.querySelectorAll(".playing").forEach(el=>el.classList.remove("playing"));btn.classList.add("playing");};
      if(i===0)play();else demoTimers.push(setTimeout(play,i*700));
    });
    demoTimers.push(setTimeout(()=>{board.querySelectorAll(".playing").forEach(el=>el.classList.remove("playing"));if(cue.isConnected)cue.textContent="Your turn."},sample.length*700));
  }
  board.addEventListener("click",event=>{if(event.target.closest("[data-model]")){demonstrateBeat();return;}const btn=event.target.closest("[data-act]");if(btn)act(btn.dataset.act,btn.dataset.value);});
  board.addEventListener("change",event=>{if(event.target.id==="gauge-control")act("gauge",event.target.value);});
  board.addEventListener("input",event=>{if(event.target.id==="gauge-control")board.querySelector("output").textContent=event.target.value+" "+o.settings[0];});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!$("map").hidden){e.preventDefault();openMap(false);return;}
    if(locked||o?.kind!=="route"||$("map").hidden===false||!board.contains(document.activeElement))return;
    const d={ArrowUp:"N",ArrowRight:"E",ArrowDown:"S",ArrowLeft:"W"}[e.key];
    if(d){e.preventDefault();act("move",d);}
  });
  $("undo").addEventListener("click",()=>{if(history.length&&!locked){s=history.pop();message("Last move lifted.");draw();if($("undo").disabled)board.querySelector("button,input")?.focus({preventScroll:true});}});
  $("restart").addEventListener("click",()=>{loadRound();message("Fresh board. Try a different move.");});
  $("test").addEventListener("click",()=>{
    const result=evaluate(o,s);message(result.ok&&round?"Both game rounds complete. "+result.text:result.text,result.ok?"success":"retry");
    if(!result.ok)showGuide(true);
    if(result.ok){locked=true;record.runs[key()+"-"+round]={observation:result.text,work:artifact()};save();countRecord();draw();$(round?"next":"fresh").focus({preventScroll:true});}
  });
  $("fresh").addEventListener("click",()=>{round=1;loadRound();$("prompt").tabIndex=-1;$("prompt").focus({preventScroll:true});});
  $("next").addEventListener("click",()=>{if(hasExhibit()&&!record.exhibits[key()]){drawExhibit(true);return;}if(week===34){openMap(true);window.scrollTo(0,0);}else location.hash="age-"+age+"-week-"+(week+1);});
  $("travel").addEventListener("click",()=>openMap($("map").hidden));
  $("close-map").addEventListener("click",()=>openMap(false));
  $("map").addEventListener("click",e=>{const a=e.target.closest("[data-pick]");if(a)showMapAge(Number(a.dataset.pick));const link=e.target.closest(".weeks a");if(link&&link.hash===location.hash){e.preventDefault();navigate(true);}});
  $("guide-toggle").addEventListener("click",()=>showGuide($("solo-guide").hidden));
  $("story").addEventListener("click",()=>{const open=$("brief").hidden;$("brief").hidden=!open;$("controls-hint").hidden=!open;$("story").setAttribute("aria-expanded",String(open));});
  $("listen").addEventListener("click",()=>{
    if(!("speechSynthesis" in window)){showGuide(true);message("Follow the pictures in the example, then try a move.");return;}
    const clue=o.kind==="sort"?o.deck[s.choices.length]?.label:"";
    const list=["sort","deal","scene","order","beat"].includes(o.kind)?(o.deck?o.deck.map(t=>t.label):o.labels||o.settings).join(", "):"";
    const speech=new SpeechSynthesisUtterance((age<=6?[o.round.prompt,clue&&"Your clue: "+clue,hints[o.kind]]:[o.m.title,o.m.brief,o.round.prompt,hints[o.kind],clue&&"Current clue: "+clue,list&&"On the board: "+list]).filter(Boolean).join(". "));
    speech.lang="en";speech.rate=age<=6?0.84:0.94;speech.onerror=()=>{showGuide(true);};window.speechSynthesis.cancel();window.speechSynthesis.speak(speech);
  });
  $("download").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="little-islands-expedition.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    $("file-msg").textContent="Your expedition record is ready to save.";
  });
  $("restore").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{if(file.size>1500000)throw Error("Choose an expedition record under 1.5 MB.");const checked=validRecord(JSON.parse(await file.text()));Object.assign(record.runs,checked.runs);Object.assign(record.exhibits,checked.exhibits);drawExhibit();save();countRecord();$("file-msg").textContent="The saved rounds are in your book.";}catch(err){$("file-msg").textContent=err.message||"This record could not be read.";}e.target.value="";
  });
  window.addEventListener("hashchange",()=>navigate(true));
  navigate();
})();
