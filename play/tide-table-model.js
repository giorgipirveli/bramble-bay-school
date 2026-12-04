(() => {
  'use strict';
  function variant(c,fresh){
    if(!fresh)return c;
    if(c.kind==='order')return {...c,...c.transfer};
    if(c.kind==='route'){const mirror=n=>5*Math.floor(n/5)+4-n%5;return {...c,start:mirror(c.start),via:mirror(c.via),end:mirror(c.end),walls:c.walls.map(mirror)};}
    if(c.kind==='cash'){const due=c.due===1?2:1;return {...c,goal:c.goal.replace(/due on day (one|two)/,'due on day '+(due===1?'one':'two')),open:c.open-2,income:c.income+3,due};}
    if(c.kind==='supply'){const limit=c.limit+c.cost[0];return {...c,goal:c.goal.replace(c.limit+' credits',limit+' credits'),target:c.target+c.load[0],limit};}
    if(c.kind==='rule')return {...c,goal:c.goal.replace(c.cut+' degrees',(c.cut+2)+' degrees'),cut:c.cut+2,values:[c.cut+3,c.cut+1,null,c.cut+2,c.values.includes(0)?0:c.cut-1]};
    if(c.protocol==='offers')return {...c,goal:'Two new offers cost 16 + 2n and 4 + 4n credits. Find where their costs cross for orders of 3, 6 and 9 uses.',axisY:['3 uses','6 uses','9 uses'],values:[[22,28,34],[16,28,40],[6,0,-6]]};
    return c;
  }
  function slips(c,fresh){
    const a=fresh?c.a.slice(1):c.a.slice(0,2),b=fresh?c.b.slice(1):c.b.slice(0,2);
    const deck=[{word:b[0],side:1},{word:a[1],side:0},{word:a[0],side:0},{word:b[1],side:1}];
    return fresh?[deck[2],deck[3],deck[0],deck[1]]:deck;
  }
  function start(c,fresh){
    return {path:[c.start??0],piles:[-1,-1,-1,-1],sequence:fresh&&c.kind==='order'?[[1,0,2,3],[0,2,1,3],[0,1,3,2]][c.title.length%3].slice():[],counts:[0,0],payday:3,buyday:1,
      limit:c.cut===undefined?0:c.cut+1,inclusive:!c.equals,hold:false,x:0,y:0,readings:[],active:0};
  }
  function move(c,s,n){
    const pos=s.path.at(-1);
    if(n<0||n>=20||Math.abs(n%5-pos%5)+Math.abs(Math.floor(n/5)-Math.floor(pos/5))!==1)return 'Choose a tile that shares an edge with your marker.';
    if(c.walls.includes(n))return 'That crossing is closed. Try the other side.';
    s.path.push(n);return '';
  }
  function restore(c,fresh,draft){
    const s=start(c,fresh),range=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
    if(!draft||typeof draft!=='object')return s;
    switch(c.kind){
      case 'route':
        if(Array.isArray(draft.path)&&draft.path[0]===c.start){
          for(const n of draft.path.slice(1))if(!range(n,0,19)||move(c,s,n))return start(c,fresh);
        }break;
      case 'cards':
        if(Array.isArray(draft.piles)&&draft.piles.length===4&&draft.piles.every(n=>range(n,-1,1)))s.piles=draft.piles.slice();
        if(range(draft.active,0,3))s.active=draft.active;break;
      case 'order':
        if(Array.isArray(draft.sequence)&&draft.sequence.length<=4&&new Set(draft.sequence).size===draft.sequence.length&&draft.sequence.every(n=>range(n,0,3)))s.sequence=draft.sequence.slice();break;
      case 'supply':
        if(Array.isArray(draft.counts)&&draft.counts.length===2&&draft.counts.every(n=>range(n,0,99)))s.counts=draft.counts.slice();break;
      case 'cash':
        if(range(draft.payday,1,3)&&range(draft.buyday,1,3)){s.payday=draft.payday;s.buyday=draft.buyday;}break;
      case 'rule':
        if(range(draft.limit,c.cut-2,c.cut+2)&&typeof draft.inclusive==='boolean'&&typeof draft.hold==='boolean'){s.limit=draft.limit;s.inclusive=draft.inclusive;s.hold=draft.hold;}break;
      case 'lab':
        if(range(draft.x,0,2)&&range(draft.y,0,2)){s.x=draft.x;s.y=draft.y;}
        if(Array.isArray(draft.readings))s.readings=draft.readings.filter(r=>r&&range(r.x,0,2)&&range(r.y,0,2)&&r.v===c.values[r.x][r.y]).map(({x,y,v})=>({x,y,v}));
    }
    return s;
  }
  function column(c,s){
    let n=c.open;
    return [1,2,3].map(d=>{n+=(d===s.payday?c.income:0)-(d===c.due?c.bill:0)-(d===s.buyday?c.extra:0);return n;});
  }
  function flag(v,t,eq,hold){return v===null?(hold?'Hold':'Clear'):(eq?v<=t:v<t)?'Check':'Clear';}
  function labBrief(c,fresh){
    const col=fresh?'the third position on the second dial':'one fixed position on the second dial';
    switch(c.protocol){
      case 'column': case 'price': case 'interest': return 'Record all three '+c.x.toLowerCase()+' settings with '+col+'.';
      case 'shadeStats': return 'Record trials 1, 2 and 3 for both '+(fresh?'half and closed':'open and half')+' shade. Compare both sets of three.';
      case 'savings': return 'Compare the baseline and '+(fresh?'responsive':'timed')+' controller in '+(fresh?'warm and hot':'mild and hot')+' weather. Keep readings from both weather groups.';
      case 'yearEnds': return 'Record a dry year and a wet year at '+(fresh?'the autumn setting':'the same season')+'.';
      case 'offers': return 'Read the price of both offers at every batch size. Find a tie and see which order sizes favour each offer.';
      case 'waves': return 'Record runs 1 and 2 for '+(fresh?'middle and high':'low and middle')+' source settings. Each recording lasts four seconds.';
      case 'replicates': return 'Read the three replicates at '+(fresh?'32':'8')+' tokens. Compare the counts with the sample size held fixed.';
      case 'groupErrors': return 'Record all three ten-sign sets for '+(fresh?'medium and high':'low and medium')+' contrast. Compare errors out of the same total.';
      default:return fresh?'Hold the second dial in its third position. Compare two positions on the first dial.':'Take two readings with different first-dial settings and the same second-dial setting.';
    }
  }
  function seriesResult(c,s,fresh){
    const cells=new Set(s.readings.map(r=>r.x+','+r.y));
    const has=(x,y)=>cells.has(x+','+y), indexes=[0,1,2];
    const row=(x,ys=indexes)=>ys.every(y=>has(x,y));
    const columns=fresh?[2]:indexes,fields={'Settings recorded':cells.size};
    const done=(note,extra)=>({passed:true,note,fields:{...fields,...extra}});
    const value=(n)=>String(Math.round(n*100)/100);
    if(['column','price','interest','yearEnds'].includes(c.protocol)){
      const xs=c.protocol==='yearEnds'?[0,2]:indexes;
      const y=columns.find(n=>xs.every(x=>has(x,n)));
      if(y!==undefined){
        const a=c.values[0][y],b=c.values[1][y],d=c.values[2][y];
        if(c.protocol==='price')return done('The first change uses '+a+' as its base. The return trip uses '+b+'.',{Prices:[a,b,d].join(' → '),'First change':value((b-a)*100/a)+'%','Second change':value((d-b)*100/b)+'%'});
        if(c.protocol==='yearEnds')return done('Both year types use the same season.',{'Dry flow':a,'Wet flow':d,'Difference':(d-a)+' '+c.units});
        return done('All three readings share the same '+c.y.toLowerCase()+' setting.',{'Series':[a,b,d].join(' → ')+' '+c.units});
      }
    }else if(c.protocol==='offers'){
      if(row(0)&&row(1)){
        const sizes=c.axisY||['4 uses','8 uses','12 uses'];
        return done('At the smallest order B costs less. At the biggest order A costs less.',{'Equal cost at':sizes[1],'Tie':c.values[0][1]+' credits','A minus B':indexes.map(i=>c.values[0][i]-c.values[1][i]).join(' / ')});
      }
    }else if(c.protocol==='replicates'){
      const x=fresh?2:0;
      if(row(x))return done('Replicates of the same size can produce different counts.',{'Sample size':fresh?32:8,'Replicate counts':c.values[x].join(' / '),'Range':Math.max(...c.values[x])-Math.min(...c.values[x])});
    }else if(c.protocol==='savings'){
      const x=fresh?2:1,ys=fresh?[1,2]:[0,2];
      if(row(0,ys)&&row(x,ys)){
        const saved=ys.map(y=>c.values[0][y]-c.values[x][y]);
        return done('Subtract each trial from the baseline for its own weather group.',{'Savings measured':saved.join(' / ')+' '+c.units,'Observed range':Math.min(...saved)+' to '+Math.max(...saved)+' '+c.units});
      }
    }else{
      const xs=fresh?[1,2]:[0,1],ys=c.protocol==='waves'?[0,1]:indexes;
      if(xs.every(x=>row(x,ys))){
        if(c.protocol==='shadeStats'){
          const stats=xs.map(x=>{const a=[...c.values[x]].sort((a,b)=>a-b);return [a[1],a[2]-a[0],value((a[0]+a[1]+a[2])/3)];});
          return done('Each bright third reading raises the mean above the median. The range is largest minus smallest.',{'Medians':stats.map(r=>r[0]).join(' / ')+' lux','Ranges':stats.map(r=>r[1]).join(' / ')+' lux','Means':stats.map(r=>r[2]).join(' / ')+' lux'});
        }
        if(c.protocol==='groupErrors')return done('Each contrast group contributed three sets of ten signs. These rates describe this batch.',{'Errors per 30':xs.map(x=>c.values[x].reduce((sum,n)=>sum+n,0)+' / 30').join(' and ')});
        if(c.protocol==='waves')return done('Both repeats agree at each setting. Divide the crest count by four seconds.',{'Crests per 4 s':xs.map(x=>c.values[x][0]).join(' / '),'Frequency':xs.map(x=>c.values[x][0]/4).join(' / ')+' Hz'});
      }
    }
    return {passed:false,fields,note:labBrief(c,fresh)};
  }
  function inspect(c,s,fresh){
    const fields={};
    let passed=false, note='';
    switch(c.kind){
      case 'route': {
        const steps=s.path.length-1,visits=s.path.includes(c.via);passed=visits&&s.path.at(-1)===c.end;
        Object.assign(fields,{Steps:steps,Distance:steps*c.unit,Checkpoint:visits?'visited':'missing'});
        note=passed?'Delivered through the requested stop. Try tracing a shorter route on paper.':!visits?'The record has no checkpoint visit. Trace a route through the diamond.':'You reached the checkpoint. Bring the marker to the flag.';break;
      }
      case 'cards': {
        const deck=slips(c,fresh),correct=deck.filter((card,i)=>s.piles[i]===card.side).length;
        const misplaced=deck.find((card,i)=>s.piles[i]>=0&&s.piles[i]!==card.side);
        Object.assign(fields,{'Filed':s.piles.filter(x=>x>=0).length,'Supported placements':correct});passed=correct===4;
        note=passed?'Both rails tell a different, defensible story. Explain one placement in your own words.':misplaced?'Revisit “'+misplaced.word+'”. Compare it with the two rail headings.':'Select a loose card and place it on a rail.';break;
      }
      case 'order': {
        const first=s.sequence.findIndex((x,i)=>x!==i);passed=s.sequence.length===4&&first<0;
        const completed=first<0?s.sequence.length:first;
        Object.assign(fields,{'Stages attached':s.sequence.length,'Steps completed':completed});
        if(c.receipts&&completed)fields['Last observation']=c.receipts[completed-1];
        note=passed?(c.receipts?c.receipts[3]+'.':'All four stages ran in order. The handover is ready.') : first>=0?'Stopped at stage '+(first+1)+' before “'+c.parts[s.sequence[first]]+'”. The step “'+c.parts[first]+'” is missing here. Move it ahead and rerun.':'The process stops after '+s.sequence.length+' stages. Add the next part.';break;
      }
      case 'supply': {
        const spent=s.counts.reduce((n,x,i)=>n+x*c.cost[i],0),filled=s.counts.reduce((n,x,i)=>n+x*c.load[i],0);
        passed=spent<=c.limit&&filled>=c.target;Object.assign(fields,{'Used':spent,'Left':c.limit-spent,'Delivered':filled});
        note=spent>c.limit?'The order is over the limit by '+(spent-c.limit)+'. Remove a batch or try another mix.':filled<c.target?'The order leaves '+(c.target-filled)+' '+c.unit+' uncovered.':'Within the limit. You can now compare another feasible mix with this order.';break;
      }
      case 'cash': {
        const col=column(c,s),lowest=Math.min(...col);passed=lowest>=0;
        Object.assign(fields,{'Day one':col[0],'Day two':col[1],'Day three':col[2]});
        note=passed?'Every closing balance covers the day’s payments. What if the receipt arrived a day later?':'Day '+(col.findIndex(v=>v<0)+1)+' ends below zero. Slide the receipt or optional purchase to compare schedules.';break;
      }
      case 'rule': {
        const outputs=c.values.map(v=>flag(v,s.limit,s.inclusive,s.hold)),correct=c.values.map(v=>flag(v,c.cut,c.equals,true));
        const wrong=correct.findIndex((v,i)=>v!==outputs[i]);passed=wrong<0;
        Object.assign(fields,{'Checks passed':correct.filter((v,i)=>v===outputs[i]).length,'Test cases':correct.length,
          'False checks':outputs.filter((v,i)=>v==='Check'&&correct[i]==='Clear').length,
          'Missed checks':outputs.filter((v,i)=>v==='Clear'&&correct[i]==='Check').length,
          'Missing inputs held':outputs.filter((v,i)=>v==='Hold'&&c.values[i]===null).length});
        note=passed?'The tested cases match the specification. Try to invent an input that this small batch missed.':'Input '+(c.values[wrong]??'missing')+' produced '+outputs[wrong]+'. The brief calls for '+correct[wrong]+'.';break;
      }
      case 'lab': {
        if(c.protocol)return seriesResult(c,s,fresh);
        const [a,b]=s.readings.slice(-2),control=!!(a&&b&&a.x!==b.x&&a.y===b.y);
        const transfer=control&&(!fresh||a.y===2);passed=transfer;
        Object.assign(fields,{'Samples':s.readings.length,'Latest':b?.v??a?.v??'—','Change':a&&b?b.v-a.v:'—'});
        note=passed?'Your pair holds '+c.y.toLowerCase()+' fixed. The observed difference is '+(b.v-a.v)+' '+c.units+'.':!a||!b?'Take two readings under contrasting settings.':fresh&&control?'For the fresh trial, use the third position on the second dial.':'Two variables changed together, or the first stayed fixed. Keep the second dial still and change the first.';break;
      }
    }
    return {passed,note,fields};
  }
  window.TideModel={variant,slips,start,restore,move,column,flag,inspect,labBrief};
})();
