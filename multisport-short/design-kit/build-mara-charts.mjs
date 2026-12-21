import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs/promises';
import {buildCharts,describeRegions,axisToRegionCentroid,diagnosticGeometry,fitRegionAxis,axisAngleDeg,stretchProfile,reassignByPlane} from './uvcharts.mjs';
const root='../clay-preview/';
const bytes=await fs.readFile(root+'seamless-mara.glb');
const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
let body;gltf.scene.traverse(o=>{if(o.isSkinnedMesh)body=o;});
gltf.scene.updateMatrixWorld(true);body.skeleton.calculateInverses();
const j=n=>body.skeleton.bones.find(b=>b.name===n).getWorldPosition(new T.Vector3()).toArray();
const pair=(a,b)=>{const o=j(a),e=j(b);return {origin:o,axis:e.map((v,i)=>v-o[i])};};
const defs=[];const add=(name,a,b,zero=[1,0,0],exempt=false)=>defs.push({name,...pair(a,b),zero,exempt});
add('TORSO','Pelvis','Neck');
const audit=JSON.parse(await fs.readFile(root+'uv-region-ids.json','utf8'));
const names=['TORSO','NECK_HEAD','UPPERARM_L','FOREARM_L','HAND_L','THIGH_L','CALF_L','FOOT_L','UPPERARM_R','FOREARM_R','HAND_R','THIGH_R','CALF_R','FOOT_R'];
const triRegion=audit.triRegion.map(n=>names.indexOf(n)); if(triRegion.some(n=>n<0))throw Error('unmapped tri region');
const centroidAxis=(name,bone,zero,exempt)=>{const idx=names.indexOf(name),origin=j(bone),axis=axisToRegionCentroid(body.geometry,triRegion,idx,origin);defs.push({name,origin,axis,zero,exempt});};
const addSeg=(name,a,b,zero=[1,0,0],exempt=false)=>defs.push({name,...pair(a,b),zero,exempt});
addSeg('NECK_HEAD','Neck','Head',[1,0,0],true);
for(const s of [-1,1]){const side=s===-1?'L':'R';addSeg(`UPPERARM_${side}`,`UpperArm${s}`,`Forearm${s}`);addSeg(`FOREARM_${side}`,`Forearm${s}`,`Hand${s}`);centroidAxis(`HAND_${side}`,`Hand${s}`,[1,0,0],true);addSeg(`THIGH_${side}`,`Thigh${s}`,`Shin${s}`);addSeg(`CALF_${side}`,`Shin${s}`,`Foot${s}`);centroidAxis(`FOOT_${side}`,`Foot${s}`,[0,1,0],true);}
defs.sort((a,b)=>names.indexOf(a.name)-names.indexOf(b.name));
const distal={UPPERARM_L:'FOREARM_L',UPPERARM_R:'FOREARM_R',FOREARM_L:'HAND_L',FOREARM_R:'HAND_R',THIGH_L:'CALF_L',THIGH_R:'CALF_R',CALF_L:'FOOT_L',CALF_R:'FOOT_R'};
const axisRows=[];for(const d of defs){if(!distal[d.name])continue;const fit=fitRegionAxis(body.geometry,triRegion,names.indexOf(d.name),{towardsRegion:names.indexOf(distal[d.name])});const ang=axisAngleDeg(d.axis,fit.axis),originMm=Math.hypot(...d.origin.map((v,i)=>v-fit.origin[i]))*997.7093549382801,boneLen=Math.hypot(...d.axis)*997.7093549382801,fitLen=Math.hypot(...fit.axis)*997.7093549382801;axisRows.push({region:d.name,angleDeg:ang,originDistanceMm:originMm,boneLengthMm:boneLen,fittedLengthMm:fitLen});if(ang>8){d.origin=fit.origin;d.axis=fit.axis;}}
console.table(axisRows);
const sourceTriangles=body.geometry.index ? body.geometry.index.count/3 : body.geometry.attributes.position.count/3; if(triRegion.length!==sourceTriangles)throw Error(`triRegion length ${triRegion.length} != ${sourceTriangles}`);
const skinI=body.geometry.attributes.skinIndex,skinW=body.geometry.attributes.skinWeight,computed=[];for(let t=0;t<triRegion.length;t++){const sums={};for(let q=0;q<3;q++){const vi=t*3+q;for(let k=0;k<4;k++){const r=audit.boneToRegion[body.skeleton.bones[skinI.getComponent(vi,k)].name];sums[r]=(sums[r]||0)+skinW.getComponent(vi,k);}}computed.push(Object.entries(sums).sort((a,b)=>b[1]-a[1])[0][0]);}const mismatchCount=computed.reduce((n,r,i)=>n+(r!==audit.triRegion[i]),0);console.log('triangle count',triRegion.length,'position.count',body.geometry.attributes.position.count,'index.count',body.geometry.index?.count,'mismatchCount',mismatchCount);console.log('geometry',JSON.stringify({indexed:!!body.geometry.index,groups:body.geometry.groups.length,morphs:Object.keys(body.geometry.morphAttributes),attributes:Object.keys(body.geometry.attributes)}));if(mismatchCount)throw Error('region audit JSON stale: '+mismatchCount+' mismatches');
const thigh=j('Thigh1'),knee=j('Shin1'),thighLength=Math.hypot(...thigh.map((v,i)=>v-knee[i])),unitsToMm=430/thighLength;
console.log('thighLength',thighLength,'unitsToMm',unitsToMm,'standingHeightMm',2.1668*unitsToMm);
const sourceGeometry=body.geometry;const built=buildCharts(body.geometry,triRegion,defs,{unitsToMm,atlasSize:2048,padPx:8,uvAttrName:'uv1'});
// Baseline A/B: restore bone axes first, then compare one fitted region at a time.
const boneDefs=defs.map(d=>({...d,origin:[...d.origin],axis:[...d.axis]}));
const limbNames=['UPPERARM_L','UPPERARM_R','FOREARM_L','FOREARM_R','THIGH_L','THIGH_R','CALF_L','CALF_R'];
for(const n of limbNames){const i=names.indexOf(n),bd=boneDefs.find(x=>x.name===n);if(n.startsWith('UPPERARM')){const s=n.endsWith('L')?-1:1;Object.assign(bd,pair(`UpperArm${s}`,`Forearm${s}`));}else if(n.startsWith('FOREARM')){const s=n.endsWith('L')?-1:1;Object.assign(bd,pair(`Forearm${s}`,`Hand${s}`));}else if(n.startsWith('THIGH')){const s=n.endsWith('L')?-1:1;Object.assign(bd,pair(`Thigh${s}`,`Shin${s}`));}else{const s=n.endsWith('L')?-1:1;Object.assign(bd,pair(`Shin${s}`,`Foot${s}`));}}
const chart=tr=>buildCharts(sourceGeometry,tr,boneDefs,{unitsToMm,atlasSize:2048,padPx:8,uvAttrName:'uv1'}),ab=[];for(const n of limbNames){const b=chart(triRegion).metrics.regions[n],d=boneDefs.map(x=>({...x,origin:[...x.origin],axis:[...x.axis]})),f=fitRegionAxis(sourceGeometry,triRegion,names.indexOf(n),{towardsRegion:names.indexOf(({UPPERARM_L:'FOREARM_L',UPPERARM_R:'FOREARM_R',FOREARM_L:'HAND_L',FOREARM_R:'HAND_R',THIGH_L:'CALF_L',THIGH_R:'CALF_R',CALF_L:'FOOT_L',CALF_R:'FOOT_R'})[n])});Object.assign(d.find(x=>x.name===n),{origin:f.origin,axis:f.axis});const fm=chart(triRegion).metrics.regions[n];const ff=buildCharts(sourceGeometry,triRegion,d,{unitsToMm,atlasSize:2048,padPx:8,uvAttrName:'uv1'}).metrics.regions[n];ab.push({region:n,boneP95:fm.stretchP95,fittedP95:ff.stretchP95,boneFoldovers:fm.foldovers,fittedFoldovers:ff.foldovers,boneOverlap:fm.overlapPixels,fittedOverlap:ff.overlapPixels,selected:ff.stretchP95<fm.stretchP95?'fitted':'bone'});if(ff.stretchP95<fm.stretchP95){Object.assign(boneDefs.find(x=>x.name===n),{origin:f.origin,axis:f.axis});}}
const torsoId=names.indexOf('TORSO'),trRows=[];for(const [kind,offsets] of [['THIGH',[0,40,80,120,160,200]],['UPPERARM',[-60,-30,0,30,60,90]]])for(const offset of offsets){const tr=Int32Array.from(triRegion);let moved=0;for(const side of ['L','R']){const s=side==='L'?-1:1,from=names.indexOf(`${kind}_${side}`),prox=kind==='THIGH'?`Thigh${s}`:`UpperArm${s}`,dist=kind==='THIGH'?`Shin${s}`:`Forearm${s}`,out=reassignByPlane(sourceGeometry,tr,{from,to:torsoId,point:j(prox),normal:pair(prox,dist).axis,offsetMm:offset,unitsToMm});tr.set(out.triRegion);moved+=out.moved;}const res=buildCharts(sourceGeometry,tr,boneDefs,{unitsToMm,atlasSize:2048,padPx:8,uvAttrName:'uv1'}),m=res.metrics,row={kind,offsetMm:offset,moved,left:m.regions[`${kind}_L`],right:m.regions[`${kind}_R`],torso:m.regions.TORSO,overlapPixels:m.overlapPixels,crossChartOverlapPixels:m.crossChartOverlapPixels,densitySpread:m.densitySpreadAcrossRegions,metrics:m};trRows.push(row);}
await fs.writeFile('uv-trim-sweep.json',JSON.stringify({axisAB:ab,rows:trRows},null,2));console.log('A/B table');console.table(ab);console.log('TRIM sweep');console.table(trRows.map(x=>({kind:x.kind,offset:x.offsetMm,moved:x.moved,leftP95:x.left.stretchP95,leftFold:x.left.foldovers,leftOverlap:x.left.overlapPixels,rightP95:x.right.stretchP95,rightFold:x.right.foldovers,rightOverlap:x.right.overlapPixels,torsoP95:x.torso.stretchP95,torsoFold:x.torso.foldovers,torsoOverlap:x.torso.overlapPixels,global:x.overlapPixels,cross:x.crossChartOverlapPixels,density:x.densitySpread})));
const bestThigh=trRows.find(x=>x.kind==='THIGH'&&x.left.stretchP95<=1.5&&x.right.stretchP95<=1.5&&x.torso.stretchP95<=1.5)||trRows.find(x=>x.kind==='THIGH'&&x.offsetMm===120);
const bestArm=trRows.find(x=>x.kind==='UPPERARM'&&x.left.stretchP95<=1.5&&x.right.stretchP95<=1.5&&x.torso.stretchP95<=1.5)||trRows.find(x=>x.kind==='UPPERARM'&&x.offsetMm===30);
const finalTri=Int32Array.from(triRegion);for(const [kind,offset] of [['THIGH',bestThigh.offsetMm],['UPPERARM',bestArm.offsetMm]])for(const side of ['L','R']){const s=side==='L'?-1:1,prox=kind==='THIGH'?`Thigh${s}`:`UpperArm${s}`,dist=kind==='THIGH'?`Shin${s}`:`Forearm${s}`,out=reassignByPlane(sourceGeometry,finalTri,{from:names.indexOf(`${kind}_${side}`),to:torsoId,point:j(prox),normal:pair(prox,dist).axis,offsetMm:offset,unitsToMm});finalTri.set(out.triRegion);}
const finalRes=buildCharts(sourceGeometry,finalTri,boneDefs,{unitsToMm,atlasSize:2048,padPx:8,uvAttrName:'uv1'});await fs.writeFile('uv-chart-atlas.json',JSON.stringify(finalRes.atlas,null,2));await fs.writeFile('uv-chart-metrics.json',JSON.stringify({metrics:finalRes.metrics,selectedOffsets:{thigh:bestThigh.offsetMm,upperarm:bestArm.offsetMm}},null,2));const heat=diagnosticGeometry(finalRes);await fs.writeFile('uv-heatmap-data.json',JSON.stringify({position:Array.from(heat.attributes.position.array),color:Array.from(heat.attributes.color.array)}));
await fs.writeFile('uv-chart-atlas.json',JSON.stringify(finalRes.atlas,null,2));await fs.writeFile('uv-xref.json',JSON.stringify(Array.from(finalRes.xref)));
body.geometry=finalRes.geometry;globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(x=>{this.result=x;this.onloadend?.()})}readAsDataURL(blob){blob.arrayBuffer().then(x=>{this.result='data:'+blob.type+';base64,'+Buffer.from(x).toString('base64');this.onloadend?.()})}};
const derived=await new GLTFExporter().parseAsync(gltf.scene,{binary:true,animations:gltf.animations});await fs.writeFile(root+'seamless-mara.uv.glb',Buffer.from(derived));
process.exit(0);
const debugNames=['UPPERARM_R','FOREARM_R','THIGH_R'],bonePairs={UPPERARM_R:['UpperArm1','Forearm1','Forearm_R'],FOREARM_R:['Forearm1','Hand1','HAND_R'],THIGH_R:['Thigh1','Shin1','CALF_R']};
const debug={};for(const name of debugNames){const d=defs.find(x=>x.name===name),[prox,dist,toward]=bonePairs[name],fit=fitRegionAxis(sourceGeometry,triRegion,names.indexOf(name),{towardsRegion:names.indexOf(toward)}),desc=describeRegions(sourceGeometry,triRegion,defs,{unitsToMm})[name],bb={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};for(let t=0;t<triRegion.length;t++)if(triRegion[t]===names.indexOf(name))for(let q=0;q<3;q++){const vi=t*3+q,p=[sourceGeometry.attributes.position.getX(vi),sourceGeometry.attributes.position.getY(vi),sourceGeometry.attributes.position.getZ(vi)];for(let k=0;k<3;k++){bb.min[k]=Math.min(bb.min[k],p[k]*unitsToMm);bb.max[k]=Math.max(bb.max[k],p[k]*unitsToMm);}}debug[name]={regionDef:{origin:d.origin,axis:d.axis,zero:d.zero},proximalJoint:{name:prox,positionMeshLocal:j(prox)},distalJoint:{name:dist,positionMeshLocal:j(dist)},fitRegionAxis:fit,axisAngleDeg:axisAngleDeg(pair(prox,dist).axis,fit.axis),stretchProfile:stretchProfile(built,defs,name,10),describe:desc,boundsMm:bb};}
await fs.writeFile('debug-axes.json',JSON.stringify(debug,null,2));
body.geometry=built.geometry;
const described=describeRegions(sourceGeometry,triRegion,defs,{unitsToMm});
const dg=diagnosticGeometry(built);await fs.writeFile('uv-heatmap-data.json',JSON.stringify({position:Array.from(dg.attributes.position.array),color:Array.from(dg.attributes.color.array)}));
await fs.writeFile('uv-chart-metrics.json',JSON.stringify({metrics:built.metrics},null,2));
const thighCompare={left:described.THIGH_L,right:described.THIGH_R,bindPose:{hipL:j('Thigh-1'),hipR:j('Thigh1'),kneeL:j('Shin-1'),kneeR:j('Shin1')}};
await fs.writeFile('uv-chart-diagnosis.json',JSON.stringify({describe:described,thighCompare},null,2));
const xref=Array.from(built.xref);await fs.writeFile('uv-xref.json',JSON.stringify(xref));
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(x=>{this.result=x;this.onloadend?.()})}readAsDataURL(blob){blob.arrayBuffer().then(x=>{this.result='data:'+blob.type+';base64,'+Buffer.from(x).toString('base64');this.onloadend?.()})}};
const out=await new GLTFExporter().parseAsync(gltf.scene,{binary:true,animations:gltf.animations});await fs.writeFile(root+'seamless-mara.uv.glb',Buffer.from(out));
console.log('metrics',JSON.stringify(built.metrics));










