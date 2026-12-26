export function addLakesideClouds(cloudBatch,rr){
  for(let i=0;i<8;i++){
    const x=-170+i*48+rr(-12,12),y=rr(30,66),scale=rr(.8,1.4);
    cloudBatch.add([x,y,-210],[12*scale,2.6*scale,3],0xffffff);
    cloudBatch.add([x+7*scale,y+1.4*scale,-209],[8*scale,2.2*scale,3],0xffffff);
    cloudBatch.add([x-6*scale,y-.8*scale,-209],[7*scale,1.8*scale,3],0xffffff);
  }
}

export function addLakesideSun(T,group){
  const sun=new T.Mesh(new T.SphereGeometry(7.5,28,18),new T.MeshBasicMaterial({color:new T.Color(1.9,1.45,.8),fog:false}));
  sun.position.set(-62,40,-230);sun.name='VenueSun';group.add(sun);return sun;
}
