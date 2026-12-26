// Simple reusable sailboat and rowboat silhouettes used as lake props.
export function addSailboats(far,{cream,coral,gold}){
  for(const [x,z,color] of [[-6,-24,cream],[28,-27,coral],[52,-21,gold],[-38,-34,cream],[70,-36,coral]]){
    far.box.add([x,.18,z],[2.4,.45,.75],0xfff4e0);
    far.trunk.add([x,1.9,z],[.04,3.4,.04],0x7a6654);
    far.cone.add([x+.45,2.0,z],[.85,3.0,.05],color);
  }
}

export function addRowboats(near,{coral,teal,cream}){
  near.blob.add([14.6,-.02,-15.4],[1.25,.3,.5],coral);
  near.blob.add([17.9,-.02,-13.2],[1.25,.3,.5],teal);
  near.blob.add([17.9,-.02,-17],[1.25,.3,.5],cream);
}
