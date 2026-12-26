// Building families are separate from the far-shore placement/layout in the venue.
export function addTownHouse(far,{w,d,h,x,z,turned,roofHeight,wallColor,roofColor,paintedDetails}){
  far.box.add([x,h/2,z],[w,h,d],wallColor);
  far.roof.add([x,h,z],turned?[d*.58,roofHeight,w*1.08]:[w*.58,roofHeight,d*1.08],roofColor,turned?Math.PI/2:0);
  if(paintedDetails){
    const windowY=Math.max(1.05,h*.53),windowZ=z+d*.5+.035;
    for(const side of (w>4.2?[-1,1]:[-.55])){
      const windowX=x+side*w*.25;
      far.box.add([windowX,windowY,windowZ],[.48,.58,.045],0x42666a);
      far.trunk.add([windowX,windowY,windowZ+.03],[.035,.58,.035],0xe4bd7a);
      far.trunk.add([windowX,windowY,windowZ+.04],[.48,.035,.035],0xe4bd7a);
    }
  }
}

export function addTownHouseAttic(far,{x,z,w,h,roofHeight,chimneyColor}){
  far.box.add([x+w*.22,h+roofHeight*.7,z],[.45,1.1,.45],chimneyColor);
}

export function addChurchAndTower(far){
  far.box.add([14,5.5,-53],[3.2,11,3.2],0xfff4e0);
  far.cone.add([14,14.4,-53],[2.3,6.8,2.3],0xc75f47);
  far.box.add([19.5,2.4,-53],[8,4.8,4],0xfff4e0);
  far.roof.add([19.5,4.8,-53],[2.4,2.2,8.4],0xc75f47,Math.PI/2);
}

export function addWaterTower(far){
  for(const [dx,dz] of [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])far.trunk.add([-30+dx,5,-56+dz],[.16,10,.16],0x7d9299);
  far.trunk.add([-30,11.4,-56],[2.5,3,2.5],0xf0d28a);
  far.cone.add([-30,13.6,-56],[2.7,1.4,2.7],0x3f6672);
}

export function addBoathouse(near,{roofColor,teal,ink}){
  near.box.add([21,1.6,-7.4],[5,3.2,3],0xfff4e0);
  near.roof.add([21,3.2,-7.4],[1.75,1.5,5.4],roofColor,Math.PI/2);
  near.box.add([21,1.1,-5.88],[2,2.2,.06],teal);
  near.box.add([19.2,2.0,-5.88],[.7,.7,.06],ink);
  near.box.add([22.8,2.0,-5.88],[.7,.7,.06],ink);
}
