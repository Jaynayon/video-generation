import * as R from '../../render/runtime.js';
import {buildBike} from '../../animations/cycling/bikes.js';

let bikeTemplate=null;

// A grounded, outlined road-bike template for venue rack instances.
export function buildRackedBike(scale){
  if(!bikeTemplate){
    const bike=buildBike('road');R.addBikeOutline(bike.group);
    const holder=new R.THREE.Group();holder.add(bike.group);holder.updateMatrixWorld(true);
    bike.group.position.y-=new R.THREE.Box3().setFromObject(holder).min.y;
    holder.traverse(object=>{
      if(object.isMesh&&!object.userData.isOutlineHull&&!object.material.transparent){
        object.castShadow=true;object.receiveShadow=true;
      }
    });
    bikeTemplate=holder;
  }
  const copy=bikeTemplate.clone();copy.scale.setScalar(scale);return copy;
}
