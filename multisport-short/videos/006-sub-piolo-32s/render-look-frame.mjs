import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {openPage} from '../../render/page-capture.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const version=process.argv[2]||'v2';
const page=await openPage('videos/006-sub-piolo-32s/look-frame.html?original-shoulders',{ready:'document.title==="look frame ready"'});
try{
  const fontStatus=await page.evaluate('window.film.fontStatus');
  const hero=await page.evaluate('window.film.still("hero")');
  const metrics=await page.evaluate(`(()=>{const c=[...document.querySelectorAll('canvas')].find(c=>c.style.display!=='none'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let l=0,s=0,n=d.length/4;for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);l+=.2126*r+.7152*g+.0722*b;s+=mx?(mx-mn)/mx:0;}return {width:c.width,height:c.height,brightness:+(l/n).toFixed(1),saturation:+(s/n).toFixed(3)};})()`);
  const out=path.join(here,`look-frame-${version}-S04.png`);
  await fs.writeFile(out,Buffer.from(hero.split(',')[1],'base64'),{flag:'wx'});
  const front=await page.evaluate('window.film.still("front")');
  const qc=path.join(here,'qc');await fs.mkdir(qc,{recursive:true});
  const angle=path.join(qc,`look-frame-${version}-front-check.png`);
  await fs.writeFile(angle,Buffer.from(front.split(',')[1],'base64'),{flag:'wx'});
  console.log(JSON.stringify({lookFrame:out,frontShoulderCheck:angle,graphics:page.graphics,fontStatus,metrics}));
}finally{await page.close();}
