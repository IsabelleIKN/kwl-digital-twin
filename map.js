// Display the supplied drawing at the same registration as the plan review.
export function liveMap(image){
 const card=document.createElement('aside')
 card.hidden=true
 card.innerHTML='<header><b></b><span>M &nbsp; Sluiten</span></header><canvas width="1180" height="656"></canvas>'
 const toggle=document.createElement('button')
 toggle.id='mapToggle'
 card.id='floorPlan'
 toggle.setAttribute('aria-controls',card.id)
 function show(open){
  card.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?'Kaart sluiten':'Kaart openen')
  const icon=open?'M5 5L19 19M19 5L5 19':'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22'
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>'
 }
 toggle.onclick=()=>show(card.hidden)
 show(false)
 document.body.append(card,toggle)
 const ctx=card.querySelector('canvas').getContext('2d')
 addEventListener('keydown',e=>{
 if(e.code==='KeyM'&&!e.repeat)show(card.hidden)
 if(e.code==='Escape')show(false)
 })
 return (x,z,base,yaw)=>{
 if(card.hidden||!image.image)return
 const floor=base>1.6?2:1
 card.querySelector('b').textContent=floor+'e verdieping'
 ctx.setTransform(2,0,0,2,-1960,-260)
 ctx.drawImage(image.image,0,(1-floor)*458.1,1650,1022.76)
 ctx.translate(1475+(x-27)/.095,267+(z+1.35)/.095)
 ctx.rotate(-yaw)
 ctx.shadowBlur=6;ctx.shadowColor='#21202399'
 ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,9);ctx.lineTo(0,5);ctx.lineTo(-9,9);ctx.closePath()
 ctx.lineWidth=2;ctx.strokeStyle='white';ctx.lineJoin='round';ctx.stroke();ctx.fillStyle='#ed4523';ctx.fill()
 }
}
