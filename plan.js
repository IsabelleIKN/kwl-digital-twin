// Plan coordinates in metres, +x right and +z down. The main stair anchors
// the drawing. The supplied plan has no dimension lines (about 10.5 px/m
// at a normalised image width of 1650 pixels).
export const rooms=[
 [-9.1,-7.95,7.8,-1.35],
 [7.8,-7.95,14.2,-1.35],
 [14.2,-7.95,27,-1.35],
 [27,-7.95,33.25,7.1],
 [20.45,7.1,33.25,15.75],
 [7.8,7.1,20.45,15.75],
 [4.6,.8,7.8,7.35],
 [-11.2,.8,4.6,7.35]
]
export const stair=[23.8,-1.35,27,4.95], lift=[10.9,.8,14.3,7.1], wc=[14.3,.8,18.55,7.1]
export const notch=[10.9,-2.9,14.2,-1.35]
export const doors=[[2.81,-1.35],[9.12,-1.35],[15.48,-1.35],[27,5.91],[21.84,7.1],[10.34,7.1],[6.46,.8],[.11,.8]]
export const outline=[...rooms,stair,lift,wc,notch,[-11.2,-7.95,-9.1,-1.35]]

export const upstairsDoors=doors.map((p,i)=>i===5?[19.46,7.1]:p)
