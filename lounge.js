import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// Student lounge. Photo details rectified from the vertical garden and corkboard.
export function lounge({T,box,mat,group,block}) {
  const tau=Math.PI*2, V=T.Vector3, dark=mat(0x282728,.45), ink=mat(0x343747),
    wood=mat(0xbf9464), edge=mat(0xd6b588), steel=mat(0x979498,.3),
    white=mat(0xf8f5ed), blue=mat(0x44488c), blush=mat(0xe4c6bf), sage=mat(0xc8ceb9)
  function add(g,m,x=0,y=0,z=0,parent=group){
    const o=new T.Mesh(g,m)
    parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true
    return o
  }
  function disk(x,y,z,r,h,m,parent=group){
    return add(new T.CylinderGeometry(r,r,h,40),m,x,y,z,parent)
  }
  function pipe(a,b,r,m,parent=group){
    const p=new V(...a), q=new V(...b),v=q.clone().sub(p)
    const o=add(new T.CylinderGeometry(r,r,v.length(),8),m,0,0,0,parent)
    o.position.lerpVectors(p,q,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
  }
  function torus(x,y,z,r,w,m){
    add(new T.TorusGeometry(r,w,8,40),m,x,y,z).rotation.x=Math.PI/2
  }
  function fabric(x,y,z,w,h,d,m,parent=group){
    const o=add(new T.SphereGeometry(1,28,16),m,x,y,z,parent)
    o.scale.set(w,h,d);return o
  }
  function canvas(w,h,paint) {
    const c=document.createElement('canvas');c.width=w;c.height=h
    paint(c.getContext('2d'),w,h)
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
    return t
  }
  const shade= new T.MeshBasicMaterial({transparent:true,opacity:.54,depthWrite:false,map:canvas(128,128,c=>{
    let g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#1c130e');g.addColorStop(.55,'rgba(28,19,14,.62)');g.addColorStop(1,'rgba(28,19,14,0)')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })})
  function shadow(x,z,w,d){
    const o=add(new T.PlaneGeometry(w,d),shade,x,.005,z)
    o.rotation.x=-Math.PI/2;o.castShadow=false
  }
  function photo(name){
    let t=new T.TextureLoader().load('./'+name+'.jpg')
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
    return new T.MeshStandardMaterial({map:t})
  }
  const leaves=photo('foliage')
  leaves.map.wrapS=T.MirroredRepeatWrapping;leaves.map.repeat.x=3.13
  leaves.color.multiplyScalar(1.45);leaves.bumpMap=leaves.map; leaves.bumpScale=.035
  box(-4.33,1.43,1.04,.18,2.77,3.86,mat(0x233015))
  block(-4.33,1.04,.35,3.86)
  const garden=new T.PlaneGeometry(3.86,2.76,160,100)
  let seed=762
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  // Linen slubs, lacquer scratches and wood fibres at different scales.
  function finish(type){
    const t=canvas(512,512,(c,w,h)=>{
      const pixels=c.createImageData(w,h)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const warp=y+3*Math.sin(x*.02454+y*.048)+Math.cos(x*.01227+y*.11)
        const grain=type==='oak'?13*Math.sin(warp*.44)+5*Math.cos(warp*2.7):
          type==='linen'?((x%4===0||y%4===0)?-28:6)+11*Math.cos(y*1.57+x*.06):0
        let v=229+(random()-.5)*(type==='linen'?67:28)+grain
        let k=4*(w*y+x)
        pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=v
        pixels.data[k+3]=255
      }
      c.putImageData(pixels,0,0)
      for(let i=0;i<840;i++){
        c.save()
        c.translate(w*random(),h*random())
        c.rotate(type==='oak'?random()*.08:type==='linen'?Math.floor(2*random())*Math.PI/2:random()*tau)
        c.fillStyle=random()>.62?'#553422':'#ffffff'
        c.globalAlpha=.12*random()
        c.fillRect(0,0,(type==='oak'?122:26)*random(),1.4*random())
        c.restore()
      }
      if(type==='wear'){
        for(let i=0;i<9;i++){
          let x=random()*w,y=random()*h
          c.beginPath();c.arc(x,y,11+random()*11,random()*2,3+random()*3)
          c.strokeStyle='rgba(120,98,80,.11)';c.lineWidth=random()*2;c.stroke()
        }
      }
    })
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
    if(type==='linen')t.repeat.set(3,1.3)
    return t
  }
  const laminate=mat(0x333333,.46),rubber=mat(0x161717,.8)
  const linen=finish('linen'), oak=finish('oak'),wear=finish('wear')
  for(const material of [wood,edge,blush,ink,sage,blue,laminate]){
    const map=[wood,edge].includes(material)?oak:[blush,ink,sage].includes(material)?linen:wear
    material.map=map;material.bumpMap=map;material.roughnessMap=map
    material.bumpScale=map===linen?.0016:.00055
    material.color.multiplyScalar(1.22)
    material.roughness=map===linen?.99:map===oak?.62:.5
  }
  steel.metalness=.42
  steel.roughness=.29
  function padded(w,h,d,r,m,x,y,z,parent=group){
    return add(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,parent)
  }
  // Bent plywood / injection moulded seats, with curved front lips.
  function mould(w,d,h,m,pivot,back){
    const g=new T.BoxGeometry(w,h,d,20,1,16),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)*2/w,v=p.getZ(i)*2/d
      const x=u*w*.5*(1-.09*v**8)
      const y=p.getY(i)+(back?.054:.022)*u*u+(back?.012*v*v:.023*v-.038*v**8)
      const z=v*d*.5*(1-.09*u**8)
      p.setXYZ(i,x,y,z)
    }
    g.computeVertexNormals()
    const o=add(g,m,0,back?.807:.449,back?.25:0,pivot)
    if(back)o.rotation.x=-1.396
  }
  function trim(points,r,m,parent,loop=false){
    const path=new T.CatmullRomCurve3(points.map(v=>new V(...v)),loop)
    add(new T.TubeGeometry(path,Math.max(14,points.length*2),r,6,loop),m,0,0,0,parent)
  }
  seed=762
  for(let i=0;i<garden.attributes.position.count;i++)garden.attributes.position.setZ(i,.062*random())
  garden.computeVertexNormals()
  add(garden,leaves,-4.23,1.43,1.04).rotation.y=Math.PI/2
  const neonMap=canvas(1024,512,(c,w,h)=>{
    c.font='900 260px Arial'; c.textAlign='center'; c.textBaseline='middle'
    c.lineJoin='round'; c.shadowColor='#fc00ff'
    for(let blur of [115,75,38,18,8]){
      c.shadowBlur=blur;c.lineWidth=blur===8?4:9
      c.strokeStyle=blur===8?'#fff3fe':'#ff2bda'
      c.strokeText('GROW',w/2,h/2,820)
    }
  })
  const neon=new T.MeshBasicMaterial({map:neonMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:new T.Color(4,2.2,4)})
  const sign=add(new T.PlaneGeometry(1.27,.635),neon,-4.12,1.65,1.05)
  sign.rotation.y=Math.PI/2;sign.castShadow=false
  const glow=new T.PointLight(0xff29df,.37,1.48)
  glow.position.set(-3.92,1.65,1.05);group.add(glow)

  // Round table, blue moulded seats
  const cx=-2.53,cz=1.09
  shadow(cx,cz,2.84,2.84)
  const tableStart=group.children.length
  disk(cx,.75,cz,.754,.052,wood);disk(cx,.779,cz,.75,.008,edge)
  torus(cx,.773,cz,.75,.009,wood)
  torus(cx,.73,cz,.75,.006,wood)
  disk(cx,.714,cz,.245,.023,dark)
  disk(cx,.055,cz,.102,.034,steel)
  torus(cx,.025,cz,.4,.009,rubber)
  disk(cx,.37,cz,.059,.72,steel);disk(cx,.024,cz,.402,.042,dark)
  // The standing-height oval has a pair of cable hatches in its top.
  for(const piece of group.children.slice(tableStart)){
    piece.position.z=cz+1.23*(piece.position.z-cz)
    piece.position.y*=1.32
    piece.scale.set(1,1.32,1.23)
  }
  for(const dz of [-.42,.42]){
    padded(.155,.012,.33,.005,dark,cx,1.037,cz+dz)
    padded(.134,.012,.283,.004,rubber,cx,1.04,cz+dz)
    box(cx-.02,1.047,cz+dz,.007,.002,.259,steel)
  }
  block(cx,cz,1.42,1.76)
  for(let i=0;i<5;i++){
    let a=tau*i/5+.29,r=i===1?1.12:.945,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r
    z=cz+(z-cz)*1.21
    let pivot=new T.Group();group.add(pivot);pivot.position.set(x,0,z);pivot.rotation.y=a+random()*.21
    shadow(x,z,.89,.89)
    block(x,z,.47,.47)
    pivot.position.y=.292
    for(const dx of [-.195,.195]){
      for(const dz of [-.206,.206]){
        pipe([dx,-.28,dz],[dx,.023,dz],.014,steel,pivot)
        disk(dx,-.277,dz,.017,.03,rubber,pivot)
      }
      pipe([dx,-.006,-.206],[dx,-.006,.206],.012,steel,pivot)
    }
    pipe([-.195,-.006,-.206],[.195,-.006,-.206],.015,steel,pivot)
    mould(.466,.439,.021,blue,pivot,false)
    mould(.473,.149,.019,blue,pivot,true)
    pipe([-.191,.419,-.13],[.191,.419,-.13],.013,dark,pivot)
    pipe([-.191,.426,.138],[.191,.426,.138],.013,dark,pivot)
    for(let dx of [-.195,.195]){
      trim([[dx,.017,-.206],[dx,.37,-.163],[dx,.417,-.128],[dx,.423,.127],[dx,.37,.163],[dx,.017,.206]],.014,dark,pivot)
      for(let dz of [-1,1])disk(dx,.014,dz*.206,.016,.028,rubber,pivot)
      trim([[dx,.41,.118],[dx,.471,.178],[dx,.566,.195],[dx,.85,.23]],.014,blue,pivot)
      for(let y of [.773,.84]){
        const z=.23+(y-.85)*.17
        pipe([dx,y,z],[dx,y,z+.016],.006,steel,pivot)
      }
    }
  }

  // Woven metal shades and exposed warm lamps.
  const pink=mat(0xee90c9,.35), bulb=new T.MeshBasicMaterial({color:new T.Color(16,8,2.4)})
  for(let i=-1;i<=1;i++){
    const z=cz+i*.609,y=2.095+Math.abs(i)*.055,m=i?pink:dark
    disk(cx,2.823,z,.062,.047,white)
    pipe([cx,2.817,z],[cx,y+.142,z],.005,m)
    disk(cx,y+.114,z,.037,.096,m)
    fabric(cx,y+.017,z,.055,.068,.055,bulb)
    torus(cx,y-.061,z,.177,.005,m)
    torus(cx,y+.113,z,.057,.006,m)
    for(let k=0;k<24;k++){
      const dx=Math.cos(tau*k/24),dz=Math.sin(tau*k/24)
      pipe([cx+dx*.056,y+.112,z+dz*.056],[cx+dx*.177,y-.061,z+dz*.177],.0042,m)
    }
  }
  // Spare steel stools against the ends of the planting wall.
  for(const z of [-.586,2.681]){
    const x=-3.883
    shadow(x,z,.81,.81)
    disk(x,.733,z,.182,.033,dark)
    torus(x,.736,z,.178,.009,rubber)
    torus(x,.235,z,.175,.014,dark)
    for(let j=0;j<4;j++){
      const u=Math.sin(j*tau/4+.25),v=Math.cos(j*tau/4+.25)
      pipe([x+.198*u,.012,z+.198*v],[x+.121*u,.72,z+.121*v],.015,dark)
      disk(x+.198*u,.014,z+.198*v,.019,.028,rubber)
    }
    block(x,z,.405,.405)
  }

  // Printer station on the solid stretch of wall before the WC doors.
  const pc=.84, ivory=mat(0xdcdad4),screen=mat(0x15161a,.16),grass=mat(0x78a443)
  shadow(.341,pc,1.02,1.26)
  block(.332,pc,.745,.91)
  padded(.705,.72,.799,.018,dark,.343,.412,pc)
  for(const x of [.103,.58])for(const z of [pc-.312,pc+.312])disk(x,.045,z,.037,.084,rubber)
  for(let j=0;j<3;j++){
    const y=.161+j*.162
    padded(.051,.154,.699,.009,ivory,-.023,y,pc)
    box(-.052,y+.023,pc,.013,.043,.218,dark)
    box(-.062,y+.038,pc,.012,.014,.219,steel)
    box(-.051,y-.032,pc-.26,.006,.02,.057,white)
  }
  padded(.71,.181,.817,.015,ivory,.329,.64,pc)
  padded(.641,.188,.19,.015,ivory,.339,.818,pc-.306)
  box(.61,.812,pc,.166,.178,.76,dark)
  box(.21,.733,pc+.048,.318,.012,.401,white)
  padded(.741,.109,.86,.021,rubber,.328,.95,pc)
  padded(.642,.093,.695,.026,dark,.347,1.045,pc)
  padded(.541,.063,.335,.021,rubber,.355,1.117,pc-.146)
  box(.355,1.099,pc+.169,.443,.022,.28,ivory)
  padded(.154,.044,.276,.01,dark,-.077,.949,pc-.166).rotation.z=.51
  box(-.094,.972,pc-.166,.116,.009,.221,mat(0x344c6c)).rotation.z=.51
  box(-.046,.661,pc-.261,.018,.012,.019,bulb)

  // Blue recycling lid, white trolley with an open stackable green crate,
  // and a hinged waste bin. Leave the path into the lobby clear.
  for(const z of [.035,2.204]){
    block(.42,z,.518,.513)
    shadow(.42,z,.811,.811)
    padded(.478,.661,.461,.032,dark,.42,.337,z)
    const lid=z<1?mat(0x317ba5):rubber
    padded(.488,.089,.485,.023,lid,.42,.696,z)
    padded(.153,.011,.346,.005,rubber,.42,.741,z)
    box(.178,.445,z,.018,.265,.288,z<1?grass:steel)
    if(z<1)for(let k=0;k<4;k++)box(.166,.524-k*.043,z,.006,.013,.173-k*.015,white)
  }
  const bz=1.58
  block(.432,bz,.534,.517)
  shadow(.432,bz,.896,.897)
  padded(.51,.607,.538,.016,ivory,.432,.358,bz)
  for(const x of [.231,.645])for(const z of [bz-.211,bz+.211])disk(x,.041,z,.039,.079,dark)
  box(.17,.595,bz,.022,.038,.256,steel)
  box(.421,.697,bz,.405,.044,.508,grass)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const y=.72+i*.052
      box(.421+s*.193,y,bz,.024,.027,.497,grass)
      box(.421,y,bz+s*.243,.406,.027,.024,grass)
    }
    for(let i=-3;i<=3;i++){
      box(.421+s*.193,.793,bz+i*.076,.024,.166,.028,grass)
      box(.421+i*.062,.793,bz+s*.243,.026,.166,.024,grass)
    }
  }

  // Wall graphic and switched-off TV with soft reflections of the pendants.
  const mural=photo('festival')
  add(new T.PlaneGeometry(2.411,2.728),mural,.747,1.437,.661).rotation.y=-Math.PI/2
  padded(.087,.841,1.476,.023,rubber,.65,1.957,pc)
  const reflection=canvas(768,432,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,w,h)
    gradient.addColorStop(0,'#101013');gradient.addColorStop(.71,'#242325');gradient.addColorStop(1,'#383638')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    for(let j=-1;j<2;j++){
      const x=383+j*153,y=173-Math.abs(j)*17
      const g=c.createRadialGradient(x,y,0,x,y,44)
      g.addColorStop(0,'#ffd3a0');g.addColorStop(.21,'#ba8267');g.addColorStop(.37,'#94685144');g.addColorStop(1,'#94685100')
      c.fillStyle=g;c.fillRect(x-45,y-45,90,90)
    }
  })
  screen.color.set(0xffffff);screen.map=reflection
  add(new T.PlaneGeometry(1.43,.8),screen,.603,1.957,pc).rotation.y=-Math.PI/2
  trim([[.661,1.596,pc+.16],[.722,1.469,pc+.195],[.72,1.129,pc+.177],[.631,.932,pc+.109]],.007,dark,group)
}
