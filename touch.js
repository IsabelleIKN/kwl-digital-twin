// Keep the two thumbs independent even when a finger crosses the centre line.
export function touchInput(canvas,look){
 const ui=document.createElement('div')
 ui.id='touch'
 ui.innerHTML=`
 <div id="stick" role="group" aria-label="Joystick om te lopen">
  <svg viewBox="0 0 120 120" aria-hidden="true">
   <path d="M53 16l7-6 7 6M53 104l7 6 7-6M16 53l-6 7 6 7M104 53l6 7-6 7"/>
  </svg><div></div>
 </div>
 <div id="swipe"><svg viewBox="0 0 40 24" aria-hidden="true">
  <path d="M2 12Q20 -8 38 12Q20 32 2 12Z"/><circle cx="20" cy="12" r="5"/>
 </svg>Veeg om te kijken</div>`
 document.body.append(ui)
 const stick=ui.querySelector('#stick'),knob=stick.lastElementChild
 const input={forward:0,right:0}
 let walkId=null,lookId=null,x0,y0,radius,lastX,lastY
 function enable(){
  document.body.classList.add('touch')
 }
 if(matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints)enable()
 function start(){
  enable()
  document.querySelector('#hint').style.opacity=0
 }
 function move(e){
  if(e.pointerId!==walkId)return
  const dx=e.clientX-x0,dy=e.clientY-y0,len=Math.hypot(dx,dy)
  const scale=Math.min(1,radius/(len||1))
  knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
  const speed=Math.max(0,Math.min(1,(len/radius-.10)/.90))
  input.right=dx/(len||1)*speed
  input.forward=-dy/(len||1)*speed
 }
 stick.onpointerdown=e=>{
  if(walkId!==null)return
  start()
  walkId=e.pointerId
  stick.setPointerCapture(walkId)
  const bounds=stick.getBoundingClientRect()
  x0=bounds.left+bounds.width/2;y0=bounds.top+bounds.height/2
  radius=bounds.width*.32
  stick.classList.add('held')
  move(e)
 }
 stick.onpointermove=move
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||lookId!==null)return
  start()
  lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY
  canvas.setPointerCapture(lookId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==lookId)return
  const gain=2.2/Math.max(320,Math.min(innerWidth,innerHeight))
  look((e.clientX-lastX)*gain,(e.clientY-lastY)*gain*.82)
  lastX=e.clientX;lastY=e.clientY
  ui.classList.add('learned')
 })
 function release(e){
  if(!e||e.pointerId===walkId){
   input.forward=input.right=0;walkId=null
   stick.classList.remove('held')
   knob.style.transform=''
  }
  if(!e||e.pointerId===lookId)lookId=null
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])addEventListener(event,release)
 for(const event of ['blur','resize','pagehide'])addEventListener(event,()=>release())
 document.addEventListener('visibilitychange',()=>release())
 for(const el of [canvas,stick])el.addEventListener('contextmenu',e=>e.preventDefault())
 return input
}
