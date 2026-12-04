'use strict';

// Positions and three-reading cycles match the original Greenhouse Field Lab.
const stations = {
  window: {name: 'Window tray', x: .12, y: .2, width: .34, depth: .39, readings: {before:[34,37,39], after:[55,58,60], morning:[47,50,52]}},
  centre: {name: 'Centre bench', x: .67, y: .32, width: .38, depth: .39, readings: {before:[43,45,46], after:[68,66,67], morning:[55,55,56]}},
  shade: {name: 'Shaded shelf', x: .35, y: .93, width: .4, depth: .31, readings: {before:[49,51,53], after:[73,74,72], morning:[60,63,62]}}
};
const times = {before:'Before watering', after:'After watering', morning:'The next morning'};
const byId = id => document.getElementById(id);
const stationButtons = Array.from(document.querySelectorAll('[data-station]'));
const timeField = byId('condition'), thresholdField = byId('threshold'), predictionField = byId('prediction');
const viewport = byId('viewport'), visit = byId('visit'), availability = byId('availability');
const log = [], trials = new Map();
let selected = 'window', phase = 'before', cutoff = 55, prediction = '';
let resultMessage = 'Predict the alert, then take a reading.', choiceMessage = '';
let immersive = null, reference = null, worldSpace = null, engine = null, capable = false, starting = false;
let dwellKey = '', dwellSince = 0, dwellFired = false;
const board = {x:0, y:.43, z:-2.89, w:2.78, h:1.34};
const boardWidth = 1200, boardHeight = 580;
const cx = x => (x - .665) * 2.05;
const cz = y => -2.55 + y * 1.32;
const signs = Object.entries(stations).map(([id,b]) => ({
  id, x:cx(b.x+b.width/2), y:-.39, z:cz(b.y+b.depth)+.016, w:.59, h:.155,
  xmin:cx(b.x), xmax:cx(b.x+b.width), zmin:cz(b.y), zmax:cz(b.y+b.depth)
}));
const controls = [
  {id:'time-before', x:16,y:85,w:379,h:55,text:'Before watering'}, {id:'time-after',x:409,y:85,w:379,h:55,text:'After watering'},
  {id:'time-morning',x:802,y:85,w:382,h:55,text:'Next morning'},
  {id:'minus10',x:16,y:158,w:104,h:52,text:'−10'}, {id:'minus1',x:127,y:158,w:94,h:52,text:'−1'},
  {id:'plus1',x:454,y:158,w:94,h:52,text:'+1'}, {id:'plus10',x:555,y:158,w:104,h:52,text:'+10'},
  {id:'guess-CHECK',x:683,y:158,w:244,h:52,text:'Predict CHECK'}, {id:'guess-OK',x:940,y:158,w:244,h:52,text:'Predict OK'},
  {id:'sample',x:16,y:226,w:376,h:60,text:'Take a reading'}, {id:'recommend',x:407,y:226,w:523,h:60,text:'Recommend this bed'},
  {id:'exit',x:944,y:226,w:240,h:60,text:'Leave headset'}
];

function comparison() {
  const group = Object.fromEntries(Object.keys(stations).map(id => [id, []]));
  for (const row of log) {
    if (row.phase === phase && row.cutoff === cutoff) group[row.station].push(row.reading);
  }
  return group;
}
function range(values) {
  if (!values.length) return 'no readings';
  return Math.min(...values) + '–' + Math.max(...values) + ' (' + values.length + ')';
}
function refresh() {
  stationButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.station === selected)));
  timeField.value = phase;
  predictionField.value = prediction;
  byId('result').textContent = resultMessage;
  const group = comparison();
  byId('comparison').textContent = times[phase] + ', threshold ' + cutoff + '. Measured ranges and sample counts. ' +
    Object.entries(group).map(([id,v]) => stations[id].name + ' ' + range(v)).join(' · ');
  byId('choice').textContent = choiceMessage;
  if (engine) {engine.updateTextures(); drawDesktop();}
}
function recommend() {
  const group = comparison(), values = group[selected];
  const other = Object.keys(group).filter(id => id !== selected && group[id].length >= 2);
  if (values.length < 2 || !other.length) {
    choiceMessage = 'Take two readings at each of two beds using the same time and threshold, then choose one of them.';
  } else {
    choiceMessage = 'Chosen: ' + stations[selected].name + ' ' + range(values) + '. Compared with ' +
      other.map(id => stations[id].name+' '+range(group[id])).join(' and ') + '. ' + times[phase] + ', threshold ' + cutoff + '.';
  }
}
function takeReading() {
  if (!prediction) {resultMessage = 'Choose CHECK or OK before taking a reading.'; return;}
  const key = selected + '/' + phase, n = trials.get(key) || 0, readings = stations[selected].readings[phase];
  const reading = readings[n % readings.length], alert = reading < cutoff ? 'CHECK' : 'OK';
  trials.set(key,n+1);
  log.push({station:selected,phase,cutoff,prediction,reading,alert});
  resultMessage = stations[selected].name + ' · ' + reading + ' demo units · ' + alert + '. ' +
    (reading === cutoff ? 'Equal to the threshold gives OK.' : prediction === alert ? 'Prediction matched.' : 'Compare the reading and threshold.');
  byId('empty')?.remove();
  const tr = byId('entries').insertRow();
  [stations[selected].name,times[phase],cutoff,prediction,reading,alert].forEach(v => {tr.insertCell().textContent = String(v);});
}
function activate(id) {
  if (id.startsWith('bed-')) selected = id.slice(4);
  else if (id.startsWith('time-')) phase = id.slice(5);
  else if (id.startsWith('guess-')) prediction = id.slice(6);
  else if (['minus10','minus1','plus1','plus10'].includes(id)) {
    const delta = {minus10:-10,minus1:-1,plus1:1,plus10:10}[id];
    cutoff = Math.max(1,Math.min(99,cutoff + delta)); thresholdField.value = cutoff;
  } else if (id === 'sample') takeReading();
  else if (id === 'recommend') recommend();
  else if (id === 'exit' && immersive) {immersive.end().catch(() => {}); return;}
  refresh();
}
stationButtons.forEach(b => b.addEventListener('click', () => activate('bed-' + b.dataset.station)));
timeField.addEventListener('change', () => activate('time-' + timeField.value));
predictionField.addEventListener('change', () => {prediction = predictionField.value;refresh();});
thresholdField.addEventListener('input', () => {
  if (thresholdField.validity.valid && Number.isInteger(thresholdField.valueAsNumber)) {cutoff = thresholdField.valueAsNumber;refresh();}
});
byId('experiment').addEventListener('submit', e => {e.preventDefault();activate('sample');});
byId('recommend').addEventListener('click', () => {if (thresholdField.reportValidity()) activate('recommend');});

function chip(ctx,x,y,w,h,label,active=false,primary=false) {
  ctx.fillStyle = active ? '#ffe2a3' : primary ? '#c4e7ce' : '#eef3e1';
  ctx.fillRect(x,y,w,h);
  ctx.fillStyle = '#15382d'; ctx.font = 'bold 29px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label,x+w/2,y+h/2,w-12);
}
function boardImage(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#18493f';ctx.fillRect(0,0,boardWidth,boardHeight);
  ctx.fillStyle = '#fff4cd';ctx.font = 'bold 39px sans-serif';ctx.textAlign = 'left';ctx.textBaseline='middle';
  ctx.fillText('FIELD NOTEBOOK   /   ' + stations[selected].name,18,43);
  for (const c of controls) {
    const label = c.id==='exit' && !immersive ? 'Headset only' : c.text;
    chip(ctx,c.x,c.y,c.w,c.h,label,c.id==='time-'+phase||c.id==='guess-'+prediction,c.id==='sample');
  }
  ctx.fillStyle='#fff4cd';ctx.font='bold 26px sans-serif';ctx.fillText('Threshold '+cutoff,337,184,215);
  ctx.textAlign='left';ctx.font='bold 29px sans-serif';ctx.fillText(resultMessage,17,322,1164);
  const group = comparison();
  ctx.font='24px sans-serif';ctx.fillText(times[phase]+'  /  cutoff '+cutoff+'  /  range (samples)',17,367);
  ctx.font='bold 28px sans-serif';
  Object.entries(group).forEach(([id,v],i)=>ctx.fillText(stations[id].name+'  '+range(v),17,410+i*40,1164));
  ctx.fillStyle='#ffe2a3';ctx.font='22px sans-serif';
  ctx.fillText(choiceMessage || 'Point at a plant label to place the sensor. Keep the time and threshold fixed for a fair test.',17,546,1166);
}
function multiply(a,b) {
  const r = new Float32Array(16);
  for (let c=0;c<4;c++) for(let row=0;row<4;row++) {
    r[c*4+row] = a[row]*b[c*4]+a[4+row]*b[c*4+1]+a[8+row]*b[c*4+2]+a[12+row]*b[c*4+3];
  }
  return r;
}
function identity() {return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);}
const tangent = aspect => Math.max(.55,.90/aspect);
function desktopMatrix(aspect) {
  const t=tangent(aspect), near=.035, far=18;
  const p=new Float32Array([1/(aspect*t),0,0,0, 0,1/t,0,0, 0,0,(far+near)/(near-far),-1, 0,0,2*far*near/(near-far),0]);
  const view=identity();view[13]=-.04;view[14]=-.40;
  return multiply(p,view);
}
function rayFrom(matrix) {
  return {origin:[matrix[12],matrix[13],matrix[14]], direction:[-matrix[8],-matrix[9],-matrix[10]]};
}
function planeHit(ray,panel) {
  const [ox,oy,oz]=ray.origin,[dx,dy,dz]=ray.direction;
  if(dz >= -.0001)return null;
  const t=(panel.z-oz)/dz, x=ox+t*dx, y=oy+t*dy;
  if(t<0 || Math.abs(x-panel.x)>panel.w/2 || Math.abs(y-panel.y)>panel.h/2)return null;
  return {t,point:[x,y,panel.z],u:(x-panel.x)/panel.w+.5,v:.5-(y-panel.y)/panel.h};
}
function target(ray) {
  let best=null;
  function accept(hit,id) {if(hit && (!best || hit.t<best.t))best={...hit,id};}
  const hit=planeHit(ray,board);
  if(hit) {
    const x=hit.u*boardWidth,y=hit.v*boardHeight;
    const c=controls.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
    if(c)accept(hit,c.id);
  }
  for(const s of signs) {
    accept(planeHit(ray,s),'bed-'+s.id);
    const dy=ray.direction[1];
    if(dy>=-.0001)continue;
    const t=(-.76-ray.origin[1])/dy, x=ray.origin[0]+t*ray.direction[0], z=ray.origin[2]+t*ray.direction[2];
    if(t>0&&x>=s.xmin&&x<=s.xmax&&z>=s.zmin&&z<=s.zmax)accept({t,point:[x,-.76,z]},'bed-'+s.id);
  }
  return best;
}
function greenhouseGeometry() {
  const vertices=[];
  const paint=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  function triangle(a,b,c,col,light=1) {for(const v of [a,b,c])vertices.push(...v,...col.map(x=>x*light));}
  function quad(a,b,c,d,col,light=1){triangle(a,b,c,col,light);triangle(a,c,d,col,light);}
  function box(x,y,z,w,h,d,colour) {
    const c=paint(colour), X=x+w,Y=y+h,Z=z+d;
    quad([x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],c);
    quad([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z],c,.86);
    quad([X,y,z],[x,y,z],[x,Y,z],[X,Y,z],c,.89);
    quad([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],c,.72);
    quad([X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z],c,.79);
    quad([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c,.62);
  }
  function roofBeam(left,z) {
    const start=left?-1.73:1.73, top=1.62,bottom=.68, c=paint('#698e78');
    quad([start,bottom,z],[0,top,z],[0,top+.045,z],[start,bottom+.045,z],c);
    quad([start,bottom+.045,z],[0,top+.045,z],[0,top+.045,z-.045],[start,bottom+.045,z-.045],c,.78);
  }
  box(-1.8,-1.17,-3.14,3.6,.08,2.78,'#c8bea0');
  box(-1.77,-1.09,-3.12,3.54,1.76,.035,'#b0d9c9');
  box(-1.77,-1.09,-3.12,.035,1.76,2.64,'#bdddc9');
  box(1.73,-1.09,-3.12,.035,1.76,2.64,'#a5cdb6');
  for(let x=-1.7;x<1.8;x+=.425)box(x,-1.09,-3.08,.014,.01,2.7,'#9d9b81');
  for(let z=-3.08;z<-.37;z+=.36)box(-1.72,-1.09,z,3.44,.011,.014,'#9d9b81');
  for(const z of [-3.08,-2.20,-1.32,-.46]) {
    for(const x of [-1.73,1.69]) box(x,-1.09,z,.045,1.8,.045,'#5b8069');
    roofBeam(true,z);roofBeam(false,z);
  }
  box(-.024,1.62,-3.10,.048,.055,2.69,'#728f76');
  for(const x of [-1.71,1.67]) {box(x,.65,-3.1,.05,.055,2.68,'#527760');box(x,-.17,-3.1,.04,.035,2.69,'#72917a');}
  for(const x of [-1.3,-.87,-.44,0,.44,.87,1.3])box(x,-1.07,-3.08,.035,1.75,.04,'#719980');
  box(-1.72,-.17,-3.07,3.45,.04,.035,'#73967e');
  for(const s of signs) {
    const width=s.xmax-s.xmin,depth=s.zmax-s.zmin;
    box(s.xmin,-.91,s.zmin,width,.13,depth,'#bc8661');
    box(s.xmin+.025,-.784,s.zmin+.025,width-.05,.02,depth-.05,'#584b37');
    for(const x of [s.xmin+.04,s.xmax-.07])for(const z of [s.zmin+.04,s.zmax-.07])box(x,-1.085,z,.035,.19,.035,'#896b50');
    for(const xf of [.26,.73])for(const zf of [.26,.72]) {
      const x=s.xmin+width*xf,z=s.zmin+depth*zf,y=-.765;
      box(x-.012,y,z-.01,.024,.18,.02,'#497848');
      for(let i=0;i<5;i++) {
        const angle=i*Math.PI*2/5+.35,dx=Math.cos(angle),dz=Math.sin(angle),h=y+.07+i*.016;
        const a=[x,h,z],tip=[x+dx*.105,h+.065,z+dz*.105],l=[x+dx*.047-dz*.043,h+.055,z+dz*.047+dx*.043],
          r=[x+dx*.047+dz*.043,h+.055,z+dz*.047-dx*.043],mid=[x+dx*.05,h+.077,z+dz*.05];
        const c=paint(i%2?'#6fa54f':'#4e8951');triangle(a,l,mid,c);triangle(l,tip,mid,c,.91);triangle(tip,r,mid,c,.78);triangle(r,a,mid,c,.85);
      }
    }
    box(s.x-.013,-.77,s.z-.04,.026,.38,.026,'#466150');
  }
  return new Float32Array(vertices);
}
function createRenderer() {
  const gl=viewport.getContext('webgl',{alpha:false,antialias:true,depth:true});
  if(!gl)return null;
  function program(vs,fs) {
    const p=gl.createProgram(),shaders=[];
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p,sh);shaders.push(sh);
    }
    gl.linkProgram(p);shaders.forEach(sh=>gl.deleteShader(sh));
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  const solid=program('attribute vec3 aPos; attribute vec3 aColor; uniform mat4 uPV; varying lowp vec3 vColor; void main(){vColor=aColor;gl_Position=uPV*vec4(aPos,1.);}',
    'precision mediump float; varying lowp vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.);}');
  const flat=program('attribute vec2 aQ;uniform mat4 uPV;uniform vec4 uRect;uniform float uZ;varying mediump vec2 uv;void main(){vec2 pos=uRect.xy+aQ*uRect.zw;uv=vec2(aQ.x+.5,.5-aQ.y);gl_Position=uPV*vec4(pos,uZ,1.);}',
    'precision mediump float;varying mediump vec2 uv;uniform sampler2D uTex;void main(){vec4 c=texture2D(uTex,uv);if(c.a<.2)discard;gl_FragColor=c;}');
  function buffer(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;}
  const scene=greenhouseGeometry(),geometry=buffer(scene),quad=buffer(new Float32Array([-.5,-.5,.5,-.5,.5,.5,-.5,-.5,.5,.5,-.5,.5]));
  const pos=gl.getAttribLocation(solid,'aPos'),col=gl.getAttribLocation(solid,'aColor'),coord=gl.getAttribLocation(flat,'aQ');
  const solidPV=gl.getUniformLocation(solid,'uPV'),flatPV=gl.getUniformLocation(flat,'uPV'),rect=gl.getUniformLocation(flat,'uRect'),z=gl.getUniformLocation(flat,'uZ');
  function surface(w,h) {
    const image=document.createElement('canvas');image.width=w;image.height=h;
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return {image,tex};
  }
  function upload(s){gl.bindTexture(gl.TEXTURE_2D,s.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s.image);}
  const consoleSurface=surface(boardWidth,boardHeight),labels=signs.map(()=>surface(480,124)),cursor=surface(64,64);
  const pencil=cursor.image.getContext('2d');
  pencil.lineWidth=10;pencil.strokeStyle='#172c24';pencil.beginPath();pencil.arc(32,32,20,0,Math.PI*2);pencil.stroke();
  pencil.lineWidth=4;pencil.strokeStyle='#ffe23d';pencil.stroke();upload(cursor);
  const updateTextures=()=>{
    boardImage(consoleSurface.image);upload(consoleSurface);
    signs.forEach((s,i)=>{
      const context=labels[i].image.getContext('2d'),active=s.id===selected;
      context.fillStyle=active?'#ffd28c':'#eef3d9';context.fillRect(0,0,480,124);
      context.fillStyle='#163c30';context.font='bold 49px sans-serif';context.textAlign='center';context.textBaseline='middle';
      context.fillText(stations[s.id].name,240,50,451);context.font='24px sans-serif';context.fillText(active?'SENSOR HERE':'PLACE SENSOR',240,96);upload(labels[i]);
    });
  };
  function render(pv,hits=[]) {
    gl.enable(gl.DEPTH_TEST);gl.useProgram(solid);gl.bindBuffer(gl.ARRAY_BUFFER,geometry);gl.uniformMatrix4fv(solidPV,false,pv);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);
    gl.enableVertexAttribArray(col);gl.vertexAttribPointer(col,3,gl.FLOAT,false,24,12);
    gl.drawArrays(gl.TRIANGLES,0,scene.length/6);
    gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(col);
    gl.useProgram(flat);gl.uniformMatrix4fv(flatPV,false,pv);gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.enableVertexAttribArray(coord);gl.vertexAttribPointer(coord,2,gl.FLOAT,false,0,0);
    function panel(p,texture) {
      gl.uniform4f(rect,p.x,p.y,p.w,p.h);gl.uniform1f(z,p.z);gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.drawArrays(gl.TRIANGLES,0,6);
    }
    panel(board,consoleSurface.tex);signs.forEach((s,i)=>panel(s,labels[i].tex));
    for(const hit of hits) {
      const [x,y,depth]=hit.point,size=hit.size||.038;
      panel({x,y:y+.003,z:depth+.02,w:size,h:size},cursor.tex);
    }
    gl.disableVertexAttribArray(coord);
  }
  function clear(){gl.clearColor(.69,.82,.77,1);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}
  updateTextures();return {gl,updateTextures,clear,render};
}
function drawDesktop(hover=null) {
  if(!engine || immersive)return;
  const gl=engine.gl,scale=Math.min(window.devicePixelRatio||1,2);
  const w=Math.max(1,Math.round(viewport.clientWidth*scale)),h=Math.max(1,Math.round(viewport.clientHeight*scale));
  if(viewport.width!==w || viewport.height!==h){viewport.width=w;viewport.height=h;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);engine.clear();
  engine.render(desktopMatrix(w/h),hover?[hover]:[]);
}
function flatHit(event) {
  const r=viewport.getBoundingClientRect(),aspect=r.width/r.height,t=tangent(aspect);
  const x=(event.clientX-r.left)/r.width*2-1,y=1-(event.clientY-r.top)/r.height*2;
  return target({origin:[0,.04,.40],direction:[x*aspect*t,y*t,-1]});
}
viewport.addEventListener('pointermove',e=>{
  if(immersive||!engine)return;
  const hit=flatHit(e);viewport.style.cursor=hit?'pointer':'default';drawDesktop(hit);
});
viewport.addEventListener('pointerleave',()=>drawDesktop());
viewport.addEventListener('click',e=>{if(!immersive&&engine){const hit=flatHit(e);if(hit&&hit.id!=='exit')activate(hit.id);}});
window.addEventListener('resize',()=>drawDesktop());
if('ResizeObserver' in window)new ResizeObserver(()=>drawDesktop()).observe(viewport);

function resetSession() {
  immersive=null;reference=null;worldSpace=null;starting=false;dwellKey='';dwellFired=false;
  visit.textContent='Enter headset';visit.disabled=!capable||!engine;
  availability.textContent=engine?'Headset visit ended. Your readings are in the notebook.':'The overhead map and notebook are available.';
  byId('dwell').disabled=false;
  if(engine)engine.updateTextures();
  drawDesktop();
}
function selectXR(e) {
  if(!worldSpace)return;
  const pose=e.frame.getPose(e.inputSource.targetRaySpace,worldSpace);
  if(!pose)return;
  const hit=target(rayFrom(pose.transform.matrix));
  if(!hit)return;
  if(byId('dwell').checked && hit.id===dwellKey) {
    if(dwellFired)return;
    dwellFired=true;
  }
  activate(hit.id);
}
function frameXR(now,frame) {
  const session=frame.session;
  if(!engine||session!==immersive||!reference)return;
  session.requestAnimationFrame(frameXR);
  if(!worldSpace) {
    const initial=frame.getViewerPose(reference);
    if(!initial)return;
    const m=initial.transform.matrix,yaw=Math.atan2(m[8],m[10]);
    const offset=new XRRigidTransform({x:m[12],y:m[13],z:m[14]},{x:0,y:Math.sin(yaw/2),z:0,w:Math.cos(yaw/2)});
    worldSpace=reference.getOffsetReferenceSpace(offset);
  }
  const pose=frame.getViewerPose(worldSpace);
  if(!pose)return;
  const hits=[];
  for(const input of session.inputSources) {
    const aim=frame.getPose(input.targetRaySpace,worldSpace);
    if(!aim)continue;
    const hit=target(rayFrom(aim.transform.matrix));
    if(hit)hits.push(hit);
  }
  if(byId('dwell').checked) {
    const gaze=target(rayFrom(pose.transform.matrix)),id=gaze?gaze.id:'';
    if(id!==dwellKey){dwellKey=id;dwellSince=now;dwellFired=false;}
    if(gaze) {
      const progress=Math.min(1,(now-dwellSince)/1500);
      hits.push({...gaze,size:.038+.032*progress});
      if(!dwellFired&&progress>=1){dwellFired=true;activate(id);}
    }
  }
  const layer=session.renderState.baseLayer,gl=engine.gl;
  if(!layer)return;
  gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);engine.clear();
  for(const view of pose.views) {
    const vp=layer.getViewport(view);
    gl.viewport(vp.x,vp.y,vp.width,vp.height);
    engine.render(multiply(view.projectionMatrix,view.transform.inverse.matrix),hits);
  }
}
async function startXR() {
  if(immersive){await immersive.end();return;}
  if(starting||!capable||!engine)return;
  starting=true;visit.disabled=true;
  let session;
  try {
    session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local']});
    immersive=session;
    session.addEventListener('end',()=>{if(immersive===session)resetSession();},{once:true});
    const gl=engine.gl;await gl.makeXRCompatible();
    if(immersive!==session)return;
    const space=await session.requestReferenceSpace('local');
    if(immersive!==session)return;
    session.updateRenderState({baseLayer:new XRWebGLLayer(session,gl),depthNear:.035,depthFar:18});
    reference=space;worldSpace=null;
    engine.updateTextures();session.addEventListener('select',selectXR);session.requestAnimationFrame(frameXR);
    visit.textContent='Leave headset';visit.disabled=false;byId('dwell').disabled=true;
    availability.textContent='Headset session open. Point and select a bed or a notebook control.';starting=false;
  } catch(e) {
    if(session) {try{await session.end();}catch{/* The user may already have ended the session. */}}
    if(!immersive||immersive===session)resetSession();
    availability.textContent='The headset session could not start. Your desktop mission is ready. '+(e.name==='NotAllowedError'?'The browser or device did not grant a session.':'Check headset connection and browser support.');
  }
}
visit.addEventListener('click',()=>{startXR().catch(()=>{availability.textContent='Use the headset system menu to leave the session.';});});
function fallback() {
  viewport.hidden=true;byId('floor').hidden=false;visit.disabled=true;capable=false;
  availability.textContent='The overhead map and the sensor notebook are ready. This browser could not draw the 3D scene.';
}
async function detectXR() {
  if(immersive||starting)return;
  capable=false;visit.disabled=true;
  if(!engine){fallback();return;}
  if(!window.isSecureContext||!navigator.xr||typeof XRWebGLLayer==='undefined'||typeof engine.gl.makeXRCompatible!=='function') {
    availability.textContent='Desktop mission ready. For a headset visit, open this page on HTTPS in a WebXR-capable headset browser.';return;
  }
  try {capable=await navigator.xr.isSessionSupported('immersive-vr');} catch {capable=false;}
  if(!engine){fallback();return;}
  if(!immersive&&!starting) {
    visit.disabled=!capable;
    availability.textContent=capable?'A headset session is available. Choose Enter headset when ready.':'Desktop mission ready. This browser has no available immersive VR session.';
  }
}
viewport.addEventListener('webglcontextlost',e=>{
  e.preventDefault();engine=null;fallback();
  if(immersive)immersive.end().catch(()=>{});
});
viewport.addEventListener('webglcontextrestored',initialize);
function initialize() {
  try{engine=createRenderer();}catch{engine=null;}
  if(engine){viewport.hidden=false;byId('floor').hidden=true;}else fallback();
  refresh();detectXR();
}
if(navigator.xr)navigator.xr.addEventListener('devicechange',detectXR);
initialize();
