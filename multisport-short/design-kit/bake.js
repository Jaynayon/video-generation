const atlas=await(await fetch('/design-kit/uv-chart-atlas.json')).json(),spec=await(await fetch('/design-kit/spec/mara-suit.json')).json(),mono=await(await fetch('/design-kit/spec/mara-suit-mono.json')).json(),c=document.createElement('canvas');c.width=c.height=atlas.size;const x=c.getContext('2d'),p=new URLSearchParams(location.search).get('suit')==='mono'?mono.palette:spec.palette;
x.clearRect(0,0,c.width,c.height);x.fillStyle=p.skin;for(const q of atlas.charts){const r=q.rect;x.fillRect(r.x,r.y,r.w,r.h);}
const chart=n=>atlas.charts.find(q=>q.name===n)?.rect;
const torso=chart('TORSO');if(torso){const {x:a,y:b,w,h}=torso;x.fillStyle=p.top;x.fillRect(a,b,w,h*.56);const grad=x.createLinearGradient(0,b+h*.36,0,b+h*.64);grad.addColorStop(0,p.top);grad.addColorStop(1,p.bottom);x.fillStyle=grad;x.fillRect(a,b+h*.36,w,h*.28);x.fillStyle=p.bottom;x.fillRect(a,b+h*.64,w,h*.36);
 // restrained side piping at +/-90 degrees
 x.fillStyle=p.accent;x.fillRect(a+w*.245,b+h*.16,Math.max(3,w*.009),h*.72);x.fillRect(a+w*.745,b+h*.16,Math.max(3,w*.009),h*.72);
 // reflective double chest chevron with coral edge strokes
 for(let i=0;i<2;i++){const yy=b+h*(.20+i*.075);x.beginPath();x.moveTo(a+w*.17,yy);x.lineTo(a+w*.5,yy+h*.055);x.lineTo(a+w*.83,yy);x.strokeStyle=p.accent;x.lineWidth=Math.max(4,h*.008);x.stroke();x.beginPath();x.moveTo(a+w*.18,yy-3);x.lineTo(a+w*.5,yy+h*.055-3);x.lineTo(a+w*.82,yy-3);x.strokeStyle=p.reflect;x.lineWidth=Math.max(5,h*.012);x.stroke();}
 x.fillStyle='#182536';x.font=`bold ${Math.max(18,Math.round(h*.045))}px Arial`;x.textAlign='center';x.fillText('MARA',a+w*.5,b+h*.34);
}
for(const n of ['UPPERARM_L','UPPERARM_R']){const r=chart(n);if(!r)continue;x.fillStyle=p.top;x.fillRect(r.x,r.y+r.h*.45,r.w,r.h*.55);}
for(const n of ['THIGH_L','THIGH_R']){const r=chart(n);if(!r)continue;const y=r.y+r.h*.12,h=r.h*.88;const gr=x.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,p.skin);gr.addColorStop(.18,p.top);gr.addColorStop(.43,p.bottom);gr.addColorStop(1,p.bottom);x.fillStyle=gr;x.fillRect(r.x,y,r.w,h);
 // printable halftone dots fade through the upper thigh
 for(let yy=y+h*.18;yy<y+h*.60;yy+=Math.max(8,h/28))for(let xx=r.x+4;xx<r.x+r.w;xx+=Math.max(8,r.w/28)){const t=1-Math.abs(yy-(y+h*.39))/(h*.22);if(t<=0)continue;x.beginPath();x.arc(xx,yy,Math.max(1,t*Math.min(r.w/56,h/56)),0,Math.PI*2);x.fillStyle=p.reflect+'b8';x.fill();}
}
window.bakeReady=true;window.baked=()=>c.toDataURL('image/png');
