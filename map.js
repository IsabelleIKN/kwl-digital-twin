// Display the supplied drawing at the same registration as the plan review.
export function liveMap(image){
 const card=document.createElement('aside')
 card.hidden=true
 card.innerHTML='<header><b></b><span>M &nbsp; Close map</span></header><canvas width="1180" height="656"></canvas>'
 document.body.append(card)
 const ctx=card.querySelector('canvas').getContext('2d')
 addEventListener('keydown',e=>{
 if(e.code==='KeyM'&&!e.repeat)card.hidden=!card.hidden
 if(e.code==='Escape')card.hidden=true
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
