// Prints mean brightness (0-255) and mean saturation (0-1) of chosen frames, for the look targets.
// Run from multisport-short/:  node videos/005-swim-faster-buy-a-bike-15s/measure-look.mjs <frame> [frame...]
import {openPage} from '../../render/page-capture.mjs';
const frames=process.argv.slice(2).map(Number);
const p=await openPage('videos/005-swim-faster-buy-a-bike-15s/film.html',{ready:'document.title==="film ready"'});
try{console.log(JSON.stringify(await p.evaluate(`(()=>{const out=[];for(const f of ${JSON.stringify(frames)}){const shot=window.film.draw(f),c=[...document.querySelectorAll('canvas')].find(c=>c.style.display!=='none'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let l=0,s=0,n=d.length/4;for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);l+=.2126*r+.7152*g+.0722*b;s+=mx?(mx-mn)/mx:0;}out.push({shot:shot.id,frame:f,brightness:+(l/n).toFixed(0),saturation:+(s/n).toFixed(2)});}return out;})()`)).replace(/\},/g,'},\n'));}finally{await p.close();}
