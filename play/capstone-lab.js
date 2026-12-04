/* The cases run locally. All numbers and record extracts in the workbench are authored examples. */
"use strict";
const Capstone = (() => {
  const sum = values => values.reduce((total, value) => total + value, 0);
  const round = (v, n = 1) => Number(v.toFixed(n));
  const span = count => Array.from({ length: count }, (_, i) => i);
  const control = (name, labels) => ({ name, labels });
  const turn = (items, by) => items.slice(by % items.length).concat(items.slice(0, by % items.length));
  const metric = (label, value) => [label, String(value)];
  const result = (pass, measures, trace, drawing) => ({ pass, measures, trace, drawing });
  const lines = (first, second, names, xLabel = "Step", yLabel = "Value") =>
    ({ type: "lines", first, second, names, xLabel, yLabel });
  const bars = (labels, values, target) => ({ type: "bars", labels, values, target });
  const models = {};
  const functions = {
    "Uniform": x => x,
    "Accelerating": x => x * x,
    "Cyclic": x => Math.sin(Math.PI * x / 2),
    "Inverse square": x => 1 / ((x + 1) ** 2)
  };

  models.fit = (m, s, fresh) => {
    const specs = {
      motion: ["Motion camera", "Time step", "Position (cm)", ["Uniform", "Accelerating"], 3],
      calibration: ["Calibration bench", "Dial tick", "Reference units", ["Uniform", "Accelerating"], 5],
      energy: ["Meter baseline", "Booked intervals", "Meter units", ["Uniform", "Accelerating"], 7],
      tide: ["Tide recorder", "Hours", "Level (m)", ["Uniform", "Cyclic"], 8],
      light: ["Light meter", "Distance mark", "Relative light", ["Uniform", "Inverse square"], 2]
    };
    const [instrument, xLabel, yLabel, laws, offset] = specs[m.context];
    const law = m.context === "tide" || m.context === "light" ? 1 : (s % 2);
    const gains = m.context === "light" ? [12, 24, 36] : [2, 3, 4];
    const gain = gains[Math.floor(s / 2) % 3];
    const observed = span(5).map(x => round(offset + gain * functions[laws[law]](x), 3));
    const nextX = m.context === "tide" ? 5 : 4;
    const expected = round(offset + gain * functions[laws[law]](nextX), 3);
    const visible = observed.slice(0, nextX);
    const formulas = {Uniform:"x", Accelerating:"x²", Cyclic:"sin(πx/2)", "Inverse square":"1/(x+1)²"};
    return { instrument, given: [yLabel + " = " + offset + " + gain × one of [" + laws.map(x=>formulas[x]).join(", ") + "].",
      xLabel + " 0–" + (visible.length-1) + " → " + visible.join(", ") + ". The next observation is sealed until a run.",
      "Acceptance requires the visible trend and a next-reading error of at most 0.05 units."],
      controls: [control("Model law", laws), control("Gain", gains.map(String))],
      run([a,b]) {
        const projection = span(nextX+1).map(x => round(offset + gains[b] * functions[laws[a]](x), 3));
        const actual = visible.concat(expected);
        const residuals = actual.map((v,i) => round(v - projection[i],3));
        const last = residuals.at(-1);
        return result(Math.max(...residuals.map(Math.abs)) <= 0.05,
          [metric("Next prediction", projection.at(-1)), metric("Next reading", expected), metric("Residual", last)],
          ["Model " + laws[a] + " with gain " + gains[b] + ".", "Observed minus predicted, in order: " + residuals.join(", ") + ".", "This is an authored instrument trace; the relationship may change beyond this interval."],
          lines(actual, projection, ["Reference", "Prediction"], xLabel, yLabel));
      }, preview: lines(visible,[],["Reference","Prediction"],xLabel,yLabel) };
  };

  const cashSpecs = {
    repair: ["Repair shop", "repairs", "parts", "bench setup"],
    season: ["Cooperative order desk", "orders", "stock", "seasonal handling"],
    scale: ["Project expansion desk", "kits", "materials", "shift opening"],
    handoff: ["Operating ledger", "sessions", "supplies", "opening support"]
  };
  models.cash = (m,s) => {
    const [instrument,unit,materials,fixedLabel] = cashSpecs[m.context];
    const per = 3+s%4, base = per+3, fees = [base,base+3,base+6], target = 5+s%3;
    const batches=[target-2,target,target+2], fixed=target*4, capacity=target+1;
    const fundingWeek=m.context==="scale"||m.context==="handoff"||(m.context==="repair"&&[10,12].includes(m.week))||(m.context==="season"&&m.week>=10);
    const opening=fixed+per*target+(fundingWeek?-(3+s%6):2), advance=2*per+4, charge=2+s%3;
    const demand=[target+2,target,target-2], due=2;
    const given=["Opening cash "+opening+" credits. "+fixedLabel+" costs "+fixed+" once; "+materials+" cost "+per+" per prepared unit. Capacity "+capacity+" "+unit+".",
      "At fees "+fees.join(" / ")+", customers request "+demand.join(" / ")+" units. Up to two non-prepaid receipts arrive one interval late.",
      "Keep cash at or above zero at every interval, cover all costs overall and deliver at least "+target+" "+unit+"."];
    const controls=[control("Fee per unit",fees.map(x=>x+" cr")),control("Prepare",batches.map(x=>x+" "+unit))];
    if(fundingWeek){
      given.push("A customer deposit prepays up to two sold units and assigns those customers the first two slots. A bridge advance provides "+advance+" credits now, repaid in full plus a "+charge+"-credit charge at the last receipt; the contract gives the lender access to the ledger.");
      controls.push(control("Working capital",["Own reserve","Customer deposit","Bridge advance"]));
    }
    return {instrument,given,controls,
      run([a,b,funding=0]){
        const n=batches[b],sold=Math.min(n,demand[a],capacity),spend=fixed+n*per,totalReceipts=sold*fees[a];
        const prepaidUnits=funding===1?Math.min(2,sold):0,deposit=prepaidUnits*fees[a],loan=funding===2?advance:0,loanFee=funding===2?charge:0;
        const deferred=Math.min(sold-prepaidUnits,due)*fees[a],beforeOutlay=opening+deposit+loan;
        const firstReceipts=totalReceipts-deposit-deferred,afterOutlay=beforeOutlay-spend;
        const till=[opening,beforeOutlay,afterOutlay,afterOutlay+firstReceipts,afterOutlay+firstReceipts+deferred-loan-loanFee],net=totalReceipts-spend-loanFee;
        const financeRecord=["No customer or lender controls a slot.","Customers prepay "+deposit+" and control the first "+prepaidUnits+" delivery slots.","Lender advances "+loan+" for access to the ledger. Repayment "+(loan+loanFee)+" includes the "+loanFee+" charge."][funding];
        return result(Math.min(...till)>=0&&net>=0&&sold>=target,[metric("Delivered / needed",sold+" / "+target),metric("Lowest cash",Math.min(...till)+" cr"),metric("Net result",net+" cr")],
         ["Prepared "+n+"; "+sold+" delivered; "+(n-sold)+" unused; "+(demand[a]-sold)+" orders unserved.","Receipts "+totalReceipts+" minus operating outlay "+spend+" and funding charge "+loanFee+" = "+net+" credits. Deferred receipts "+deferred+".",financeRecord,"Opening → after funding → after outlay → first receipts → final settlement: "+till.join(" → ")+"."],
          lines(till,till.map(()=>0),["Cash","Zero"],"Ledger interval","Credits"));},preview:bars(["Low fee","Middle fee","High fee"],demand,target)};
  };

  models.growth = (m,s) => {
    const initial=40+(s%4)*10,rate=[.1,.2,.25][s%3],periods=2+Math.floor(s/2)%3, compound=(m.context==="time"||s%2===0);
    const calc=(kind,n)=>kind?initial*((1+rate)**n):initial*(1+rate*n);
    const final=round(calc(compound,periods),3);
    return {instrument:"Growth clock", given:["Opening quantity "+initial+". Each interval adds "+rate*100+"% of either the original quantity or the current balance.",
      "Closing observation "+final+"; the interval count is missing. Match within 0.01 units.",
      "The simple rule adds an equal amount; the compound rule multiplies the current balance each interval."],
      controls:[control("Growth rule",["Simple","Compound"]),control("Elapsed intervals",["2","3","4"])],
      run([a,b]){const n=b+2,vals=span(n+1).map(i=>round(calc(a,i),3));const err=round(vals.at(-1)-final,3);
        return result(Math.abs(err)<.01,[metric("Closing model",vals.at(-1)),metric("Observed",final),metric("Difference",err)],
          ["At each interval: "+vals.join(" → ")+".","Simple uses initial × (1 + rate × intervals). Compound uses initial × (1 + rate)^intervals."],
          lines(vals,vals.map(()=>final),["Modeled","Closing observation"],"Interval","Quantity"));},
      preview:bars(["Opening","Closing"],[initial,final])};
  };

  const publications={
    poster:["Stage door","Studio rehearsal","West door, 18:30","Bring the blue score"],
    forecast:["Weather desk","Cooperative forecast","One in four orders late","Keep a one-day buffer"],
    map:["Museum route","Open studios map","Lift at the east court","Follow the blue squares"],
    exhibit:["Exhibition","Partner exhibition","Quiet entry via the lift","Ask at the blue booth"],
    translation:["Exhibit label","New visitor briefing","Ask for the route card","Use the east entrance"]
  };
  models.access = (m,s,fresh) => {
    const [instrument,headline,...messages]=publications[m.context];
    const detail=messages[s%2],extra=messages[1-s%2],minFont=16+2*(s%2);
    const fonts=[12,minFont,28],key=detail+" · "+extra,fields=["Headline only","Action detail only","Both details"];
    const sheet=Math.max(210+12*(s%4),Math.ceil(Math.ceil(key.length/2)*minFont*.53));
    const widths=fonts.map(font=>Math.ceil(key.length/Math.floor(sheet/(font*.53))));
    return {instrument:instrument+" compositor",given:["Print area "+sheet+" px, two lines for the details. Client requires at least "+minFont+" px. Available line widths use a fixed 0.53 em glyph approximation.",
      "Both instruction lines matter: “"+detail+"” and “"+extra+"”. The listening route must include both.",
      "Test small type, oversize type and alternate copy. The proof estimates a crop; a real reader trial remains separate."],
      controls:[control("Type size",fonts.map(x=>x+" px")),control("Spoken copy",fields)],
      run([a,b]){const fit=widths[a]<=2,spoken=b===2,font=fonts[a];
        return result(fit&&spoken&&font>=minFont,[metric("Typesize",font+" px"),metric("Lines needed",widths[a]+" / 2"),metric("Spoken details",b+" / 2")],
          ["Visual proof: "+(fit?"both instructions fit.":"last instruction is clipped."),"Listening script: "+[headline,detail,key][b]+".","Use a real reader to test meaning, pronunciation and usability."],
          {type:"print",headline,detail,extra,sheet,font,spoken:[headline,detail,key][b],fit});},
      preview:{type:"print",headline,detail,extra,sheet,font:minFont,spoken:"Set the spoken copy",fit:true}};
  };

  models.shape=(m,s)=>{
    const factor=2+(s%2),shape=[[1,0],[3,0],[1,1]],rotation=Math.floor(s/2)%2;
    const project=(r,k)=>shape.map(([x,y])=>r?[-y*k,x*k]:[x*k,y*k]);
    const target=project(rotation,factor),fmt=p=>p.map(v=>"("+v.join(",")+")").join(" ");
    return {instrument:"Projection table",given:["Source A, B, C: "+fmt(shape)+". Origin is the pivot.","Target A′, B′: "+fmt(target.slice(0,2))+". Preserve vertex labels and predict C′.","Match every coordinate. Positive quarter-turns rotate counterclockwise."],
      controls:[control("Rotation",["No turn","Quarter turn"]),control("Scale",["×1","×2","×3"])],
      run([a,b]){const trial=project(a,b+1),miss=trial.filter((v,i)=>String(v)!==String(target[i])).length;
        return result(!miss,[metric("Vertices matched",(3-miss)+" / 3"),metric("Side AB",2*(b+1)),metric("C′",fmt([trial[2]]))],
          ["Source: "+fmt(shape)+".","Target: "+fmt(target)+".","Projection: "+fmt(trial)+"."],{type:"shape",target,trial});},
      preview:{type:"shape",target,trial:shape}};
  };
  models.mass=(m,s)=>{
    const a=7+s%6,b=3+Math.floor(s/4)%5,tare=2+s%3,gross=a+b+tare,grams=s%2===0,measured=grams?gross:gross*1000;
    return {instrument:"Closed-box balance",given:["Before rearrangement the two portions are "+a+" g and "+b+" g. Empty container "+tare+" g.",
      "Sealed final gross reading "+measured+" "+(grams?"g":"mg")+". The check is against net contents in grams.","Match the initial net mass within 0.05 g. One gram is 1,000 mg."],
      controls:[control("Reading to grams",["Keep value","Divide by 1,000"]),control("Container treatment",["Keep gross","Subtract tare","Add tare"])],
      run([a1,a2]){const converted=measured/(a1?1000:1),net=converted+[0,-tare,tare][a2],diff=round(net-a-b,4);
        return result(Math.abs(diff)<=.05,[metric("Final net",round(net,4)+" g"),metric("Before",a+b+" g"),metric("Difference",diff+" g")],
          ["Converted gross "+converted+" g; applied adjustment "+[0,-tare,tare][a2]+" g.","The closed-system reference counts matter on both sides of the rearrangement."],bars(["Before","Reported final"],[a+b,net]));},
      preview:bars(["Portion A","Portion B","Container"],[a,b,tare])};
  };
  models.stand=(m,s)=>{
    const height=14+s%4,tilts=[15,25,35],minTilt=25,maxMaterial=height+10,base=[4,8,12],offsets=[.2,.5,1+(s%3)*.2];
    return {instrument:"Fold geometry jig",given:["Card upright "+height+" cm. Base length + upright must use at most "+maxMaterial+" cm. Minimum backward reading angle "+minTilt+"° from vertical.",
      "Three load offsets from the centerline: "+offsets.join(", ")+" cm. In this simplified model, load projection = half the upright × sin(tilt) + offset.",
      "The projection must stay within the base for every placement; compare worst margin as well as mean. Material thickness and flex are held constant."],
      controls:[control("Base reach",base.map(x=>x+" cm")),control("Backward tilt",tilts.map(x=>x+"°"))],
      run([a,b]){const projection=offsets.map(x=>height/2*Math.sin(tilts[b]*Math.PI/180)+x), margins=projection.map(x=>base[a]-x),material=height+base[a];
        return result(Math.min(...margins)>=0&&material<=maxMaterial&&tilts[b]>=minTilt,[metric("Worst margin",round(Math.min(...margins),2)+" cm"),metric("Mean margin",round(sum(margins)/3,2)+" cm"),metric("Material",material+" cm")],
          ["Trial margins: "+margins.map(x=>round(x,2)).join(", ")+" cm.","Positive margin keeps the load projection inside the base; a negative margin crosses the modeled tipping edge.","Viewing angle "+tilts[b]+"° against minimum "+minTilt+"°."],
          {type:"stand",height,tilt:tilts[b],base:base[a],projection:Math.max(...projection)});},
      preview:{type:"stand",height,tilt:tilts[1],base:base[0],projection:height/2*Math.sin(25*Math.PI/180)+offsets.at(-1)}};
  };
  models.index=(m,s,fresh)=>{
    const archive=m.context==="archive",tag=archive?"river":"trial",other=archive?"loom":"pilot";
    const records=[["A1",tag,"east"],["B2",tag+" notes","west"],["C3",other,tag],["D4","",tag+" notes"],["E5",other,"west"],["F6",tag,"north"]];
    const field=s%2, prefix=Math.floor(s/2)%2, q=tag;
    const find=(f,p)=>records.filter(row=>p?row[f+1].startsWith(q):row[f+1]===q).map(row=>row[0]);
    const expected=find(field,prefix);
    return {instrument:"Catalog switchboard",given:["Editor request: find "+(prefix?"labels beginning with":"labels exactly equal to")+" “"+q+"” in the "+(field?"place/tag":"title")+" field. Blank fields do not match.",
      "Catalog columns are ID / title / place or tag. "+records.map(x=>x.map(v=>v||"∅").join(" · ")).join("   |   "),
      "Return all and only the requested records, including repeated titles. A set of IDs is order-independent."],
      controls:[control("Search field",["Title","Place / tag"]),control("Match operation",["Equals","Begins with"])],
      run([a,b]){const ids=find(a,b),extra=ids.filter(i=>!expected.includes(i)),missing=expected.filter(i=>!ids.includes(i));
        return result(!extra.length&&!missing.length,[metric("Returned",ids.length),metric("Missed",missing.length),metric("Extras",extra.length)],
          ["Expected "+expected.join(", ")+". Returned "+(ids.join(", ")||"empty")+".","Misses "+(missing.join(", ")||"none")+"; extras "+(extra.join(", ")||"none")+".","An empty set is a valid search outcome for an absent label."],{type:"records",labels:records.map(x=>x[0]),chosen:ids,expected});},
      preview:{type:"records",labels:records.map(x=>x[0]),chosen:[],expected:[]}};
  };
  const sampleSpecs={habitat:["Habitat survey","meadow","orchard","marked trait"],pond:["Pond census","sunlit shore","reed bed","counted marker"],
    museum:["Museum field table","returning visitors","first-time visitors","route success"],exhibit:["Exhibition field table","booked visitors","walk-ins","task success"]};
  models.sample=(m,s)=>{
    const [instrument,first,second,measure]=sampleSpecs[m.context],frameA=[.2,.35,.65,.8][s%4],total=200;
    const a=[20,30,40][s%3],b=[70,80,90][Math.floor(s/2)%3],mixes=[2,5,8],weights=[.5,frameA];
    const truth=frameA*a+(1-frameA)*b,coverageCase=Math.floor(s/3)%3,minA=[2,3,6][coverageCase],minB=[6,3,2][coverageCase];
    return {instrument,given:["Population frame: "+Math.round(total*frameA)+" "+first+" and "+Math.round(total*(1-frameA))+" "+second+".",
      "In this controlled rehearsal each 10-case packet has "+a/10+" and "+b/10+" "+measure+" cases respectively. Ten packets are available. Coverage commitments require at least "+minA+" packets for "+first+" and "+minB+" for "+second+".",
      "Estimate the whole-frame rate to within 1 percentage point. Pooled uses the sample mix; frame weighting uses the population mix. The reference frame is known only in this constructed exercise."],
      controls:[control("Packets for "+first,mixes.map(x=>x+" of 10")),control("Estimator",["Pool observed cases","Weight by frame"])],
      run([i,j]){const n=mixes[i],w=j?weights[1]:n/10,est=w*a+(1-w)*b,err=round(est-truth,2);
        const firstN=n*10,secondN=(10-n)*10,oneCase=100*(w/firstN+(1-w)/secondN);
        return result(Math.abs(err)<=1&&n>=minA&&10-n>=minB,[metric("Estimate",round(est,2)+"%"),metric("Frame rate",round(truth,2)+"%"),metric("Error",err+" pp")],
          [first+": "+n*a/10+" / "+firstN+" observed. "+second+": "+(10-n)*b/10+" / "+secondN+".","Coverage "+n+" / "+(10-n)+" packets against commitments "+minA+" / "+minB+".","Frame rate uses "+round(frameA*100)+"% × "+a+"% plus "+round((1-frameA)*100)+"% × "+b+"%. Fixed packet rates isolate weighting; they omit random variation within groups.","Sensitivity: correcting one outcome per group in the same direction gives "+round(est-oneCase,2)+"% to "+round(est+oneCase,2)+"%. This range describes the specified corrections; it is not a statistical confidence interval."],bars([first,second,"Estimate","Frame"],[a,b,round(est),round(truth)],truth));},
      preview:bars([first,second],[Math.round(200*frameA),Math.round(200*(1-frameA))])};
  };
  const allocSpecs={power:["Service boundary","Hill homes","Basin homes","Public sites"],venue:["Venue shift desk","Access hours","Crew hours","Public hours"],
    grid:["Power dispatch","Homes","Shops","Clinics"],fund:["Funding table","Delivery","Support","Maintenance"]};
  models.allocate=(m,s)=>{
    const [instrument,...labels]=allocSpecs[m.context],first=3+s%3,second=2+Math.floor(s/2)%3,third=2+Math.floor(s/4)%3;
    const floors=[first,second,third],total=sum(floors)+1, costs=[1,2,1],budget=total+second+1;
    const options=[first,second].map(v=>[v-1,v,v+2]),demand=floors.map((x,i)=>x+(s+i)%3+1);
    return {instrument,given:["Supply "+total+" service units; staff budget "+budget+" credits. One unit costs 1 / 2 / 1 credits across "+labels.join(" / ")+".",
      "Minimum commitments "+floors.join(" / ")+"; full demand "+demand.join(" / ")+". Leftover supply goes to "+labels[2]+".",
      "Meet each floor under the budget. Some demand will remain unmet; different feasible plans have different beneficiaries."],
      controls:[control(labels[0],options[0].map(String)),control(labels[1],options[1].map(String))],
      run([a,b]){const x=options[0][a],y=options[1][b],z=total-x-y,served=[x,y,Math.max(0,z)],cost=sum(served.map((v,i)=>v*costs[i]));
        const unmet=served.map((v,i)=>Math.max(0,demand[i]-v));
        return result(z>=0&&served.every((v,i)=>v>=floors[i])&&cost<=budget,[metric("Service",served.join(" / ")),metric("Staff cost",cost+" / "+budget),metric("Unmet units",sum(unmet))],
          labels.map((v,i)=>v+": "+served[i]+" units, minimum "+floors[i]+", unmet "+unmet[i]+".").concat("Unassigned balance before the third group: "+z+" units."),{type:"distribution",labels,values:served,targets:floors,demand});},
      preview:{type:"distribution",labels,values:[0,0,total],targets:floors,demand}};
  };
  models.risk=(m,s)=>{
    const cohorts=["Early arrivals","Late arrivals"],group=s%2,wide=(m.week===2||Math.floor(s/2)%2===0);
    const signed=[[1,1,1,-1],[1,-1,-1,-1]],shift=s%3,base=8+shift;
    return {instrument:"Season event deck",given:["Two equal-sized groups, four equiprobable season cards each. Early cards: + + + −. Late cards: + − − −.",
      "Narrow pays "+base+" ± 2 and wide pays "+base+" ± 6. Across the full eight-card deck both rules average "+base+". No cards are randomly sampled here; you can account for every outcome.",
      "Client asks for "+cohorts[group].toLowerCase()+" only and a payout span of "+(wide?12:4)+" credits. Recover its conditional positive probability and its range."],
      controls:[control("Condition on",cohorts.concat("All arrivals")),control("Payout spread",["Narrow ±2","Wide ±6"])],
      run([a,b]){const events=a===2?signed.flat():signed[a],p=events.filter(x=>x===1).length,delta=b?6:2,vals=events.map(x=>base+delta*x);
        return result(a===group&&Boolean(b)===wide,[metric("P(positive | group)",p+" / "+events.length),metric("Mean payout",round(sum(vals)/vals.length,2)),metric("Payout span",Math.max(...vals)-Math.min(...vals))],
          ["Included card payouts: "+vals.join(", ")+".","Conditional positive rate "+100*p/events.length+"%; full-deck rate 50%.","Minimum "+Math.min(...vals)+" to maximum "+Math.max(...vals)+" credits."],bars(vals.map((_,i)=>"Card "+(i+1)),vals,base));},preview:bars(["Early +","Early −","Late +","Late −"],[3,1,1,3])};
  };
  models.sight=(m,s)=>{
    const d=10+s%4,near=d-3,ang=30+(s%4)*5,h=1.2+.1*(s%3),correct=s%2,ds=[near,d],base=ds[correct];
    const estimate=(dist,theta,eye)=>dist*Math.tan(theta*Math.PI/180)+eye,truth=estimate(base,ang,h);
    return {instrument:"Quayside survey scope",given:["Tripod is on the "+(correct?"far":"near")+" peg. Near horizontal baseline "+near+" m; far baseline "+d+" m. Scope height "+round(h)+" m above datum.",
      "Sight angle "+ang+"° ± 1°. Height above scope = horizontal baseline × tan(angle). Report height above ground.",
      "Recover the reference at the central angle within 0.05 m and read the limits from the ±1° interval."],
      controls:[control("Baseline peg",["Near · "+near+" m","Far · "+d+" m"]),control("Height correction",["None","Add scope height","Subtract scope height"])],
      run([a,b]){const eye=[0,h,-h][b],vals=[ang-1,ang,ang+1].map(x=>estimate(ds[a],x,eye)),err=vals[1]-truth;
        return result(Math.abs(err)<=.05,[metric("Height",round(vals[1],2)+" m"),metric("Angle interval",round(vals[0],2)+"–"+round(vals[2],2)+" m"),metric("Error",round(err,2)+" m")],
          ["Baseline "+ds[a]+" m; correction "+round(eye,2)+" m.","The interval varies angle only; baseline and instrument height were held constant."],{type:"sight",d:ds[a],angle:ang,h:eye,top:vals[1]});},
      preview:{type:"sight",d:base,angle:ang,h,top:truth}};
  };
  models.control=(m,s)=>{
    const room=m.context==="archive",cue=m.context==="map",instrument=room?"Archive cooling relay":cue?"Map cue relay":"Exhibit cue relay",
       base=room?20:50,levels=[base-3,base+1,base-1,base+1,base+3,null,base+(s%2?3:-3),base-1,base+1,base-3];
    const fallback=(s%2),bands=[0,2,4];
    return {instrument,given:[(room?"Cooling relay":"Guidance cue")+" starts OFF. Turn ON above the center plus band, turn OFF below center minus band, otherwise hold. Center "+base+".",
      "Trace "+levels.map(v=>v===null?"missing":v).join(" / ")+". If input is missing, the contract requires "+(fallback?"ON":"OFF")+".",
      "At ±3 relative to center the relay must be ON for high and OFF for low. Budget at most 4 state changes; noisy ±1 samples alone should not trigger changes."],
      controls:[control("Half-band",bands.map(x=>String(x)+" units")),control("Missing input",["Switch OFF","Switch ON"])],
      run([a,b]){let state=0,changes=0,miss=0,noise=0;const out=levels.map(v=>{const prev=state;if(v===null)state=b;else if(v>base+bands[a])state=1;else if(v<base-bands[a])state=0;
        if(state!==prev){changes++;if(v!==null&&Math.abs(v-base)===1)noise++;}
        if((v===null&&state!==fallback)||(v===base+3&&!state)||(v===base-3&&state))miss++;return state;});
        return result(!miss&&!noise&&changes<=4,[metric("Missed states",miss),metric("Switches",changes),metric("Noisy triggers",noise)],
          ["Input "+levels.map(v=>v===null?"∅":v).join(" / ")+".","Relay "+out.map(x=>x?"ON":"OFF").join(" → ")+".","Active intervals "+sum(out)+" of "+out.length+". This is a response to fixed sensor inputs, not a building energy forecast."],
          lines(out,[] ,["Actuator (0/1)",""],"Input interval","Relay state"));},preview:lines(levels,[],["Input",""],"Interval","Sensor units")};
  };

  /* Each archive has two scenarios. The second one changes the evidence itself. */
  const archives = {
    power:[
      ["Can the model authority approve a new service route, and does that establish who benefited?","Draft charter §4 · Board may authorize a route after a recorded vote.","Ridge survey · Three of eight outer-road households lack a connection.","Office digest · Repeats §4 without a new observation.","Ceremony program · Names guests at the station opening."],
      ["Can the model board set rates, and do uniform rates guarantee equal household bills?","Board order · The board adopts one tariff per unit across the district.","Household ledger · Equal unit rates produced bills of 18 and 43 credits at different consumption levels.","Press circular · Republishes the same board order.","Building inventory · Counts the district’s new desks."]],
    energy:[
      ["Did meter use rise during the venue’s late shows, and does the change identify its cause?","Interval meter · Matched late-show intervals rose from 18 to 24 units.","Technician log · A ventilation cycle also moved into those intervals.","Monthly newsletter · Copies the meter totals without a second reading.","Ticket design sheet · Lists three colors on this season’s stubs."],
      ["Did total energy drop after the refit, and does this establish efficiency per occupied hour?","Meter export · Weekly totals fell from 320 to 280 units.","Room diary · Occupied hours fell from 40 to 28 in those weeks.","Sponsor slide · Reprints the same weekly export.","Front-desk list · Names the volunteers at the opening."]],
    museum:[
      ["Did the trial group finish the route, and can its result describe first-time visitors?","Observer tally · Nine of ten returning visitors found the studio unaided.","Recruitment book · All walk-ins were excluded from that session.","Project blog · Repeats nine of ten from the observer tally.","Poster invoice · Records the cost of three prints."],
      ["Did spoken cues help one route group, and is the change attributable to the cues?","Paired log · Median task time fell from six minutes to four on the signed route.","Facilitator diary · On the second run a guide also waited at the turn.","Meeting slide · Quotes four minutes from the same paired log.","Opening calendar · Dates the gallery renovation."]],
    grid:[
      ["Did the published dispatch meet the central target, and did it cover every area?","Dispatch register · Central service received every scheduled unit.","Outlying clinic log · Two reserve intervals in the outer zone were unserved.","Mayor’s bulletin · Reprints the central register figure.","Transit timetable · Lists the departure times of buses."],
      ["Did the tariff trial reduce peak demand, and can it be transferred unchanged?","Dispatch export · Peak load fell by four units on three trial days.","Shift roster · This district can move half its work to the morning; the partner district cannot.","Utility poster · Reprints the same four-unit reduction.","Street inventory · Counts new signposts along one route."]],
    fund:[
      ["Can trustees approve this grant, and does approval imply users were represented?","Charter excerpt · A majority of three trustees can authorize the grant.","Meeting roll · User delegates attended after the vote had closed.","Annual circular · Repeats the charter clause.","Supplier list · Names possible delivery contractors."],
      ["Is the expansion within the board’s authority, and is the decision independent of the vendor?","Resolution book · The board has authority to approve this purchasing tier.","Interests register · One voting director receives fees from the proposed vendor.","Fund newsletter · Publishes the resolution again.","Venue program · Lists the speakers at the annual dinner."]],
    exhibit:[
      ["Did the observed group use the artifact, and does that establish access for all visitors?","Task log · Eight of ten booked participants used the artifact unaided.","Entry log · Six walk-ins who needed the alternate route were turned away before testing.","Press summary · Repeats eight out of ten from the task log.","Delivery receipt · Records the number of poster boards shipped."],
      ["Did task time improve, and can the exhibit revision alone explain the change?","Operator log · Median task time fell from seven minutes to five on the revised display.","Session report · Returning participants had already rehearsed the same route.","Sponsor letter · Repeats the five-minute figure from the operator log.","Facilities note · Lists the dimensions of the entrance rug."]]
  };
  models.source=(m,s,fresh)=>{
    const set=archives[m.context][(Math.floor(m.week/3)+fresh)%2],ordered=turn(span(4),s%4);
    if(s%2) [ordered[1],ordered[2]]=[ordered[2],ordered[1]];
    const cards=ordered.map(i=>set[i+1]),names=cards.map(x=>x.split(" · ")[0]);
    return {instrument:"Evidence light table",cards:cards.map((v,i)=>({title:String.fromCharCode(65+i)+" · "+names[i],detail:v.split(" · ")[1]})),
      given:[set[0],"Select the record that directly tests the first part, then an independent record that limits the inference in the second part. Two copies of one observation add no independent coverage.",
        "These record cards are invented for source reasoning. For historical or partner claims, use the original sources in the project brief."],
      controls:[control("Direct record",names),control("Independent limit",names)],
      run([a,b]){const first=ordered[a]===0,limit=ordered[b]===1,distinct=a!==b;
        const classify=["direct record","independent limitation","republication","outside this claim"];
        return result(first&&limit&&distinct,[metric("Direct coverage",first?"Yes":"Missing"),metric("Limitation",limit?"Located":"Missing"),metric("Distinct records",distinct?2:1)],
          ["Direct slot: "+cards[a]+" → "+classify[ordered[a]]+".","Limitation slot: "+cards[b]+" → "+classify[ordered[b]]+".","A qualified claim needs both pieces; the pair cannot establish causes or outcomes beyond the stated scope."],
          {type:"records",labels:names.map((_,i)=>String.fromCharCode(65+i)),chosen:[a,b].map(i=>String.fromCharCode(65+i)),expected:[0,1].map(v=>String.fromCharCode(65+ordered.indexOf(v)))});},
      preview:{type:"records",labels:["A","B","C","D"],chosen:[],expected:[]}};
  };

  const protocols={
    question:[
      ["Museum route commission","Agree whose route decision the work informs","Define the observable unaided route task","Freeze the task’s completion criterion","Try the route and record the outcome"],
      ["Archive access commission","Confirm which visitor must locate a record","Define what counts as finding the requested item","Write the pass criterion for that lookup","Run the lookup and retain the result"]],
    contrast:[
      ["Map labels A/B","Choose the outcome before exposure","Allocate comparable route cases to variants","Run both variants under fixed timing","Compare results using the original outcome"],
      ["Caption comparison","Define a caption comprehension measure","Assign comparable excerpts to each format","Present both under the same conditions","Compare against the registered measure"]],
    permission:[
      ["Anonymous route observation","Offer the task and explain voluntary participation","Record consent using a removable study ID","Collect the agreed task outcome under that ID","Process a withdrawal before publishing totals"],
      ["Volunteer audio-caption trial","Explain the purpose and alternative participation route","Get permission for the minimal labeled record","Collect only agreed fields for that participant","Remove a withdrawn record before release"]],
    pilot:[
      ["Navigation pilot","Write the pass threshold and failure log format","Freeze the case set and version to test","Run the sealed pilot cases on that version","Log failures before proposing amendments"],
      ["Publication pilot","Decide which essential message must survive","Freeze a publication and fresh reader task","Present that version on the agreed channel","Save the outcome before editing the message"]],
    relay:[
      ["Reproduce a time chart","Import the labeled raw timestamps","Convert all timestamps to the agreed time unit","Group converted values into fixed-width bins","Render and label the resulting count chart"],
      ["Reproduce a route map","Import the versioned point coordinates","Convert all points to one coordinate reference","Join ordered points using their stable IDs","Render the joined route with scale and legend"]],
    run:[
      ["Field-run record","Identify the frozen version and protocol","Run the version and retain its raw output","Tag the raw anomaly with its time or case ID","Interpret the tagged anomaly in a separate note"],
      ["Prototype test record","Confirm the named build and untouched input","Execute it and capture that build’s output","Mark a surprising case before altering it","Write a hypothesis referencing the saved case"]],
    vote:[
      ["Expansion vote","Publish the motion and identify financial interests","Resolve the disclosed conflict under the agreed rule","Take and record the eligible members’ votes","Append the minority view to the recorded decision"],
      ["Supplier vote","Circulate the proposed supplier and interest register","Apply the charter’s voting eligibility rule","Count only eligible votes on this motion","Attach the unresolved objection to the result"]],
    light:[
      ["Fixed-distance light trial","Record the meter’s covered dark reading","Fix the sensor angle and first distance","Measure the lit signal at that fixed geometry","Change only distance and repeat the reading"],
      ["Shading comparison","Record the sensor’s zero reading under its cover","Fix one light position and sensor distance","Read the unshaded reference at that distance","Insert the shade without moving the sensor and repeat"]],
    handoff:[
      ["Partner release","Agree a recipient task and a pass criterion","Let the recipient try the sealed release unaided","Record the observed failure or limitation","Invite acceptance or dissent with that record"],
      ["Handover of the alternate edition","Agree the recipient’s alternate access task","Have a new operator attempt it with the kit alone","Document the outcome and any maintenance limit","Ask the recipient to accept or dissent in writing"]]
  };
  models.protocol=(m,s,fresh)=>{
    const [job,...steps]=protocols[m.context][(Math.floor(m.week/3)+fresh)%2];
    const flat=turn(span(4),1+s%3);if(s%2)[flat[0],flat[1]]=[flat[1],flat[0]];
    const labels=flat.map(i=>steps[i]);
    const preview={type:"sequence",labels:["1","2","3","4"],ok:[]};
    return {instrument:"Protocol assembly rail",given:[job+". Build a runnable order using all four action tiles.",
      "Dependencies in this brief: the first operational choice defines what the second uses; the third acts on the second’s output; the last interprets or releases the recorded result.",
      "A run checks concrete prerequisites at the moment each tile executes. It preserves every missed dependency in the trace."],
      sequence:labels,controls:[],preview,
      run(order){let done=new Set();const ok=[],trace=[];order.forEach(i=>{const id=flat[i],needs=id-1,ready=id===0||done.has(needs);
        trace.push(steps[id]+(ready?" — recorded.":" — blocked; first complete “"+steps[needs]+"”."));ok.push(ready);if(ready)done.add(id);});
        return result(done.size===4,[metric("Steps executed",done.size+" / 4"),metric("Blocked",4-done.size),metric("Final record",done.has(3)?"Available":"Missing")],
          trace,{type:"sequence",labels:order.map(i=>String.fromCharCode(65+i)),ok});}};
  };

  function makeCase(mission, fresh=0){
    const seed=mission.age*11+mission.week*7+fresh*13;
    return models[mission.model](mission,seed,fresh);
  }

  function readObservations(text){
    const tokens=String(text).trim().split(/[,;\n]/).map(value=>value.trim());
    if(tokens.length<3||tokens.length>30)throw Error("Enter between 3 and 30 readings in each condition.");
    const valid=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
    if(tokens.some(v=>!valid.test(v)||Math.abs(Number(v))>1e9))throw Error("Use a number in every position, from −1,000,000,000 to 1,000,000,000. Remove empty entries.");
    return tokens.map(Number);
  }
  function compareTrial(plan,original,revised){
    const meets=v=>plan.direction==="min"?v>=plan.limit:v<=plan.limit;
    const group=values=>{
      const sorted=[...values].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
      return {count:sorted.length,min:sorted[0],max:sorted.at(-1),median:sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2,within:sorted.filter(meets).length};
    };
    const before=group(original),after=group(revised);
    return {before,after,delta:after.median-before.median,met:plan.rule==="every"?after.within===after.count:meets(after.median)};
  }
// The client, contract, observations and later file are all authored simulations.
  const soloClients={
    access:["Exhibition editor","Can visitors find the essential detail faster in the revised display?","seconds to find the detail","max"],
    source:["Archive editor","Does the revised brief link more of its ten claims to an original record?","traceable claims per ten","min"],
    fit:["Forecast desk","Does the revised model keep error inside the client’s tolerance on reserved inputs?","absolute error units","max"],
    sample:["Field-study coordinator","Does the revised route reach the required number of people in a group of ten?","successful tasks per ten","min"],
    protocol:["Handover desk","Can an operator finish the task within the promised time using the revised instructions?","minutes to complete the task","max"],
    control:["Operations desk","Does the revised controller avoid excessive changes on a fixed-length trace?","unwanted state changes per trace","max"],
    index:["Catalog editor","Can a new operator retrieve the requested record inside the time limit?","minutes per lookup","max"],
    growth:["Planning desk","Does the revised growth forecast meet the error limit?","absolute forecast error units","max"],
    allocate:["Community service desk","Does the revised allocation keep unmet requests within the contract?","unserved requests per shift","max"],
    cash:["Finance desk","Does the revised schedule retain an adequate cash reserve through a shift?","lowest cash balance in credits","min"],
    shape:["Projection designer","Does the revision keep the marked corners on target?","coordinate error units","max"],
    mass:["Balance-room editor","Does the revision keep the reported net mass inside tolerance?","absolute mass error in grams","max"],
    stand:["Design commissioner","Does the revised stand provide enough stability on unfamiliar placements?","stability margin in centimetres","min"],
    risk:["Cooperative planner","Does the proposed season keep the worst loss under the reserve?","credits lost per season","max"],
    sight:["Survey editor","Does the revised sighting procedure keep the elevation estimate accurate?","absolute error in metres","max"]
  };
  function soloCase(m){
    const [client,question,unit,direction]=soloClients[m.model];
    const limit=3+(m.age+m.week)%4,sign=direction==="max"?1:-1;
    const values=offsets=>offsets.map(n=>limit+sign*n);
    const rule=(m.week%3===0||m.week===34)?"every":"median";
    return {client,question,unit,direction,limit,rule,source:"Supplied simulated recipient case",
      original:values([2,3,1]),revised:values([-1,0,2]),later:values([-2,-1,1]),laterLimit:limit,
      laterRule:rule==="every"?"median":"every"};
  }
  function soloTransfer(m){
    if(m.model==="access")return "The simulated visitor asks, “Where do I go, and what do I need to know before arriving?” Make your own visual or spoken version. Cover its lower half and check whether both answers survive. For an additional-language task, write or record both the briefing and a reply to that question.";
    if(m.model==="source")return "Write the strongest claim the direct record supports. Read it back as a skeptical recipient using the independent record. Write the objection and an amended claim that identifies the remaining uncertainty.";
    if(m.model==="protocol")return "Act as a new operator. Follow your sequence on fresh input, keep the first blocked step and rewrite it. Return later and try the amended copy without consulting your earlier explanation.";
    if(m.model==="risk"||m.model==="cash"||m.model==="allocate")return "Speak or write for both affected parties. One asks for the largest return; the other asks about the worst shortfall or unserved group. Cite a value for each side, choose an action and record what would change your mind.";
    if(m.model==="sample")return "Act as a reviewer who represents the smaller group. Record the pooled result and both group figures; object to one overbroad conclusion and write a narrower replacement.";
    return "Test a favourable and an unfavourable setting. Use their readings as your evidence, write an objection from the simulated recipient’s perspective and revise your recommendation.";
  }
  return {makeCase,readObservations,compareTrial,soloCase,soloTransfer};
})();
if(typeof module!=="undefined") module.exports=Capstone;

if (typeof document !== "undefined") {
  (() => {
    const el = id => document.getElementById(id);
    const node = (tag,text,cls) => {const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
    const canvas=el("screen"),pen=canvas.getContext("2d"),ink="#245951",mint="#658b62",red="#ad5033",amber="#dcb775";
    let graphic;
    function draw(graph) {
      graphic=graph;
      if(!pen)return;
      const rect=canvas.getBoundingClientRect(),w=Math.max(270,rect.width),h=Math.max(145,rect.height),ratio=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);pen.setTransform(ratio,0,0,ratio,0,0);
      const ctx=pen;
      const rectFill=(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height);};
      function line(x,y,x2,y2,color,width=1,dash=[]){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);}
      function label(text,x,y,size=11,color=ink,align="left",bold=false){ctx.font=(bold?"bold ":"")+size+"px Consolas, monospace";ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(text),x,y);}
      function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
      function short(v,len){return v.length>len?v.slice(0,len-1)+"…":v;}
      rectFill(0,0,w,h,"#e4ebd5");
      for(let x=10;x<w;x+=18)for(let y=10;y<h;y+=18)rectFill(x,y,1.4,1.4,"#b8c9ad");
      const left=41,right=w-18,top=29,bottom=h-33;
      if(graph.type==="lines"){
        const series=[graph.first,graph.second],all=series.flat().filter(Number.isFinite),min=Math.min(0,...all),max=Math.max(min+1,...all);
        const n=Math.max(2,...series.map(x=>x.length)),px=i=>left+i*(right-left)/(n-1),py=v=>bottom-(v-min)/(max-min)*(bottom-top);
        for(let i=0;i<=3;i++){const v=min+(max-min)*i/3;line(left,py(v),right,py(v),"#b2c3aa",1,[3,4]);label(Number(v.toFixed(1)),left-5,py(v)+3,9,ink,"right");}
        graph.names.forEach((name,i)=>{if(!name||!series[i].length)return;const x=left+i*Math.min(130,(w-70)/2);line(x,11,x+14,11,i?red:ink,3,i?[3,2]:[]);label(name,x+18,14,10);});
        series.forEach((values,j)=>{let prior=null;values.forEach((v,i)=>{if(!Number.isFinite(v)){prior=null;return;}if(prior)line(prior[0],prior[1],px(i),py(v),j?red:ink,j?2:3,j?[5,3]:[]);if(j){ctx.strokeStyle=red;ctx.lineWidth=1.5;ctx.strokeRect(px(i)-3,py(v)-3,6,6);}else dot(px(i),py(v),3,ink);prior=[px(i),py(v)];});});
        for(let i=0;i<n;i++)if(n<=7||i%2===0)label(i,px(i),bottom+13,9,ink,"center");
        label(graph.xLabel+"  /  "+graph.yLabel,w/2,h-5,10,ink,"center");return;
      }
      if(graph.type==="bars"||graph.type==="distribution"){
        const vals=graph.values,all=vals.concat(graph.targets||[],graph.demand||[],Number.isFinite(graph.target)?[graph.target]:[]),min=Math.min(0,...all),max=Math.max(1,...all);
        const py=v=>bottom-(v-min)/(max-min)*(bottom-top),step=(right-left)/vals.length;
        line(left,py(0),right,py(0),ink);
        label(graph.type==="distribution"?"Solid = served   |   line = floor   |   dot = demand":"Case quantities",left,14,10);
        vals.forEach((v,i)=>{const center=left+step*(i+.5),bw=Math.min(55,step*.5),y=py(v);
          rectFill(center-bw/2,Math.min(y,py(0)),bw,Math.max(1,Math.abs(py(0)-y)),i%2?mint:ink);
          label(Number(v.toFixed(2)),center,Math.max(23,y-6),10,ink,"center",true);
          label(short(graph.labels[i],Math.max(4,Math.min(15,Math.floor(step/6)))),center,bottom+16,10,ink,"center");
          if(graph.targets){line(center-bw*.7,py(graph.targets[i]),center+bw*.7,py(graph.targets[i]),red,2);dot(center+bw*.6,py(graph.demand[i]),3,red);}
        });
        if(Number.isFinite(graph.target))line(left,py(graph.target),right,py(graph.target),red,1.5,[5,3]);return;
      }
      if(graph.type==="print"){
        const cw=Math.min(graph.sheet,w-38),ch=h-35,x=(w-cw)/2,y=12;rectFill(x+5,y+6,cw,ch,"#adbea3");rectFill(x,y,cw,ch,"#fcf6db");rectFill(x,y,7,ch,red);
        label("PUBLICATION PROOF",x+14,y+16,9,red);label(graph.headline,x+13,y+38,14,ink,"left",true);
        ctx.save();ctx.beginPath();ctx.rect(x+10,y+42,cw-20,2*graph.font+8);ctx.clip();
        const copy=graph.detail+" · "+graph.extra,characters=Math.floor(graph.sheet/(graph.font*.53));
        ctx.fillStyle=ink;ctx.textAlign="left";ctx.font=graph.font+"px monospace";
        for(let i=0;i<2;i++)ctx.fillText(copy.slice(i*characters,(i+1)*characters),x+13,y+45+(i+1)*graph.font,cw-24);
        ctx.restore();
        label(graph.font+" px · "+(graph.fit?"inside proof area":"cropped"),x+14,y+ch-9,10,red);return;
      }
      if(graph.type==="shape"){
        const extent=Math.max(4,...graph.target.concat(graph.trial).flat().map(Math.abs))+1,k=Math.min((w-70)/(2*extent),(h-37)/(extent+1)),ox=w/2,oy=h-29;
        line(12,oy,w-13,oy,mint);line(ox,16,ox,h-10,mint);label("x",w-17,oy-5);label("y",ox+6,15);
        [graph.target,graph.trial].forEach((poly,j)=>{const coords=poly.map(([x,y])=>[ox+k*x,oy-k*y]);coords.forEach((p,i)=>{const end=coords[(i+1)%coords.length];line(...p,...end,j?red:ink,j?2:3,j?[4,3]:[]);dot(...p,3,j?red:ink);if(j)label("ABC"[i],p[0]+3,p[1]-4,10,red);});});label("Target / rust projection",10,16,10);return;
      }
      if(graph.type==="stand"||graph.type==="sight"){
        const stand=graph.type==="stand",ox=w*.22,oy=h-29,k=Math.min((h-65)/(stand?graph.height:Math.max(6,graph.top)),(w*.58)/(stand?15:graph.d));
        line(13,oy+1,w-16,oy+1,mint,2);label(stand?"Pivot and vertical load line":"Baseline and line of sight",14,16,10);
        if(stand){const angle=graph.tilt*Math.PI/180,tx=ox+Math.sin(angle)*graph.height*k,ty=oy-Math.cos(angle)*graph.height*k;
          const loadX=ox+graph.projection*k,loadY=(oy+ty)/2,edge=ox+graph.base*k;
          // Draw the folded card in shallow perspective; the front edge carries the scale.
          ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(tx,ty);ctx.lineTo(tx+30,ty-9);ctx.lineTo(ox+30,oy-9);ctx.closePath();ctx.fillStyle="#74917c";ctx.fill();ctx.strokeStyle=ink;ctx.stroke();
          ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(edge,oy);ctx.lineTo(edge+30,oy-9);ctx.lineTo(ox+30,oy-9);ctx.closePath();ctx.fillStyle="#a8b99a";ctx.fill();ctx.stroke();
          ctx.save();ctx.translate((ox+tx)/2+5,loadY);ctx.rotate(angle);
          const bookH=(oy-ty)*.68;
          rectFill(-6,-bookH/2,15,bookH,"#ab5739");rectFill(-3,-bookH/2+3,8,bookH-6,"#fae9bd");
          line(0,-bookH/2+5,0,bookH/2-6,"#b7a277");line(2,-bookH/2+5,2,bookH/2-6,"#b7a277");ctx.restore();
          line(ox,oy,edge,oy,ink,5);line(ox,oy,tx,ty,ink,4);dot(ox,oy,5,amber);
          line(loadX,loadY,loadX,oy-1,red,2,[4,3]);line(loadX-4,oy-7,loadX,oy-1,red,2);line(loadX+4,oy-7,loadX,oy-1,red,2);dot(loadX,loadY,4,red);
          label(graph.tilt+"° tilt",tx+34,Math.max(27,ty+3));label(graph.base+" cm base",ox,oy+17,10);
          if(w>430){
            const bx=w*.64,by=h*.36;line(bx,by,bx+95,by,"#a2b89b",1);
            label("LOAD TEST",bx,by-8,11,red,"left",true);label("Base edge",bx,by+18,10);label(graph.base+" cm",bx,by+34,14,ink,"left",true);
            label("Load projection",bx,by+53,10);label(Number(graph.projection.toFixed(2))+" cm",bx,by+69,14,ink,"left",true);
          }
        }else{const far=ox+graph.d*k,eye=oy-graph.h*k,topy=oy-graph.top*k;
          line(ox,eye,far,topy,red,2,[5,3]);line(far,topy,far,oy,ink,4);line(ox,oy,far,oy,ink,3);dot(ox,eye,4,red);label(graph.angle+"°",ox+7,eye-4);label(graph.d+" m",ox+(far-ox)/2,oy+16,11,ink,"center");}return;
      }
      if(graph.type==="records"||graph.type==="sequence"){
        const seq=graph.type==="sequence",labels=graph.labels,step=Math.min((w-30)/labels.length,75),cw=step*.74,ch=Math.min(69,h*.43),x0=(w-step*labels.length)/2,y=(h-ch)/2;
        label(seq?"ASSEMBLY RAIL":"RECORD SLOTS",14,16,10);
        labels.forEach((v,i)=>{const x=x0+step*(i+.13),selected=seq?graph.ok[i]:(graph.chosen||[]).includes(v),color=selected?ink:"#b5c4a8";
          rectFill(x+3,y+4,cw,ch,"#bac7ae");rectFill(x,y,cw,ch,selected?"#ddebd5":"#f7f2d9");ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(x,y,cw,ch);
          rectFill(x+4,y+4,cw-8,4,color);label(v,x+cw/2,y+ch*.62,17,ink,"center",true);
          const mark=seq?(graph.ok.length?(graph.ok[i]?"ran":"blocked"):""):(graph.chosen.includes(v)?"chosen":"");label(mark,x+cw/2,y+ch+16,9,mark==="blocked"?red:ink,"center");});return;
      }
    }

    const missionSelect=el("mission"),menus=[...document.querySelectorAll("[data-age]")];
    const namespace="future-school-fieldworks-v1:";
    let mission,model,fresh=0,decisions,record,storageOK=true;
    const memory=new Map();
    const missionKey=()=>mission.age+"-"+mission.week;
    function restore(){
      const key=namespace+missionKey();
      try{const raw=localStorage.getItem(key);if(raw){const data=JSON.parse(raw);if(Array.isArray(data.runs)&&typeof data.note==="string"){memory.set(key,data);return data;}}}
      catch{storageOK=false;}
      return memory.get(key)||{note:"",runs:[]};
    }
    function persist(){
      const key=namespace+missionKey();memory.set(key,record);
      try{localStorage.setItem(key,JSON.stringify(record));storageOK=true;}catch{storageOK=false;}
    }

    const trialIds=["question","unit","source","rule","direction","limit"];
    const trialIdeas={
      access:"Compare how long someone needs to find the essential detail in two versions of your exhibit. Keep the reader task and instructions constant.",
      source:"Compare the number of independently traceable claims in two drafts of your brief. Define what qualifies before counting.",
      fit:"Compare the absolute error of two forecasting methods on the same reserved readings. Choose the largest useful error for your recipient.",
      sample:"Compare successful task counts in equal-sized groups using the original and revised access routes. Record which visitors the sample misses.",
      protocol:"Compare how long an independent operator needs to complete a named task with the original and revised instructions.",
      control:"Compare the number of unwanted switches in equal-length trials before and after a rule change. Keep missing-signal cases in both conditions.",
      index:"Compare time to retrieve a specified source with two versions of the catalog. Count a missed query consistently.",
      growth:"Compare forecast errors of two growth rules on reserved observations. Register the interval and units first.",
      allocate:"Compare unmet service demand under two allocation procedures on the same set of demand cards.",
      cash:"Compare the lowest cash balance under two operating plans on several independent order books. Decide how much reserve the recipient needs."
    };
    function trialStore(){
      if(!record.trial)record.trial={draft:{rule:"median",direction:"max"},versions:[],editing:true};
      return record.trial;
    }
    const input=id=>el("trial-"+id);
    const numberLabel=value=>Number(value.toFixed(4)).toString();
    function ruleText(plan){
      return (plan.rule==="every"?"every revised observation":"the revised median")+" "+(plan.direction==="min"?"at least ":"at most ")+plan.limit+" ("+plan.unit+")";
    }
    function reportComparison(plan,summary){
      return "Registered rule "+(summary.met?"met":"missed")+" for "+ruleText(plan)+". Original median "+numberLabel(summary.before.median)+", revised median "+numberLabel(summary.after.median)+", change "+numberLabel(summary.delta)+" ("+plan.unit+"). "+
        summary.after.within+" of "+summary.after.count+" revised observations met the individual threshold. These are descriptive results for the records entered.";
    }
    function trialPlot(plan){
      const host=input("plots");host.replaceChildren();
      const all=plan.original.concat(plan.revised,plan.limit);
      const min=Math.min(...all),max=Math.max(...all);
      const place=value=>max===min?50:3+94*(value-min)/(max-min);
      for(const [name,values] of [["Original",plan.original],["Revision",plan.revised]]){
        const chart=node("div",undefined,"trial-plot");chart.append(node("strong",name+" · "+values.length+" observations"));
        const bar=node("div",undefined,"trial-line");bar.setAttribute("role","img");bar.setAttribute("aria-label",name+" readings "+values.join(", ")+"; rule threshold "+plan.limit+" "+plan.unit);
        const marker=node("span",undefined,"trial-mark");marker.style.left=place(plan.limit)+"%";bar.append(marker);
        const counts=new Map();for(const value of values){
          const dot=node("span",undefined,"trial-dot"),key=place(value).toFixed(1),depth=counts.get(key)||0;counts.set(key,depth+1);
          dot.style.left=place(value)+"%";dot.style.bottom=(3+depth*8)+"px";bar.append(dot);
        }
        bar.style.height=Math.max(36,Math.max(...counts.values())*8+8)+"px";
        const scale=node("div",undefined,"trial-scale");scale.append(node("span",String(min)),node("span","line = "+plan.limit),node("span",String(max)));
        chart.append(bar,scale);host.append(chart);
      }
    }
    function renderTrial(){
      const available=mission.age>=16;
      el("open-trial").hidden=!available;el("field-trial").hidden=!available;if(!available)return;
      const independentFirst=mission.age===17&&mission.project.startsWith("Partner capstone");
      const qualifier=mission.age===17?"Independent capstone":"Field study";
      const trial=el("field-trial"),bench=document.querySelector(".bench"),files=document.querySelector(".files");
      bench.parentNode.insertBefore(trial,independentFirst?bench:files);
      el("open-trial").textContent=independentFirst?"Open the rehearsal instrument ↓":qualifier+" · Open your field trial ↓";
      el("open-trial").dataset.target=independentFirst?"bench-title":"trial-title";
      input("intro").textContent="Work independently from a supplied recipient case or conduct your own study. Register a criterion, inspect original and revised observations, and defend a decision.";
      input("idea").textContent=(mission.age===17?"One possible investigation. ":"Example comparison. ")+(trialIdeas[mission.model]||trialIdeas.protocol);
      const state=trialStore(),plan=state.editing?state.draft:state.versions.at(-1),locked=!state.editing;
      for(const id of trialIds)input(id).value=plan[id]??"";
      el("plan-fields").disabled=locked;input("register").hidden=locked;input("collect").hidden=!locked;
      const number=state.versions.length;input("version").textContent=locked?"Registered v"+number:"Protocol draft v"+(number+1);
      const done=Boolean(locked&&plan.recordedAt);
      const packet=Capstone.soloCase(mission);
      el("solo-client").textContent=packet.client+" · fictional commission for “"+mission.title+"”. "+packet.question;
      el("solo-request").textContent="Recipient requirement: "+ruleText(packet)+". Record your prediction before opening the observations.";
      el("solo-use").hidden=locked;el("solo-data").hidden=!locked||done||plan.source!==packet.source;
      el("solo-readings").textContent="Supplied simulated records. Original "+packet.original.join(", ")+". Revised "+packet.revised.join(", ")+". Units: "+packet.unit+". Each number is one equal-length or equally specified trial.";
      el("solo-review").value=plan.selfReview||"";el("solo-answer").value=plan.laterAnswer||"";el("solo-key").textContent=plan.laterComparison||"";
      const nextPlan={...packet,rule:packet.laterRule,limit:packet.laterLimit};
      el("solo-challenge").textContent="Fresh fictional case from the "+packet.client.toLowerCase()+". Apply "+ruleText(nextPlan)+" to revised values "+packet.later.join(", ")+". What would you tell the recipient now? Save your reasoning before comparing.";
      input("original").value=plan.rawOriginal||"";input("revised").value=plan.rawRevised||"";
      el("data-fields").disabled=done;input("analyze").hidden=done;input("output").hidden=!done;
      input("defense").value=plan.defense||"";
      input("partner").hidden=mission.age!==17;
      input("disposition").value=plan.disposition||"Awaiting response";input("response").value=plan.response||"";
      if(done){
        trialPlot(plan);const summary=Capstone.compareTrial(plan,plan.original,plan.revised);input("summary").textContent=reportComparison(plan,summary);
        el("solo-comparator").textContent="Worked evidence sentence for this record: “The median changed from "+numberLabel(summary.before.median)+" to "+numberLabel(summary.after.median)+" "+plan.unit+"; "+summary.after.within+" of "+summary.after.count+" revised observations met the individual threshold.” Decide whether that supports the action you proposed.";
      }
      const earlier=state.versions.slice(0,locked?-1:undefined);
      input("archive").hidden=!earlier.length;
      input("versions").replaceChildren(...earlier.map((v,i)=>{
        const li=node("li"),details=node("details"),summary=node("summary","v"+(i+1)+" · "+v.question);
        details.append(summary,node("p",v.registeredAt+" · "+v.source+" · "+ruleText(v)));
        if(v.recordedAt)details.append(node("p",reportComparison(v,Capstone.compareTrial(v,v.original,v.revised))),node("p","Decision: "+(v.defense||"Pending")));
        else details.append(node("p","This version closed before an analysis was recorded."));
        li.append(details);return li;
      }));
    }
    for(const id of trialIds)input(id).addEventListener("input",()=>{
      const state=trialStore();if(state.editing){state.draft[id]=input(id).value;persist();}
    });
    el("solo-use").addEventListener("click",()=>{
      const state=trialStore();if(!state.editing)return;
      const packet=Capstone.soloCase(mission);
      state.draft=Object.fromEntries(trialIds.map(k=>[k,packet[k]]));persist();renderTrial();
      input("register").focus();input("feedback").textContent="Fictional recipient requirement loaded. Inspect it, add your own question if you wish, then register.";
    });
    el("solo-load").addEventListener("click",()=>{
      const state=trialStore(),v=state.versions.at(-1),p=Capstone.soloCase(mission);
      if(state.editing||!v||v.recordedAt||v.source!==p.source)return;
      v.rawOriginal=p.original.join(", ");v.rawRevised=p.revised.join(", ");persist();renderTrial();input("analyze").focus();
    });
    for(const [id,field] of [["solo-review","selfReview"],["solo-answer","laterAnswer"]])el(id).addEventListener("input",()=>{
      const v=trialStore().versions.at(-1);if(v?.recordedAt){v[field]=el(id).value;if(field==="laterAnswer"){delete v.laterComparison;delete v.laterAt;el("solo-key").textContent="";}persist();}
    });
    el("solo-check").addEventListener("click",()=>{
      const v=trialStore().versions.at(-1);if(!v?.recordedAt)return;
      if(!el("solo-answer").value.trim()){el("solo-key").textContent="Write the recommendation and calculation before opening the comparison.";return;}
      const p=Capstone.soloCase(mission),plan={...p,rule:p.laterRule,limit:p.laterLimit},summary=Capstone.compareTrial(plan,p.original,p.later);
      v.laterAt=new Date().toISOString();v.laterAnswer=el("solo-answer").value.trim();
      const laterDay=new Date(v.laterAt).toDateString()!==new Date(v.recordedAt).toDateString();
      v.laterComparison=(laterDay?"Later-day self-check. ":"Same-day practice. ")+"Worked comparison: "+reportComparison(plan,summary);
      el("solo-key").textContent=v.laterComparison;persist();
    });
    el("open-trial").addEventListener("click",()=>{const target=el(el("open-trial").dataset.target);target.focus();target.scrollIntoView({block:"start"});});
    input("plan").addEventListener("submit",event=>{
      event.preventDefault();const state=trialStore();if(!state.editing)return;
      const values=Object.fromEntries(trialIds.map(id=>[id,input(id).value.trim()]));
      if(!values.question||!values.unit||!values.source||values.limit===""||!Number.isFinite(Number(values.limit))){input("feedback").textContent="Enter a question, unit, evidence source and numerical limit.";return;}
      state.versions.push({...values,limit:Number(values.limit),registeredAt:new Date().toISOString(),defense:""});
      state.editing=false;persist();renderTrial();input("original").focus();input("feedback").textContent="Criterion registered. Enter the original and revised observations.";
    });
    for(const [id,key] of [["original","rawOriginal"],["revised","rawRevised"],["defense","defense"]])input(id).addEventListener("input",()=>{
      const state=trialStore(),v=state.versions.at(-1);
      if(!state.editing&&v&&(key==="defense"||!v.recordedAt)){v[key]=input(id).value;persist();}
    });
    for(const key of ["disposition","response"])input(key).addEventListener("input",()=>{
      const state=trialStore(),v=state.versions.at(-1);
      if(mission.age===17&&!state.editing&&v?.recordedAt){v[key]=input(key).value;persist();}
    });
    input("data").addEventListener("submit",event=>{
      event.preventDefault();const state=trialStore(),v=state.versions.at(-1);if(!v||state.editing||v.recordedAt)return;
      try{
        const original=Capstone.readObservations(input("original").value),revised=Capstone.readObservations(input("revised").value);
        v.original=original;v.revised=revised;v.rawOriginal=input("original").value;v.rawRevised=input("revised").value;v.recordedAt=new Date().toISOString();
        persist();renderTrial();input("defense").focus();input("feedback").textContent="Observations recorded. Defend your next decision in your own words.";
      }catch(error){input("feedback").textContent=error.message;}
    });
    input("amend").addEventListener("click",()=>{
      const state=trialStore(),v=state.versions.at(-1);if(!v||state.editing)return;
      state.draft=Object.fromEntries(trialIds.map(id=>[id,v[id]]));state.editing=true;
      persist();renderTrial();input("question").focus();input("feedback").textContent="Earlier evidence preserved. Register the amendment before entering new observations.";
    });
    function exportTrials(sections){
      if(mission.age<16||!record.trial?.versions?.length)return;
      sections.push("","INDEPENDENT FIELD TRIALS");
      record.trial.versions.forEach((v,i)=>{
        sections.push("","Registered v"+(i+1)+" · "+v.registeredAt,v.question,"Declared source: "+v.source,"Rule: "+ruleText(v));
        if(v.recordedAt)sections.push("Recorded "+v.recordedAt,"Original: "+v.original.join(", "),"Revised: "+v.revised.join(", "),reportComparison(v,Capstone.compareTrial(v,v.original,v.revised)),"Learner decision: "+(v.defense||"Pending"));
        else sections.push("Analysis pending.","Original draft readings: "+(v.rawOriginal||"none"),"Revised draft readings: "+(v.rawRevised||"none"));
        if(mission.age===17&&v.recordedAt)sections.push("Optional real recipient response (learner reported): "+(v.disposition&&v.disposition!=="Awaiting response"?v.disposition:"No outside response entered"),v.response||"No response note entered.");
        if(v.recordedAt)sections.push("Learner self-review: "+(v.selfReview||"Pending"),"Changed-case answer: "+(v.laterAnswer||"Pending"),v.laterComparison||"Later check pending.");
      });
    }
    function showHistory(){
      const list=el("history-list");list.replaceChildren();el("history-count").textContent=record.runs.length;
      for(const item of record.runs.slice().reverse()){
        const li=node("li"),strong=node("strong",item.case+" · "+(item.pass?"Meets brief":"Revise"));
        li.append(strong,document.createTextNode(" — "+item.settings.join(" / ")+". "+item.measures.map(x=>x.join(" ")).join(" · ")+"."));list.append(li);
      }
      if(!record.runs.length)list.append(node("li","Your first run will appear here."));
    }
    function describe(d){
      if(d.type==="lines")return d.names[0]+": "+d.first.map(v=>v===null?"missing":v).join(", ")+(d.second.length?" · "+d.names[1]+": "+d.second.join(", "):"");
      if(d.type==="bars"||d.type==="distribution")return d.labels.map((n,i)=>n+" "+d.values[i]).join(" · ");
      if(d.type==="print")return "Visual proof: "+d.headline+" / "+d.detail+" / "+d.extra+". Spoken proof: "+d.spoken+".";
      if(d.type==="stand")return "Base "+d.base+" cm · tilt "+d.tilt+"° · furthest load projection "+Number(d.projection.toFixed(2))+" cm.";
      if(d.type==="sight")return "Baseline "+d.d+" m · sight line "+d.angle+"° · signed height correction "+Number(d.h.toFixed(2))+" m.";
      if(d.type==="shape")return "Projection vertices "+d.trial.map(v=>"("+v.join(", ")+")").join(" · ")+".";
      if(d.type==="sequence")return d.labels.map((v,i)=>v+(d.ok.length?(d.ok[i]?" ran":" blocked"):"")).join(" → ");
      return "Catalog slots "+d.labels.join(" / ")+(d.chosen.length?". Selected "+d.chosen.join(" / ")+".":" · No selection has run.");
    }
    function showGraph(d,label){draw(d);el("screen-mode").textContent=label;el("screen-text").textContent=describe(d);}
    function clearReadout(message){
      el("status").textContent=message;delete el("status").dataset.outcome;el("metrics").replaceChildren();el("trace").replaceChildren();
    }
    function preview(){
      let d=model.preview;
      if(model.sequence)d={type:"sequence",labels:decisions.map(i=>String.fromCharCode(65+i)),ok:[]};
      else if(["access","stand","shape","sight"].includes(mission.model))d=model.run(decisions).drawing;
      showGraph(d,"INPUT MONITOR");clearReadout("Controls ready. Run this version to record what happens.");
    }
    function showControls(focus){
      const host=el("controls");host.replaceChildren();
      if(model.sequence){
        const ol=node("ol",undefined,"seq");host.append(ol);
        decisions.forEach((id,pos)=>{
          const row=node("li");row.append(node("span",String.fromCharCode(65+id)+". "+model.sequence[id]));
          for(const [step,symbol] of [[-1,"↑"],[1,"↓"]]){
            const b=node("button",symbol);b.type="button";b.disabled=pos+step<0||pos+step>=decisions.length;
            b.dataset.tile=id;b.dataset.step=step;b.setAttribute("aria-label","Move "+model.sequence[id]+(step<0?" earlier":" later"));
            b.addEventListener("click",()=>{[decisions[pos],decisions[pos+step]]=[decisions[pos+step],decisions[pos]];showControls({id,step});preview();});row.append(b);
          }ol.append(row);
        });
        if(focus){const available=[...host.querySelectorAll("[data-tile='"+focus.id+"']:not(:disabled)")];
          (available.find(b=>Number(b.dataset.step)===focus.step)||available[0])?.focus();}
      }else{
        model.controls.forEach((control,index)=>{
          const field=node("fieldset"),legend=node("legend",control.name),choices=node("div",undefined,"choices");field.append(legend,choices);
          control.labels.forEach((v,i)=>{const b=node("button",v);b.type="button";b.setAttribute("aria-pressed",String(i===decisions[index]));
            b.addEventListener("click",()=>{decisions[index]=i;for(const [j,sibling] of [...choices.children].entries())sibling.setAttribute("aria-pressed",String(j===i));preview();});
            choices.append(b);});host.append(field);
        });
      }
    }
    function openCase(){
      model=Capstone.makeCase(mission,fresh);
      decisions=model.sequence?model.sequence.map((_,i)=>i):model.controls.map(()=>0);
      el("bench-title").textContent=model.instrument;el("case-label").textContent=fresh?"Fresh case":"Original case";
      el("fresh").textContent=fresh?"Return to original case":"Switch to fresh case";
      el("givens").replaceChildren(...model.given.map(t=>node("li",t)));
      const cards=el("record-cards");cards.replaceChildren();for(const c of model.cards||[]){const card=node("article",undefined,"record");card.append(node("strong",c.title),node("p",c.detail));cards.append(card);}
      showControls();preview();showHistory();
    }
    function navigate(){
      const found=location.hash.match(/^#age-(1[4-7])-week-(\d{1,2})$/);
      mission=found&&capstoneWeeks.find(row=>row.age===Number(found[1])&&row.week===Number(found[2]))||capstoneWeeks[0];
      fresh=0;record=restore();missionSelect.value=missionKey();
      for(const link of menus){link.classList.toggle("active",Number(link.dataset.age)===mission.age);if(Number(link.dataset.age)===mission.age)link.setAttribute("aria-current","true");else link.removeAttribute("aria-current");}
      el("week-label").textContent="Ages "+mission.age+"–"+(mission.age+1)+" · Week "+mission.week+" / 34 · "+mission.project;
      el("mission-title").textContent=mission.title;el("brief").textContent=mission.brief;el("transfer").textContent=mission.transfer;el("work").textContent=mission.work;
      const packet=Capstone.soloCase(mission);
      el("solo-transfer").textContent="Independent route · "+packet.client+". "+Capstone.soloTransfer(mission)+" A real audience is optional.";
      el("solo-portfolio").href="../curriculum/evidence-studio.html#age-"+mission.age+"-week-"+mission.week;
      el("solo-later").open=false;
      el("note").value=record.note;el("save-state").textContent=record.note?"Note restored on this device.":"";
      const link="../curriculum/levels-older.html#age-"+mission.age+"-week-"+mission.week;
      el("work-link").href=link;el("course-link").href=link;document.title=mission.title+" · Fieldworks";openCase();input("feedback").textContent="";renderTrial();
    }
    missionSelect.addEventListener("change",()=>{const [a,w]=missionSelect.value.split("-");location.hash="age-"+a+"-week-"+w;});
    window.addEventListener("hashchange",navigate);
    el("fresh").addEventListener("click",()=>{fresh=1-fresh;openCase();el("status").textContent=(fresh?"Fresh input issued.":"Original input restored.")+" Inspect the case file and run again.";});
    el("run").addEventListener("click",()=>{
      const output=model.run(decisions),caseName=fresh?"Fresh case":"Original case";
      showGraph(output.drawing,"RUN OUTPUT");const state=el("status");state.dataset.outcome=output.pass?"pass":"revise";
      state.textContent=(output.pass?"The model meets this case brief.":"This run misses a case requirement.")+" "+(fresh?"Compare the record with your original case.":"Revise a control or try the fresh case.");
      el("metrics").replaceChildren(...output.measures.map(([label,value])=>{const wrap=node("div",undefined,"measure");wrap.append(node("dt",label),node("dd",value));return wrap;}));
      el("trace").replaceChildren(...output.trace.map(t=>node("li",t)));
      const settings=model.sequence?decisions.map((v,i)=>(i+1)+". "+model.sequence[v]):model.controls.map((c,i)=>c.name+" = "+c.labels[decisions[i]]);
      const run={date:new Date().toISOString(),case:caseName,settings,pass:output.pass,measures:output.measures,trace:output.trace,inputs:model.given.slice()};
      record.runs.push(run);record.runs=record.runs.slice(-12);persist();showHistory();
      const mon=canvas.parentElement;mon.classList.remove("pulse");void mon.offsetWidth;mon.classList.add("pulse");
    });
    el("note").addEventListener("input",()=>{record.note=el("note").value;persist();el("save-state").textContent=storageOK?"Saved on this device.":"Kept in this tab. Download a copy.";});
    el("export").addEventListener("click",()=>{
      const sections=["FIELDWORKS · MISSION RECORD","Ages "+mission.age+"–"+(mission.age+1)+" · Week "+mission.week+" · "+mission.title,mission.project,"",
        "Weekly project assignment",mission.work,"","Workbench task",mission.brief,"","Retained runs (up to the latest 12; authored model data)"];
      for(const r of record.runs){sections.push("",r.case+" · "+r.date,"Input brief",...(r.inputs||[]),"Decisions",...r.settings,"Outcome: "+(r.pass?"meets brief":"revise"),...r.measures.map(x=>x.join(": ")),...r.trace);}
      if(!record.runs.length)sections.push("No runs recorded.");sections.push("","Transfer task",mission.transfer,"","Learner’s project evidence",record.note||"No note entered.");exportTrials(sections);
      const a=node("a");const url=URL.createObjectURL(new Blob([sections.join("\n")],{type:"text/plain;charset=utf-8"}));a.href=url;a.download="fieldworks-age-"+mission.age+"-week-"+mission.week+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);el("save-state").textContent="Mission record prepared for download.";
    });
    if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{if(graphic)draw(graphic);}).observe(canvas);
    else window.addEventListener("resize",()=>{if(graphic)draw(graphic);});
    navigate();
  })();
}

