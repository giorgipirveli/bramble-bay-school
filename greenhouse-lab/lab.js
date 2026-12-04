const beds = {
  window: {name:'Window tray', x:.12, y:.2, width:.34, depth:.39, fill:'#b6db98', readings:{before:[34,37,39],after:[55,58,60],morning:[47,50,52]}},
  centre: {name:'Centre bench', x:.67, y:.32, width:.38, depth:.39, fill:'#9bc588', readings:{before:[43,45,46],after:[68,66,67],morning:[55,55,56]}},
  shade: {name:'Shaded shelf', x:.35, y:.93, width:.4, depth:.31, fill:'#78ac8e', readings:{before:[49,51,53],after:[73,74,72],morning:[60,63,62]}}
}
const names = {before:'Before watering',after:'After watering',morning:'The next morning'}
const byId = id => document.getElementById(id)
const controls = [...document.querySelectorAll('[data-bed]')]
const canvas = byId('greenhouse')
const ctx = canvas.getContext('2d')
const noMotion = matchMedia('(prefers-reduced-motion: reduce)')
const counts = new Map()
let placement = 'window'
let frame = 0

function project(x,y,z=0) {
  return [411 + (x-y)*235, 115 + (x+y)*107 - z]
}

function poly(points,fill,stroke='#406853',width=2) {
  ctx.beginPath()
  points.forEach((point,i) => {
    const [x,y] = project(...point)
    if (i===0) ctx.moveTo(x,y)
    else ctx.lineTo(x,y)
  })
  ctx.closePath()
  ctx.fillStyle=fill
  ctx.fill()
  ctx.lineWidth=width
  ctx.strokeStyle=stroke
  ctx.stroke()
}

function line(a,b,stroke,width=2) {
  ctx.beginPath()
  ctx.moveTo(...project(...a))
  ctx.lineTo(...project(...b))
  ctx.strokeStyle=stroke
  ctx.lineWidth=width
  ctx.stroke()
}

function area(x,y,w,d,z) {
  return [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]]
}

function drawBed(bed,isSelected){
  const {x,y,width:w,depth:d,fill}=bed
  const edge=isSelected?'#855015':'#355944'
  poly([[x+w,y,24],[x+w,y+d,24],[x+w,y+d,0],[x+w,y,0]], '#87a480',edge)
  poly([[x,y+d,24],[x+w,y+d,24],[x+w,y+d,0],[x,y+d,0]], '#739b7f',edge)
  poly(area(x,y,w,d,24),isSelected?'#f9d090':fill,edge)
  for(const localX of [.26,.73]){
    for(const localY of [.26,.72]){
      const row=x+w*localX
      const col=y+d*localY
      const [px,py]=project(row,col,26)
      ctx.fillStyle='#4b7054'
      ctx.beginPath()
      ctx.ellipse(px,py+2,8,4,0,0,Math.PI*2)
      ctx.fill()
      line([row,col,25],[row,col,43],'#284a38',2)
      ctx.fillStyle='#426e38'
      ctx.beginPath()
      ctx.ellipse(px-5,py-13,8,4,.54,0,Math.PI*2)
      ctx.ellipse(px+4,py-17,8,4,-.4,0,Math.PI*2)
      ctx.fill()
    }
  }
}

function draw(pulse=0) {
  if(!ctx) return
  ctx.clearRect(0,0,canvas.width,canvas.height)
  const sky=ctx.createLinearGradient(0,0,0,430)
  sky.addColorStop(0,'#dff3e2')
  sky.addColorStop(1,'#bddcc9')
  ctx.fillStyle=sky
  ctx.fillRect(0,0,820,430)
  ctx.strokeStyle='#487d5540'
  ctx.lineWidth=1
  for(let x=9;x<820;x+=28){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,430);ctx.stroke()}
  for(let y=8;y<430;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(820,y);ctx.stroke()}
  poly(area(0,0,1.33,1.37,-10),'#6a9b80','#45705c')
  poly(area(0,0,1.33,1.37,0),'#e8ead0','#45705c')
  for(let x=0;x<1.31;x+=.17) line([x,0,0],[x,1.37,0],'#a2b897',1)
  for(let y=0;y<1.35;y+=.17) line([0,y,0],[1.33,y,0],'#a2b897',1)
  poly([[0,0,0],[1.33,0,0],[1.33,0,90],[0,0,90]],'#c5e8d3a0','#50856d',3)
  poly([[0,0,0],[0,1.37,0],[0,1.37,90],[0,0,90]],'#bff0d3af','#50856d',3)
  for(const i of [.35,.68,1.01]){
    line([i,0,0],[i,0,90],'#78a590',2)
    line([0,i,0],[0,i,90],'#78a590',2)
  }
  line([0,0,47],[1.33,0,47],'#78a590',2)
  line([0,0,47],[0,1.37,47],'#78a590',2)
  line([0,0,90],[.665,0,142],'#50856d',3)
  line([.665,0,142],[1.33,0,90],'#50856d',3)
  line([.665,0,142],[.665,1.37,142],'#50856d',3)
  line([0,1.37,90],[.665,1.37,142],'#50856d',3)
  line([.665,1.37,142],[1.33,1.37,90],'#50856d',3)
  for(const [id,bed] of Object.entries(beds))drawBed(bed,id===placement)
  const target=beds[placement]
  const place=[target.x+target.width/2,target.y+target.depth/2]
  const [px,py]=project(...place,68)
  line([...place,24],[...place,67],'#163d33',4)
  ctx.fillStyle='#174d3b'
  ctx.beginPath()
  ctx.arc(px,py,12,0,Math.PI*2)
  ctx.fill()
  ctx.fillStyle='#ffd194'
  ctx.beginPath()
  ctx.arc(px,py,4,0,Math.PI*2)
  ctx.fill()
  if(pulse>0){
    ctx.lineWidth=3
    ctx.strokeStyle='rgba(43,111,95,' + (1-pulse) + ')'
    ctx.beginPath()
    ctx.arc(px,py,13+pulse*39,0,Math.PI*2)
    ctx.stroke()
  }
  ctx.font='700 15px Segoe UI, sans-serif'
  ctx.textAlign='center'
  for(const bed of Object.values(beds)){
    const [lx,ly]=project(bed.x+bed.width/2,bed.y+bed.depth,2)
    const width=ctx.measureText(bed.name).width+15
    ctx.fillStyle=bed===target?'#ffd194':'#f8fbf3'
    ctx.fillRect(lx-width/2,ly+6,width,25)
    ctx.fillStyle='#224738'
    ctx.fillText(bed.name,lx,ly+24)
  }
}

function ping() {
  cancelAnimationFrame(frame)
  if(noMotion.matches) {draw();return}
  const start=performance.now()
  function run(now){
    const phase=Math.min((now-start)/620,1)
    draw(phase)
    if(phase<1)frame=requestAnimationFrame(run)
  }
  frame=requestAnimationFrame(run)
}

for(const button of controls){
  button.addEventListener('click',()=>{
    placement=button.dataset.bed
    controls.forEach(other=>other.setAttribute('aria-pressed',String(other===button)))
    byId('scene-caption').textContent='Sensor at the '+beds[placement].name.toLowerCase()+'. Take a reading in a condition you can compare.'
    ping()
  })
}

byId('experiment').addEventListener('submit',event=>{
  event.preventDefault()
  const bed=beds[placement]
  const condition=byId('condition').value
  const threshold=byId('threshold-green').valueAsNumber
  const prediction=byId('prediction').value
  const stationAndTime=placement+'/'+condition
  const trial=counts.get(stationAndTime)||0
  const readings=bed.readings[condition]
  const reading=readings[trial%readings.length]
  counts.set(stationAndTime,trial+1)
  const alert=reading<threshold?'CHECK':'OK'
  const match=prediction===alert
  byId('last-result').textContent=reading+' demo units. '+alert+'. '+(match?'Your prediction matched.':'Compare this reading with your threshold.')+(reading===threshold?' They are equal, so the rule gives OK.':'')
  byId('last-result').classList.toggle('good',match)
  byId('empty-row')?.remove()
  const row=byId('log-body').insertRow()
  for(const value of [bed.name,names[condition],threshold,prediction,reading,alert])row.insertCell().textContent=String(value)
  ping()
})

draw()
