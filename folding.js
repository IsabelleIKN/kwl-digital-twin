import * as T from 'three'

// The suspension pins are at the centre of each leaf, directly under the
// existing ceiling track. Alternate leaves share an outward hinge axis.
export function foldingWall(upper,material){
 const X=20.45,N=14,north=7.342,south=15.42,L=(south-north)/N
 const folded=Math.acos(.112/L),radius=.042
 const body=material(0xdcdad1),aluminium=material(0x999995),seal=material(0x454441)
 const inset=material(0xc9c7bc),black=material(0x262724)
 aluminium.roughness=.34
 const cube=new T.BoxGeometry()
 const root=new T.Group()
 root.name='W205 / W206'
 upper.add(root)
 function box(x,y,z,w,h,d,m){
  const b=new T.Mesh(cube,m)
  b.position.set(x,y,z);b.scale.set(w,h,d)
  b.castShadow=b.receiveShadow=true
  root.add(b);return b
 }
 const lamp=material(0x7fdb9e)
 for(const z of [7.236,15.46]){
  box(X,1.375,z,.144,2.75,z<south?.212:.08,aluminium)
  box(X,1.37,z,.151,2.718,z<south?.186:.059,body)
 }
 for(const s of [-1,1]){
  const z=7.286
  box(X+s*.081,1.16,z,.024,.153,.104,inset)
  box(X+s*.095,1.16,z,.009,.132,.086,black)
  box(X+s*.102,1.152,z,.01,.081,.063,aluminium)
  box(X+s*.109,1.151,z,.006,.003,.055,seal)
  box(X+s*.102,1.212,z,.007,.008,.042,lamp)
 }
 // Each material has one instanced batch shared by the entire moving stack.
 const batches=new Map(),tmp=new T.Object3D()
 function part(i,x,y,z,w,h,d,m){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix()
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push({i,local:tmp.matrix.clone()})
 }
 for(let i=0;i<N;i++){
  part(i,0,1.379,0,.065,2.643,L-.077,body)
  for(const s of [-1,1]){
   part(i,0,1.378,s*(L/2-.043),.069,2.653,.019,aluminium)
   part(i,0,1.378,s*(L/2-.023),.055,2.65,.022,seal)
   part(i,0,1.379+1.311*s,0,.072,.037,L-.067,inset)
   part(i,0,1.379+1.343*s,0,.062,.032,L-.074,seal)
   if(i===N-1){
    part(i,s*.035,1.084,-.139,.009,.261,.063,seal)
    part(i,s*.047,1.084,-.139,.014,.206,.014,aluminium)
    for(const dy of [-.094,.094])part(i,s*.04,1.084+dy,-.139,.018,.016,.028,aluminium)
   }
  }
  part(i,0,2.734,0,.034,.064,.045,aluminium)
  part(i,0,1.379,-L/2,.048,2.686,.048,seal)
  for(const y of [.264,1.377,2.49])part(i,0,y,-L/2,.051,.131,.051,aluminium)
 }
 for(const [m,instances] of batches){
  const b=new T.InstancedMesh(cube,m,instances.length)
  b.instanceMatrix.setUsage(T.DynamicDrawUsage)
  b.receiveShadow=true
  b.boundingSphere=new T.Sphere(new T.Vector3(X,1.37,11.38),4.6)
  root.add(b);instances.batch=b
 }
 const transforms=Array.from({length:N},()=>new T.Matrix4())
 const world=new T.Matrix4()
 let angle=folded,closed=false,paused=false
 function pose(){
  const dz=L*Math.cos(angle)
  for(let i=0;i<N;i++){
   transforms[i].makeRotationY(i%2?-angle:angle)
   transforms[i].setPosition(X,0,south-(i+.5)*dz)
  }
  for(const list of batches.values()){
   list.forEach(({i,local},k)=>list.batch.setMatrixAt(k,world.multiplyMatrices(transforms[i],local)))
   list.batch.instanceMatrix.needsUpdate=true
  }
  lamp.emissive.setHex(paused?0xff6309:closed?0xb73716:0x28cf65)
 }
 function distance(x,z,a){
  const dx=x-X,c=Math.cos(a),s=Math.sin(a)
  let d=Infinity
  for(let i=0;i<N;i++){
   const dz=z-south+(i+.5)*L*c,t=i%2?-s:s
   const u=dx*c-dz*t,v=Math.max(0,Math.abs(dx*t+dz*c)-L/2)
   d=Math.min(d,u*u+v*v)
  }
  return Math.sqrt(d)
 }
 function blocked(x,z,r=.21){
  if(Math.abs(x-X)>.36+r||z<north-r-.22||z>south+r+.1)return false
  if(Math.abs(x-X)<.105+r&&(z<north+r||z>south-r))return true
  return distance(x,z,angle)<r+radius
 }
 function update(dt,occupants=[]){
  const goal=closed?0:folded
  if(angle===goal)return
  const wasPaused=paused,start=angle
  paused=false
  // Small angular increments also cover a stalled frame without tunnelling.
  for(let remaining=Math.min(dt*.29,Math.abs(goal-angle));remaining>1e-10;){
   const step=Math.min(remaining,.0028)
   const next=step>=Math.abs(goal-angle)-1e-10?goal:angle+Math.sign(goal-angle)*step
   if(occupants.some(({x,z})=>{
    if(Math.abs(x-X)>.7||z<7||z>15.8)return false
    const d=distance(x,z,next)
    return d<.31&&d<distance(x,z,angle)-1e-9
   })){paused=true;break}
   angle=next;remaining-=step
  }
  if(start!==angle||paused!==wasPaused)pose()
 }
 pose()
 return {
  toggle(){closed=!closed;paused=false;pose()},
  update,blocked,
  get closed(){return closed},
  get moving(){return !paused&&angle!==(closed?0:folded)},
  get paused(){return paused}
 }
}
