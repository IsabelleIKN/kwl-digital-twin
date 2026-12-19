import {plaque} from './plaques.js'
// The classroom faces -Z. All coordinates here are local to the partition.
const photos = new Map()
function print(T, name) {
  if (!photos.has(name)) {
    const map = new T.TextureLoader().load(new URL(name,import.meta.url).href)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    photos.set(name,new T.MeshStandardMaterial({map, roughness:.74}))
  }
  return photos.get(name)
}

let materials
function makeMaterials(T,mat){
  const wall=mat(0xecebe6,.83), white=mat(0xfaf9f4,.39), reveal=mat(0x736f6a)
  const nickel=new T.MeshStandardMaterial({color:0xbababa,metalness:.72,roughness:.27})
  const glass=new T.MeshStandardMaterial({color:0x9caead,roughness:.13,transparent:true,opacity:.115,depthWrite:false})
  const palette=[0xd29d4a,0xf2e5b6,0x353853,0x9d3542,0xc9794b,0x302e3c].map(c=>mat(c))
  return {wall,white,reveal,nickel,glass,palette}
}

export function partition({T,box,mat,group,block},number,left=-4.5,right=4.5,glazed=false) {
  materials ??= makeMaterials(T,mat)
  const {wall,white,reveal,nickel,glass,palette}=materials
  const segment=(a,b,h=2.85,base=0)=>box((a+b)/2,(h+base)/2,0,b-a,h-base,.14,wall)
  function windowStrip(a,b){
    const count=Math.ceil((b-a)/1.52),width=(b-a)/count
    segment(a,b,.71)
    segment(a,b,2.85,2.42)
    for(let i=0;i<count;i++){
      const x=a+width*(i+.5)
      box(x,1.565,0,width,1.71,.014,glass)
      for(const y of [.72,2.41])box(x,y,0,width,.067,.163,white)
      for(const side of [-1,1])box(x+side*(width/2-.02),1.566,0,.041,1.69,.13,white)
      for(const y of [.774,2.36])box(x,y,0,width,.014,.032,reveal)
    }
  }
  const kitchen=number==='W1.02'&&group.userData.level===2
  if(kitchen){
    segment(left,-4.235)
    segment(-4.235,-3.875,2.85,2.31)
    segment(-2.725,right)
  }else if(glazed&&left< -6){
    windowStrip(left,-4.76);segment(-4.76,-3.875)
  }else segment(left,-3.875)
  segment(-3.875,-2.64,2.85,2.31)
  if(!kitchen){
  segment(-2.725,-2.64,2.31)
  segment(-2.64,-2.28,2.85,2.31)
  segment(-2.64,-2.28,.19)
  }
  const transom=!glazed&&right>=4.5
  if(!kitchen){
  if(glazed&&right>4.5){
    segment(-2.28,.42);windowStrip(.42,right)
  }else if(transom){
    segment(-2.28,.65)
    segment(.65,4.15,2.15)
    segment(.65,4.15,2.85,2.62)
    segment(4.15,right)
  }else segment(-2.28,right)
  }
  for(const [a,b] of [[left,-3.875],[-2.725,right]]){
    const x=(a+b)/2,w=b-a
    block(x,0,w,.14)
    for(const s of [-1,1]){
      box(x,.04,s*.077,w,.08,.014,white)
      box(x,.007,s*.085,w,.014,.003,reveal)
    }
  }
  // Painted steel casing, gaskets and glazing bars
  for(const x of [-3.88,-2.72,kitchen?-4.235:-2.28]) box(x,1.15,0,.067,2.30,.175,white)
  box(kitchen?-3.48:-3.08,2.317,0,1.667,.066,.175,white)
  if(kitchen){
    box(-4.055,1.176,0,.346,2.21,.016,glass)
    box(-4.055,1.63,.016,.255,.255,.01,0x218768)
    box(-4.055,1.63,.023,.189,.062,.007,white)
    box(-4.055,1.63,.023,.062,.189,.007,white)
    box(-4.055,1.383,.016,.248,.221,.01,0xb62928)
    box(-4.095,1.366,.023,.062,.117,.006,white)
    box(-4.079,1.441,.023,.076,.02,.006,white)
    for(let i=0;i<3;i++)box(-3.997,1.33+i*.042,.023,.065,.016,.005,white).rotation.z=-.42
  }else{
  box(-2.5,.195,0,.38,.06,.17,white)
  box(-2.5,1.254,0,.38,2.06,.012,glass)
  for(const x of [-2.676,-2.324]) box(x,1.254,.016,.018,2.06,.042,white)
  }
  if(transom){
  for(let i=0;i<5;i++) box(.65+i*.875,2.385,0,.046,.47,.165,white)
  for(const y of [2.15,2.62]) box(2.4,y,0,3.546,.05,.165,white)
  box(2.4,2.385,0,3.5,.42,.009,glass)
  }
  for(const x of [-3.837,-2.763]) box(x,1.143,.047,.019,2.284,.036,white)
  box(-3.30,2.274,.047,1.07,.02,.036,white)
  box(-3.3,.003,0,1.08,.006,.118,nickel)

  const plate=kitchen?-4.433:left> -4.45?-4.028:-4.195
  plaque(T,box,number,plate,1.514,.07,0,left> -4.45?.18:.21)
  if(kitchen){
    studentArt(T,box)
    return
  }
  if(right<.32)return
  const n=Number(String(number).slice(-1))
  if(n%2){
    box(-.975,1.462,.0715,2.24,2.754,.003,print(T,'visualisatie.jpg'))
  }else{
    // Alternating graphics in the colour grid used in the corridor.
    box(-.975,1.462,.0715,1.68,2.754,.003,print(T,'festival.jpg'))
    for(let i=0;i<10;i++) for(const s of [-1,1]){
      box(-.975+s*.98,.2227+i*.2754,.0715,.28,.2754,.003,palette[(i*i+3*i+s*i+6+n)%6])
    }
  }
}

// Sample the individual canvases in the doorway photograph. UV corners are
// measured on the 634 x 476 preview, in reading order across each row.
function studentArt(T,box){
  const art=print(T,'artwork.jpg')
  art.roughness=.65
  const tiles=[
    [434,82,491,96,431,178,487,183],[494,98,538,109,491,183,534,185],
    [540,109,575,118,537,185,572,186],[578,119,603,126,575,186,600,187],
    null,[488,191,533,192,484,263,530,253],[536,191,572,192,533,254,569,246],[574,193,599,193,571,247,597,242],
    null,[483,269,529,258,479,338,525,320],[532,259,568,251,529,319,565,304],null
  ]
  tiles.forEach((v,i)=>{
    const x=-2.25+i%4*.598,y=2.108-Math.floor(i/4)*.608
    if(!v)return
    box(x,y,.092,.567,.57,.043,0x827561)
    const panel=box(x,y,.115,.566,.569,.002,art)
    const g=panel.geometry=new T.PlaneGeometry()
    for(let j=0;j<4;j++)g.attributes.uv.setXY(j,(v[2*j]-425)/180,1-(v[2*j+1]-58)/290)
  })
  box(-2.25,1.55,.074,.39,.455,.004,0xf2f1e8)
  for(let i=0;i<7;i++)box(-2.25,1.731-i*.046,.078,.304,.013,.003,i?0x878889:0x508651)
}
