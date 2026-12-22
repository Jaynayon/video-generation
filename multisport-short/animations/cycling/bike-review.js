import * as T from 'three';
import {buildBike} from './bikes.js';
const scene=new T.Scene();scene.background=new T.Color(0xf8f2e4);
const V=(x,y,z)=>new T.Vector3(x,y,z);
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,2.1));
for(const [c,i,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);
}
const bikes=['road','tt'].map(buildBike);for(const b of bikes)scene.add(b.group);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
const cam=new T.OrthographicCamera();
window.bikeSheet=()=>{
 const c=document.createElement('canvas');c.width=1800;c.height=820;const ctx=c.getContext('2d');
 ctx.fillStyle='#f8f2e4';ctx.fillRect(0,0,c.width,c.height);
 for(let row=0;row<2;row++){
  bikes.forEach((b,i)=>b.group.visible=i===row);
  for(let col=0;col<5;col++){
   const thumb=col===4,w=thumb?240:390,h=thumb?180:330;
   const x=col===4?1560:col*390,y=row*410;
   r.setSize(w,h);const span=1.65;
   cam.left=-span*w/h/2;cam.right=span*w/h/2;cam.top=span/2;cam.bottom=-span/2;
   cam.near=.01;cam.far=50;cam.updateProjectionMatrix();
   const target=V(.07,.59,0),off=[V(0,0,4),V(2,1.2,3.5),V(4,.15,0),V(.001,4,.001),V(0,0,4)][col];
   cam.position.copy(target).add(off);cam.up.set(0,col===3?0:1,col===3?-1:0);cam.lookAt(target);r.render(scene,cam);
   ctx.drawImage(r.domElement,x,y+34);
   ctx.fillStyle='#2b394d';ctx.font='bold 18px Arial';
   ctx.fillText(['ROAD','TT'][row]+' · '+['Side','Three-quarter','Front','Top','Thumbnail'][col],x+8,y+23);
  }
 }
 return {image:c.toDataURL('image/png'),audit:bikes.map(b=>b.audit)};
};
window.clayReady=true;
if(location.pathname.includes('/animations/cycling/')){
 const panel=document.createElement('div');panel.style.cssText='font:16px system-ui;padding:12px;color:#2b394d;background:#f8f2e4';
 panel.innerHTML='<label>Bike <select id="kind"><option value="road">Road</option><option value="tt">TT</option></select></label> <label>View <select id="view"><option>side</option><option>threequarter</option><option>front</option><option>top</option></select></label> <label><input type="checkbox" id="debug"> Joint debug</label>';
 document.body.append(panel,r.domElement);document.body.style.margin='0';
 const params=new URLSearchParams(location.search),kind=panel.querySelector('#kind'),view=panel.querySelector('#view');
 kind.value=params.get('bike')==='tt'||(!params.has('bike')&&params.get('pos')==='tt')?'tt':'road';
 view.value=['side','threequarter','front','top'].includes(params.get('view'))?params.get('view'):'side';
 function draw(){
  bikes.forEach((b,i)=>{b.group.visible=i===(kind.value==='tt'?1:0);b.debug.visible=panel.querySelector('#debug').checked;});
  r.setSize(960,600);cam.left=-1.3;cam.right=1.3;cam.top=.8125;cam.bottom=-.8125;
  cam.near=.01;cam.far=50;cam.updateProjectionMatrix();
  const offsets={side:V(0,0,4),threequarter:V(2,1.2,3.5),front:V(4,.15,0),top:V(.001,4,.001)};
  const target=V(.07,.59,0);cam.position.copy(target).add(offsets[view.value]);
  cam.up.set(0,view.value==='top'?0:1,view.value==='top'?-1:0);cam.lookAt(target);r.render(scene,cam);
 }
 kind.onchange=view.onchange=panel.querySelector('#debug').onchange=draw;draw();
}
