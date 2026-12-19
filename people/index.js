import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {pedestrians} from './navigation.js'

function shadowMap(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(15,9,6,.63)');g.addColorStop(.4,'rgba(15,9,6,.28)');g.addColorStop(1,'rgba(15,9,6,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(canvas)
}
export async function walkers(renderer,upper,clear,fittings){
 const decoder=new KTX2Loader().setTranscoderPath('./node_modules/three/examples/jsm/libs/basis/').detectSupport(renderer)
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(decoder)
 const gltf=await loader.loadAsync('./people/walker.glb')
 decoder.dispose()
 const sim=pedestrians(clear,fittings),shadow=shadowMap()
 const wardrobe=[[.18,.39,.45],[.86,.31,.15],[.29,.25,.51]]
 const actors=sim.people.map((p,i)=>{
  const root=new T.Group(),model=clone(gltf.scene)
  const scale=[1,.94,1.037][i]
  model.scale.set(scale*[1,.96,1.05][i],scale,scale)
  root.add(model);upper.add(root)
  model.traverse(o=>{
   if(!o.isSkinnedMesh)return
   o.frustumCulled=false;o.receiveShadow=true
   const geo=o.geometry=o.geometry.clone()
   const colors=[],index=geo.attributes.skinIndex,weight=geo.attributes.skinWeight
   for(let v=0;v<index.count;v++){
    let shirt=0
    for(let k=0;k<4;k++){
     const joint=o.skeleton.bones[index.getComponent(v,k)]
     if(/hips|chest|spine|shoulder|upperarm|forearm/.test(joint.name))shirt+=weight.getComponent(v,k)
    }
    // Keep the bottom of the sweatshirt tinted where the thighs influence it.
    const height=geo.attributes.position.getY(v)
    if(height>-.134&&height<.26&&shirt>.05)shirt=1
    colors.push(...wardrobe[i].map(c=>1+(c-1)*shirt))
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   o.material=o.material.clone();o.material.vertexColors=true
   o.material.color.multiplyScalar(1.7)
  })
  const mixer=new T.AnimationMixer(model)
  const action=name=>mixer.clipAction(T.AnimationClip.findByName(gltf.animations,name)).play()
  const walk=action('walk'),idle=action(i===1?'idle':'look_around')
  walk.time=i*.32;idle.time=i
  const shade=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})
  const feet=['foot_L','foot_R'].map(name=>{
   const disk=new T.Mesh(new T.PlaneGeometry(.38,.57),shade)
   disk.rotation.x=-Math.PI/2;root.add(disk)
   return {bone:model.getObjectByName(name),disk}
  })
  const ambient=new T.Mesh(new T.PlaneGeometry(1.18,1.32),shade.clone())
  ambient.material.opacity=.6;ambient.position.y=.007;ambient.rotation.x=-Math.PI/2;root.add(ambient)
  return dt=>{
   root.position.set(p.x,0,p.z);root.rotation.y=p.heading
   const blend=T.MathUtils.clamp(p.speed/.75,0,1)
   walk.setEffectiveWeight(blend);idle.setEffectiveWeight(1-blend)
   walk.timeScale=p.speed/(1.33*scale)
   mixer.update(dt)
   for(const {bone,disk} of feet){
    bone.getWorldPosition(disk.position);root.worldToLocal(disk.position)
    disk.position.y=.011;disk.position.z+=.05
   }
  }
 })
 const step=(dt,player)=>{
  sim.update(dt,player)
  actors.forEach(animate=>animate(dt))
 }
 step.people=sim.people
 return step
}
