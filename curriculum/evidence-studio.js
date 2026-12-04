/* All prompts are local school examples. A reviewer records what the learner actually demonstrated. */
"use strict";
(() => {
  const areas=["Language and communication","Mathematics and data","Money and enterprise","Science and making","Computing, AI and robotics","History, geography and community","Arts, design and wellbeing"];
  // Each independent example links to the corresponding age in the evidence register.
  const examples=[
    [0,"Tell the missing scene","Arrange or draw three pictures: a puppy finds a hat, the wind blows it away, the puppy retrieves it. Mix them. Retell the story in order by pointing, speaking or signing.","Orders three events and communicates what happened next using their own response.","Another day, mix three different pictures about a lost mitten. Ask for the story in order."],
    [4,"Fix the puppet route","Draw a three-by-three board. Start the puppet in the lower left, facing up. The hat is one square up and one right. Give two move arrows. Now start in the bottom middle and put the hat in the middle left. Change the route and try it.","Orders the moves, tests them and changes the instruction that sent the puppet the wrong way.","Set a new start and end on a four-square floor map. Ask the learner to make and repair a route."],
    [3,"Make a fair test","Two paper bridges have the same span. The flat one holds two counters and the folded one holds six. A third trial used a shorter span. Which comparisons help answer whether folds matter? Show a next test.","Uses observed results and identifies a condition that must stay the same before comparing.","Offer new ramp trials with different surfaces and start heights. Ask which two to compare and why."],
    [6,"Design a readable sign","A class needs a sign for a quiet room. Make a new version that someone can follow from across the room. The fictional reader can see only the top half. Cover the lower half yourself and revise what disappears. You can also invite a reader.","Explains one design choice, records which detail remained visible and relates a revision to the feedback.","Design a sign for an unfamiliar destination. Ask a new reader to locate the important detail."],
    [4,"Trace an unfamiliar counter","A score starts at 2. For each blue card add 3; for each green card subtract 1. Use green, blue, blue. Show the value after each card, then swap the first card for blue and predict the change.","Traces every changing value, distinguishes old and new input and explains the changed result.","Give a new starting value and a new card sequence. Ask for the first point where two traces differ."],
    [2,"Reprice the refill stall","A school stall spends 8 credits to open and 2 per filled bottle. It sells six bottles for 4 credits each. When the refill price rises to 3 per bottle, find the new result and recommend a response.","Separates opening and per-unit costs, recalculates revenue and cost, and explains how the new result could change the decision.","A repair table has a 6-credit opening cost, parts cost 3 per job and charges 5. With four jobs, calculate the result. What changes with two jobs?"],
    [1,"Which fare travels further?","Plan A charges 3 credits per journey. Plan B costs 8 to join plus 1 per journey. Compare three journeys and six journeys. Tell a new traveler when the choice changes.","Shows unit and total cost for both journey counts and justifies a switch or break-even point.","Use a different joining fee and journey price. Explain one boundary without copying the first table."],
    [4,"Read a controller trace","A room fan switches on above 24 and off below 21, holding its previous state between. Start OFF. Read 25, 23, missing, 20. The contract requires OFF on a missing input. Predict each state and identify what a controller that simply repeats its last state gets wrong.","Records the state after every input, locates the missing-input failure and proposes a fresh test.","Show 20, 25, 24, missing with a different fallback contract. Ask for the trace and a test that could fail."],
    [4,"Interrogate an AI headline","A model labels 36 of 40 clear drawings correctly and 2 of 10 faint drawings correctly. Calculate the total result, report both subgroup rates and propose one new evaluation set before using it for all drawings.","Uses the right denominator for each rate, identifies who may be underserved and requests an informative check.","Supply different subgroup sizes and errors. Ask whether an improved overall rate guarantees an improvement for each group."],
    [3,"Commission a book stand","Two designs have bases 6 cm and 9 cm. A load’s projection lands 7 cm from the pivot, and the brief allows a base of at most 8 cm. Judge both stands and design a third. Explain what additional trial your claim needs.","Applies both constraints, proposes a feasible base and explains a limitation of a single load position.","Move the load projection and tighten the material allowance. Ask for a new recommendation with a worst-case test."],
    [5,"Dispatch a scarce supply","A town has 16 units for homes, shops and a clinic. Minimums are 6, 3 and 4. Compare two allocations. Demand at the clinic then rises by 3. Show the revised numbers and fairly state an objection.","Reconciles allocations with total supply, quantifies a consequence for one group and states a defensible competing interest.","Give a changed supply and another group’s objection. Ask what would justify revisiting the decision."],
    [3,"Test a rival explanation","A museum reports faster completion on a revised map. Its first study included new visitors; the revision trial included returning visitors. Propose a comparison that tests whether the map helped, a success measure and a result that would weaken your claim.","Defines a comparable sample and measure, records the major confound and names falsifying evidence.","Give a new partner question with a different selection problem. Ask the learner to defend a revised protocol before seeing results."],
    [0,"Defend a handover decision","Two independent operators completed the old handover in 7 and 6 minutes. Three completed the revision in 3, 4 and 7. A partner wants everyone below 5 minutes. Give a public recommendation and answer an objection about the small, different groups.","Calculates and interprets the relevant limits, distinguishes typical performance from the partner’s threshold, and qualifies the recommendation.","Give a new recipient's acceptance rule and previously unseen records. Ask for an independent response and one useful next observation."]
  ];
  const dimensions=[["method","Accuracy and method"],["reason","Explanation and evidence"],["adapt","Adaptation to the changed task"]];
  const grades=["Not reviewed","Needs direct teaching","With a strategy prompt","Independent on this task"];
  const marks=[["circle","●","Counter"],["leaf","🍃","Leaf"],["shell","🐚","Shell"],["boat","⛵","Boat"],["star","★","Star"],["right","→","Arrow"],["empty","·","Erase"]];
  const soloExamples = [
    ["Found hat → wind → retrieval gives the story its sequence.","A mitten sits on a wall, falls into a basket, then a pup carries it home. Retell it.","Wall → basket → home. Show how each event leads to the next."],
    ["Up and right reaches the first hat. Up and left reaches the second.","Start at the top left of a three-by-three board. Put the bell in the centre. Give two moves.","Right then down or down then right reaches the centre."],
    ["The equal-span trials isolate the changed fold. The shorter span changes a second variable.","Ramp A is smooth at 20 cm. B is rough at 20 cm. C is rough at 30 cm. Which pair tests surface?","Compare A and B. Keep starting height fixed."],
    ["The fictional reader needs both room name and direction visible. Cover the bottom half and revise a lost detail.","Make an exit sign. A fictional visitor sees only the top half. Cover the rest yourself; can you find the destination and direction?","Both destination and direction should remain visible. Identify the mark for each."],
    ["The score goes 1, 4, 7. Swapping the first green for blue gives 5, 8, 11.","Start at 4. Compare blue–green–blue with green–green–blue. Where do they first differ?","7, 6, 9 versus 3, 2, 5. The first card changes the trace."],
    ["Revenue is 24. Original cost is 20 and revised cost is 26. The result changes from +4 to −2.","A repair table costs 6 credits to open and 3 per job. It charges 5. Compare four jobs and two jobs.","Four jobs net +2. Two jobs net −2. The opening fee applies once."],
    ["Three journeys cost A 9 and B 11. Six cost A 18 and B 14. At four both cost 12.","A costs 4 per journey; B costs 9 plus 1 per journey. Find the equal-cost count and decide at five.","At three both cost 12. At five B costs 14 and A costs 20."],
    ["The trace is ON, ON, OFF, OFF. Repeating the previous state fails at missing input.","Start OFF. Above 24 turns ON, below 21 turns OFF, otherwise hold. Missing now holds the previous state. Trace 20, 25, 24, missing.","OFF, ON, ON, ON. The missing input distinguishes the two fallback rules."],
    ["Overall 38/50; clear drawings 90%, faint 20%. A held-out faint set tests the weaker group.","An update correctly labels 81/90 clear and 1/10 faint drawings. Compare the original result and evaluate the improvement claim.","The overall rate rises from 76% to 82%, while the faint-group rate falls from 20% to 10%."],
    ["A 6 cm base is too short and 9 cm exceeds the limit. An 8 cm base leaves a 1 cm margin on this load.","A new load projects 8.5 cm; the maximum base is 8 cm. Judge feasibility and propose a change.","No allowed base reaches 8.5 cm. Change geometry or allowance and retest."],
    ["6/4/6 and 7/4/5 each use 16 and meet the starting floors. After the clinic asks for 7, 6/3/7 meets all floors.","Supply is now 15 and minimums are 6, 3 and 7. The fictional clinic objects that the shortfall was hidden. Respond.","Floors total 16. At least one unit is missing; identify who bears the gap and how to revisit it."],
    ["Previous visitors can explain faster times. Compare versions within each visitor type under a shared task.","A revised guide ran during a quiet session; the baseline ran during a festival. What would weaken the guide claim?","Compare guides at matched noise levels. A disappearing difference weakens a claim about the guide."],
    ["The revised median is 4. One of three took 7, so the under-5-for-everyone rule fails. Neither small group represents all users.","A fictional recipient now accepts a median of at most 4 minutes. New times are 4, 4 and 8. Give a decision and limitation.","Median 4 meets the rule; one trial takes 8. Report the pass and the slow case."],
  ];
  const roles=["Not recorded","Learner self-review","Teacher","Mentor","Family observer"];
  const fields=["area","skill","practice","practice-note","task","criterion","mode","support","attempt","access","reviewer","observed","feedback","method","reason","adapt","next","later-task","due","checked","later-reviewer","later-status","later-note"];
  const $=id=>document.getElementById(id);
  const dom=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
  const addOption=(parent,value,text)=>{const o=dom("option",text);o.value=value;parent.append(o);};
  const day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
  const ns="future-school-evidence-v1:",entries=new Map(),drafts=new Map();
  let age=10,week=1,loading=true,dirty=false,available=true,inUse="",board=[],undo=[],stamp="circle",printMode=false;
  const key=()=>age+"-"+week;
  const route=(a,w)=>"#age-"+a+"-week-"+w;
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
  const validId=id=>typeof id==="string"&&/^[A-Za-z0-9-]{3,80}$/.test(id);
  const hasPicture=row=>row.picture.some(x=>x!=="empty");
  const observedWork=row=>Boolean(row.attempt.trim()||hasPicture(row))&&row.mode!=="No attempt recorded"&&Boolean(row.task.trim());
  function validateRow(row){
    if(!row||typeof row!=="object"||!validId(row.id)||!Number.isInteger(row.age)||row.age<5||row.age>17||!Number.isInteger(row.week)||row.week<1||row.week>34)return false;
    if(!fields.every(f=>typeof row[f]==="string"&&row[f].length<=5000))return false;
    if(!Array.isArray(row.picture)||row.picture.length!==16||!row.picture.every(cell=>marks.some(m=>m[0]===cell)))return false;
    return typeof row.updated==="string"&&Number.isFinite(Date.parse(row.updated))&&typeof row.created==="string"&&Number.isFinite(Date.parse(row.created));
  }
  function persist(k,value){
    try{localStorage.setItem(ns+k,JSON.stringify(value));available=true;}
    catch{available=false;}
    storageMessage();
  }
  function readStorage(){
    try{
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(ns))continue;
        let v;try{v=JSON.parse(localStorage.getItem(k));}catch{continue;}
        if(k.startsWith(ns+"entry:")&&validateRow(v))entries.set(v.id,v);
        if(k.startsWith(ns+"draft:")&&v?.data&&typeof v.data==="object")drafts.set(k.slice((ns+"draft:").length),v);
      }
    }catch{available=false;}
  }
  function storageMessage(){if($("storage-state"))$("storage-state").textContent=available?"Entries stay in this browser. Download a copy to keep or restore on another device.":"Browser storage is unavailable. Work stays in this tab. Save the entry, then download the portfolio before closing.";}
  function values(){return Object.fromEntries(fields.map(f=>[f,$(f).value]));}
  function rememberDraft(){
    if(loading||!dirty)return;
    const v={data:values(),id:inUse,picture:board.slice()};drafts.set(key(),v);persist("draft:"+key(),v);
  }
  function edited(){if(loading)return;dirty=true;$("saved").textContent=available?"Draft on this device. Save to include it in the portfolio.":"Draft in this tab. Save and download to keep it.";rememberDraft();}
  function paint(){
    const pic=$("picture");[...pic.children].forEach((b,i)=>{const m=marks.find(x=>x[0]===board[i])||marks.at(-1);
      b.textContent=m[1];b.setAttribute("aria-label","Row "+(Math.floor(i/4)+1)+", column "+(i%4+1)+": "+(m[0]==="empty"?"empty":m[2]));});
    $("undo").disabled=!undo.length;
    for(const b of $("stamps").children)b.setAttribute("aria-pressed",String(b.dataset.code===stamp));
  }
  function buildControls(){
    addOption($("area"),"","Choose a learning area");areas.forEach(v=>addOption($("area"),v,v));
    for(const [id,name] of dimensions){const lab=dom("label",name),s=dom("select");s.id=id;grades.forEach(v=>addOption(s,v,v));lab.append(s);$("rubric").append(lab);}
    for(const [code,symbol,label] of marks){const b=dom("button",symbol+" "+label);b.type="button";b.dataset.code=code;b.addEventListener("click",()=>{stamp=code;paint();});$("stamps").append(b);}
    for(let i=0;i<16;i++){const b=dom("button");b.type="button";b.addEventListener("click",()=>{if(board[i]===stamp)return;undo.push(board.slice());if(undo.length>50)undo.shift();board[i]=stamp;paint();$("picture-status").textContent=b.getAttribute("aria-label");edited();});$("picture").append(b);}
    $("undo").addEventListener("click",()=>{if(undo.length){board=undo.pop();paint();$("picture-status").textContent="Last stamp undone.";edited();}});
  }
  function weekly(a,w){return window.SchoolCalendar?.[a]?.[w-1]||["Week "+w,"Use the weekly curriculum map to select the task.",""];}
  function clearFields(row){
    loading=true;$("entry-form").reset();$("age").value=String(age);$("week").value=key();const v=row?.data||row;
    if(v){for(const f of fields)if(typeof v[f]==="string")$(f).value=v[f];}
    board=Array.isArray(row?.picture)&&row.picture.length===16?row.picture.slice():Array(16).fill("empty");
    inUse=row?.id||"";undo=[];paint();$("picture-status").textContent="";$("entry-error").textContent="";$("saved").textContent=row?"Record loaded.":"";
    dirty=false;loading=false;
  }
  function refreshContext(){
    const lesson=weekly(age,week),example=examples[age-5];
    $("age").value=age;
    for(const group of $("week").querySelectorAll("optgroup")){group.hidden=Number(group.dataset.age)!==age;group.disabled=group.hidden;}
    $("week").value=key();$("weekly-title").textContent=lesson[0];$("weekly-action").textContent=lesson[1]+(age<=10&&lesson[2]?" "+lesson[2]:"");
    $("model-title").textContent="Worked comparison for “"+example[1]+"”";$("first-model").textContent=soloExamples[age-5][0];$("later-model").textContent=soloExamples[age-5][2];$("first-key").open=false;$("later-key").open=false;
    $("example-title").textContent=example[1];$("example-task").textContent=example[2];$("evidence-link").href="../05-curriculum-evidence-audit.html#ages-"+age+(age+1);
    $("map-link").href=(age<=10?"levels-younger.html#age-"+age+"-w"+week:"levels-older.html#age-"+age+"-week-"+week);
    $("school-week").href="../play/school.html"+route(age,week)+"-day-1";
    $("picture-tools").open=age<=7;$("human-review").open=false;$("later-review").open=false;
  }
  let opening=null;
  function navigate(){
    const parsed=location.hash.match(/^#age-(\d{1,2})-week-(\d{1,2})$/);
    const a=Number(parsed?.[1]),w=Number(parsed?.[2]);
    if(a<5||a>17||w<1||w>34||!parsed){history.replaceState(null,"",route(10,1));}
    rememberDraft();age=(a>=5&&a<=17&&w>=1&&w<=34)?a:10;week=(a>=5&&a<=17&&w>=1&&w<=34)?w:1;
    clearFields(opening||drafts.get(key()));opening=null;refreshContext();renderEntries();
  }

  function verification(row){
    const fresh=observedWork(row),rated=dimensions.some(([id])=>grades.includes(row[id])&&row[id]!==grades[0]);
    const methodSupported=row.support!=="Not recorded"&&row.support!=="Group result; individual contribution unclear"&&!(row.method===grades[3]&&row.support==="Adult or tool supplied the method");
    const review=fresh&&methodSupported&&row.criterion.trim()&&roles.slice(1).includes(row.reviewer)&&row.feedback.trim()&&row.observed&&rated;
    const normalized=text=>text.trim().replace(/\s+/g," ").toLowerCase();
    const differentTask=normalized(row["later-task"])&&normalized(row["later-task"])!==normalized(row.task);
    const delayed=Boolean(fresh&&differentTask&&row["later-note"].trim()&&row.observed&&row.checked>row.observed&&row.checked<=day()&&row["later-status"]!=="Pending"&&roles.slice(1).includes(row["later-reviewer"]));
    const judgement=review?(row.reviewer==="Learner self-review"?"Self-review recorded · external review optional":row.reviewer==="Teacher"?"Teacher judgement recorded":row.reviewer+" judgement recorded"):"Review pending · self-review available";
    let stage="Fresh response pending";
    if(row.practice!=="No practice recorded")stage="Practice recorded; fresh response pending";
    if(fresh)stage=row.support==="No strategy prompts"?"Independent attempt reported":"Fresh response recorded · strategy support: "+row.support;
    return {fresh,stage,review:Boolean(review),selfReviewed:Boolean(review&&row.reviewer==="Learner self-review"),outsideReviewed:Boolean(review&&row.reviewer!=="Learner self-review"),delayed,laterReviewType:delayed?(row["later-reviewer"]==="Learner self-review"?"learner self-check":"outside observation"):"pending",judgement};
  }
  function validateSelection(r){
    if(!r.skill.trim()||!areas.includes(r.area))return "Choose a learning area and describe the specific skill.";
    const v=verification(r);
    if(r.method===grades[3]&&r.support==="Adult or tool supplied the method")return "The recorded method was supplied. Update the method judgement or record a new individual attempt.";
    if(dimensions.some(([id])=>r[id]!==grades[0])&&!v.review)return "To record a rubric judgement, add the fresh task and criterion, response format, individual evidence, strategy support, observation date, reviewer role and feedback.";
    if(r.observed&&r.observed>day())return "The first observation date must be today or earlier.";
    if(r.due&&r.observed&&r.due<=r.observed)return "Plan the delayed check on a later day than the first observation.";
    if((r.checked||r["later-status"]!=="Pending")&&!v.delayed)return "To record a delayed check, complete the original attempt and its date. Add a different follow-up task, an observer, a result, a later date up to today and evidence from that check.";
    return "";
  }
  function saveEntry(unfinished=false){
    const now=new Date().toISOString(),id=inUse||uid(),old=entries.get(id);
    const row={...values(),id,age,week,created:old?.created||now,updated:now,picture:board.slice()};
    const error=unfinished?"":validateSelection(row);
    if(error){$("entry-error").textContent=error;return false;}
    entries.set(id,row);persist("entry:"+id,row);inUse=id;dirty=false;
    const draft={id,data:values(),picture:board.slice()};drafts.set(key(),draft);persist("draft:"+key(),draft);
    $("entry-error").textContent="";$("saved").textContent=available?"Entry saved on this device.":"Entry saved in this tab. Download the portfolio before closing.";renderEntries();return true;
  }
  function maySaveDraft(){
    if(dirty)saveEntry(true);
  }
  function openEntry(row){
    if(dirty&&inUse!==row.id)maySaveDraft();
    if(age===row.age&&week===row.week){clearFields(row);refreshContext();}else {opening=row;location.hash=route(row.age,row.week);}
    $("editor-head").focus();$("editor").scrollIntoView({block:"start"});
  }
  function pictureText(row){
    if(!hasPicture(row))return "";
    return Array.from({length:4},(_,r)=>"Row "+(r+1)+": "+row.picture.slice(4*r,4*r+4).map(x=>x==="empty"?"empty":marks.find(m=>m[0]===x)[2]).join(" · ")).join("\n");
  }
  function block(container,title,pairs){
    const list=dom("dl");
    for(const [key,value] of pairs){if(!value)continue;list.append(dom("dt",key),dom("dd",value));}
    if(list.children.length)container.append(dom("h4",title),list);
  }
  function entryCard(row){
    const card=dom("article");card.className="entry";const v=verification(row);
    const info=dom("p","Ages "+row.age+"–"+(row.age+1)+" · Week "+row.week+" · "+(row.area||"Area pending"));info.className="descriptor";
    card.append(info,dom("h3",row.skill.trim()||"Unfinished entry"),dom("p",v.stage+" · "+v.judgement+" · "+(v.delayed?"Delayed check recorded":"Delayed check open")));
    const details=dom("details");details.open=printMode;details.append(dom("summary","View evidence, rubric and later check"));
    const body=dom("div");body.className="entry-content";details.append(body);
    block(body,"Practice",[["Weekly project",weekly(row.age,row.week)[0]],["Practice type",row.practice],["What happened",row["practice-note"]]]);
    block(body,"Fresh response",[["Changed task",row.task],["Evidence sought",row.criterion],["Response format",row.mode],["Strategy help",row.support],["Learner’s work",row.attempt],["Picture board",pictureText(row)],["Access or tools",row.access]]);
    block(body,"Self-review or optional outside feedback",[["Reviewed by",row.reviewer],["Date observed",row.observed],["Evidence and feedback",row.feedback],...dimensions.map(([id,name])=>[name,row[id]]),["Next teaching move",row.next]]);
    block(body,"Delayed check",[["New task",row["later-task"]],["Planned date",row.due],["Actual date",row.checked],["Observer",row["later-reviewer"]],["Performance",row["later-status"]],["Follow-up evidence",row["later-note"]]]);
    const edit=dom("button","Open and update");edit.type="button";edit.addEventListener("click",()=>openEntry(row));card.append(details,edit);return card;
  }
  function renderEntries(){
    $("count").textContent=String(entries.size);const host=$("entries");host.replaceChildren();const filter=printMode?"all":$("filter").value;
    const rows=[...entries.values()].filter(r=>filter==="year"?r.age===age:filter==="later"?!verification(r).delayed:true)
      .sort((a,b)=>a.age-b.age||a.week-b.week||a.created.localeCompare(b.created));
    rows.forEach(r=>host.append(entryCard(r)));if(!rows.length){const empty=dom("p",entries.size?"No entries match this view.":"The first saved entry will appear here.");empty.className="empty";host.append(empty);}
  }
  function packagePortfolio(){
    return {format:"future-school-evidence",version:1,exported:new Date().toISOString(),rubric:{dimensions:Object.fromEntries(dimensions),choices:grades.slice()},
      entries:[...entries.values()].map(r=>({...r,verification:verification(r),pictureDescription:pictureText(r)}))};
  }
  function download(){
    maySaveDraft();const file=new Blob([JSON.stringify(packagePortfolio(),null,2)],{type:"application/json"});
    const link=dom("a"),url=URL.createObjectURL(file);link.href=url;link.download="future-school-evidence-"+day()+".json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
    $("storage-state").textContent="Portfolio prepared for download with "+entries.size+" entries.";
  }
  async function importPortfolio(file){
    if(!file)return;
    try{
      const set=JSON.parse(await file.text());
      if(set.format!=="future-school-evidence"||set.version!==1||!Array.isArray(set.entries)||!set.entries.every(validateRow))throw Error("This file does not match the portfolio format. Existing entries are safe.");
      maySaveDraft();let added=0,updated=0;
      for(const item of set.entries){
        const prev=entries.get(item.id);if(prev&&Date.parse(prev.updated)>=Date.parse(item.updated))continue;
        const cleaned={id:item.id,age:item.age,week:item.week,created:item.created,updated:item.updated,picture:item.picture.slice(),...Object.fromEntries(fields.map(f=>[f,item[f]]))};
        entries.set(cleaned.id,cleaned);persist("entry:"+cleaned.id,cleaned);prev?updated++:added++;
        if(inUse===cleaned.id){clearFields(cleaned);refreshContext();}
      }
      renderEntries();$("storage-state").textContent="Restore complete. "+added+" added, "+updated+" updated; "+entries.size+" entries in this portfolio."+(available?"":" Download before closing this tab.");
    }catch(error){$("storage-state").textContent=error instanceof SyntaxError?"This is not a readable portfolio JSON file. Existing entries are safe.":error.message;}
    $("import").value="";
  }
  buildControls();readStorage();storageMessage();navigate();
  $("age").addEventListener("change",()=>{location.hash=route(Number($("age").value),week);});
  $("week").addEventListener("change",()=>{const [a,w]=$("week").value.split("-").map(Number);location.hash=route(a,w);});
  window.addEventListener("hashchange",navigate);
  document.querySelectorAll("[data-section]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const dest=a.dataset.section;$(dest+"-head").focus();$(dest).scrollIntoView({block:"start"});}));
  for(const id of fields)$(id).addEventListener("input",edited);
  $("use-example").addEventListener("click",()=>{
    const ex=examples[age-5];
    if($("task").value.trim()&&$("task").value!==ex[2]){
      maySaveDraft();clearFields();refreshContext();
    }
    $("area").value=areas[ex[0]];$("skill").value=ex[1];$("task").value=ex[2];$("criterion").value=ex[3];$("later-task").value=soloExamples[age-5][1];edited();
    $("saved").textContent="Age example loaded. Adapt the task and record what the learner shows."; $("task").focus();
  });
  $("new").addEventListener("click",()=>{maySaveDraft();drafts.delete(key());try{localStorage.removeItem(ns+"draft:"+key());}catch{available=false;}clearFields();refreshContext();$("skill").focus();});
  $("entry-form").addEventListener("submit",e=>{e.preventDefault();saveEntry();});
  $("filter").addEventListener("change",renderEntries);$("download").addEventListener("click",download);
  $("import").addEventListener("change",()=>importPortfolio($("import").files[0]));
  const openForPrint=()=>{maySaveDraft();printMode=true;renderEntries();};
  $("print").addEventListener("click",()=>{openForPrint();window.print();});
  window.addEventListener("beforeprint",openForPrint);window.addEventListener("afterprint",()=>{printMode=false;renderEntries();});
  window.addEventListener("storage",event=>{
    if(!event.key?.startsWith(ns+"entry:")||!event.newValue)return;
    try{const row=JSON.parse(event.newValue);if(validateRow(row)){entries.set(row.id,row);renderEntries();}}catch{}
  });
})();

