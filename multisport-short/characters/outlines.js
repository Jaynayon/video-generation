import * as THREE from 'three';

const INK=0x264653;

// `normal` names the GLSL normal to push along. Skinned meshes use objectNormal, which three
// declares only when skinning (or an environment map) is on; plain meshes must use the raw
// `normal` attribute or the shader fails to compile.
function expandedBackfaceMaterial({color,thickness,cacheKey,normal='objectNormal'}){
  const material=new THREE.MeshBasicMaterial({color,side:THREE.BackSide,depthWrite:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.uOutline={value:thickness};
    shader.vertexShader='uniform float uOutline;\n'+shader.vertexShader.replace(
      '#include <skinning_vertex>',
      `#include <skinning_vertex>\n transformed += normalize(${normal}) * uOutline;`,
    );
  };
  material.customProgramCacheKey=()=>cacheKey;
  return material;
}

export function addCharacterOutline(person,{color=INK,thickness=.010}={}){
  const mesh=person.getObjectByProperty('isSkinnedMesh',true);
  if(!mesh)return null;
  const hull=new THREE.SkinnedMesh(mesh.geometry,expandedBackfaceMaterial({
    color,thickness,cacheKey:'project-character-outline-v1',
  }));
  hull.bind(mesh.skeleton,mesh.bindMatrix);
  hull.position.copy(mesh.position);hull.quaternion.copy(mesh.quaternion);hull.scale.copy(mesh.scale);
  hull.renderOrder=mesh.renderOrder-1;hull.frustumCulled=false;hull.userData.isOutlineHull=true;
  mesh.parent.add(hull);
  return hull;
}

// A copy of a geometry whose normals are averaged across every point that shares a position. Bevelled and boxy parts
// (saddle, arm pads) have a separate normal per face, so a shell pushed along them splits into strips with gaps;
// with shared normals the shell stays closed. Found on Video 005's studio bike, 2026-12-24.
const smoothCache=new WeakMap();
function smoothNormalGeometry(geometry){
  if(smoothCache.has(geometry))return smoothCache.get(geometry);
  const g=geometry.clone(),pos=g.attributes.position,src=geometry.attributes.normal,sums=new Map(),key=i=>`${Math.round(pos.getX(i)*1e3)},${Math.round(pos.getY(i)*1e3)},${Math.round(pos.getZ(i)*1e3)}`;
  for(let i=0;i<pos.count;i++){const k=key(i),s=sums.get(k)||sums.set(k,new THREE.Vector3()).get(k);s.x+=src.getX(i);s.y+=src.getY(i);s.z+=src.getZ(i);}
  const out=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){const s=sums.get(key(i)).clone();if(s.lengthSq()<1e-8)s.set(src.getX(i),src.getY(i),src.getZ(i));s.normalize();out.set([s.x,s.y,s.z],i*3);}
  g.setAttribute('normal',new THREE.BufferAttribute(out,3));smoothCache.set(geometry,g);return g;
}

export function addBikeOutline(root,{thickness=8,colorScale=.45}={}){
  const meshes=[];
  root.traverse(object=>{
    if(!object.isMesh||object.userData.isOutlineHull||!object.geometry?.attributes?.normal)return;
    const materials=Array.isArray(object.material)?object.material:[object.material];
    if(materials.some(material=>material?.transparent))return;
    meshes.push(object);
  });
  for(const mesh of meshes){
    const source=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
    const color=(source?.color?.clone()||new THREE.Color(INK)).multiplyScalar(colorScale);
    const hull=new THREE.Mesh(smoothNormalGeometry(mesh.geometry),expandedBackfaceMaterial({
      color,thickness,cacheKey:'project-bike-outline-v2',normal:'normal',
    }));
    hull.position.copy(mesh.position);hull.quaternion.copy(mesh.quaternion);hull.scale.copy(mesh.scale);
    hull.renderOrder=mesh.renderOrder-1;hull.frustumCulled=false;hull.userData.isOutlineHull=true;
    mesh.parent.add(hull);
  }
  return meshes.length>0;
}
