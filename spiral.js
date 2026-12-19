import * as T from 'three'
// West stair and its short bridge, centred on the round stair symbol.
const cx=-11.2,cz=-11.52,entry=.69,turn=2*Math.PI-2*entry,steps=19
const clamp=T.MathUtils.clamp
export function spiralHeight(x,z,previous){
 if(z>=-7.95)return previous>1.6?3.2:0
 const dx=x-cx,dz=z-cz,r=Math.hypot(dx,dz)
 const a=Math.atan2(dx,dz)
 if(Math.abs(a)<=entry||dz>1.33){
   if(Math.abs(dx)>1.02||dz<.57)return NaN
   return previous>1.6?3.2:0
 }
 if(r<.56||r>1.37)return NaN
 const theta=a<0?a+2*Math.PI:a
 return 3.2*clamp((theta-entry)/turn,0,1)
}
export function spiral({group,box,mat}){
 const steel=mat(0x697077,.41),rail=mat(0x3c4145,.29),zinc=mat(0xa6a7a5,.52)
 function add(g,m,x,y,z){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o}
 function rod(a,b,r,m){
 const d=b.clone().sub(a),center=a.clone().lerp(b,.5)
 const mesh=add(new T.CylinderGeometry(r,r,d.length(),10),m,...center)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
 function at(t,r,y){return new T.Vector3(cx+Math.sin(t)*r,y,cz+Math.cos(t)*r)}
 function wedge(a,b,h){
 const shape=new T.Shape()
 for(const [t,r] of [[a,.14],[a,1.58],[b,1.58],[b,.14]])shape.lineTo(Math.sin(t)*r,-Math.cos(t)*r)
 shape.closePath()
 add(new T.ExtrudeGeometry(shape,{depth:.082,bevelEnabled:false}),zinc,cx,h-.082,cz).rotation.x=-Math.PI/2
 }
 add(new T.CylinderGeometry(.156,.156,9.3,36),steel,cx,1.05,cz)
 for(let i=0;i<steps;i++){
 let a=entry+turn*i/steps,b=entry+turn*(i+1)/steps,y=(i+1)*3.2/steps
 wedge(a,b,y)
 for(const r of [.36,1.56]){
 const start=at(a,r,i*3.2/steps+1.02),end=at(b,r,y+1.02)
 rod(at(a,r,y-.04),start,.019,steel);rod(start,end,.035,rail)
 if(r>1)rod(at((a+b)/2,r,y),at((a+b)/2,r,y+.95),.015,steel)
 }
 }
 for(const floor of [0,3.2]){
 box(cx,floor-.062,-9.19,2.4,.124,2.48,steel)
 for(let i=0;i<6;i++)wedge(-entry+i*entry/3,-entry+(i+1)*entry/3,floor)
 // Close the unused edge at each storey.
 const closed=floor===0?-entry:entry
 for(let j=0;j<=7;j++){
 let t=closed*j/7
 rod(at(t,.37+j*.17,floor),at(t,.37+j*.17,floor+1),.019,steel)
 if(j>0)rod(at(closed*(j-1)/7,.37+(j-1)*.17,floor+1),at(t,.37+j*.17,floor+1),.033,rail)
 }
 for(const side of [-1,1]){
 const X=cx+1.18*side
 box(X,floor+1,-9.18,.06,.06,2.46,rail)
 for(let j=0;j<=14;j++)box(X,floor+.5,-7.99-j*.17,.023,1,.023,steel)
 rod(new T.Vector3(X,floor+1,-10.37),at(side*entry,1.56,floor+1),.036,rail)
 }
 }
}
