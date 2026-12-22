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
    const hull=new THREE.Mesh(mesh.geometry,expandedBackfaceMaterial({
      color,thickness,cacheKey:'project-bike-outline-v2',normal:'normal',
    }));
    hull.position.copy(mesh.position);hull.quaternion.copy(mesh.quaternion);hull.scale.copy(mesh.scale);
    hull.renderOrder=mesh.renderOrder-1;hull.frustumCulled=false;hull.userData.isOutlineHull=true;
    mesh.parent.add(hull);
  }
  return meshes.length>0;
}
