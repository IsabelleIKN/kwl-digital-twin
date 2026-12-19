import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {planter} from './plant.js'

export function smallOffice({T,box,mat,group,block}){
  let seed=207
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const steel=mat(0x92969a,.34),coal=mat(0x252629,.48),white=mat(0xf2f1e9),oak=mat(0xd0a877,.51)
  steel.metalness=.49
  const grey=mat(0x56595d), amber=mat(0xb87542), paper=mat(0xeee9da)
  const tau=Math.PI*2
  function mesh(geo,x,y,z,m){
    const o=new T.Mesh(geo,m)
    o.position.set(x,y,z);group.add(o);return o
  }
  function soft(x,y,z,w,h,d,r,m){
    return mesh(new RoundedBoxGeometry(w,h,d,2,r),x,y,z,m)
  }
  function disc(x,y,z,r,h,m,bottom=r){
    return mesh(new T.CylinderGeometry(r,bottom,h,36),x,y,z,m)
  }
  function tube(points,r,m,loop=false){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),loop)
    return mesh(new T.TubeGeometry(path,Math.max(4,points.length*3),r,6,loop),0,0,0,m)
  }
  function paint(draw){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    draw(canvas.getContext('2d'))
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
    return texture
  }
  const ao=new T.MeshBasicMaterial({transparent:true,opacity:.64,depthWrite:false,map:paint(c=>{
    let g=c.createRadialGradient(256,256,0,256,256,256)
    g.addColorStop(0,'#1d1510');g.addColorStop(.52,'#1d1510a2');g.addColorStop(1,'#1d151000')
    c.fillStyle=g;c.fillRect(0,0,512,512)
  })})
  function shadow(x,z,w,d){
    mesh(new T.PlaneGeometry(w,d),x,.005,z,ao).rotation.x=-Math.PI/2
  }

  const weave=paint(c=>{
    c.fillStyle='#e4e1dc';c.fillRect(0,0,512,512)
    for(let i=0;i<512;i+=3){
      c.fillStyle='#44342333';c.fillRect(i,0,1,512)
      c.fillStyle='#ffffff88';c.fillRect(0,i,512,1)
    }
    for(let i=0;i<32000;i++){
      c.fillStyle=rand()<.52?'#ffffff65':'#30251844';c.fillRect(512*rand(),512*rand(),5*rand(),1)
    }
  })
  const cloth=mat(0x54676b,.93), thread=mat(0x34484b), linen=mat(0xe5dac0,.89)
  for(const m of [cloth,linen,amber,grey]){
    m.map=m.bumpMap=weave;m.bumpScale=.0014
  }
  const grain=paint(c=>{
    c.fillStyle='#f8f6f2';c.fillRect(0,0,512,512)
    for(let i=0;i<2800;i++){
      let y=rand()*512,x=rand()*512-220
      c.beginPath();c.moveTo(x,y)
      c.quadraticCurveTo(x+115,y+Math.sin(y*.04)*8,x+rand()*410,y+2)
      c.strokeStyle=rand()<.65?'#5c391013':'#ffffffae';c.stroke()
    }
  })
  oak.map=oak.bumpMap=grain;oak.bumpScale=.0006

  // Two two-seat sofas face each other across the low table.
  const cz=5.94
  for(const side of [-1,1]){
    const x=6.2+side*1.065
    block(x,cz,.79,1.88)
    shadow(x,cz,1.02,2.52)
    for(let z of [cz-.8,cz+.8])for(let s of [-1,1]){
      disc(x+s*.29,.092,z,.034,.17,oak,.025)
      disc(x+s*.29,.009,z,.025,.018,coal)
    }
    soft(x,.23,cz,.77,.17,1.86,.043,cloth)
    soft(x+side*.293,.564,cz,.165,.66,1.84,.054,cloth).rotation.z=-side*.059
    for(const s of [-1,1]){
      soft(x,.443,cz+s*.861,.79,.389,.15,.043,cloth)
      const z=cz+s*.39
      soft(x-side*.081,.378,z,.631,.148,.768,.058,cloth)
      soft(x+side*.151,.672,z,.194,.497,.766,.085,cloth).rotation.z=-side*.143
      const seam=[]
      for(let j=0;j<40;j++){
        const f=t=>Math.sign(t)*Math.pow(Math.abs(t),.27)
        seam.push([x-side*.081+.315*f(Math.cos(j*tau/40)),.392,z+.384*f(Math.sin(j*tau/40))])
      }
      tube(seam,.0027,thread,true)
      for(const offset of [-.171,.171]){
        const button=disc(x+side*.052,.68,z+offset,.016,.009,thread)
        button.rotation.z=Math.PI/2
      }
    }
    const pillow=soft(x-side*.068,.634,cz+side*.53,.183,.406,.423,.088,side>0?amber:linen)
    pillow.rotation.set(side*.127,-.32,-side*.27)
  }
  block(6.2,cz,.642,.642);shadow(6.2,cz,1.24,1.24)
  disc(6.2,.46,cz,.358,.038,oak)
  mesh(new T.TorusGeometry(.354,.006,8,56),6.2,.475,cz,oak).rotation.x=Math.PI/2
  disc(6.2,.429,cz,.202,.027,coal)
  for(let i=0;i<3;i++){
    const dx=Math.cos(i*tau/3),dz=Math.sin(i*tau/3)
    tube([[6.2+dx*.167,.439,cz+dz*.167],[6.2+dx*.27,.01,cz+dz*.27]],.019,coal)
  }
  // A pair of journals and a stoneware cup.
  box(6.12,.488,5.91,.222,.017,.26,linen).rotation.y=.12
  box(6.12,.498,5.91,.224,.003,.261,thread).rotation.y=.12
  box(6.104,.501,5.888,.16,.002,.031,white).rotation.y=.12
  disc(6.394,.526,6.01,.044,.094,white,.035)
  disc(6.394,.5733,6.01,.038,.002,mat(0x49332b))
  mesh(new T.TorusGeometry(.028,.006,8,20),6.439,.532,6.01,white)

  // Workstation against the left wall, with cable channel and mobile pedestal.
  block(5.086,3.27,.785,1.79);shadow(5.086,3.27,.95,2.1)
  soft(5.086,.744,3.27,.785,.04,1.79,.008,oak)
  soft(5.086,.765,3.27,.786,.009,1.792,.003,white)
  for(let z of [2.474,4.066]){
    box(5.085,.375,z,.075,.704,.098,white)
    soft(5.085,.044,z,.664,.053,.08,.008,white)
    for(let x of [4.809,5.361])disc(x,.012,z,.029,.024,coal)
  }
  box(4.905,.65,3.27,.17,.13,1.57,white)
  soft(5.073,.325,3.743,.642,.556,.428,.009,white)
  for(let i=0;i<3;i++){
    box(5.401,.144+i*.181,3.743,.019,.174,.412,white)
    box(5.416,.194+i*.181,3.743,.029,.013,.124,steel)
  }
  block(5.838,3.075,.612,.612);shadow(5.838,3.075,1.1,1.1)
  for(let i=0;i<5;i++){
    const dx=Math.cos(i*tau/5),dz=Math.sin(i*tau/5)
    tube([[5.838,.147,3.075],[5.838+dx*.295,.087,3.075+dz*.295]],.021,coal)
    disc(5.838+dx*.295,.045,3.075+dz*.295,.037,.066,coal).rotation.z=Math.PI/2
  }
  disc(5.838,.253,3.075,.031,.32,steel)
  soft(5.838,.443,3.075,.481,.106,.484,.048,grey)
  soft(6.066,.739,3.075,.094,.591,.456,.045,grey).rotation.z=-.109
  for(let s of [-1,1]){
    const z=3.075+s*.253
    tube([[5.855,.409,3.075],[5.855,.439,z],[5.855,.652,z]],.016,coal)
    soft(5.852,.658,z,.228,.033,.068,.015,coal)
  }
  soft(4.929,.782,3.133,.203,.025,.252,.011,coal)
  box(4.882,.936,3.133,.042,.301,.083,coal)
  soft(4.937,1.092,3.133,.061,.356,.601,.014,coal)
  box(4.969,1.097,3.133,.004,.321,.578,mat(0x19232f,.22))
  tube([[4.903,1.016,3.16],[4.778,.842,3.254],[4.733,.783,3.351],[4.692,.713,3.371]],.005,coal)
  soft(5.304,.784,3.128,.142,.025,.443,.008,coal)
  for(let i=0;i<5;i++)for(let j=0;j<17;j++){
    box(5.254+i*.025,.801,2.928+j*.025,.021,.009,.021,grey)
  }
  soft(5.298,.794,2.771,.099,.048,.067,.022,coal)
  for(let i=0;i<4;i++){
    box(5.104,.781+i*.025,3.784,.28,.024,.215,[thread,amber,paper,grey][i]).rotation.y=.22*rand()
  }
  planter({group,block,mat},7.38,1.485)
}
