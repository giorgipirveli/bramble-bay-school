(() => {
  'use strict';
  const customers = [
    {name:'Pip', wants:2, limit:3, shirt:'#b1543f', skin:'#b67b5a', hair:'#45372f', hat:'beret'},
    {name:'Sol', wants:1, limit:5, shirt:'#45798a', skin:'#e5aa7c', hair:'#4b342a', hat:'cap'},
    {name:'Jo', wants:2, limit:4, shirt:'#d3953b', skin:'#926442', hair:'#302d2a', hat:'puff'},
    {name:'Nia', wants:1, limit:2, shirt:'#61856b', skin:'#d19a74', hair:'#50362b', hat:'bun'}
  ];
  const byId = id => document.getElementById(id);
  const canvas = byId('market-scene'), ctx = canvas.getContext('2d');
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
  const adjusters = [...document.querySelectorAll('[data-adjust]')];
  const openButton = byId('market-open'), skipButton = byId('market-skip');
  let stock = 4, price = 3, day = 1, phase = 'setup', run = null, previous = null;
  let active = 0, startTime = 0, frame = 0, extraLimit = 3;

  function newDay(quantity, unitPrice) {
    return {stock:quantity, price:unitPrice, cost:2+quantity, left:quantity, sold:0, sales:0, unfilled:0, passed:0, visits:[]};
  }
  function visitCustomer(record, shopper) {
    const affordable = record.price <= shopper.limit;
    const bought = affordable ? Math.min(shopper.wants,record.left) : 0;
    const missing = affordable ? shopper.wants-bought : 0;
    record.sold += bought;
    record.left -= bought;
    record.sales += bought*record.price;
    record.unfilled += missing;
    if (!affordable) record.passed++;
    record.visits.push({bought,missing,affordable});
    if (!affordable) return shopper.name+' passes. Their limit is '+shopper.limit+' coins per kit.';
    if (!bought) return shopper.name+' wanted '+shopper.wants+' but the shelf was empty.';
    return shopper.name+' buys '+bought+(bought===1?' kit':' kits')+' for '+bought*record.price+' coins.'+
      (missing?' They wanted '+missing+' more.':'');
  }
  function setStatus(s) {byId('market-speech').textContent=s;}
  function refresh() {
    byId('market-stock').value=stock;byId('market-price').value=price;
    byId('market-cost').textContent='2 coins to open + '+stock+' '+(stock===1?'kit':'kits')+' at 1 coin = '+(2+stock)+' coins in costs.';
    byId('stall-ticket').textContent='Market day '+day;
    for(const b of adjusters) {
      const v=b.dataset.adjust==='stock'?stock:price;
      const min=b.dataset.adjust==='stock'?1:2,max=b.dataset.adjust==='stock'?7:5;
      b.disabled=phase!=='setup'||(Number(b.dataset.delta)<0?v<=min:v>=max);
    }
    openButton.disabled=phase==='trading';
    openButton.textContent=phase==='setup'?'Open the stall →':phase==='trading'?'Trading…':'Try another setup ↻';
    skipButton.hidden=phase!=='trading';
    byId('counter-title').textContent=phase==='setup'?'Stock the stall':phase==='trading'?'Market is open':'Count the till';
    byId('market-sold').value=run?run.sold:0;
    byId('market-sales').value=run?run.sales:0;
    byId('market-net').value=run?run.sales-run.cost:'—';
    byId('market-result').hidden=phase!=='closed';
    paint(0);
  }
  function finishDay() {
    cancelAnimationFrame(frame);phase='closed';active=customers.length;
    const net=run.sales-run.cost;
    byId('market-receipt').textContent='You sold '+run.sold+' of '+stock+' kits for '+run.sales+' coins. After '+run.cost+' coins in costs, '+
      (net===0?'you broke even.':net>0?'you earned '+net+' coins.':'you lost '+Math.abs(net)+' coins.')+
      ' Kits left: '+run.left+'. Kits wanted at this price but unavailable: '+run.unfilled+'. Customers who passed on price: '+run.passed+'.';
    const change=run.unfilled>0?'Keep the price at '+price+'. What happens if you pack one more kit?':
      run.left>0?'Keep the price at '+price+'. Could you pack fewer kits and still serve the same people?':
      price<5?'Keep your stock at '+stock+'. If you raise the price by one coin, who will still buy?':
      'Keep your stock at '+stock+'. Who could join in if you lower the price by one coin?';
    byId('market-question').textContent=change;
    if(previous) {
      const before=previous.sales-previous.cost;
      byId('market-comparison').textContent='Last day: '+previous.stock+' kits at '+previous.price+', '+previous.sold+' sold, net '+before+'. Today: '+run.sold+' sold, net '+net+'. '+
        (previous.stock===stock&&previous.price===price?'The same shoppers made the same choices.':
          previous.stock!==stock&&previous.price!==price?'You changed both price and stock. Change one next time to isolate its effect.':'You changed one decision and kept the shoppers the same.');
    } else byId('market-comparison').textContent='';
    extraLimit=[3,5,2,4][(day-1)%4];
    byId('market-extra').textContent='After closing, Ash wants one kit and can pay up to '+extraLimit+' coins. At today’s price and remaining stock, what would happen?';
    byId('market-extra-reply').textContent='';
    byId('market-transactions').replaceChildren(...run.visits.map((v,i)=>{
      const customer=customers[i],entry=document.createElement('li');
      entry.textContent=customer.name+' · '+(v.affordable?
        v.bought+' of '+customer.wants+' kits received, '+v.bought*price+' coins paid'+(v.missing?', '+v.missing+' still wanted.':'.'):
        'Passed. Their limit was '+customer.limit+' coins per kit.');
      return entry;
    }));
    setStatus('The four islanders have visited. '+run.sold+' kits sold. Net coins: '+net+'. Read your receipt or try another setup.');
    refresh();
  }
  function skipDay() {
    if(phase!=='trading')return;
    for(let i=run.visits.length;i<customers.length;i++)visitCustomer(run,customers[i]);
    finishDay();
  }
  function tick(now) {
    if(phase!=='trading')return;
    const elapsed=now-startTime,step=Math.min(1,elapsed/1360);
    if(step>=.50&&run.visits.length===active) {
      setStatus(visitCustomer(run,customers[active]));refresh();
    }
    if(step>=1) {
      active++;
      if(active===customers.length){finishDay();return;}
      startTime=now;
    }
    paint(step>=1?0:step);frame=requestAnimationFrame(tick);
  }
  function openDay() {
    if(phase==='closed') {
      previous=run;day++;run=null;phase='setup';active=0;
      setStatus('The same four customers are back. Change a decision to test your idea.');
      refresh();return;
    }
    if(phase!=='setup')return;
    run=newDay(stock,price);active=0;phase='trading';startTime=performance.now();
    setStatus('The stall is open. Pip is first in line.');refresh();frame=requestAnimationFrame(tick);
  }
  adjusters.forEach(b=>b.addEventListener('click',()=>{
    if(phase!=='setup')return;
    const delta=Number(b.dataset.delta);
    if(b.dataset.adjust==='stock')stock=Math.max(1,Math.min(7,stock+delta));
    else price=Math.max(2,Math.min(5,price+delta));
    refresh();
  }));
  openButton.addEventListener('click',openDay);skipButton.addEventListener('click',skipDay);
  document.querySelectorAll('[data-extra]').forEach(b=>b.addEventListener('click',()=>{
    if(phase!=='closed')return;
    const answer=price>extraLimit?'price':run.left===0?'stock':'sold';
    byId('market-extra-reply').textContent=b.dataset.extra===answer?
      (answer==='sold'?'Yes. The price fits Ash’s limit and at least one kit is left.':
       answer==='price'?'Yes. Ash checks the price and passes before placing an order.':'Yes. Ash can pay the price, but the shelf is empty.'):
      'Check the price against Ash’s limit first. If Ash can afford it, check how many kits remain.';
  }));
  window.addEventListener('hashchange',()=>{
    const id=location.hash.slice(1),button=document.querySelector('[data-stage="'+({'budget':'budget','shock':'shock','launch':'launch','evidence':'evidence'}[id]||'')+'"]');
    if(button){button.click();byId(id).scrollIntoView();}
  });
  // The canopy, shopkeeper, visitors and parcels are drawn in the same scale as the pier.
  function poly(points,fill,stroke) {
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  }
  function oval(x,y,rx,ry,fill,turn=0) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,turn,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  function line(x1,y1,x2,y2,color,width) {
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke();
  }
  function textAt(msg,x,y,font,color,align='center') {
    ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(msg,x,y);
  }
  function parcel(x,y,size) {
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    poly([[-13,-5],[-2,-12],[14,-7],[4,0]],'#fae7a2','#947752');poly([[-13,-5],[4,0],[4,11],[-13,5]],'#d29b56','#826343');
    poly([[4,0],[14,-7],[14,4],[4,11]],'#ac7348','#826343');
    line(-6,-9,10,-4,'#436c64',3);line(10,-4,10,5,'#436c64',2);
    ctx.restore();
  }
  function kite(x,y,s) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.17);
    poly([[0,-20],[17,-4],[3,21],[-15,-2]],'#f3c773','#674f42');
    poly([[0,-20],[17,-4],[2,-3]],'#db6b47');poly([[-15,-2],[3,21],[2,-3]],'#4f8e8d');
    line(0,-19,3,20,'#8b7651',1.2);line(-14,-2,16,-4,'#8b7651',1.2);
    ctx.beginPath();ctx.moveTo(3,22);ctx.bezierCurveTo(19,36,-15,35,2,53);ctx.strokeStyle='#554b3c';ctx.lineWidth=1.8;ctx.stroke();
    poly([[1,33],[10,33],[5,40]],'#e97f55');ctx.restore();
  }
  function person(x,foot,scale,p,walk=0,bag=false) {
    ctx.save();ctx.translate(x,foot);ctx.scale(scale,scale);
    oval(0,0,23,5,'#473b3348');
    line(-7,-32,-8+walk*5,-5,p.hair,7);line(7,-31,10-walk*5,-5,'#3a4945',7);
    oval(-10+walk*5,-4,8,3.5,'#453b33');oval(8-walk*5,-4,8,3.5,'#453b33');
    poly([[-10,-66],[9,-67],[16,-57],[15,-32],[-14,-31],[-17,-53]],p.shirt,'#51483f');
    line(-13,-55,-18-walk*3,-40,p.skin,6);line(14,-54,19+walk*3,-42,p.skin,6);
    if(bag)parcel(21,-38,.68);
    oval(0,-74,13.5,15,p.skin);oval(-12,-73,3.2,4,p.skin);
    ctx.beginPath();ctx.moveTo(-12,-75);ctx.quadraticCurveTo(-20,-99,4,-93);ctx.quadraticCurveTo(17,-89,13,-77);ctx.quadraticCurveTo(4,-80,-2,-86);ctx.quadraticCurveTo(-5,-79,-12,-75);ctx.fillStyle=p.hair;ctx.fill();
    if(p.hat==='beret'){oval(0,-91,16,6.8,'#833f34',-.14);line(-2,-97,0,-99,'#603b30',2);}
    if(p.hat==='cap'){oval(0,-90,15,6,'#e5b66c');oval(-12,-87,10,2.8,'#b7814c',-.12);}
    if(p.hat==='puff'){oval(-8,-88,8,9,p.hair);oval(2,-92,9,7,p.hair);oval(9,-87,7,7,p.hair);}
    if(p.hat==='bun'){oval(10,-92,7,8,p.hair);oval(10,-98,5,2,'#dcb565');}
    oval(-7,-75,1.45,1.65,'#39302c');oval(2,-75,1.45,1.65,'#39302c');
    ctx.beginPath();ctx.moveTo(-5,-69);ctx.quadraticCurveTo(-1,-66,2,-69);ctx.strokeStyle='#864f42';ctx.lineWidth=1.3;ctx.stroke();
    if(p.hat==='cap')line(-10,-63,9,-64,'#e6d4a3',2.4);
    ctx.restore();
  }
  function stall(number) {
    oval(270,358,192,15,'#49372a40');
    ctx.fillStyle='#825d43';ctx.fillRect(81,101,11,228);ctx.fillRect(398,99,13,234);
    ctx.fillStyle='#d2a26c';ctx.fillRect(83,106,3,195);ctx.fillRect(402,110,3,195);
    poly([[79,184],[407,182],[407,218],[79,221]],'#9c7655','#76583d');
    for(let i=0;i<3;i++)parcel(105+i*29,198,.84);
    person(271,284,1.26,{shirt:'#486c62',skin:'#bd895e',hair:'#42352e',hat:'cap'},0,false);
    poly([[60,259],[399,255],[425,244],[84,246]],'#dcb07a','#6b533b');
    poly([[60,259],[399,255],[399,341],[61,347]],'#be865a','#705239');
    poly([[399,255],[425,244],[425,329],[399,341]],'#976847','#705239');
    for(let j=0;j<9;j++)line(81+j*36,266,81+j*36,340,'#a67352',1.8);
    line(71,331,391,326,'#dfb481',4);
    line(71,270,390,267,'#e0b785',3);
    for(let i=0;i<number;i++)parcel(115+(i%4)*30,242-Math.floor(i/4)*17,1.08);
    poly([[296,239],[340,239],[333,205],[299,206]],'#3d665d','#614b35');
    textAt(price+' c',317,221,'bold 21px Georgia','#fff0c6');
    poly([[116,279],[344,277],[344,307],[116,310]],'#f3dca9','#8a6843');
    textAt('K I T E   K I T S',229,294,'bold 17px Georgia','#5d4839');
    const edge='#815242',a=58,b=429,topL=95,topR=399,stripes=9;
    for(let i=0;i<stripes;i++){
      const tl=topL+(topR-topL)*i/stripes,tr=topL+(topR-topL)*(i+1)/stripes,bl=a+(b-a)*i/stripes,br=a+(b-a)*(i+1)/stripes;
      const fill=i%2?'#f5e5ba':'#b9513f';
      poly([[tl,95],[tr,95],[br,140],[bl,140]],fill);
      ctx.beginPath();ctx.moveTo(bl,139);ctx.lineTo(br,139);ctx.lineTo(br,150);ctx.quadraticCurveTo((bl+br)/2,163,bl,150);ctx.closePath();ctx.fillStyle=i%2?'#e6cca0':'#a44134';ctx.fill();
    }
    line(topL,95,topR,95,edge,3);line(a,140,b,140,edge,2);
    for(const y of [0,1])line(142+y*201,94,142+y*201,111,'#6d553e',2);
    poly([[136,106],[348,105],[354,125],[343,136],[134,137],[127,127]],'#f5dfad','#87653f');
    textAt('HARBOR KITES',240,122,'bold 20px Georgia','#4a4534');
    kite(382,183,.64);kite(100,172,.42);
  }
  function pier() {
    poly([[-300,337],[900,264],[1200,285],[1200,510],[-300,510]],'#bfa076');
    for(let i=0;i<8;i++)line(-100,338+i*15,1040,265+i*19,i%2?'#a18361':'#d0b68f',1.8);
    for(let i=0;i<10;i++)line(52+i*111,318-i*6,24+i*132,406,'#9a805d',1.5);
    for(const [x,y] of [[487,301],[776,279],[894,271]]) {
      ctx.fillStyle='#805f43';ctx.fillRect(x-4,y-49,9,55);oval(x+.4,y-49,5,2,'#c8a376');
    }
    ctx.beginPath();ctx.moveTo(487,258);ctx.quadraticCurveTo(618,280,776,238);ctx.quadraticCurveTo(828,251,894,230);ctx.strokeStyle='#897155';ctx.lineWidth=3;ctx.stroke();
  }
  function paint(progress=0) {
    if(!ctx)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(window.devicePixelRatio||1,2),pw=Math.round(w*ratio),ph=Math.round(h*ratio);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pw,ph);
    const s=Math.min(w/900,h/400),dx=(w-900*s)/2,dy=h-400*s;
    ctx.setTransform(s*ratio,0,0,s*ratio,dx*ratio,dy*ratio);
    pier();stall(run?run.left:stock);
    const positive=phase==='trading',moving=positive&&!quiet.matches;
    for(let i=customers.length-1;i>=0;i--) {
      if(phase==='closed'||(positive&&i<active))continue;
      const place=positive?i-active:i;
      let x=551+place*77,foot=345-place*5,walk=0;
      if(positive&&i===active) {
        if(moving){
          const approach=Math.min(1,progress/.45),departure=Math.max(0,(progress-.71)/.29);
          x-=65*approach;x+=departure*409;foot+=departure*13;
          if(progress<.45||progress>.71)walk=Math.sin(progress*Math.PI*11);
        } else x-=65;
      }
      person(x,foot,1.01-place*.035,customers[i],walk,positive&&i===active&&run.visits[i]?.bought>0);
    }
    if(moving&&progress>=.5&&progress<.80&&run.visits[active]?.bought) {
      const t=(progress-.5)/.30,x=478-125*t,y=256-46*Math.sin(Math.PI*t);
      oval(x,y,9,9,'#ae7b39');oval(x-1,y-1,6.5,6.5,'#f8ce69');textAt('•',x,y,'bold 12px Georgia','#996a30');
    }
    if(phase==='closed') {
      line(230,159,230,174,'#5c4d36',2);ctx.fillStyle='#2c5348';ctx.fillRect(185,172,90,26);
      textAt('CLOSED',230,185,'bold 14px Georgia','#f9e9bc');
    }
  }
  function scenePoint(e) {
    const b=canvas.getBoundingClientRect(),s=Math.min(b.width/900,b.height/400);
    return {x:(e.clientX-b.left-(b.width-900*s)/2)/s,y:(e.clientY-b.top-(b.height-400*s))/s};
  }
  canvas.addEventListener('click',event=>{
    if(phase!=='setup')return;
    const p=scenePoint(event);
    if(p.x>=78&&p.x<=237&&p.y>=186&&p.y<=260){
      if(stock<7){stock++;refresh();setStatus('One more kite kit packed. Your shelf now holds '+stock+'.');}
      else setStatus('The crate is full with seven kits. Choose a price or open the stall.');
    } else if(p.x>=501&&p.x<=833&&p.y>=222&&p.y<=356) {
      const shopper=customers[Math.max(0,Math.min(3,Math.round((p.x-551)/77)))];
      setStatus(shopper.name+' wants '+shopper.wants+' '+(shopper.wants===1?'kit':'kits')+' and can pay up to '+shopper.limit+' coins per kit.');
    }
  });
  if('ResizeObserver' in window)new ResizeObserver(()=>paint()).observe(canvas);
  window.addEventListener('resize',()=>paint());
  refresh();
})();
