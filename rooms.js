import {planter} from './plant.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const pad=new RoundedBoxGeometry(1,1,1,1,.142)
// Contour the backrest around the spine, and cup the seat slightly at the sides.
function cushion(back){
  const g=new RoundedBoxGeometry(1,1,1,2,.19)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
    if(back)pos.setXYZ(i,x-z*z*2.35+.15*Math.sin(6*y),y,z*(1-.37*y*y))
    else pos.setXYZ(i,x,y+.48*z*z-.11*Math.cos(4*x),z*(1-.12*x))
  }
  g.computeVertexNormals()
  return g
}
const lumbar=cushion(true),bucket=cushion(false)
const top=new RoundedBoxGeometry(1,1,1,1,.016)
const wheelCache=new Map()
export function furnish({T,box,mat,group,block},lab=false,storage=true) {
  let seed=lab?9:67
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const iron=mat(0x858688,.34), charcoal=mat(0x242529,.42), white=mat(0xece9df), wood=mat(0xc69b69)
  const blue=mat(0x343977,.35), seat=lab?charcoal:blue, steel=lab?white:iron
  const colors=[0xc3b89e,0x354875,0xae5736,0xedece7,0x707975,0xd39844,0x28272a]
  const color=()=>colors[Math.floor(rand()*colors.length)]
  function mesh(geo,m,x,y,z){
    let o=new T.Mesh(geo,m); o.position.set(x,y,z); group.add(o);return o
  }
  function paint(w,h,draw){
    const c=document.createElement('canvas'); c.width=w;c.height=h
    draw(c.getContext('2d'))
    const texture=new T.CanvasTexture(c); texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
    return texture
  }
  let grainSeed=4321
  const grain=()=> (grainSeed=grainSeed*16807%2147483647)/2147483647
  function finish(base,draw){
    const material=base.clone()
    material.map=paint(512,512,draw)
    return material
  }
  const upholstery=finish(lab?mat(0x47474b,.92):blue,c=>{
    c.fillStyle=lab?'#b9b9ba':'#fafafa'; c.fillRect(0,0,512,512)
    for(let i=0;i<512;i+=3){
      c.fillStyle='rgba(20,18,11,.17)';c.fillRect(0,i,512,1)
      c.fillStyle='rgba(255,255,255,.3)';c.fillRect(i,0,1,512)
    }
    for(let i=0;i<19000;i++){
      c.fillStyle=grain()<.52?'#ffffff47':'#19151436'
      c.fillRect(grain()*512,grain()*512,grain()*5,1.3)
    }
  })
  const laminate=finish(lab?white:wood,c=>{
    c.fillStyle='#fffcfb'; c.fillRect(0,0,512,512)
    for(let i=0;i<2600;i++){
      c.fillStyle='rgba(71,46,16,'+grain()*(lab?.027:.115)+')'
      c.fillRect(grain()*512,grain()*512,grain()*211,grain()*1.55)
    }
    for(let i=0;i<190;i++){
      const x=grain()*512,y=grain()*512
      c.strokeStyle='rgba(61,56,41,'+grain()*.21+')'
      c.beginPath();c.moveTo(x,y);c.lineTo(x+grain()*21,y+grain()*11-5);c.stroke()
    }
    c.strokeStyle='#72482f22';c.lineWidth=1.6;c.beginPath();c.arc(396,110,15,0,4.7);c.stroke()
    for(let i=0;i<4;i++){
      for(let j=0;j<90;j++){c.fillStyle='#3f322130';c.fillRect(grain()*512,0,grain()*7,grain()*2.6)}
      c.translate(512,0);c.rotate(Math.PI/2)
    }
  })
  const keys=finish(white,c=>{
    c.fillStyle='#141416';c.fillRect(0,0,512,512)
    c.font='18px monospace'
    for(let i=0;i<5;i++)for(let j=0;j<18;j++){
      if(i===4&&j>3&&j<9)continue
      c.fillStyle='#313134';c.fillRect(j*28+6,i*99+10,i===4&&j===3?164:25,85)
      c.fillStyle='#c7c7c8';c.fillText(('1234567890QWERTYUIOPASDFGHJKLZXCVBNM')[(i*18+j)%36],j*28+9,i*99+39)
    }
  })
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(9,4,0,.49)');g.addColorStop(.6,'rgba(9,4,0,.2)');g.addColorStop(1,'rgba(9,4,0,0)')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })})
  function shadow(x,z,w,d,y=.009){
    mesh(new T.PlaneGeometry(w,d),shade,x,y,z).rotation.x=-Math.PI/2
  }
  function panel(x,y,z,width,height,map,dir=1){
    const m=mat(0xffffff,.53).clone();m.map=map
    mesh(new T.PlaneGeometry(width,height),m,x,y,z).rotation.y=dir*Math.PI/2
  }
  const board=paint(1600,640,c=>{
    c.fillStyle='#eff1ec';c.fillRect(0,0,1600,640)
    c.translate(100,110); c.rotate(-.015)
    function ink(text,x,y,size=31,col='#364b74'){
      c.font='italic '+size+'px cursive'; c.fillStyle=col;c.fillText(text,x,y)
    }
    function line(x,y,a,b,col='#364b74'){
      c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
    }
    ink('Project   03   /   Visuele identiteit',0,0,46)
    line(0,15,670,18)
    ;['1.    Onderzoek','2.    Concept & schetsen','3.    Prototype','4.    Presenteren'].forEach((t,i)=>ink(t,10,110+77*i,36))
    ink('Vrijdag    14.00',60,442,41,'#a93228'); line(54,455,350,450,'#a93228')
    for(let i=0;i<3;i++){
      const x=630+i*275
      c.strokeStyle='#364b74';c.strokeRect(x,88,228,306)
      c.strokeRect(x+14,105,200,25)
      c.strokeRect(x+14,145,200,113)
      line(x+14,145,x+214,258);line(x+14,258,x+214,145)
      for(let j=0;j<5;j++)line(x+14,277+j*15,x+100+rand()*105,277+j*15)
    }
    ink('A',728,65);ink('B',1002,65);ink('C',1278,65)
    c.beginPath();c.ellipse(1018,56,42,33,.2,0,Math.PI*2);c.strokeStyle='#a93228';c.stroke()
  })
  const boardStart=group.children.length
  box(-4.35,1.58,-.38,.074,1.37,3.37,iron)
  panel(-4.311,1.58,-.38,3.32,1.32,board)
  box(-4.28,.9,-.38,.13,.025,3.34,iron)
  for(let i=0;i<3;i++){
    box(-4.265,.926,.25*i,.026,.026,.14,white)
    box(-4.265,.926,.25*i+.07,.027,.027,.035,[0xd53031,blue,charcoal][i])
  }
  const clock=paint(256,256,c=>{
    c.fillStyle='#232424';c.fillRect(0,0,256,256);c.translate(128,128)
    c.fillStyle='white'
    for(let i=0;i<60;i++){c.fillRect(-2,99,4,i%5?7:19);c.rotate(Math.PI/30)}
    c.rotate(.93);c.fillRect(-3,-102,6,112);c.rotate(-1.9);c.fillRect(-5,-70,10,81)
    c.rotate(3.47);c.fillStyle='#eb5545';c.fillRect(-1,-114,2,130)
  })
  mesh(new T.CylinderGeometry(.168,.168,.06,40),charcoal,-4.33,2.25,1.86).rotation.z=Math.PI/2
  let dial=mat(0xffffff).clone();dial.map=clock
  mesh(new T.CircleGeometry(.159,40),dial,-4.298,2.25,1.86).rotation.y=Math.PI/2
  for(const item of group.children.slice(boardStart))item.position.x+=group.userData.boardOffset??0
  function drape(x,z,a){
    const plaid=finish(mat(0xeee7d2,.96),c=>{
      c.fillStyle='#beac97';c.fillRect(0,0,512,512)
      for(let d=0;d<2;d++){
        for(let i=0;i<512;i+=104){
          c.fillStyle='#251f22be';c.fillRect(i,0,47,512)
          c.fillStyle='#cc502d9f';c.fillRect(i+54,0,8,512)
          c.fillStyle='#faf8e058';c.fillRect(i+13,0,7,512)
          c.fillStyle='#241f22ad';c.fillRect(i+75,0,3,512)
        }
        c.translate(512,0);c.rotate(Math.PI/2)
      }
    })
    plaid.side=T.DoubleSide
    const cloth=new T.PlaneGeometry(1,1,24,28)
    const p=cloth.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)*2,t=p.getY(i)*2
      const r=Math.abs(t), v=u*(.24+.041*r)
      const outer=t>0
      const fold=.018*Math.sin(14*u+1.6*t)+.009*Math.sin(26*u+t)
      const y=1.029-r*(outer?.52:.32)+r*(.028*Math.sin(7*u)-.179*u*u)
      const spread=Math.sqrt(Math.min(1,r*7))
      const dx=outer?.097:-.11
      p.setXYZ(i,.257+spread*(dx+fold)-.035*u*u-.048*r,y,v+fold*r*.51)
    }
    cloth.computeVertexNormals()
    mesh(cloth,plaid,x,0,z).rotation.y=a
  }
  function chair(x,z,dir=1){
    const a=(rand()-.5)*(lab?.95:.36)
    function part(u,y,v,w,h,d,m){
      let b=box(x+dir*(u*Math.cos(a)+v*Math.sin(a)),y,z+dir*(v*Math.cos(a)-u*Math.sin(a)),w,h,d,m)
      b.rotation.y=a; return b
    }
    function round(u,y,v,w,h,d,m){
      const o=part(u,y,v,w,h,d,m);o.geometry=pad;return o
    }
    const turn=a+(dir<0?Math.PI:0)
    const cushion=part(0,.448,0,.43,lab?.088:.051,.43,upholstery)
    cushion.geometry=bucket;cushion.rotation.y=turn
    const back=part(.214,.749,0,lab?.079:.054,lab?.485:.239,.428,upholstery)
    back.geometry=lumbar;back.rotation.order='YXZ';back.rotation.y=turn;back.rotation.z=-.143
    if(lab){
      function cylinder(u,y,v,r,h,m){
        const id=r+'-'+h
        if(!wheelCache.has(id))wheelCache.set(id,new T.CylinderGeometry(r,r,h,10))
        const b=part(u,y,v,1,1,1,m)
        b.geometry=wheelCache.get(id)
        return b
      }
      round(.022,.38,0,.268,.069,.235,charcoal)
      cylinder(0,.191,0,.042,.206,charcoal)
      cylinder(0,.308,0,.023,.121,iron)
      round(.211,.484,0,.042,.24,.082,charcoal).rotation.z=-dir*.23
      round(.258,.641,0,.036,.145,.12,charcoal).rotation.z=-dir*.19
      for(const side of [-1,1]){
        round(.049,.393,.18*side,.066,.029,.147,charcoal)
        round(.05,.488,.241*side,.067,.21,.03,charcoal)
        round(.05,.587,.241*side,.047,.097,.022,iron)
        round(-.008,.635,.241*side,.237,.037,.064,charcoal)
      }
      for(let i=0;i<5;i++){
        const angle=i*Math.PI*.4,u=Math.cos(angle),v=Math.sin(angle)
        const leg=part(.137*u,.102,.137*v,.279,.032,.034,charcoal)
        leg.rotation.order='YXZ';leg.rotation.y=turn-angle;leg.rotation.z=-.193
        cylinder(.264*u,.064,.264*v,.022,.048,charcoal)
        const roller=cylinder(.264*u,.028,.264*v,.028,.042,charcoal)
        roller.rotation.order='YXZ';roller.rotation.y=turn-angle+.62;roller.rotation.x=Math.PI/2
      }
      if(dir===1&&x<-.65&&z>.1)drape(x,z,a)
    }else{
      for(let side of [-.187,.187]){
        part(.183,.376,side,.024,.705,.024,iron)
        part(-.172,.229,side,.024,.41,.024,iron)
        part(0,.398,side,.39,.033,.026,iron)
        for(let i of [-.172,.183])part(i,.021,side,.026,.042,.026,charcoal)
      }
    }
    shadow(x,z,.94,.85)
  }
  function desk(x,z,w,dir=1){
    box(x,.744,z,.748,.035,w,laminate).geometry=top
    box(x,.715,z,.735,.024,w-.01,lab?iron:charcoal)
    box(x,.66,z,.06,.085,w-.11,steel)
    for(let side of [-1,1]){
      let p=z+side*(w/2-.078)
      box(x,.219,p,.09,.345,.061,steel)
      box(x,.54,p,.079,.327,.053,steel)
      box(x,.386,p,.092,.012,.063,charcoal)
      box(x,.686,p,.57,.036,.058,steel)
      for(let dx of [-.045,.045])box(x+dx,.319,p,.004,.014,.014,iron)
      box(x,.046,p,.664,.042,.062,steel)
      for(let dx of [-.29,.29])box(x+dx,.015,p,.049,.03,.052,charcoal)
      shadow(x,p,1,.28)
    }
    shadow(x,z,1.7,w*1.52)
    block(x+dir*.195,z,1.15,w)
  }
  const darkGlass=mat(0x1e222b,.19)
  function monitor(x,z,dir=1){
    const part=(u,y,v,w,h,d,m=charcoal)=>box(x+dir*u,y,z+v,w,h,d,m)
    part(-.141,.776,0,.18,.022,.21)
    part(-.204,.913,0,.041,.301,.056)
    part(-.144,1.098,0,.046,.351,.598)
    part(-.12,1.105,0,.004,.307,.576,darkGlass)
    part(-.12,.94,.256,.004,.005,.009,0x8dbfdd)
    part(.139,.772,0,.141,.02,.395)
    for(let j=0;j<5;j++)part(.092+j*.024,.785,0,.019,.008,.38,0x424346)
    const keycaps=mesh(new T.PlaneGeometry(.397,.128),keys,x+dir*.14,.79,z)
    keycaps.rotation.order='YXZ';keycaps.rotation.x=-Math.PI/2;keycaps.rotation.y=-dir*Math.PI/2
    part(.16,.781,.287,.096,.037,.062).geometry=pad
    part(.148,.799,.287,.016,.005,.009,iron)
    shadow(x+dir*.14,z,.31,.565,.763)
    const cord=[[.123,.776,.287],[.021,.765,.237],[-.029,.766,.256],[-.1,.767,.315],[-.37,.766,.261],[-.407,.6,.293],[-.31,.33,.442]].map(([u,y,v])=>new T.Vector3(x+dir*u,y,z+v))
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cord),24,.003,4),charcoal,0,0,0)
    shadow(x-dir*.144,z,.42,.75,.764)
    const points=[[-.177,1,-.04],[-.263,.77,-.08],[-.4,.74,-.12],[-.421,.4,.025],[-.361,.215,.31],[0,.285,.44]].map(([u,y,v])=>new T.Vector3(x+dir*u,y,z+v))
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.005,5),charcoal,0,0,0)
    part(-.09,.255,.47,.42,.481,.187)
    part(.122,.363,.47,.006,.028,.157,0x111113)
  }
  for(let ix=0;ix<4;ix++)for(let iz=0;iz<(lab?2:3);iz++){
    let x=-1.52+1.53*ix,z=lab?-2.02+iz*2.33:-2.21+iz*2.15,w=lab?1.39:1.45
    desk(x,z,w)
    if(lab){
      monitor(x,z);chair(x+.525+rand()*.22,z+rand()*.12)
      const off=z+.502
      if(rand()<.7){
        for(let l=0;l<6;l++)box(x+.064,.765+l*.002,off,.29,.002,.205,l===0?color():white).rotation.y=(rand()-.5)*.24
        box(x+.062,.784,off,.128,.012,.014,color()).rotation.y=rand()*2
      }
      if(rand()<.4){
        const mug=mat(color())
        mesh(new T.CylinderGeometry(.047,.04,.113,24),mug,x-.2,.82,off)
        mesh(new T.CylinderGeometry(.04,.04,.003,24),charcoal,x-.2,.877,off)
        mesh(new T.TorusGeometry(.031,.007,8,16),mug,x-.153,.82,off)
      }
      for(let j=0;j<4;j++)box(x-.169,1.11+j*.008,z,.003,.003,.218,0x34363a)
      if(rand()<.47)box(x-.17,1.06,z+.19,.003,.037,.08,0x999894)
    }
    else for(let side of [-.358,.358])chair(x+.513+rand()*.18,z+side)
    if(rand()<.69){
      let p=z+(lab?-.48:.33)
      box(x,.78,p,.293,.035,.217,color()).rotation.y=.12
      box(x,.78,p,.29,.026,.218,white).rotation.y=.12
      box(x+.03,.806,p,.012,.013,.157,charcoal).rotation.y=-.24
    }
    if(rand()<.27){
      mesh(new T.CylinderGeometry(.048,.031,.118,15),white,x-.23,.82,z-.42)
      mesh(new T.CylinderGeometry(.05,.05,.014,15),charcoal,x-.23,.886,z-.42)
    }
  }
  desk(-3.001,-1.45,1.78,-1);chair(-3.6,-1.54,-1);monitor(-3.001,-1.45,-1)
  for(let i=0;i<9;i++)box(-3,.77+.017*i,-2,.34,.017,.25,i%2?white:color()).rotation.y=rand()*.22
  if(lab){
    planter({group,block,mat},-.67,2.95)
    shadow(-.67,2.95,1.38,1.22)
    // Wheeled storage cart at the end of the aisle
    block(2.36,2.035,.64,.61);shadow(2.36,2.035,1,1.2)
    box(2.36,.5,2.035,.58,.833,.57,white)
    for(const i of [-1,1])for(const j of [-1,1]){
      mesh(new T.CylinderGeometry(.055,.055,.034,12),charcoal,2.36+i*.224,.055,2.035+j*.21).rotation.z=1.57
    }
    box(2.36,.94,2.035,.62,.045,.61,white)
    box(2.37,1.125,2.04,.42,.338,.47,0xae9168)
    box(2.156,1.155,2.04,.009,.08,.134,white)
    box(2.37,1.297,2.04,.422,.009,.06,0xbca37e)
    for(const j of [-1,1])box(2.37,1.32,2.04+j*.216,.423,.009,.205,0xad9265).rotation.x=j*.26
    // Paper boxes and envelopes on the archive wall
    if(storage)for(let i=0;i<7;i++){
      let v=-2.44+i*.715,h=.12+.21*rand()
      box(4.09,2.108+h*.5,v,.39,h,.59,i%3?0xa38a68:0x787777)
      box(4.09,2.108+h,v,.405,.036,.61,i%3?0xb59f7e:0x898784)
      box(3.892,2.108+h*.49,v,.004,.061,.14,white)
    }
    const leaf=new T.SphereGeometry(1,5,4)
    const greens=[0x476039,0x74884a,0x344821].map(c=>mat(c))
    for(let x of [-3.32,-1.89,.38,2.55]){
      mesh(new T.CylinderGeometry(.108,.076,.172,16),white,x,.941,-3.46)
      mesh(new T.CylinderGeometry(.101,.101,.012,16),charcoal,x,1.025,-3.46)
      const height=.37+rand()*.28
      for(let i=0;i<31;i++){
        const az=i*2.4, tilt=rand()*1.34
        const axis=new T.Vector3(Math.cos(az)*Math.sin(tilt),Math.cos(tilt),Math.sin(az)*Math.sin(tilt))
        const length=Math.min(height*(.35+.65*rand()),axis.z<0?.1/-axis.z:1)
        const blade=mesh(leaf,greens[i%3],x,1.021,-3.46)
        blade.position.addScaledVector(axis,length*.48)
        blade.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
        blade.scale.set(.026+rand()*.036,length*.52,.009)
      }
    }
  }
  if(!storage)return
  // Recessed backs, open shelving and archive files
  for(let j=0;j<3;j++){
    const z=-2.13+j*1.79
    block(4.09,z,.5,1.77)
    shadow(4,z,1,2.6)
    box(4.302,1.056,z,.052,2.11,1.78,0xb0aaa2)
    for(let k of [-.872,0,.872]) box(4.09,1.056,z+k,.446,2.11,.03,white)
    for(let k=0;k<=5;k++){
      const y=.066+.405*k
      box(4.09,y,z,.45,.031,1.76,white)
      if(k===5)continue
      if(k<2){box(3.856,y+.202,z,.032,.398,1.736,white);box(3.822,y+.196,z,.047,.03,.275,iron);continue}
      for(let side of [-.84,.041]){
        let n=Math.floor(rand()*10)
        for(let i=0;i<n;i++){
          let h=.264+rand()*.085,v=z+side+.041+.08*i,x=4.068+rand()*.054
          box(x,y+h/2+.016,v,.303,h,.074,color())
          box(x-.153,y+.191,v,.005,.11,.053,white)
          box(x-.153,y+.07,v,.005,.023,.023,charcoal)
        }
        if(!n)box(4.082,y+.163,z+side+.39,.355,.286,.632,0xaf8b61)
      }
    }
  }
}
