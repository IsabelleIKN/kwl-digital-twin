import * as T from 'three'
export function cabinet({box,mat,group}){
 const x=11.48,m=mat(0xe2e1de,.24)
 box(x,1.076,1.244,1.11,2.13,.052,0x67696a)
 for(const dir of [-1,1]){
 const u=x+dir*.274
 box(u,1.076,1.211,.545,2.122,.026,m)
 for(const y of [.29,1.05,1.88])box(u+dir*.263,y,1.192,.023,.095,.019,0xb7b6b3)
 }
 box(x+.051,1.09,1.183,.025,.048,.024,0x817e78)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 c.lineWidth=15;c.lineJoin='round';c.strokeStyle='#171715';c.fillStyle='#ffb831'
 c.beginPath();c.moveTo(128,18);c.lineTo(244,227);c.lineTo(12,227);c.closePath();c.fill();c.stroke()
 c.fillStyle='#161514';c.fill(new Path2D('M130 67 L154 67 L120 136 L146 127 L128 187 L138 184 L120 205 L111 180 L120 186 L126 146 L98 158Z'))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const label=new T.Mesh(new T.PlaneGeometry(.245,.245),new T.MeshStandardMaterial({map,alphaTest:.5}))
 label.rotation.y=Math.PI;label.position.set(x+.237,1.62,1.197);group.add(label)
}
