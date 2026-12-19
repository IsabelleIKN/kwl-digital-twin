// Floor 2 only. Each itinerary begins in the hall; the last coordinate of
// each stop is the length of the break before resuming the circuit.
const routes=[
 [[3.65,-.69,0],[-8.75,-.4,2],[2.875,-3.12,4],[4.875,-.62,1]],
 [[-3.6,.12,0],[9.125,-3.63,3],[15.375,-3.875,3],[.125,2.4,3],[-5,.08,1.5]],
 [[14,-.65,0],[10.75,-.5,1.8],[19.5,8.5,2],[21.875,8.5,3],[15.5,-2.9,5]]
]
const step=.125, width=265, height=119, count=width*height
const X=i=>-10+(i%width)*step,Z=i=>-5+Math.floor(i/width)*step
const cell=(x,z)=>Math.round((z+5)/step)*width+Math.round((x+10)/step)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

export function pedestrians(clear,fittings){
 const grid=new Uint8Array(count)
 for(let i=width;i<count-width;i++){
  const x=X(i),z=Z(i)
  if(i%width && i%width<width-1 && clear(x,z,3.2,.31,true))grid[i]=1
 }
 const previous=new Int32Array(count),queue=new Int32Array(count)
 const people=routes.map((route,i)=>({
   x:route[0][0],z:route[0][1],heading:i===1?Math.PI/2:-Math.PI/2,
   speed:0,pace:[1.19,1.33,1.08][i],route,index:1,path:[],wait:0,retry:0,visits:0
 }))
 function plan(p,others){
  const [tx,tz]=p.route[p.index],start=cell(p.x,p.z),goal=cell(tx,tz)
  const open=grid.slice()
  for(const other of others){
   if(distance(other,p)>4)continue
   const center=cell(other.x,other.z),gap=Math.min(.67,distance(other,p)-.035)
   for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++){
    const j=center+dz*width+dx
    if(Math.hypot(X(j)-other.x,Z(j)-other.z)<gap)open[j]=0
   }
  }
  previous.fill(-1);previous[start]=start
  queue[0]=start
  let head=0,end=1
  while(head<end&&previous[goal]<0){
   const a=queue[head++]
   for(const b of [a-1,a+1,a-width,a+width]){
    if(open[b]&&previous[b]<0){queue[end++]=b;previous[b]=a}
   }
  }
  if(previous[goal]<0)return []
  // Collapse runs of grid cells into clear lines. Keep diagonal shortcuts
  // away from walls, especially where a door opens onto the narrow hall.
  const path=[]
  for(let i=goal;i!==start;i=previous[i])path.push(i)
  let a=start,points=[]
  for(let k=path.length-1;k>=0;){
   let last=k
   for(let j=k-1;j>=0;j--){
    const b=path[j],dx=X(b)-X(a),dz=Z(b)-Z(a)
    const n=Math.ceil(Math.hypot(dx,dz)/.055)
    let ok=true
    for(let s=1;s<=n;s++){
     if(!open[cell(X(a)+dx*s/n,Z(a)+dz*s/n)]){ok=false;break}
    }
    if(!ok)break
    last=j
   }
   a=path[last];points.push({x:X(a),z:Z(a)});k=last-1
  }
  return points
 }
 let split=false
 function update(dt,player){
  const closing=fittings&&(fittings.wall.closed||fittings.wall.moving||fittings.wall.paused)
  if(fittings&&split!==closing){
   split=closing
   for(let i=0;i<count;i++){
    const x=X(i),z=Z(i)
    if(Math.abs(x-20.45)<1&&z>6.70)grid[i]=+clear(x,z,3.2,.31,true)
   }
   for(const p of people){p.path=[];p.retry=0;p.stalled=0}
  }
  for(const p of people){
   const others=people.filter(o=>o!==p)
   if(player&&player.base>2.65)others.push(player)
   p.wait=Math.max(0,p.wait-dt);p.retry-=dt
   while(p.path.length&&distance(p,p.path[0])<.075)p.path.shift()
   const [tx,tz,rest]=p.route[p.index]
   if(!p.wait&&Math.hypot(tx-p.x,tz-p.z)<.11){
    p.index=(p.index+1)%p.route.length
    if(!p.index)p.index=1
    p.wait=rest;p.path=[];p.visits++;p.stalled=0
   }
   // An actor already between the rooms must clear the track before the
   // split navigation grid can provide a route out through the hallway.
   if(split&&Math.abs(p.x-20.45)<.79&&p.z>7.45){
    const side=p.x===20.45?Math.sign(tx-20.45):Math.sign(p.x-20.45)
    p.path=[{x:20.45+side*.96,z:p.z}]
    p.wait=0
   }
   if(!p.wait&&!p.path.length&&p.retry<=0){
    p.path=plan(p,others);p.retry=.34
    // A visitor can occupy a destination indefinitely. Skip a blocked stop.
    p.stalled=(p.stalled||0)+1
    if(p.stalled>13){
     p.index=p.index%(p.route.length-1)+1;p.stalled=0;p.path=[]
    }
   }
   if(p.path.length&&fittings?.requestPassage(p)){
    p.speed=0
    continue
   }
   const target=p.path[0]
   let desired=0
   if(target){
    const angle=Math.atan2(target.x-p.x,target.z-p.z)-p.heading
    const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
    p.heading+=Math.max(-4*dt,Math.min(4*dt,turn))
    desired=p.pace*Math.min(1,Math.hypot(tx-p.x,tz-p.z)*2.1)*Math.max(0,Math.cos(turn))
   }
   p.speed+=(desired-p.speed)*(1-Math.exp(-dt*9))
   if(!target)continue
   const remaining=distance(target,p)
   const ux=(target.x-p.x)/remaining,uz=(target.z-p.z)/remaining
   const blocked=others.some(o=>{
    const dx=o.x-p.x,dz=o.z-p.z
    const ahead=Math.min(remaining,.3,dx*ux+dz*uz)
    return ahead>0&&Math.hypot(dx-ahead*ux,dz-ahead*uz)<.52
   })
   const x=p.x+ux*p.speed*dt,z=p.z+uz*p.speed*dt
   if(blocked||!clear(x,z,3.2,.26)){
    p.path=[];p.speed=0
   }else{p.x=x;p.z=z}
  }
 }
 return {people,update}
}
