import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {planter} from './plant.js'

export function kitchen(upper){
  galley(upper(6.42,-17.09,-Math.PI/2))
  breakArea(upper())
}
function galley({T,box,mat,group,block}){
  const silver=mat(0xb8bdba,.27), graphite=mat(0x28282a,.27), china=mat(0xfffaf0,.3)
  silver.metalness=.32
  const pine=mat(0xf4f3ec,.44), oak=mat(0xc39560),tile=mat(0xece9df,.25)
  const rounded=new RoundedBoxGeometry(1,1,1,1,.083)
  function soft(...args){const o=box(...args);o.geometry=rounded;return o}
  function add(g,m,x,y,z){
    const o=new T.Mesh(g,m)
    o.position.set(x,y,z);group.add(o);return o
  }
  function cyl(x,y,z,r,h,m,r2=r){return add(new T.CylinderGeometry(r,r2,h,20),m,x,y,z)}
  function tube(points,r,m){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    return add(new T.TubeGeometry(path,24,r,8),m,0,0,0)
  }
  function mug(x,y,z,m){
    cyl(x,y+.046,z,.044,.092,m,.036)
    cyl(x,y+.092,z,.039,.002,mat(0x4a2d1f))
    add(new T.TorusGeometry(.026,.006,8,18),m,x+.042,y+.049,z)
  }
  function label(x,y,z,w,h,draw,face=-1){
    const c=document.createElement('canvas');c.width=512;c.height=640
    draw(c.getContext('2d'))
    const m=mat(0xffffff,.5)
    m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4
    add(new T.PlaneGeometry(w,h),m,x,y,z).rotation.y=face*Math.PI/2
    return m
  }

  // Galley along the recess wall, including the recessed toe kick and tile joints.
  block(13.779,-5.58,.68,3.64)
  box(13.819,.068,-5.58,.51,.136,3.55,graphite)
  box(13.802,.486,-5.58,.548,.72,3.6,0x514f48)
  box(13.79,.874,-5.58,.672,.055,3.635,0x92877a)
  box(14.082,1.31,-5.58,.051,.83,3.6,0xa39e94)
  for(let i=0;i<18;i++)for(let j=0;j<7;j++)
    box(14.046,.956+j*.11,-7.28+i*.2,.024,.106,.196,tile)
  function door(x,y,z,h,offset){
    box(x,y,z,.041,h,.594,pine)
    box(x-.058,y+offset,z,.019,.018,.28,silver)
    for(let d of [-.109,.109])box(x-.035,y+offset,z+d,.047,.015,.017,silver)
  }
  for(let i=0;i<6;i++){
    const z=-7.08+i*.6
    if(i===2){
      soft(13.5,.481,z,.06,.697,.596,silver)
      box(13.467,.765,z,.01,.091,.55,graphite)
      box(13.454,.765,z,.024,.018,.235,silver)
    }else if(i===0)for(let k=0;k<3;k++)door(13.501,.243+k*.234,z,.227,.049)
    else door(13.501,.484,z,.703,.256)
    if(i<3){
      box(13.924,1.997,z,.339,.768,.599,oak)
      door(13.741,1.997,z,.76,-.287)
    }
  }
  const lamp=mat(0xfff1de);lamp.emissive.setRGB(1.7,1.48,1.12)
  box(13.82,1.605,-6.18,.065,.016,2.31,lamp)
  // Sink lip, strainer and arched mixer.
  soft(13.733,.904,-6.48,.462,.02,.536,silver)
  soft(13.733,.915,-6.48,.413,.006,.492,mat(0x727978,.22))
  cyl(13.795,.918,-6.48,.045,.005,graphite)
  cyl(13.795,.922,-6.48,.035,.005,silver)
  tube([[13.984,.89,-6.48],[13.984,1.161,-6.48],[13.957,1.228,-6.48],[13.84,1.234,-6.48],[13.811,1.142,-6.48]],.014,silver)
  cyl(13.984,.969,-6.48,.029,.133,silver)
  box(13.983,1.037,-6.432,.027,.014,.108,silver)
  cyl(13.95,1,-6.93,.041,.19,mat(0x347771))
  cyl(13.95,1.12,-6.93,.012,.056,china)
  box(13.928,1.15,-6.93,.075,.013,.021,china)
  box(14.135,2.31,-5.82,.044,1.08,3.12,0x92a494)
  // Espresso machine beside the sink.
  // Bean-to-cup machine. Leave a real opening beneath the paired nozzles.
  const cz=-4.436
  soft(13.87,1.327,cz,.281,.85,.568,graphite)
  for(const d of [-.249,.249])soft(13.726,1.324,cz+d,.5,.844,.062,silver)
  soft(13.592,1.53,cz,.251,.439,.505,graphite)
  soft(13.591,.945,cz,.292,.082,.498,graphite)
  for(let i=0;i<16;i++)box(13.586,.99,cz-.208+i*.028,.235,.011,.019,silver)
  soft(13.593,1.298,cz,.136,.083,.194,silver)
  for(const d of [-.036,.036])cyl(13.566,1.235,cz+d,.015,.064,graphite)
  mug(13.566,.996,cz,china)
  soft(13.804,1.8,cz,.312,.13,.43,mat(0x47372c,.18))
  soft(13.804,1.867,cz,.329,.022,.447,graphite)
  label(13.464,1.536,cz,.256,.32,c=>{
    c.fillStyle='#192425';c.fillRect(0,0,512,640)
    c.fillStyle='#edc998';c.textAlign='center';c.font='bold 34px sans-serif';c.fillText('Kies je koffie',256,79)
    for(let i=0;i<6;i++){
      const x=136+i%2*240,y=151+Math.floor(i/2)*164
      c.fillStyle='#354243';c.fillRect(x-106,y-31,212,142)
      c.fillStyle='#faf1df';c.fillRect(x-35,y,70,44)
      c.strokeStyle='#faf1df';c.lineWidth=7;c.beginPath();c.arc(x+37,y+18,15,-1.7,1.7);c.stroke()
      c.font='23px sans-serif';c.fillText(['Espresso','Koffie','Cappuccino','Latte','Thee','Heet water'][i],x,y+86)
    }
  }).emissive.setRGB(.051,.061,.061)
  for(let i=0;i<3;i++)for(let j=0;j<6-i;j++)cyl(13.68,.955+j*.018,-4.895-i*.097,.044,.106,china,.031)
}

function breakArea({T,box,mat,group,block}){
 const dark=mat(0x242328),metal=mat(0x959694,.28),oak=mat(0xd0a16c,.45),white=mat(0xf6f5f0)
 metal.metalness=.45
 const soft=new RoundedBoxGeometry(1,1,1,2,.1)
 function round(...args){const o=box(...args);o.geometry=soft;return o}
 function cyl(x,y,z,r,h,m,r2=r,n=20){
  const o=new T.Mesh(new T.CylinderGeometry(r,r2,h,n),m)
  o.position.set(x,y,z);group.add(o);return o
 }
 function plant(x,y,z,r){
  cyl(x,y+r*.73,z,r,r*1.46,white,r*.74)
  cyl(x,y+r*1.46,z,r*.92,.012,dark)
  for(let j=0;j<20;j++){
   const a=j*2.4,s=r*(.45+j%4*.19)
   const leaf=new T.Mesh(new T.SphereGeometry(1,7,5),mat([0x456331,0x72874a,0x294831][j%3]))
   leaf.scale.set(r*.32,s,r*.19)
   leaf.rotation.set(Math.sin(a),a*.15,Math.cos(a))
   leaf.position.set(x-s*.69*Math.cos(a),y+1.52*r+s*.8,z+s*.69*Math.sin(a))
   group.add(leaf)
  }
 }
 // Long oak table parallel to the window and four slatted pendant shades.
 const tx=11.39,tz=-5.85
 box(tx,.758,tz,3.83,.078,1.28,oak)
 block(tx,tz,3.83,1.28)
 for(const x of [9.94,12.84]){
  for(const s of [-1,1])box(x,.36,tz+s*.484,.085,.72,.066,dark)
  box(x,.043,tz,.085,.066,1.035,dark)
 }
 const bulb=new T.MeshBasicMaterial({color:new T.Color(11,7,3)})
 for(let i=0;i<4;i++){
  const x=tx+(i-1.5)*.864,y=2.045+.085*Math.cos(i*4)
  const shade=mat([0xbdc74e,0xd64638,0xc55890,0xe29b29][i])
  shade.emissive.copy(shade.color).multiplyScalar(.58)
  cyl(x,(2.85+y)/2,tz,.004,2.85-y,dark)
  cyl(x,y+.037,tz,.036,.087,dark)
  cyl(x,y-.13,tz,.061,.16,bulb)
  for(let j=0;j<28;j++){
   const a=j*Math.PI/14
   const rib=box(x+.135*Math.sin(a),y-.143,tz+.135*Math.cos(a),.019,.331,.014,shade)
   rib.rotation.set(-.53,a,0,'YXZ')
  }
  for(const s of [-1,1]){
   const z=tz+s*(.838+.048*Math.sin(3*i+s))
   round(x,.45,z,.465,.064,.43,dark)
   round(x,.693,z+s*.204,.47,.282,.043,dark).rotation.x=.132*s
   block(x,z,.453,.45)
   for(const a of [-1,1]){
    for(const b of [-1,1])cyl(x+a*.188,.221,z+b*.171,.012,.445,metal).rotation.x=-b*.088
    cyl(x+a*.19,.518,z+s*.186,.012,.223,metal)
   }
  }
  if(i===1||i===3)plant(x,.798,tz,.104)
  else{
   cyl(x,.85,tz+.21,.044,.104,white,.035)
   cyl(x,.903,tz+.21,.038,.003,mat(0x492c1b))
   cyl(x+.12,.808,tz-.26,.133,.019,white)
  }
 }
 for(let i=0;i<3;i++)box(12.17,.805+i*.009,-5.59,.22,.009,.29,[0xdd8938,0xeec69e,0xd3572d][i]).rotation.y=i*.31
 // High ledge and planning calendar across the west wall.
 box(8.13,1.058,-5.54,.48,.055,3.64,oak)
 block(8.13,-5.54,.48,3.64)
 for(const z of [-7.17,-3.91])box(8.13,.525,z,.38,1.05,.05,dark)
 for(let i=0;i<6;i++)plant(8.12,1.09,-6.94+i*.55,.125+i%3*.031)
 box(7.891,1.775,-5.54,.034,1.26,3.31,white)
 for(let j=0;j<6;j++){
  box(7.911,2.25-j*.116,-5.5,.008,.107,2.13,[0x368589,0x84a4c7,0xb7bd47,0xdbc354,0x86afa9,0xc8d7de][j])
  for(let i=0;i<18;i++)box(7.918,2.25-j*.116,-6.5+.116*i,.008,.01,.078*Math.abs(Math.sin(i*8+j)),dark)
 }
 planter({group,mat,block},8.79,-7.12)
 // Tall coffee dispenser at the entrance.
 const x=10.51,z=-2.185
 block(x,z,.69,.76)
 box(x,.421,z,.65,.84,.74,oak)
 box(x-.321,.45,z,.034,.76,.705,dark)
 round(x,1.296,z,.65,.98,.69,dark)
 box(x-.337,1.16,z,.04,.353,.557,0x494848)
 round(x-.393,1.524,z,.148,.42,.689,dark)
 const display=mat(0x54645d,.22)
 display.emissive.setRGB(.25,.33,.31)
 box(x-.471,1.524,z,.01,.263,.408,display)
 for(let i=0;i<6;i++)box(x-.48,1.57-.108*(i%2),z-.131+.132*(i>>1),.01,.073,.099,white)
 box(x-.422,.929,z,.245,.044,.61,dark)
 for(let i=0;i<12;i++)box(x-.433,.955,z-.265+i*.048,.177,.008,.016,metal)
 cyl(x-.431,1.293,z,.034,.096,metal)
 cyl(x-.43,1.01,z,.046,.1,white,.034)
}
