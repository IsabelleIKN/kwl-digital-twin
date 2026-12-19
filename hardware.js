import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {doors,upstairsDoors} from './plan.js'
import {foldingWall} from './folding.js'

const quarter=Math.PI/2
const ease=t=>t*t*(3-2*t)
const clamp=(v,max=1)=>Math.max(0,Math.min(v,max))
function distance(x,z,edge){
 const dx=x-edge.x,dz=z-edge.z,u=clamp(dx*edge.c+dz*edge.s,edge.w)
 return Math.hypot(dx-u*edge.c,dz-u*edge.s)
}

export function hardware(lower,upper,material){
 const doorsInScene=[]
 const paint=material(0xf6f5f0),steel=material(0x9b9b99),black=material(0x363738)
 steel.metalness=.53;steel.roughness=.29
 const glass=new T.MeshStandardMaterial({color:0xb5cbd0,roughness:.16,transparent:true,opacity:.18,depthWrite:false})
 // Each moving assembly keeps a single pivot, including its handles and lock.
 function install(level,label,x,z,yaw,kind='room',w=1.08){
  const slide=kind==='slide',stair=kind==='stair',height=slide?2.59:stair?2.12:2.25
  const root=new T.Group()
  const pieces=new Map()
  function part(m,u,y,v,g,rx=0,rz=0){
   if(!pieces.has(m))pieces.set(m,[])
   pieces.get(m).push(g.rotateX(rx).rotateZ(rz).translate(u,y,v))
  }
  function box(m,u,y,v,a,b,c){part(m,u,y,v,new T.BoxGeometry(a,b,c))}
  function pin(u,y,v,r,h,rx=0,rz=0,m=steel){part(m,u,y,v,new T.CylinderGeometry(r,r,h,12),rx,rz)}
  if(slide||stair){
   box(glass,w/2,height/2,0,w-.06,height-.13,.014)
   for(const u of [.027,w-.027])box(paint,u,height/2,0,.054,height,.054)
   for(const y of [.062,height-.045])box(paint,w/2,y,0,w,y<1?.124:.09,.055)
   if(slide)for(const y of [1.01,1.07])box(paint,w/2,y,0,w,.027,.02)
  }else{
   box(paint,w/2,1.14,0,w,2.25,.049)
   for(const h of [.23,1.75,2.04])pin(.01,h,-.024,.012,.113)
  }
  for(const s of [-1,1]){
   const u=w-.092
   if(slide){
    pin(u,1.12,s*.081,.014,.45)
    for(const y of [.93,1.31])pin(u,y,s*.047,.012,.074,quarter)
   }else{
    pin(u,1.04,s*.03,.032,.014,quarter)
    pin(u,.95,s*.03,.025,.014,quarter)
    pin(u,.95,s*.038,.007,.004,quarter,0,black)
    pin(u,1.04,s*.06,.014,.067,quarter)
    pin(u-.058,1.04,s*.094,.012,.14,0,quarter)
   }
  }
  for(const [m,parts] of pieces){
   const mesh=new T.Mesh(mergeGeometries(parts),m)
   mesh.receiveShadow=true
   root.add(mesh)
  }
  ;(level===2?upper:lower).add(root)
  const hx=x-Math.cos(yaw)*w/2, hz=z+Math.sin(yaw)*w/2
  function pose(t){
   const angle=yaw+(slide?0:quarter*ease(t))
   return {x:hx-(slide?1.18*ease(t):Math.sin(yaw)*.067),
           z:hz+(slide?.068:-Math.cos(yaw)*.067),
           c:Math.cos(angle),s:-Math.sin(angle),w,angle}
  }
  const d={level,label,x,z,yaw,root,pose,t:1,goal:1,auto:0,opened:pose(1),paused:false}
  d.apply=t=>{
   d.t=t;d.edge=pose(t)
   root.position.set(d.edge.x,0,d.edge.z)
   root.rotation.y=d.edge.angle
  }
  d.apply(1);doorsInScene.push(d)
 }
 for(const level of [1,2]){
  const list=level===1?doors:upstairsDoors
  list.forEach(([x,z],i)=>install(level,'W'+level+'.0'+(i+1),x,z,i===3?-quarter:i<3?0:Math.PI))
  install(level,'Trappenhuis',23.8,-.47,-quarter,'stair',1.18)
  install(level,'Lifthal',9.295,.8,0,'slide',1.238)
 }
 install(2,'W2.02 ↔ W2.03',14.2,-4.05,-quarter)
 const wall=foldingWall(upper,material)
 function blocked(x,z,y,r,planning=false){
  const level=y>1.6?2:1
  if(level===2&&x>19.5&&x<21.4&&z>6.7){
   if(planning){
    // Leave the entire swept area out of the route while panels are moving.
    if(z>7.12-r&&z<15.6+r&&Math.abs(x-20.45)<.42+r&&(wall.closed||wall.moving||z>12.55-r))return true
   }else if(wall.blocked(x,z,r))return true
  }
  for(const d of doorsInScene){
   if(d.level!==level||Math.abs(x-d.x)>2||Math.abs(z-d.z)>2)continue
   if(distance(x,z,planning?d.opened:d.edge)<r+.032)return true
  }
  return false
 }
 // Check the actual planned polyline so passing along the hall won't open doors.
 function requestPassage(p){
  let wait=false
  for(const d of doorsInScene){
   if(d.level!==2||Math.hypot(p.x-d.x,p.z-d.z)>2.05)continue
   const c=Math.cos(d.yaw),s=Math.sin(d.yaw)
   let a=p,len=0
   for(const b of p.path){
    const from=(a.x-d.x)*s+(a.z-d.z)*c,to=(b.x-d.x)*s+(b.z-d.z)*c
    const dist=Math.hypot(b.x-a.x,b.z-a.z)
    if(from*to<=0&&from!==to){
     const t=from/(from-to)
     if(len+t*dist<2.1&&Math.hypot(a.x+(b.x-a.x)*t-d.x,a.z+(b.z-a.z)*t-d.z)<.56){
      d.goal=1;d.auto=1.9
      if(d.t<1)wait=true
      break
     }
    }
    len+=dist;if(len>2.1)break
    a=b
   }
  }
  return wait
 }
 function update(dt,player,npcs){
  const top=player.base>1.6?[...npcs,player]:npcs
  wall.update(dt,top)
  for(const d of doorsInScene){
   const nearby=d.level===2?top:player.base<=1.6?[player]:[]
   if(d.auto>0){
    d.auto=Math.max(0,d.auto-dt)
    if(!d.auto)d.goal=0
   }
   d.paused=false
   if(d.t===d.goal)continue
   const t=clamp(d.t+Math.sign(d.goal-d.t)*dt/.86)
   const next=d.pose(t)
   d.paused=nearby.some(p=>{
    const gap=distance(p.x,p.z,next)
    return gap<(p===player?.25:.30)&&gap<distance(p.x,p.z,d.edge)
   })
   if(!d.paused)d.apply(t)
  }
 }
 return {wall,doors:doorsInScene,update,requestPassage,blocked}
}
