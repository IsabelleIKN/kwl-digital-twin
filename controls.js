export function controls(hardware,canvas){
 const bar=document.createElement('div')
 bar.id='actions'
 bar.innerHTML='<button hidden><kbd>E</kbd><span></span></button><button hidden><kbd>F</kbd><span></span></button>'
 document.body.append(bar)
 const [doorButton,wallButton]=bar.children
 let selected
 const wall=hardware.wall
 function useDoor(){
  if(!selected)return
  selected.goal=1-selected.goal
  selected.auto=0
 }
 const useWall=()=>{if(!wallButton.hidden)wall.toggle()}
 doorButton.onclick=useDoor
 wallButton.onclick=useWall
 for(const button of bar.children)button.onmousedown=e=>e.preventDefault()
 addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='KeyE')useDoor()
  if(e.code==='KeyF')useWall()
 })
 canvas.addEventListener('mousedown',e=>{
  if(e.button===0&&document.pointerLockElement===canvas){
   if(selected)useDoor()
   else useWall()
  }
 })
 function label(button,value){
  button.hidden=!value
  if(button.lastChild.textContent!==value)button.lastChild.textContent=value
 }
 return ({x,z,base},yaw)=>{
  selected=null
  let best=Infinity
  const second=base>1.6
  for(const d of hardware.doors){
   if((d.level===2)!==second)continue
   const dx=d.x-x,dz=d.z-z,r=Math.hypot(dx,dz)
   const facing=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/(r+.0001)
   if(r>2.05||r>1.02&&facing<.34)continue
   const score=r-.85*facing
   if(score<best){best=score;selected=d}
  }
  const d=selected
  label(doorButton,d?d.label+' · '+(d.paused?'Stap opzij':d.goal?'Deur sluiten':'Deur openen'):'')
  const inside=second&&x>7.8&&x<33.25&&z>7.18&&z<15.75
  label(wallButton,inside?(wall.paused?'Wand gepauzeerd · Maak ruimte':wall.moving?
   (wall.closed?'Wand sluit · Omkeren':'Wand opent · Omkeren'):wall.closed?'Vouwwand openen':'Vouwwand sluiten'):'')
 }
}
