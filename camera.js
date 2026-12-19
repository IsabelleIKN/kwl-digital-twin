import * as T from 'three'
// Chest mount: an asymmetric two-step gait, elastic settling and slower breathing.
export function mount(camera){
 let phase=0,load=0,lean=0,tilt=0,prevYaw,prevV=0
 const {sin,cos}=Math
 return function(dt,time,x,z,vx,vz,yaw,pitch){
 const speed=Math.hypot(vx,vz),smooth=1-Math.exp(-dt*8)
 const steer=T.MathUtils.clamp((yaw-(prevYaw??yaw))/Math.max(dt,.008),-4,4)
 prevYaw=yaw
 load+=(Math.min(1.45,speed/1.82)-load)*smooth
 phase+=dt*(4.35+.82*speed+.17*sin(time*1.41))*Math.min(1,speed*2.7)
 let side=vx*cos(yaw)-vz*sin(yaw)
 lean+=(-.021*side-.014*steer-lean)*smooth
 tilt+=((speed-prevV)*.065-tilt)*smooth
 prevV=speed
 const swing=phase+.064*sin(phase*.47)+.023*sin(phase*1.77)
 const step=sin(2*swing)+.21*cos(4*swing+.45)+.13*sin(swing+.6)
 const breath=sin(time*1.5+.24*sin(time*.8))
 const sway=load*(.046*sin(swing)+.008*cos(2.2*swing))+.005*sin(time*.89)
 const height=1.531+load*(.026*step-.015)+.006*breath
 camera.position.set(x+sway*cos(yaw),height,z-sway*sin(yaw))
 const rock=load*(.018*sin(swing-.39)+.004*sin(3*swing)+.005*cos(swing*.42))
 camera.rotation.set(pitch-tilt+.0034*breath+load*(.012*cos(2*swing-.6)+.004*sin(3.2*swing)),yaw+.004*sin(time*.87)+load*.014*sin(swing+.76),lean+rock+.005*cos(time*1.27)-.009,'YXZ')
 }
}
