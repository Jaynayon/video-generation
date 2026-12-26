// Reusable race-course structures. The venue owns positions, counts and colours.
export function addBarrier(near,x,z,color,ink){
  near.box.add([x,.56,z],[1.9,.82,.05],color);
  near.box.add([x-.8,.07,z],[.06,.14,.5],ink);
  near.box.add([x+.8,.07,z],[.06,.14,.5],ink);
}

export function addFeatherFlag(near,x,z,color,ink){
  near.trunk.add([x,1.4,z],[.02,2.8,.02],ink);
  near.flag.add([x+.02,.65,z],[.8,.8,.8],color);
}

export function addTent(near,x,z,color,cream){
  for(const [dx,dz] of [[-1.35,-1.35],[1.35,-1.35],[-1.35,1.35],[1.35,1.35]])near.trunk.add([x+dx,1.1,z+dz],[.035,2.2,.035],cream);
  near.box.add([x,2.2,z],[2.95,.26,2.95],color);
  near.pyramid.add([x,2.85,z],[2.1,1.05,2.1],color);
  near.box.add([x,.42,z-.4],[1.9,.84,.7],cream);
}

export function addBunting({T,R,group,near,a,b,count,dress}){
  const mid=[(a[0]+b[0])/2,Math.min(a[1],b[1])-.32,(a[2]+b[2])/2];
  const curve=new T.QuadraticBezierCurve3(new T.Vector3(...a),new T.Vector3(mid[0],mid[1]-.32,mid[2]),new T.Vector3(...b));
  group.add(new T.Mesh(new T.TubeGeometry(curve,24,.008,5,false),R.mat.ink));
  const rotY=-Math.atan2(b[2]-a[2],b[0]-a[0]);
  for(let i=0;i<count;i++){
    const point=curve.getPoint((i+.5)/count);
    near.tri.add([point.x,point.y,point.z],[1,1,1],dress[i%3],rotY);
  }
}

export function addPole(near,x,z,height,ink){near.trunk.add([x,height/2,z],[.03,height,.03],ink);}

export function addRidgePylons(far,ridgeHeight,ridge){
  for(const x of [-95,-55,-15,25,65,105]){
    const y=ridgeHeight(ridge,x),z=ridge.z+.3,steel=0x6f8a94;
    far.trunk.add([x-.7,y+3.5,z],[.09,7.2,.09],steel,0,-.19);
    far.trunk.add([x+.7,y+3.5,z],[.09,7.2,.09],steel,0,.19);
    far.box.add([x,y+6.3,z],[3.4,.12,.12],steel);
    far.box.add([x,y+5.1,z],[2.4,.12,.12],steel);
  }
}

export function addSwimExitArch({near,sign,teal}){
  for(const z of [-1.55,1.55])near.trunk.add([-7.6,1.35,z],[.3,2.7,.3],teal);
  near.box.add([-7.6,2.95,0],[.62,.62,3.72],teal);
  sign('SWIM EXIT',[-7.28,2.95,0],{w:2.2,h:.42,bg:teal,rotY:Math.PI/2});
  sign('SWIM EXIT',[-7.92,2.95,0],{w:2.2,h:.42,bg:teal,rotY:-Math.PI/2});
}

export function addLifeguardChair(near,{cream,coral}){
  for(const [dx,dz] of [[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]])near.trunk.add([-9.3+dx,.8,-4.6+dz],[.035,1.6,.035],cream);
  near.box.add([-9.3,1.62,-4.6],[.95,.08,.95],cream);
  near.box.add([-9.3,2.0,-5.02],[.95,.7,.06],coral);
}

export function addParasol(near,x,z,color,{ink,cream}){
  near.trunk.add([x,1.0,z],[.025,2.0,.025],ink);
  near.cone.add([x,2.05,z],[1.1,.45,1.1],color);
  near.box.add([x+.3,.02,z+.6],[.8,.03,1.5],cream);
}

export function addRackRail({R,group,x0,x1,barY,z,metal}){
  R.rod(group,[x0-.35,barY,z],[x1+.35,barY,z],.026,metal);
  for(let k=0;k<=4;k++){
    const x=x0-.35+k*(x1-x0+.7)/4;
    for(const side of [-1,1])R.rod(group,[x,0,z+side*.4],[x,barY,z],.022,metal);
  }
}

export function addRoadDash(near,x,cream){near.box.add([x,.014,0],[.7,.012,.08],cream);}

export function addFinishArch({near,sign,coral,ink}){
  for(const z of [-2.05,2.05])near.box.add([34,1.5,z],[.5,3.0,.5],coral);
  near.box.add([34,3.2,0],[.56,.8,4.6],0xc94f3a);
  near.box.add([34,3.83,0],[.24,.42,1.2],ink);
  sign('FINISH',[33.7,3.2,0],{w:3.2,h:.56,bg:0xc94f3a,rotY:-Math.PI/2});
  sign('FINISH',[34.3,3.2,0],{w:3.2,h:.56,bg:0xc94f3a,rotY:Math.PI/2});
}

export function addBleachers(near){
  for(const [z,height] of [[-3.9,.6],[-4.5,1.2],[-5.1,1.8]])near.box.add([31,height/2,z],[7,height,.6],0xead9b8);
}

export function addTransitionCrates(near,{teal,water}){
  for(let i=0;i<4;i++){
    near.box.add([12.6+i*1.05,1.05,-6.4],[.9,2.1,.9],i%2?teal:water);
    near.box.add([12.6+i*1.05,2.16,-6.4],[.98,.12,.98],0xfff4e0);
  }
}
