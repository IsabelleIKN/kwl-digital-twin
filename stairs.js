import * as T from 'three'
import {spiralHeight} from './spiral.js'
export const rise=3.2
// The two flights share a half landing. y is the previous height at the player's feet.
export function elevation(x,z,y){
 if(z< -7.95)return spiralHeight(x,z,y)
 if(x<23.8 || x>27 || z< -1.35 || z>4.95)return y>1.6?rise:0
 x=50.8-x;z=3.6-z
 if(z>=3.2)return y>1.6?rise:0
 const progress=T.MathUtils.clamp((z-.2)/3,0,1)
 return 1.6+(x<25.4?-1:1)*1.6*progress
}
export function stairs({box,block,group,mat}){
 const white=0xd4cfc5, enamel=mat(0xe4e1d9,.34), black=mat(0x202126,.18), metal=mat(0x797977,.24)
 function pipe(points,r,m){
 let path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 let mesh=new T.Mesh(new T.TubeGeometry(path,points.length===2?1:points.length*5,r,12),m)
 group.add(mesh)
 if(m===black)for(const end of [points[0],points.at(-1)]){
 const cap=new T.Mesh(new T.SphereGeometry(r,12,8),m)
 cap.position.set(...end);group.add(cap)
 }
 }
 const c=document.createElement('canvas');c.width=c.height=1024
 const ctx=c.getContext('2d')
 ctx.fillStyle='#726b61';ctx.fillRect(0,0,1024,1024)
 let seed=45
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<175000;i++){
 let x=rand()*1024,y=rand()*1024,r=.4+rand()**3*3.1
 ctx.fillStyle=['#a69b8a','#453f3a','#bcb7b0','#d3c9b8','#3a3835','#68645c','#8d887f'][i%7]
 ctx.beginPath();ctx.moveTo(x-r,y-r*.6);ctx.lineTo(x+r*.6,y-r);ctx.lineTo(x+r,y+r*.8);ctx.lineTo(x-r*.5,y+r);ctx.fill()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 const granite=mat(0xffffff,.48);granite.map=granite.bumpMap=map;granite.bumpScale=.0006
 function slab(x,y,z,w,h,d){
 const slab=box(x,y,z,w,h,d,granite),g=slab.geometry=slab.geometry.clone(),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++){
 const face=i>>2
 uv.setXY(i,uv.getX(i)*(face<2?d:w)/1.45+x,uv.getY(i)*(face===2||face===3?d:h)/1.45+z)
 }}
 for(const x of [23.8]){
 box(x,3.025,1.8,.14,6.05,6.3,white);block(x,1.8,.14,6.3)
 }
 // In the turned local frame the corridor is on the x=27 side.
 box(27,3.025,1.02,.14,6.05,4.74,white);block(27,1.02,.14,4.74)
 box(27,3.025,4.851,.14,6.05,.198,white);block(27,4.851,.14,.198)
 block(25.4,4.95,3.2,.15)
 box(25.4,3.025,-1.311,3.2,6.05,.178,white);block(25.4,-1.35,3.2,.14)
 box(25.4,6.1,1.8,3.2,.1,6.3,white)
 slab(25.4,1.48,-.575,3.2,.24,1.55)
 slab(25.4,1.653,-1.205,3.1,.106,.036)
 for(const x of [23.878,26.922])slab(x,1.653,-.5,.025,.106,1.4)
 // Curved handrail return at the newel, inset grit channels and worn edges.
 pipe([[25.319,2.52,-.12],[25.35,2.52,-.177],[25.45,2.52,-.177],[25.481,2.52,-.12]],.037,black)
 block(25.4,1.71,.14,3.18)
 pipe([[25.4,1.32,.16],[25.4,6.04,.16]],.064,enamel)
 const light=new T.MeshBasicMaterial({color:new T.Color(14,15,16)})
 function sconce(x,y,z,angle){
 const face=new T.Mesh(new T.SphereGeometry(.182,32,16),light);face.scale.z=.38;face.rotation.y=angle;face.position.set(x,y,z);group.add(face)
 }
 sconce(25.4,3.62,-1.199,0)
 for(let level=0;level<2;level++){
 const side=level?1:-1,Y=level*rise,X=25.4+side*.79
 slab(25.4,Y-.11,4.075,3.2,.22,1.75)
 slab(25.4-side*.8,Y+.056,4.867,1.56,.112,.035)
 slab(23.878,Y+.056,4.05,.025,.112,1.7)
 pipe([[25.4+side*.081,Y+.99,3.29],[25.4,Y+.99,3.21],[25.4-side*.164,Y+.97,3.21]],.037,black)
 for(let j=0;j<10;j++){
 const h=level?1.6+.16*(j+1):1.6-.16*j,z=.35+.3*j
 slab(X,h-.145,z,1.56,.29,.30)
 slab(25.4+side*1.516,h+.052,z,.031,.104,.3)
 slab(X,h-.021,z-.147*side,1.56,.042,.044)
 for(let k=0;k<3;k++)box(X,h+.002,z-side*(.12-.015*k),1.45,.004,.008,0x353330)
 if(j%2===0)pipe([[25.4+side*.081,h-.028,z],[25.4+side*.081,h+.917,z]],.02,enamel)
 }
 for(let x of [25.4+.081*side,25.4+1.414*side]){
 const height=z=>2.58+1.6*side*(z-.2)/3
 pipe([[x,2.52,-.12],[x,2.58,.12],[x,height(.31),.31],[x,height(3.12),3.12],[x,Y+1,3.32],[x,Y+1,3.53],[x,Y+.91,3.6]],.037,black)
 for(let j=0;j<4;j++){
 let z=.44+.86*j
 if(Math.abs(x-25.4)>1)pipe([[x,height(z),z],[x,height(z)-.085,z],[x+.123*side,height(z)-.1,z]],.014,metal)
 }
 }
 for(const h of [.33,.63])pipe([[25.4+.081*side,1.6+h,.2],[25.4+.081*side,Y+h,3.2]],.019,enamel)
 // Guard the opening beside the landing.
 for(let i=0;i<=10;i++)pipe([[25.4-side*(.03+i*.148),Y,3.21],[25.4-side*(.03+i*.148),Y+.97,3.21]],.018,enamel)
 pipe([[25.4,Y+.97,3.21],[25.4-side*1.52,Y+.97,3.21]],.036,black)
 const blank=24.63
 box(25.4,Y+1.5,4.95,3.2,3.01,.15,white)
 box(27,Y+2.67,4.07,.14,.89,1.36,white)
 for(const dir of [-1,1])box(27,Y+1.12,4.07+dir*.64,.19,2.24,.088,enamel)
 box(27,Y+2.195,4.07,.19,.092,1.32,enamel)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const p=canvas.getContext('2d');p.fillStyle='#6b6964';p.font='bold 442px Arial';p.textAlign='center';p.fillText(String(level+1),256,411)
 const num=new T.Mesh(new T.PlaneGeometry(1.16,1.16),new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas),alphaTest:.4}))
 num.rotation.y=Math.PI;num.position.set(blank,Y+1.43,4.868);group.add(num)
 sconce(blank,Y+2.21,4.857,0)
 }
 box(25.4,3.08,4.95,3.2,.25,.16,white)
}
