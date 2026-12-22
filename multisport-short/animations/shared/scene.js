import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const C={teal:0x17b0a4,coral:0xf9604b,gold:0xffc85a,ink:0x2b394d,cream:0xf8f2e4,
  skin:0xa96340,hair:0x171411,blush:0xe18869,water:0x258e96,track:0xb5634c};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const portrait=new URLSearchParams(location.search).has('short');
const W=portrait?540:1920,H=portrait?960:1080;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,W/H,.1,100);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(W,H,false); renderer.setPixelRatio(1);
renderer.domElement.width=W; renderer.domElement.height=H;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.02; document.body.appendChild(renderer.domElement);
scene.add(camera);

function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
const grain=texture(256,256,(g,w,h)=>{
  let seed=194;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){let v=124+Math.floor(rand()*14);
    im.data.set([v,v,v,255],i*4);}g.putImageData(im,0,0);
  g.strokeStyle='rgba(155,155,155,.22)';g.lineWidth=.7;
  for(let r=7;r<140;r+=4){g.beginPath();g.ellipse(74,93,r,r*.72,-.3,0,Math.PI*2);g.stroke();}
}); grain.colorSpace=T.NoColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);
const patina=texture(256,256,(g,w,h)=>{
  let seed=7421;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=249+Math.round(1.5*Math.sin(x*.055)*Math.cos(y*.047)+2*(rnd()-.5));
    im.data.set([v,v,v,255],4*(y*w+x));}g.putImageData(im,0,0);
  g.strokeStyle='rgba(215,215,215,.13)';g.lineWidth=.7;
  for(let r=12;r<100;r+=3.6){g.beginPath();g.ellipse(97,110,r,r*.68,-.45,.1,5.7);g.stroke();}
});patina.wrapS=patina.wrapT=T.RepeatWrapping;patina.repeat.set(2,2);
const mats=new Map();
function mat(color,kind='clay'){
  const key=color+'-'+kind;if(mats.has(key))return mats.get(key);
  const m=new T.MeshPhysicalMaterial({color,roughness:kind==='water'?.42:kind==='skin'?.76:.89,metalness:0,
    map:patina,bumpMap:grain,bumpScale:kind==='cloth'?.004:.0018,
    sheen:kind==='cloth'?.25:kind==='skin'?.15:.08,sheenRoughness:.9,
    emissive:kind==='skin'?0x5a2113:0x000000,emissiveIntensity:kind==='skin'?.045:0});
  mats.set(key,m);return m;
}
const skin=mat(C.skin,'skin'),hair=mat(C.hair),ink=mat(C.ink),cream=mat(C.cream),gold=mat(C.gold),
  teal=mat(C.teal,'cloth'),coral=mat(C.coral,'cloth');

function mesh(geo,material,parent=scene){const o=new T.Mesh(geo,material);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
const sphereGeo=new T.SphereGeometry(1,48,32);
// Tiny continuous irregularities keep the silhouettes gently hand shaped.
{const p=sphereGeo.attributes.position;for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.004*Math.sin(5*x+2*z)*Math.sin(4*y-3*z);
  p.setXYZ(i,x*k,y*k,z*k);}sphereGeo.computeVertexNormals();}
function oval(parent,m,p,s){const o=mesh(sphereGeo,m,parent);o.position.copy(p);o.scale.set(...s);return o;}
function box(parent,m,p,s,r=.08){const o=mesh(new RoundedBoxGeometry(...s,4,r),m,parent);o.position.copy(p);return o;}
function rod(parent,m,a,b,r){const d=b.clone().sub(a),len=d.length();
  const o=mesh(new T.CapsuleGeometry(r,Math.max(.001,len),8,24),m,parent);
  o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
function tube(parent,m,points,r){const curve=new T.CatmullRomCurve3(points);
  return mesh(new T.TubeGeometry(curve,32,r,16,false),m,parent);}
function ring(parent,m,p,R,r){const o=mesh(new T.TorusGeometry(R,r,16,64),m,parent);o.position.copy(p);return o;}
function group(parent=scene){const g=new T.Group();parent.add(g);return g;}

const sky=texture(1024,576,(g,w,h)=>{let grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#526f70');grad.addColorStop(.62,'#63817d');grad.addColorStop(1,'#77908a');
  g.fillStyle=grad;g.fillRect(0,0,w,h);});scene.background=sky;
scene.add(new T.HemisphereLight(0xffedcf,0x86c9dd,1.55));
const key=new T.DirectionalLight(0xffd29b,2.75);key.position.set(4,3.7,3);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.5,far:30});
key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00035;key.shadow.normalBias=.025;key.shadow.radius=4;scene.add(key);
const rim=new T.DirectionalLight(0x8cdfff,1.15);rim.position.set(-3,3,-5);scene.add(rim);
const fill=new T.DirectionalLight(0xffe1bc,.55);fill.position.set(-4,2,3);scene.add(fill);

// Soft studio contact shadows supplement the directional shadow map.
const shadowTex=texture(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,3,64,64,63);
  r.addColorStop(0,'rgba(34,27,48,.34)');r.addColorStop(.5,'rgba(34,27,48,.16)');r.addColorStop(1,'rgba(34,27,48,0)');
  g.fillStyle=r;g.fillRect(0,0,w,h);});
function contact(parent,x,z,sx,sz,y=.012){const o=new T.Mesh(new T.PlaneGeometry(sx,sz),
  new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
  o.rotation.x=-Math.PI/2;o.position.set(x,y,z);parent.add(o);return o;}

// A single softly shaded sun per scene, placed in camera space.
const sun=mesh(new T.SphereGeometry(1,64,32),mat(C.gold),camera);
sun.castShadow=false;sun.receiveShadow=false;
function placeSun(kind){sun.visible=kind==='cycle';sun.position.set(-15.6,8.48,-52);sun.scale.set(6.84,6.84,.35);}

// A restrained depth pass softens distant scenery and adds a gentle lens vignette.
const target=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:true});
target.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);target.samples=portrait?0:2;
const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
const postMat=new T.ShaderMaterial({uniforms:{colorTex:{value:target.texture},depthTex:{value:target.depthTexture},
  focus:{value:4.8},nearZ:{value:.1},farZ:{value:100}},vertexShader:`
  varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D colorTex;uniform sampler2D depthTex;
  uniform float focus,nearZ,farZ;varying vec2 uv0;
  void main(){float d=texture2D(depthTex,uv0).x;
    float z=(nearZ*farZ)/(farZ-d*(farZ-nearZ));
    float blur=clamp((z-focus-1.0)/4.,0.,1.)*2.1;
    vec2 px=vec2(blur/${W}.,blur/${H}.);
    vec4 c=texture2D(colorTex,uv0)*.28;
    c+=texture2D(colorTex,uv0+vec2(px.x,0.))*.12;
    c+=texture2D(colorTex,uv0-vec2(px.x,0.))*.12;
    c+=texture2D(colorTex,uv0+vec2(0.,px.y))*.12;
    c+=texture2D(colorTex,uv0-vec2(0.,px.y))*.12;
    c+=texture2D(colorTex,uv0+px)*.06;
    c+=texture2D(colorTex,uv0-px)*.06;
    c+=texture2D(colorTex,uv0+vec2(px.x,-px.y))*.06;
    c+=texture2D(colorTex,uv0+vec2(-px.x,px.y))*.06;
    c.rgb*=1.-.12*smoothstep(.32,.75,length(uv0-.5));
    gl_FragColor=c;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),postMat));

function makeHead(parent,capColor=null){
  const h=group(parent);
  const faceGeo=sphereGeo.clone(),pos=faceGeo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const blush=Math.exp(-((x-.75)**2/.13+(y+.22)**2/.075+(Math.abs(z)-.57)**2/.12));
    colors.push(1,1-.23*blush,1-.20*blush);
  }
  faceGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const faceMat=skin.clone();faceMat.vertexColors=true;
  const face=mesh(faceGeo,faceMat,h);face.scale.set(.29,.30,.285);
  h.userData.earless=true;
  // Local forward is +X. The eyes sit on the curved face.
  for(const z of [-.118,.118]){
    const eye=oval(h,ink,V(.254,.025,z),[.027,.040,.027]);eye.castShadow=false;
  }
  if(capColor!==null){
    const cap=oval(h,mat(capColor,'cloth'),V(-.025,.145,0),[.303,.183,.294]);
    cap.userData.headwear='cap';cap.userData.scalpCoverage='crown-side-rear';
    h.userData.scalpCoverage='crown-side-rear';
    const band=ring(h,mat(capColor),V(-.01,.09,0),.273,.022);band.rotation.x=Math.PI/2;band.scale.x=1.04;
  } else {
    const crown=oval(h,hair,V(-.059,.142,0),[.309,.202,.300]);
    crown.userData.headwear='hair';crown.userData.scalpCoverage='crown-side-rear';
    const back=oval(h,hair,V(-.224,.033,0),[.122,.225,.264]);
    back.userData.headwear='hair';back.userData.scalpCoverage='crown-side-rear';
    h.userData.scalpCoverage='crown-side-rear';
  }
  return h;
}

function torso(parent,shirt=teal,cap=null){
  const body=group(parent);
  const profile=[[-.045,.025],[-.02,.12],[.06,.157],[.20,.172],[.35,.181],
    [.43,.171],[.49,.131],[.535,.088],[.55,.082]];
  const curve=new T.SplineCurve(profile.map(([y,r])=>new T.Vector2(r,y)));
  const geo=new T.LatheGeometry(curve.getPoints(36),48),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)+.15*y,y,p.getZ(i)*1.26);}
  geo.computeVertexNormals();
  // Softly blended shoulder panels sit on the fabric surface.
  const panelMat=shirt.clone();panelMat.color.set(0xffffff);panelMat.vertexColors=true;
  const baseColor=shirt.color.clone(),accent=(shirt===coral?teal:coral).color;
  const colors=[];
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=Math.abs(p.getZ(i));
    const strength=T.MathUtils.smoothstep(y,.31,.45)*T.MathUtils.smoothstep(z,.10,.17);
    const c=baseColor.clone().lerp(accent,strength*.88);colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh(geo,panelMat,body);
  // Default race trisuit details, shared by the running and cycling rigs.
  tube(body,ink,[V(.18,.15,0),V(.218,.32,0),V(.215,.45,0),V(.17,.53,0)],.006);
  oval(body,gold,V(.218,.43,0),[.012,.023,.012]);
  const collar=ring(body,shirt,V(.081,.535,0),.086,.015);collar.rotation.x=Math.PI/2;collar.scale.x=1.03;
  oval(body,skin,V(.087,.558,0),[.098,.117,.098]);
  const head=makeHead(body,cap);head.position.set(.105,.807,0);
  return {body,head};
}

function solveKnee(a,b,l1,l2,pole){
  const dir=b.clone().sub(a),d=Math.max(.0001,dir.length());dir.normalize();
  const along=T.MathUtils.clamp((l1*l1-l2*l2+d*d)/(2*d),-l1,l1);
  const n=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize();
  return a.clone().addScaledVector(dir,along).addScaledVector(n,Math.sqrt(Math.max(0,l1*l1-along*along)));
}
function makeLimb(parent,m,r){
  const g=group(parent),geo=new T.CapsuleGeometry(r,1,16,40);
  const p=geo.attributes.position;
  // Gently taper the distal end while retaining rounded joint caps.
  for(let i=0;i<p.count;i++){
    const u=T.MathUtils.clamp((p.getY(i)+.5+r)/(1+2*r),0,1);
    const taper=1-.14*u*u*(3-2*u);
    p.setX(i,p.getX(i)*taper);p.setZ(i,p.getZ(i)*taper);
  }
  geo.computeVertexNormals();
  const a=mesh(geo,m,g);
  return {g,a,r,base:Float32Array.from(a.geometry.attributes.position.array)};
}
function setLimb(l,a,b){const d=b.clone().sub(a),len=d.length();
  l.g.position.copy(a).add(b).multiplyScalar(.5);l.g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
  const p=l.a.geometry.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,l.base[3*i+1]+Math.sign(l.base[3*i+1])*(len-1)/2);
  p.needsUpdate=true;l.a.geometry.computeBoundingSphere();
}
function makeRunner(parent,opts={}){
  const root=group(parent), shirt=opts.kai?coral:teal, shorts=ink;
  const hip=group(root);oval(hip,shorts,V(0,0,0),[.177,.160,.212]);
  const {body,head}=torso(hip,shirt);const legs=[],arms=[];
  for(const side of [-1,1]){
    const thigh=makeLimb(root,shorts,.105),shin=makeLimb(root,skin,.077);
    const shoe=group(root);oval(shoe,cream,V(.061,-.012,0),[.190,.078,.094]);
    oval(shoe,gold,V(.062,-.072,0),[.191,.027,.096]);
    for(let j=0;j<3;j++)tube(shoe,mat(C.teal,'cloth'),[V(.025+j*.043,.052,-.054),V(.025+j*.043,.062,0),V(.025+j*.043,.052,.054)],.008);
    const upper=makeLimb(root,skin,.069),lower=makeLimb(root,skin,.061);
    const hand=oval(root,skin,V(0,0,0),[.074,.081,.066]);
    legs.push({side,thigh,shin,shoe});arms.push({side,upper,lower,hand});
  }
  return {root,hip,body,head,legs,arms};
}
const mod=(x,n)=>((x%n)+n)%n;
function poseRun(r,t){
  const phase=mod(t,1),bob=.023*Math.cos((phase-.45)*Math.PI*4),hy=.731+bob;
  r.hip.position.set(0,hy,0);r.body.rotation.z=-.34;
  r.body.scale.set(1+.018*Math.cos(phase*Math.PI*4),1-.022*Math.cos(phase*Math.PI*4),1);
  r.head.rotation.z=.13+.045*Math.sin(phase*Math.PI*4);
  for(const l of r.legs){let p=mod(phase+(l.side===1?0:.5),1),x,lift;
    if(p<.4){x=28/75-(28/15)*p;lift=0;}else{let u=(p-.4)/.6;x=-28/75+(56/75)*(u*u*(3-2*u));lift=.23*Math.sin(Math.PI*u);}
    const a=V(0,hy,l.side*.11),b=V(x,.104+lift,l.side*.11);
    const k=solveKnee(a,b,.405,.395,V(1,0,0));setLimb(l.thigh,a,k);setLimb(l.shin,k,b);
    l.shoe.position.copy(b);l.shoe.rotation.z=lift>0?-.35*Math.sin(Math.PI*(p-.4)/.6):0;
    const impact=p<.14?1-p/.14:0;
    l.shoe.scale.set(1+.065*lift/.23+.04*impact,1-.045*lift/.23-.08*impact,1);
  }
  for(const a of r.arms){const p=mod(phase+(a.side===1?0:.5),1);
    const swing=-1.10*Math.cos(p*Math.PI*2),sh=V(.20,hy+.40,a.side*.196);
    const el=sh.clone().add(V(.29*Math.sin(swing),-.29*Math.cos(swing),a.side*.015));
    const hand=el.clone().add(V(.245*Math.sin(swing+1.10),-.245*Math.cos(swing+1.10),0));
    setLimb(a.upper,sh,el);setLimb(a.lower,el,hand);a.hand.position.copy(hand);
  }
}

const runWorld=group(),swimWorld=group(),cycleWorld=group();
function ground(parent,m){const o=box(parent,m,V(0,-.18,0),[80,.32,30],.08);o.castShadow=false;return o;}
function hills(parent,colors){
  box(parent,mat(0x627b77),V(0,2,-12),[80,9,.5],.15).castShadow=false;
  box(parent,mat(0x506e61),V(0,.015,-7),[80,.09,8],.035).castShadow=false;
  box(parent,mat(0x71837a),V(0,.28,-11.6),[80,.55,.35],.10).castShadow=false;
}
function runSet(){
  ground(runWorld,mat(C.track));
  hills(runWorld);
  for(let z=-4;z<=4;z+=1.25)box(runWorld,cream,V(0,-.003,z),[65,.023,.047],.02).castShadow=false;
  for(let x=-20;x<=20;x+=1.4){
    rod(runWorld,cream,V(x,.06,-2.45),V(x,.53,-2.45),.035);
    rod(runWorld,cream,V(x,.53,-2.45),V(x+1.4,.53,-2.45),.037);
  }
  for(let x=-22.4,i=0;x<=22.4;x+=4.7,i++){
    const z=-6.7-(i%2)*.45,h=1.25+[.05,.20,0,.13][i%4];
    const crown=[0x38694f,0x416f54,0x355f4a,0x48765b][i%4];
    rod(runWorld,mat(0x99523d),V(x,0,z),V(x,h,z),.11);
    oval(runWorld,mat(crown),V(x,h*1.55,z),[.48*h,.87*h,.48*h]);
    contact(runWorld,x,z,1.6*h,1.1*h);
  }
}
runSet();
const runner=makeRunner(runWorld);const runShadow=contact(runWorld,0,0,1.65,.66);
// A brief foot smear appears at the fastest part of the swing.
const smear=oval(runWorld,mat(C.cream),V(0,0,0),[.25,.025,.055]);
smear.material=new T.MeshPhysicalMaterial({color:C.cream,roughness:1,transparent:true,opacity:.29,depthWrite:false});
smear.castShadow=false;

function swimSet(){
  ground(swimWorld,mat(0x258e96,'water'));
  box(swimWorld,mat(0x587d7d),V(0,.8,-7),[80,2.5,5],.10);
  box(swimWorld,cream,V(0,.02,-4),[60,.16,1.35],.08);
  for(let x=-22;x<=22;x+=.47){
    for(const z of [-1.55,1.55])oval(swimWorld,gold,V(x,.055,z),[.20,.075,.10]);
  }
  for(let x=-20;x<=20;x+=1.1){
    box(swimWorld,mat(C.teal),V(x,.105,-4),[.018,.012,1.2],.005).castShadow=false;
  }
  for(let x=-12;x<=12;x+=1.6){
    const ripple=ring(swimWorld,mat(0x65dbd1,'water'),V(x,.005,Math.sin(x*3)*.75),.18,.012);
    ripple.rotation.x=Math.PI/2;ripple.scale.set(1.7,.55,1);ripple.castShadow=false;
  }
}
swimSet();
const swimmer=group(swimWorld);
const swimRoll=group(swimmer);swimRoll.position.y=.22;
const swimBody=group(swimRoll);swimBody.position.y=-.22;
// Horizontal body, raised head, and an arcing freestyle recovery.
oval(swimBody,teal,V(-.09,.22,0),[.45,.176,.223]);
oval(swimBody,ink,V(-.46,.20,0),[.19,.156,.204]);
// Matching trisuit leg panels and grippers.
for(const side of [-1,1]){
  oval(swimBody,ink,V(-.57,.19,side*.105),[.19,.105,.10]);
  oval(swimBody,coral,V(-.70,.19,side*.105),[.035,.10,.095]);
}
const swimHead=makeHead(swimBody,C.gold);
swimHead.position.set(.45,.27,0);
// Local +X is the gaze axis. Aim halfway between forward and the pool floor.
swimHead.rotation.z=-Math.PI/4;swimHead.rotation.y=0;
for(const z of [-.118,.118]){
  oval(swimHead,ink,V(.267,.025,z),[.036,.057,.055]);
  oval(swimHead,mat(0x568f94,'water'),V(.294,.027,z),[.018,.042,.041]);
}
// The strap climbs from the outer lens edges around the cap.
tube(swimHead,ink,[V(.26,.025,-.16),V(.10,.065,-.28),V(-.20,.12,-.22),
  V(-.32,.13,0),V(-.20,.12,.22),V(.10,.065,.28),V(.26,.025,.16)],.014);
tube(swimHead,ink,[V(.29,.025,-.07),V(.302,.03,0),V(.29,.025,.07)],.012);
const swimLegs=[-1,1].map(side=>({side,thigh:makeLimb(swimmer,skin,.09),
  shin:makeLimb(swimmer,skin,.065),foot:oval(swimmer,skin,V(0,0,0),[.16,.055,.075])}));
const swimArms=[-1,1].map(side=>{
  const hand=group(swimmer);
  // The local +X axis runs from wrist to fingertips.
  oval(hand,skin,V(.043,0,0),[.079,.037,.057]);
  oval(hand,skin,V(.105,-.004,0),[.067,.025,.047]);
  oval(hand,skin,V(.055,-.006,-side*.048),[.052,.025,.022]);
  return {side,upper:makeLimb(swimmer,skin,.068),lower:makeLimb(swimmer,skin,.058),hand};
});
function poseSwim(t){
  const phase=mod(t,1),a=2*Math.PI*phase;
  // +Z is the swimmer's right. Lower that shoulder at right entry.
  const roll=.30*Math.cos(a-.40);
  swimRoll.rotation.x=roll;
  swimHead.rotation.x=-roll*.55;
  const rolled=(p)=>p.clone().sub(V(0,.22,0)).applyAxisAngle(V(1,0,0),roll).add(V(0,.22,0));
  for(const arm of swimArms){
    const p=mod(phase+(arm.side<0?.5:0),1);
    const shoulder=rolled(V(.16,.26,arm.side*.18));
    // Rotate both links about the shoulder. The lower link trails during
    // recovery, then lengthens forward for entry. The upper arm traces the
    // back–up–front arc in the side view.
    const angle=-2*Math.PI*p-.20*Math.cos(2*Math.PI*p);
    const pull=p<.5?Math.sin(2*Math.PI*p):0;
    const recovery=p>=.5?Math.sin(2*Math.PI*(p-.5)):0;
    const smooth=(lo,hi,x)=>{const u=T.MathUtils.clamp((x-lo)/(hi-lo),0,1);return u*u*(3-2*u);};
    // Begin folding forward as the upper arm reaches 100–90 degrees
    // above the forward axis, then extend gradually into the entry.
    const reachBend=smooth(.69,.76,p)*(1-smooth(.79,.99,p));
    const foreAngle=angle-.70*pull-.90*reachBend;
    const elbow=shoulder.clone().add(V(.36*Math.cos(angle),.36*Math.sin(angle),arm.side*(.035+.10*recovery)));
    const hand=elbow.clone().add(V(.36*Math.cos(foreAngle),.36*Math.sin(foreAngle),-arm.side*.045));
    setLimb(arm.upper,shoulder,elbow);setLimb(arm.lower,elbow,hand);
    // Keep the palm and fingertips continuous with the forearm.
    const forward=hand.clone().sub(elbow).normalize();
    const up=V(0,0,1).cross(forward).normalize();
    const lateral=forward.clone().cross(up).normalize();
    arm.hand.position.copy(hand);
    arm.hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(forward,up,lateral));
  }
  for(const leg of swimLegs){
    // One downward beat per leg per full arm cycle, just before its catch.
    const p=a+(leg.side<0?Math.PI:0)+.40;
    const hip=rolled(V(-.50,.19,leg.side*.11));
    const knee=V(-.94,.14-.075*Math.cos(p-.45),leg.side*.12);
    const ankle=V(-1.31,.075-.15*Math.cos(p),leg.side*.13);
    setLimb(leg.thigh,hip,knee);setLimb(leg.shin,knee,ankle);
    leg.foot.position.copy(ankle).add(V(-.07,0,0));
    leg.foot.rotation.z=.22*Math.sin(p);
  }
}
for(let i=0;i<9;i++){
  const x=.42+Math.sin(i*2.7)*.48,z=.2+Math.cos(i*2.1)*.34;
  oval(swimmer,cream,V(x,.045+(i%3)*.045,z),[.09+(i%2)*.03,.035,.07]);
}
for(let i=0;i<3;i++){const o=ring(swimmer,mat(0x7ee3d3,'water'),V(-.15-i*.37,.014,0),.30+i*.06,.013);
  o.rotation.x=Math.PI/2;o.scale.set(1.7,.8,.32);o.castShadow=false;}
tube(swimmer,mat(0x9de7da,'water'),[V(.88,.015,-.18),V(1.10,.22,-.23),V(1.33,.025,-.30)],.025);
for(let i=0;i<5;i++)oval(swimmer,cream,V(1.04+i*.065,.12+Math.sin(i*1.8)*.065,-.25+Math.cos(i*2)*.10),[.024,.035,.024]);

function cycleSet(){
  ground(cycleWorld,ink);
  hills(cycleWorld);
  for(let x=-25;x<=25;x+=1.6)box(cycleWorld,gold,V(x,.004,0),[.75,.025,.055],.025).castShadow=false;
  for(const z of [-2.2,2.2])box(cycleWorld,cream,V(0,.004,z),[60,.025,.055],.025).castShadow=false;
  for(let x=-22;x<=22;x+=2.8){oval(cycleWorld,mat(0x577955),V(x,.10,-4),[.75,.20,.50]);}
}
cycleSet();
const bike=group(cycleWorld);
const rear=V(-.80,.41,0),front=V(.83,.41,0),crank=V(-.05,.40,0),seat=V(-.39,.88,0),bar=V(.53,.88,0);
for(const p of [rear,front]){
  ring(bike,ink,p,.365,.044);ring(bike,gold,p,.323,.018);
  for(let i=0;i<8;i++){let a=i*Math.PI/4;rod(bike,cream,p,V(p.x+.31*Math.cos(a),p.y+.31*Math.sin(a),0),.009);}
  oval(bike,gold,p,[.055,.055,.055]);
}
for(const [a,b] of [[rear,crank],[rear,seat],[seat,crank],[seat,bar],[crank,bar],[bar,front]])rod(bike,gold,a,b,.031);
box(bike,ink,V(-.4,.93,0),[.33,.075,.17],.04);
rod(bike,ink,bar,V(.59,.99,0),.025);rod(bike,ink,V(.59,.99,-.23),V(.59,.99,.23),.025);
const cycShadow=contact(cycleWorld,0,0,2.25,.74);
const rider=group(cycleWorld),rHip=V(-.32,.97,0);
oval(rider,ink,rHip,[.18,.15,.21]);
const riderBody=group(rider);riderBody.position.copy(rHip);riderBody.rotation.z=-.82;
const rt=torso(riderBody,teal,C.gold);rt.head.rotation.z=.80;
// Jersey race number and ventilated helmet shell.
box(rt.body,cream,V(-.125,.32,0),[.028,.20,.20],.016);
for(const z of [-.12,0,.12]){
  const vent=oval(rt.head,ink,V(-.035,.305,z),[.105,.012,.024]);vent.castShadow=false;
}
riderBody.rotation.z=-1.05;
const pedalLegs=[];
for(const side of [-1,1]){
  const thigh=makeLimb(rider,ink,.104),shin=makeLimb(rider,skin,.075);
  const shoe=oval(rider,cream,V(0,0,0),[.17,.069,.085]);
  const crankArm=makeLimb(bike,gold,.022);
  pedalLegs.push({side,thigh,shin,shoe,crankArm});
  const sh=V(.10,1.14,side*.19),el=V(.31,.99,side*.21),hand=V(.58,.99,side*.20);
  rod(rider,skin,sh,el,.067);rod(rider,skin,el,hand,.058);oval(rider,skin,hand,[.071,.065,.059]);
}
function poseCycle(t){
  for(const l of pedalLegs){
    const a=2*Math.PI*t+(l.side<0?Math.PI:0);
    const pedal=V(-.05+.17*Math.cos(a),.40-.17*Math.sin(a),l.side*.13);
    const hip=V(-.32,.97,l.side*.11),k=solveKnee(hip,pedal,.405,.395,V(1,0,0));
    setLimb(l.thigh,hip,k);setLimb(l.shin,k,pedal);l.shoe.position.copy(pedal);
    setLimb(l.crankArm,V(-.05,.40,l.side*.13),pedal);
  }
}

function render(kind='run',time=0,format='png'){
  runWorld.visible=kind==='run';swimWorld.visible=kind==='swim';cycleWorld.visible=kind==='cycle';
  swimWorld.position.x=cycleWorld.position.x=0;
  swimmer.position.x=bike.position.x=rider.position.x=cycShadow.position.x=0;
  const pose=Math.floor(time*12+1e-6)/12;
  if(kind==='run'){
    poseRun(runner,pose);
    // Travel repeats exactly every six seconds, while camera motion stays at 24 fps.
    const travel=mod(time*(28/15),11.2);runWorld.position.x=-travel;
    runner.root.position.x=travel;runShadow.position.x=travel;
    const p=mod(pose,1),active=runner.legs.find(l=>{const q=mod(p+(l.side===1?0:.5),1);return q>.68&&q<.84;});
    smear.visible=Boolean(active);
    const swingFoot=(active||runner.legs[0]).shoe.position;
    smear.position.set(travel+swingFoot.x-.12,swingFoot.y,swingFoot.z);smear.rotation.z=-.25;
    const a=time/6*Math.PI*2;
    camera.position.set(1.48+.23*Math.sin(a),1.23+.08*Math.cos(a),4.50+.10*Math.sin(a));
    camera.lookAt(0,1.02,0);
  }else if(kind==='swim'){
    const travel=mod(time*1.2,11.28);swimWorld.position.x=-travel;swimmer.position.x=travel;
    poseSwim(time*.8);
    camera.position.set(2.0,1.35,4.5);camera.lookAt(0,.35,0);
  }else{
    const travel=mod(time*3.2,11.2);cycleWorld.position.x=-travel;
    bike.position.x=rider.position.x=cycShadow.position.x=travel;
    poseCycle(time*1.25);
    camera.position.set(2.8,1.40,4.55);camera.lookAt(0,.85,0);
  }
  if(portrait){
    const a=time*.65;
    if(kind==='run'){camera.position.set(1.3+.18*Math.sin(a),1.18,6.6);camera.lookAt(0,1.0,0);}
    if(kind==='swim'){camera.position.set(1.4,1.45,7.2);camera.lookAt(-.1,.35,0);}
    if(kind==='cycle'){camera.position.set(1.5,1.45,8.7);camera.lookAt(0,.85,0);}
  }
  if(kind!=='run'){runWorld.position.x=0;runner.root.position.x=0;}
  placeSun(kind);postMat.uniforms.focus.value=camera.position.distanceTo(V(0,kind==='run'?1.02:kind==='swim'?.35:.85,0));
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);
  renderer.render(postScene,postCamera);renderer.getContext().finish();
  if(format==='canvas')return renderer.domElement;
  return format==='jpeg'?renderer.domElement.toDataURL('image/jpeg',.96):renderer.domElement.toDataURL('image/png');
}
window.renderClay=render;window.clayReady=true;
window.renderSwimTest=(time)=>render('swim',time,'jpeg');
const overlay=document.createElement('canvas');overlay.width=W;overlay.height=H;
window.renderShort=(time)=>{
  let kind,local,caption;
  if(time<4){kind='swim';local=time;caption='What is a triathlon?';}
  else if(time<11){kind='swim';local=time-4;caption='01  SWIM';}
  else if(time<19){kind='cycle';local=time-11;caption=time<13?'Transition to bike':'02  BIKE';}
  else if(time<29){kind='run';local=time-19;caption=time<21?'Transition to run':'03  RUN';}
  else if(time<35){kind=['swim','cycle','run'][Math.floor((time-29)/2)%3];local=time;caption='Distances vary';}
  else {kind=['swim','cycle','run'][Math.floor((time-35)/3.4)%3];local=time;caption=time<40?'Three disciplines':'One finish line';}
  const frame=render(kind,local,'canvas'),g=overlay.getContext('2d');
  g.drawImage(frame,0,0);
  const grad=g.createLinearGradient(0,H*.68,0,H);grad.addColorStop(0,'rgba(24,38,51,0)');grad.addColorStop(1,'rgba(24,38,51,.88)');
  g.fillStyle=grad;g.fillRect(0,H*.68,W,H*.32);
  g.fillStyle='#FFC85A';g.fillRect(34,H-144,46,4);
  g.font='bold 32px Arial';g.fillStyle='#F8F2E4';g.textAlign='left';
  const words=caption.split(' ');let line='',lines=[];
  for(const word of words){let test=line?line+' '+word:word;if(g.measureText(test).width>W-68&&line){lines.push(line);line=word;}else line=test;}
  if(line)lines.push(line);lines.forEach((l,i)=>g.fillText(l,34,H-92+(i-(lines.length-1))*38));
  g.fillStyle='rgba(248,242,228,.35)';g.fillRect(34,H-35,W-68,3);
  g.fillStyle='#17B0A4';g.fillRect(34,H-35,(W-68)*time/45,3);
  return overlay.toDataURL('image/jpeg',.94);
};
