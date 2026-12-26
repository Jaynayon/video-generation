// Reusable tree and bush shape families used by environment compositions.
// The input batch object is the venue's shared instanced-shape collection.
export function addTree(b,kind,x,z,scale,y=0,{pick,greens}){
  const a=pick(greens),c=pick(greens),trunk=0x98795e;
  if(kind==='bush'){
    b.blob.add([x,y+.32*scale,z],[.55*scale,.42*scale,.5*scale],a);
    b.blob.add([x+.4*scale,y+.26*scale,z+.1*scale],[.4*scale,.32*scale,.4*scale],c);
    b.blob.add([x-.35*scale,y+.22*scale,z-.1*scale],[.34*scale,.28*scale,.34*scale],c);
    return;
  }
  b.trunk.add([x,y+.5*scale,z],[.075*scale,1.0*scale,.075*scale],trunk);
  if(kind==='round'){
    b.blob.add([x,y+1.55*scale,z],[.78*scale,.86*scale,.76*scale],a);
    b.blob.add([x+.34*scale,y+1.25*scale,z+.2*scale],[.5*scale,.52*scale,.5*scale],c);
    b.blob.add([x-.3*scale,y+1.2*scale,z-.1*scale],[.44*scale,.46*scale,.44*scale],a);
  }else if(kind==='poplar')b.blob.add([x,y+2.0*scale,z],[.42*scale,1.5*scale,.42*scale],a);
  else{
    b.cone.add([x,y+1.35*scale,z],[.75*scale,1.3*scale,.75*scale],a);
    b.cone.add([x,y+2.0*scale,z],[.58*scale,1.1*scale,.58*scale],a);
    b.cone.add([x,y+2.6*scale,z],[.4*scale,.9*scale,.4*scale],c);
  }
}

export function addTreeClump(b,cx,cz,count,spread,kinds,minScale,maxScale,{pick,rr,greens}){
  for(let i=0;i<count;i++)addTree(
    b,
    pick(kinds),
    cx+rr(-spread,spread),
    cz+rr(-spread*.35,spread*.35),
    rr(minScale,maxScale),
    0,
    {pick,greens},
  );
}

export function addRidgePines(far,{ridges,ridgeHeight,rr,pick}){
  for(const [ridgeIndex,count] of [[0,46],[1,30]])for(let i=0;i<count;i++){
    const ridge=ridges[ridgeIndex],x=rr(-150,150),y=ridgeHeight(ridge,x)-.5,scale=rr(1.2,2.3),color=pick([0x5f9484,0x6a9d88,0x74a590]);
    far.cone.add([x,y+1.1*scale,ridge.z+.2],[.7*scale,2.2*scale,.7*scale],color);
    far.cone.add([x,y+2.0*scale,ridge.z+.2],[.5*scale,1.6*scale,.5*scale],color);
  }
}
