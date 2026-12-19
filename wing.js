import * as T from 'three'
import {rooms,doors,lift,wc,notch,upstairsDoors} from './plan.js'
import {plaque} from './plaques.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {cabinet} from './cabinet.js'

export function wing({hall,section,wall,tile,vinyl,carpet,windows,furnish,partition}){
 const {box,mat,group,block}=hall
 const paint=0xe6e4df,chrome=mat(0x98989b,.32),lit=new T.MeshBasicMaterial({color:new T.Color(1.7,1.8,2)})
 const lampMat=new T.MeshBasicMaterial({color:new T.Color(22,24,27)})
 const roundSeat=new RoundedBoxGeometry(1,1,1,2,.14)
 function sign(x,y,z,text,w=.44,rot=0){
  const c=document.createElement('canvas');c.width=768;c.height=192
  const p=c.getContext('2d');p.fillStyle='#35383c';p.fillRect(0,0,768,192);p.fillStyle='white'
  p.font='bold 92px Arial';p.textAlign='center';p.fillText(text,384,126,706)
  const m=mat(0xffffff);m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace
  box(x,y,z,w,w/4,.015,m).rotation.y=rot
 }
 function light(x,z){
 const lamp=new T.Mesh(new T.CylinderGeometry(.113,.113,.025,32),lampMat)
 lamp.position.set(x,2.832,z);group.add(lamp)}
 function cover([l,t,r,b],classroom=false){
 const x=(l+r)/2,z=(t+b)/2,w=r-l,d=b-t
 ;(classroom?carpet:vinyl)(hall,x,-.05,z,w,d)
 tile(hall,x,2.9,z,w,d)
 const nx=Math.max(1,Math.round(w/3)),nz=Math.max(1,Math.round(d/2.65))
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
 let a=l+w*(i+.5)/nx,c=t+d*(j+.5)/nz
 if(!classroom){light(a,c);continue}
 box(a,2.827,c,1.19,.045,.32,0xc0bfbb);box(a,2.802,c,1.13,.01,.275,lit)
 for(let k=-5;k<=5;k++)box(a+k*.096,2.794,c,.009,.021,.28,0xaaa9a1)
 }}
 const ew=(l,r,z)=>wall(hall,(l+r)/2,z,r-l,.14)
 const ns=(x,t,b)=>wall(hall,x,(b+t)/2,.14,b-t)
 function solid([l,t,r,b],m=paint){box((l+r)/2,1.425,(t+b)/2,r-l,2.85,b-t,m);block((l+r)/2,(t+b)/2,r-l,b-t)}
 function office(x,z,n=1,span=1.42,{box,block}=hall){
 const w=span*n,d=n>1?1.26:.78
 box(x,.751,z,w,.049,d,0xc9a677)
 for(const i of [-1,1])box(x+i*(w/2-.14),.36,z,.073,.72,d-.13,paint)
 block(x,z,w,d+.93)
 for(let j=0;j<n;j++){
 let u=x+(j-(n-1)/2)*span
 for(let side of n===1?[1]:[-1,1]){
 const v=z+side*(d/2+.24)
 box(u,.46,v,.475,.078,.49,0x343b52).geometry=roundSeat
 box(u,.711,v+.21*side,.475,.47,.074,0x343b52).geometry=roundSeat
 for(let a of [-.18,.18])for(let b of [-.18,.18])box(u+a,.22,v+b,.028,.44,.028,chrome)
 if(n===1){box(u,1.13,z-.13,.65,.36,.043,0x292a30);box(u,.9,z-.13,.04,.24,.046,chrome);box(u,.79,z+.19,.42,.025,.14,0x28282a)}
 else if(j%2===0)box(u,.79,z+side*.37,.27,.024,.2,side>0?0x35446e:0xe9e9df).rotation.y=.12
 }
 }}
 // Room fronts follow the door swings on the drawing. Extend only the wall
 // segments around each door, keeping leaf and hardware dimensions fixed.
 rooms.forEach(([l,t,r,b],i)=>{
 cover(rooms[i],true)
 const [x,z]=doors[i],north=i<3
 if(i!==3){
 for(const level of [0,1,5,7].includes(i)?[1,2]:[0]){
 const [doorX]=level===2?upstairsDoors[i]:doors[i]
 const origin=doorX+(north?3.3:-3.3)
 partition(section(origin,z,north?0:Math.PI,level),'W1.0'+(i+1),north?l-origin:origin-r,north?r-origin:origin-l,level===2&&(i===0||i===7))
 }
 windows(section((l+r)/2,north?t:b,north?0:Math.PI),r-l,0)
 }else{
 windows(section(r,(t+b)/2,-Math.PI/2),b-t,0)
 windows(section((l+r)/2,t),r-l,0);ew(l,r,b)
 ns(l,t,-1.35);ns(l,4.95,z-.57);ns(l,z+.57,b)
 box(l,2.56,z,.14,.58,1.14,paint)
 for(const s of [-1,1])box(l,1.14,z+s*.57,.19,2.28,.074,0xf6f5f2)
 plaque(T,box,'W1.04',l-.07,1.514,z+.9,-Math.PI/2)
 }
 })
 for(const x of [-9.1,7.8])ns(x,-7.95,-1.35)
 // Staff room link. Keep the solid partition downstairs.
 wall(section(0,0,0,1),14.2,-4.65,.14,6.6)
 const link=section(14.2,-4.05,0,2)
 for(const [a,b] of [[-3.90,-.59],[.59,2.7]])wall(link,0,(a+b)/2,.14,b-a)
 link.box(0,2.574,0,.14,.552,1.18,paint)
 for(const s of [-1,1]){
  link.box(0,1.148,s*.572,.192,2.296,.063,0xfaf8f1)
  link.box(0,1.127,s*.542,.134,2.254,.012,0x726f68)
 }
 link.box(0,2.28,0,.19,.064,1.21,0xfaf8f1)
 link.box(0,.004,0,.15,.008,1.08,chrome)

 for(const x of [-11.2,4.6,7.8])ns(x,.8,7.35)
 ns(7.8,7.35,15.75);ns(33.25,7.1,15.75)
 // Folding partition between 05 and 06, partially stacked at the south window.
 wall(section(0,0,0,1),20.45,8.46,.14,2.72)
 box(20.45,2.798,11.425,.115,.104,8.65,chrome)
 const stack=section(0,0,0,1)
 for(let j=0;j<12;j++){
 const z=15.45-j*.217
 stack.box(20.45,1.41,z,.082,2.79,.596,0xd7d4ca).rotation.y=(j%2?1:-1)*1.198
 stack.box(20.45+(j%2?-.273:.273),1.41,z+.108,.051,2.79,.05,0x615f60)}
 stack.block(20.45,14.24,.65,2.7)
 // Free-standing furniture retains real desk widths in the larger bays.
 function desks(i,x,z,rotation,lab,k=1){
 for(const level of i===7?[1,2]:[1]){
 const api=section(x,z,rotation,level),collide=api.block
 api.group.scale.z=k;api.block=(a,b,w,d)=>collide(a,b*k,w,d*k)
 api.group.userData.room=i
 api.group.userData.boardOffset=i===7?-3.29:i===0||i===5?-.08:-.03
 furnish(api,lab,level!==2)}}
 desks(0,-4.55,-4.65,0,false,.89)
 desks(7,-3.19,4.075,Math.PI,true,.88)
 desks(3,30.125,-3.45,-Math.PI/2,true,.84)
 desks(4,28.7,11.425,Math.PI,false)
 desks(5,12.35,11.94,0,true,.90)
 const first=section(0,0,0,1)
 office(3.35,-5.56,3,1.42,first);office(-9.4,4.4,2);office(3,4.35)
 for(const [x,z] of [[30,4.09],[22.33,12.7],[18.64,12.7]])office(x,z,2,1.42,first)
 // Office 02 has the service recess. 03 is a team room on both floors.
 solid(notch,0xb4b3ad)
 office(9.65,-5.62,1,1.42,first);office(12.56,-5.62,1,1.42,first)
 office(20.7,-4.87,5,1.42,first);office(25.54,-5.1,1,1.42,first)
 office(6.18,4.98,1,1.86,first)
 first.box(26.9,1.51,-4.91,.083,1.36,2.44,0x242529)
 first.box(26.85,1.51,-4.91,.018,1.27,2.35,0x374051)
 // The lift faces the narrow lobby off the main hall, not the main hall.
 cover([-11.2,-1.35,23.8,.8]);cover([7.8,.8,10.9,7.1])
 cover([18.55,.8,23.8,7.1]);cover([23.8,4.95,27,7.1])
 solid(lift);solid(wc,0xe2dfdb)
 // Numbered lockers opposite the lift.
 const lockers=section(0,0,0,2)
 lockers.box(8.145,.98,4.44,.55,1.96,4.46,0xe3e1dc)
 lockers.block(8.145,4.44,.55,4.46)
 for(let j=0;j<10;j++)for(let k=0;k<5;k++){
  const y=.256+k*.373,z=2.46+j*.44
  lockers.box(8.43,y,z,.035,.363,.43,[0xad302c,0xa32827,0xaf352e][(j+k)%3])
  lockers.box(8.454,y+.013,z-.146,.024,.094,.048,0x752421)
  lockers.box(8.47,y+.024,z-.146,.018,.023,.023,chrome)
  lockers.box(8.456,y+.134,z+.133,.006,.02,.073,paint)
 }
 // The lift lobby has a flush glass front with a sliding leaf parked on the left.
 const pane=mat(0xb4d5dc,.16);pane.transparent=true;pane.opacity=.155;pane.depthWrite=false
 for(const [x,w] of [[8.24,.88],[10.405,.99]]){
 box(x,1.33,.8,w,2.66,.018,pane);block(x,.8,w,.08)
 for(const y of [.05,2.63])box(x,y,.8,w,.087,.07,chrome)
 for(const s of [-1,1])box(x+s*(w/2-.022),1.335,.8,.044,2.67,.074,chrome)
 for(const y of [1.01,1.07])box(x,y,.8,w,.027,.02,paint)
 }
 box(9.35,2.755,.8,3.10,.19,.15,chrome)
 box(10.85,1.16,3.15,.18,2.32,2.23,0x393b3e)
 for(let side of [-1,1]){
 box(10.74,1.093,3.15+side*.458,.068,2.186,.90,chrome)
 box(10.7,1.112,3.15+side*1,.093,2.224,.14,0xbcbcc1)
 box(18.577,1.103,5.85+side*.58,.07,2.206,1.06,0x796f89)
 box(18.65,1,5.85+side*.22,.12,.028,.12,chrome)}
 sign(18.626,2.435,5.82,'WC',.7,Math.PI/2)
 sign(10.76,2.5,3.15,'LIFT',.61,-Math.PI/2)
 sign(9.45,2.746,.712,'LIFT',.72,Math.PI)
 sign(23.72,2.51,-.53,'TRAPPENHUIS',1.25,-Math.PI/2)
 box(10.79,1.19,1.74,.15,.29,.128,chrome)
 box(10.704,1.19,1.74,.023,.04,.04,0xffcf85)
 cabinet(section(-8.57,-.55))
 for(const [x,z] of [[-11.12,.91],[-4.82,.91],[1.53,.91],[7.8,.91],[20.45,.91],[20.45,7.1]]){
 box(x,1.425,z,.32,2.85,.32,paint);block(x,z,.32,.32)}
 // West link and the narrow vestibule beside 01.
 cover([-11.2,-7.95,-9.1,-1.35])
 ns(-11.2,-7.95,-1.35);ew(-11.2,-10.48,-1.35);ew(-9.33,-9.1,-1.35)
 box(-9.905,2.55,-1.35,1.15,.6,.15,paint)
 ns(-11.2,-1.35,.8)
 ew(-12.4,-11.2,-7.95);ew(-10.05,-9.1,-7.95)
 box(-10.625,2.565,-7.95,1.15,.57,.17,paint)
 for(const x of [-11.2,-10.05]){
 box(x,1.14,-7.95,.09,2.28,.19,0x43484b);block(x,-7.95,.09,.19)}
 sign(-10.63,2.48,-7.85,'TRAP',.68)
 sign(-10.74,2.51,-1.26,'UIT',.61)
 sign(-11.116,1.56,-.27,'NOODUITGANG  →',1.33,Math.PI/2)
 for(const x of [-10.48,-9.33])box(x,1.135,-1.35,.052,2.27,.17,chrome)
 box(-9.905,2.263,-1.35,1.2,.06,.17,chrome)
 // The exit leaf is swung into the fire escape vestibule.
 for(const z of [-1.43,-2.46])box(-10.45,1.109,z,.065,2.21,.087,paint)
 box(-10.45,1.17,-1.95,.016,1.91,.982,pane)
 for(const y of [.118,2.158])box(-10.45,y,-1.95,.067,y<1?.22:.11,1.04,paint)
 block(-10.45,-1.95,.065,1.04)
}
