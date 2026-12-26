// Small fixed waterfront structures and markers for the lakeside venue.
export function addSwimBuoys(near,{coral,gold,ink}){
  for(let x=-17.4;x>=-52;x-=3.4){
    near.blob.add([x,.02,3.6],[.22,.22,.22],coral);
    near.blob.add([x,.02,-6.4],[.22,.22,.22],coral);
  }
  for(const [x,z] of [[-30,-16],[-48,-10]]){
    near.cone.add([x,.55,z],[.55,1.4,.55],gold);
    near.trunk.add([x,-.08,z],[.62,.16,.62],ink);
  }
}

export function addJetty(near,wood){
  near.box.add([16.2,.24,-14.2],[1.5,.1,8.8],wood);
  for(let z=-10.4;z>=-18.4;z-=2)for(const dx of [-.65,.65])near.trunk.add([16.2+dx,.02,z],[.07,.7,.07],0x8a6a4c);
}
