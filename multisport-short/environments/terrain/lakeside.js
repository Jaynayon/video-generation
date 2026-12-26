import * as R from '../../render/runtime.js';

// Venue map, water and terrain shapes for the connected lakeside environment.
export const SHORE=[[-15,40],[-14,22],[-12.5,12],[-11,4],[-11.5,-3],[-9,-9],[-2,-13.2],[8,-13],[14,-11],[20,-10.5],[34,-9.5],[50,-11],[95,-10]];
export const GRASS=[[-9,40],[-8.5,22],[-7.5,12],[-6.5,4],[-6,-2],[-4,-7.5],[0,-11.6],[8,-11.4],[14,-9.4],[20,-9],[34,-8],[50,-9.5],[95,-8.5]];
export const RIDGES=[
  {z:-66,base:4,amp:3,seed:1.3,color:0x9cc29a},
  {z:-82,base:8,amp:5,seed:4.1,color:0x8fb8a0},
  {z:-102,base:13,amp:7,seed:7.7,color:0x86aeaa},
  {z:-130,base:19,amp:9,seed:2.2,color:0x8aa9b8},
];
export const ridgeHeight=(ridge,x)=>Math.max(.6,ridge.base+ridge.amp*(.55*Math.sin(x*.021+ridge.seed)+.3*Math.sin(x*.047+ridge.seed*1.7)+.15*Math.sin(x*.11+ridge.seed*2.9)));

export function addLand(T,group,points,close,color,y){
  const pts=new T.SplineCurve(points.map(([x,z])=>new T.Vector2(x,-z))).getPoints(160),shape=new T.Shape();
  shape.moveTo(pts[0].x,pts[0].y);
  for(const point of pts.slice(1))shape.lineTo(point.x,point.y);
  for(const [x,z] of close)shape.lineTo(x,-z);
  shape.closePath();
  const mesh=new T.Mesh(new T.ShapeGeometry(shape),R.material(color,.96));
  mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;group.add(mesh);return mesh;
}

export function addLakesideWaterAndLand({T,group,plane}){
  const water=plane(700,520,0x2ba3aa,[0,-.16,-60],.75);water.name='VenueWater';
  addLand(T,group,SHORE,[[95,40]],0xe9d3a4,-.03);
  addLand(T,group,GRASS,[[95,40]],0x93b47e,-.02);
  const shoreCurve=new T.CatmullRomCurve3(SHORE.map(([x,z])=>new T.Vector3(x,-.13,z)));
  const foam=new T.Mesh(new T.TubeGeometry(shoreCurve,200,.11,6,false),R.material(0xfff8ea,.9));group.add(foam);
  const shorePoints=shoreCurve.getPoints(500);
  const farEdge=[];
  for(let x=-260;x<=260;x+=10)farEdge.push([x,-44+1.6*Math.sin(x*.05)+.8*Math.sin(x*.13+1)]);
  addLand(T,group,farEdge.map(([x,z])=>[x,z+1.3]),[[260,-300],[-260,-300]],0xc9a877,-.1);
  addLand(T,group,farEdge,[[260,-300],[-260,-300]],0x9bbf8f,-.04);
  return {water,shorePoints};
}

export function addLakesideRidges({T,group}){
  const ridges=RIDGES.map(ridge=>{
    const shape=new T.Shape();shape.moveTo(-300,-2);
    for(let x=-300;x<=300;x+=4)shape.lineTo(x,ridgeHeight(ridge,x));
    shape.lineTo(300,-2);shape.closePath();
    const mesh=new T.Mesh(new T.ShapeGeometry(shape),R.material(ridge.color,.98));
    mesh.position.z=ridge.z;mesh.userData.scenerySurface='plaster';group.add(mesh);return mesh;
  });
  for(const [ridgeIndex,x,turn] of [[1,-150,1],[2,-185,1],[1,165,-1],[2,200,-1]]){
    const side=ridges[ridgeIndex].clone();side.position.set(x,0,-40);side.rotation.y=turn*Math.PI/2;group.add(side);ridges.push(side);
  }
  return ridges;
}
