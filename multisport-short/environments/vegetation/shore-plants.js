// Reusable procedural ground-cover shapes. Venue compositions own the bounds
// and shore curve so their plant placement remains part of the environment layout.
export function addReeds({shorePoints,near,rng,rr,pick}){
  for(const point of shorePoints){
    if(point.x<-3||(point.x>40.5&&point.x<47.5)||rng()>.5||Math.sin(point.x*.9)+Math.sin(point.x*.31+2)<.15)continue;
    for(let k=0;k<3;k++){
      const height=rr(.7,1.5),x=point.x+rr(-.3,.3),z=point.z+rr(-.5,.3);
      near.cone.add([x,height/2-.12,z],[.045,height,.045],pick([0x8aa870,0x7d9c6c,0xa3ad6c]));
      if(rng()<.3)near.trunk.add([x,height-.2,z],[.035,.22,.035],0x9a6f4a);
    }
  }
}

export function addGrassTufts({near,rr,pick}){
  for(let i=0;i<420;i++){
    const x=rr(-5,48),z=rr(-6.4,7);
    if(Math.abs(z)<1.9||(x<10.5&&z<-1.2))continue;
    const height=rr(.1,.22),color=pick([0x7fa56e,0x86ad74,0x9dbb78]),turn=rr(0,3.1);
    for(const lean of [-.4,0,.4])near.cone.add([x,height/2-.02,z],[.016,height*(lean?.85:1),.016],color,turn,lean);
  }
}
