import * as T from 'three'
// Dracaena canes with tapered, arching leaves and a lighter midrib.
export function planter({group,block,mat},x,z){
 let seed=341
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function cyl(r1,r2,h,y,m,dx=0,dz=0){
 const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,24),m)
 o.position.set(x+dx,y,z+dz);group.add(o)}
 const pot=mat(0xe4dfd5,.36)
 cyl(.239,.171,.46,.24,pot);cyl(.246,.246,.04,.47,pot);cyl(.23,.23,.015,.491,mat(0x30291f))
 block(x,z,.49,.49)
 const bark=mat(0x7d6840),greens=[0x304421,0x405726,0x576a2e,0x849646,0x4e642e].map(c=>mat(c))
 for(const m of greens)m.side=T.DoubleSide
 for(let k=0;k<4;k++){
 const h=[1.57,1.05,1.28,.6][k],dx=.136*Math.sin(1.58*k),dz=.119*Math.cos(1.58*k)
 cyl(.015,.028,h,.49+h/2,bark,dx,dz)
 for(let i=0;i<42;i++){
 const a=2.4*i+rand()*.16,b=i/42,L=.41+rand()*.27,width=.028+rand()*.036
 const leaf=new T.PlaneGeometry(1,1,2,9),pos=leaf.attributes.position
 for(let j=0;j<pos.count;j++){
 let t=j/3|0;t/=9
 const side=j%3-1,u=t*L*(1-.76*b*b),v=side*width*Math.sin(Math.PI*t)**.65
 pos.setXYZ(j,u*Math.cos(a)-v*Math.sin(a),t*L*(.33+b*.72)-t*t*L*(1.12-.72*b)-Math.abs(v)*.36-.18*(1-b),u*Math.sin(a)+v*Math.cos(a))}
 leaf.computeVertexNormals()
 const o=new T.Mesh(leaf,greens[Math.floor(rand()*4+b)])
 o.position.set(x+dx,.49+h,z+dz);group.add(o)
 }
 }
}
