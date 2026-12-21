const W=540,H=960,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
const ctx=canvas.getContext('2d');
const palette={teal:'#2A9D8F',coral:'#E76F51',gold:'#E9C46A',ink:'#264653',cream:'#FFF4E0',skin:'#B96F4B',skin2:'#8D503A'};
const data=await fetch('./direction/shotlist-v1.json').then(r=>r.json());
const shots=data.shots;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
function bg(top,bottom){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function line(x1,y1,x2,y2,color,width=6){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function wave(y,t,color,amp=10,period=110){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,y);for(let x=0;x<=W;x+=12)ctx.lineTo(x,y+Math.sin((x+t*34)/period)*amp);ctx.lineTo(W,H);ctx.closePath();ctx.fill();}
function water(t,under=false){
 if(under){bg('#67BDB7','#146F78');ctx.fillStyle='rgba(255,244,224,.16)';for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(260+i*36,0);ctx.lineTo(282+i*36,0);ctx.lineTo(180+i*30,820);ctx.lineTo(158+i*30,820);ctx.fill();}wave(205,t,'#9FDCD4',6,145);return;}
 bg('#BFE6E0','#FFF4E0');ctx.fillStyle='#C7D7B0';ctx.beginPath();ctx.moveTo(0,380);ctx.quadraticCurveTo(100,333,205,365);ctx.quadraticCurveTo(360,320,540,372);ctx.lineTo(540,490);ctx.lineTo(0,490);ctx.fill();
 wave(410,t,'#68C9BE',17,130);wave(520,t,'#2A9D8F',13,100);wave(650,t,'#238A83',8,145);
 for(let i=0;i<6;i++){const x=((i*133-t*48)%700+700)%700-80;ctx.fillStyle=i%2?palette.coral:palette.gold;ctx.beginPath();ctx.ellipse(x,427+(i%2)*24,18,9,0,0,Math.PI*2);ctx.fill();}
}
function hills(t){
 bg('#BFE6E0','#FFF4E0');
 for(let layer=0;layer<3;layer++){
  const y=470+layer*72,shift=(t*(18+layer*10))%240;ctx.fillStyle=['#9ED0C0','#7EBAA6','#5AA18D'][layer];ctx.beginPath();ctx.moveTo(-250-shift,y+130);
  for(let x=-250-shift;x<W+260;x+=150){ctx.quadraticCurveTo(x+55,y-90-layer*15,x+150,y+110);}
  ctx.lineTo(W+260,H);ctx.lineTo(-250-shift,H);ctx.closePath();ctx.fill();
 }
}
function crowd(t,base=610,count=18){
 for(let i=0;i<count;i++){
  const x=10+i*31,y=base+(i%3)*13,s=.7+(i%4)*.09,phase=t*5+i*1.7;
  ctx.fillStyle=['#F0B85D','#D97856','#5E9C8C','#EACD9C','#527986'][i%5];
  ctx.beginPath();ctx.arc(x,y-42*s,9*s,0,Math.PI*2);ctx.fill();
  ctx.fillRect(x-7*s,y-34*s,14*s,30*s);
  line(x,y-27*s,x+12*s*Math.sin(phase),y-50*s,['#F0B85D','#D97856','#5E9C8C','#EACD9C','#527986'][i%5],4*s);
  line(x,y-8*s,x-7*s,y+8*s,palette.ink,4*s);line(x,y-8*s,x+8*s,y+8*s,palette.ink,4*s);
 }
}
function runner(x,footY,s,t,{kai=false,front=false,strain=false,grin=false,still=false,bib=false,armUp=false}={}){
 ctx.save();ctx.translate(x,footY);ctx.scale(s,s);
 const phase=still?0:t*8+(kai?1.2:0),swing=still?0:Math.sin(phase),lift=still?0:Math.max(0,Math.cos(phase));
 const skin=kai?palette.skin2:palette.skin,suit=kai?palette.ink:palette.teal,accent=kai?palette.teal:palette.coral;
 const hipY=-58,shoulderY=-102,step=23*swing;
 // Legs and cream shoes, with a clear stance/flight rhythm.
 line(-6,hipY, -10-step*.35,-32, palette.ink,17);line(-10-step*.35,-32,12-step,-8-lift*13,palette.skin,13);
 line(8,hipY, 10+step*.35,-31, palette.ink,17);line(10+step*.35,-31,-10+step,-8-(1-lift)*11,palette.skin,13);
 ctx.fillStyle=palette.cream;ctx.beginPath();ctx.ellipse(15-step,-6-lift*13,15,7,-.1,0,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.ellipse(-7+step,-6-(1-lift)*11,15,7,-.1,0,Math.PI*2);ctx.fill();
 // Torso and accent panel.
 ctx.fillStyle=suit;ctx.beginPath();ctx.roundRect(-20,-112,40,58,12);ctx.fill();
 ctx.fillStyle=accent;ctx.fillRect(15,-108,5,45);ctx.fillStyle=palette.cream;ctx.fillRect(-16,-110,7,24);
 if(bib){ctx.fillStyle=palette.cream;ctx.fillRect(-12,-97,24,21);ctx.fillStyle=palette.ink;ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText(kai?'28':'27',0,-82);}
 // Arms. One arm can reach to Kai in the support beat.
 const armReach=armUp?1:0;
 line(-15,shoulderY,-34+step*.25,-82-6*swing,palette.skin,12);
 line(-34+step*.25,-82-6*swing,-39+step*.35,-66,palette.skin,10);
 line(15,shoulderY,30+step*.25,-82+armReach*10,palette.skin,12);
 line(30+step*.25,-82+armReach*10,39+step*.35,-67+armReach*14,palette.skin,10);
 ctx.fillStyle=skin;ctx.beginPath();ctx.arc(0,-129,23,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=palette.ink;ctx.beginPath();ctx.ellipse(-1,-145,24,10,0,Math.PI,Math.PI*2);ctx.fill();
 if(!kai&&t<10) {ctx.fillStyle=palette.gold;ctx.beginPath();ctx.ellipse(0,-143,22,8,0,Math.PI,Math.PI*2);ctx.fill();}
 ctx.fillStyle=palette.ink;ctx.beginPath();ctx.ellipse(front?7:10,-131,3,4,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=palette.ink;ctx.lineWidth=2.5;ctx.beginPath();
 if(strain){ctx.moveTo(4,-118);ctx.lineTo(13,-118);ctx.stroke();}
 else if(grin){ctx.arc(8,-121,6,.15,Math.PI-.15);ctx.stroke();}
 else{ctx.moveTo(5,-120);ctx.lineTo(12,-120);ctx.stroke();}
 if(kai){ctx.fillStyle=palette.coral;ctx.beginPath();ctx.arc(0,-148,22,Math.PI,Math.PI*2);ctx.fill();}
 ctx.restore();
}
function swimmer(x,y,s,t,{kai=false,under=false}={}){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const skin=kai?palette.skin2:palette.skin,suit=kai?palette.ink:palette.teal,phase=t*7+(kai?1.7:0);
 ctx.fillStyle=suit;ctx.beginPath();ctx.ellipse(-8,0,76,22,-.03,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=palette.coral;ctx.fillRect(-10,-17,24,34);
 line(-42,3,-66+Math.sin(phase)*9,25,skin,10);line(-60,21,-77+Math.cos(phase)*8,35,skin,8);
 line(8,-11,34+Math.sin(phase)*20,-34,skin,10);line(34+Math.sin(phase)*20,-34,54+Math.sin(phase)*18,-25,skin,8);
 line(10,11,38-Math.sin(phase)*18,24,skin,9);line(38-Math.sin(phase)*18,24,53,32,skin,8);
 ctx.fillStyle=skin;ctx.beginPath();ctx.arc(76,-1,20,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=kai?palette.coral:palette.gold;ctx.beginPath();ctx.ellipse(77,-17,20,10,0,Math.PI,Math.PI*2);ctx.fill();
 ctx.fillStyle=palette.ink;ctx.beginPath();ctx.arc(89,-2,3,0,Math.PI*2);ctx.fill();
 if(!under){for(let i=0;i<4;i++){ctx.strokeStyle='rgba(255,244,224,.8)';ctx.beginPath();ctx.arc(-50+i*9,25+(i%2)*7,7+i*2,Math.PI,Math.PI*1.8);ctx.stroke();}}
 ctx.restore();
}
function bike(x,y,s,t,{kai=false,overhead=false}={}){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const spin=t*6.2;ctx.strokeStyle=palette.ink;ctx.lineWidth=4;
 for(const wx of [-54,54]){ctx.beginPath();ctx.arc(wx,0,42,0,Math.PI*2);ctx.stroke();ctx.save();ctx.translate(wx,0);ctx.rotate(spin);for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);line(0,0,0,-39,palette.cream,1.5);}ctx.restore();}
 line(-54,0,-6,-27,palette.coral,4);line(-6,-27,54,0,palette.teal,4);line(-6,-27,13,0,palette.ink,4);line(13,0,-54,0,palette.ink,4);
 const skin=kai?palette.skin2:palette.skin;
 line(-8,-28,9,-67,suitColor(kai),20);line(8,-65,34,-57,skin,9);line(34,-57,52,-45,skin,8);
 ctx.fillStyle=skin;ctx.beginPath();ctx.arc(9,-84,16,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=kai?palette.coral:palette.teal;ctx.beginPath();ctx.ellipse(9,-94,17,9,0,Math.PI,Math.PI*2);ctx.fill();
 line(-4,-27,-35,-8,skin,9);line(-35,-8,-49,-2,skin,7);
 line(-3,-30,20,-4,skin,9);line(20,-4,49,-1,skin,7);
 if(overhead){ctx.fillStyle='rgba(255,244,224,.3)';ctx.fillRect(-80,45,160,3);}
 ctx.restore();
}
function suitColor(kai){return kai?palette.ink:palette.teal;}
function road(t){
 hills(t);ctx.fillStyle='#596F78';ctx.beginPath();ctx.moveTo(0,620);ctx.lineTo(540,620);ctx.lineTo(540,960);ctx.lineTo(0,960);ctx.fill();
 ctx.strokeStyle=palette.cream;ctx.lineWidth=4;ctx.setLineDash([38,28]);ctx.lineDashOffset=-t*75;ctx.beginPath();ctx.moveTo(270,620);ctx.lineTo(270,960);ctx.stroke();ctx.setLineDash([]);
 for(let i=0;i<10;i++){const x=((i*90-t*150)%720+720)%720-80;line(x,640,x-25,770,'rgba(255,244,224,.55)',3);}
}
function runCourse(t){
 bg('#BFE6E0','#FFF4E0');ctx.fillStyle='#E88A68';ctx.fillRect(0,570,W,390);ctx.fillStyle='#D97356';ctx.fillRect(0,690,W,270);
 for(let i=0;i<6;i++){const y=620+i*60;line(0,y,540,y,'rgba(255,244,224,.75)',3);}
 crowd(t,550,17);for(let i=0;i<8;i++){const x=(i*94-t*64)%630;line(x,540,x,690,palette.cream,6);ctx.fillStyle=i%2?palette.coral:palette.gold;ctx.fillRect(x-22,535,44,11);}
}
function faceClose(frame,final=false){
 bg('#BFE6E0','#FFF4E0');const push=final?1:1+Math.max(0,frame)/36*.05;
 ctx.save();ctx.translate(270,485);ctx.scale(push,push);ctx.translate(-270,-485);
 ctx.fillStyle=palette.skin;ctx.beginPath();ctx.ellipse(270,470,172,205,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=palette.ink;ctx.beginPath();ctx.ellipse(270,340,174,91,0,Math.PI,Math.PI*2);ctx.fill();
 const blink=!final&&frame>=9&&frame<=11;
 for(const x of [215,325]){ctx.fillStyle='#FFF4E0';ctx.beginPath();ctx.ellipse(x,455,18,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=palette.ink;ctx.beginPath();ctx.arc(x+2,455,7,0,Math.PI*2);ctx.fill();}
 line(195,421,235,413,palette.ink,8);line(305,413,345,421,palette.ink,8);
 if(blink){line(198,455,232,455,palette.ink,8);line(308,455,342,455,palette.ink,8);}
 ctx.fillStyle=palette.cream;ctx.fillRect(177,430,186,23);ctx.strokeStyle=palette.ink;ctx.lineWidth=6;ctx.strokeRect(177,430,186,23);
 ctx.fillStyle=palette.ink;ctx.beginPath();ctx.arc(250,442,4,0,Math.PI*2);ctx.arc(290,442,4,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=palette.ink;ctx.lineWidth=7;ctx.beginPath();if(final)ctx.arc(270,530,36,.1,Math.PI-.1);else ctx.moveTo(250,535),ctx.lineTo(290,535);ctx.stroke();
 if(!final){const drop=ease(clamp((frame-2)/10,0,1));ctx.save();ctx.translate(270,430+drop*24);ctx.strokeStyle=palette.cream;ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,99,27,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 ctx.restore();
}
function title(text,localFrame,shot){
 if(!text)return;
 const begin=shot.id==='S01'?6:shot.id==='S14'?24:6;
 const elapsed=localFrame-begin;if(elapsed<0)return;
 const pop=elapsed<6?mix(0,1.15,ease(elapsed/4)):elapsed<10?mix(1.15,1,ease((elapsed-6)/4)):1;
 const endFade=localFrame>shot.end_frame-shot.start_frame-4?clamp((shot.end_frame-shot.start_frame-localFrame)/4,0,1):1;
 const scale=pop*(localFrame>shot.end_frame-shot.start_frame-4?.9:1);
 ctx.save();ctx.globalAlpha=endFade;ctx.translate(235,325);ctx.scale(scale,scale);
 let lines;
 if(text.includes(' / '))lines=text.split(' / ');
 else if(text==='WHEN IT GETS HARD…')lines=['WHEN IT GETS','HARD…'];
 else if(text.includes("DON'T GO ALONE"))lines=['…YOU DON’T','GO ALONE.'];
 else if(text==='LIFE IN THREE PACES')lines=['LIFE IN THREE','PACES'];
 else lines=[text];
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 62px Arial';ctx.lineJoin='round';
 lines.forEach((lineText,i)=>{const y=(i-(lines.length-1)/2)*70;ctx.strokeStyle=palette.ink;ctx.lineWidth=8;ctx.strokeText(lineText,0,y,400);ctx.fillStyle=palette.cream;ctx.fillText(lineText,0,y,400);});
 if(shot.title_subtitle&&elapsed>=0){ctx.font='bold 32px Arial';ctx.fillStyle=palette.cream;ctx.strokeStyle=palette.ink;ctx.lineWidth=5;ctx.strokeText(shot.title_subtitle.toUpperCase(),0,112,400);ctx.fillText(shot.title_subtitle.toUpperCase(),0,112,400);}
 ctx.restore();
}
function drawFrame(frame){
 frame=Math.max(0,Math.min(767,Math.floor(frame)));const shot=shots.find(s=>frame>=s.start_frame&&frame<s.end_frame)||shots.at(-1);
 const local=frame-shot.start_frame,duration=shot.end_frame-shot.start_frame,u=local/duration;
 ctx.clearRect(0,0,W,H);ctx.save();
 if(shot.id==='S01'){
  faceClose(local);if(frame>=30){ctx.strokeStyle='rgba(255,244,224,.7)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(270,480,110+local*3,0,Math.PI*2);ctx.stroke();}
 }else if(shot.id==='S02'){
  water(frame/24);ctx.fillStyle='#DDB47A';ctx.fillRect(0,560,W,400);const x=mix(142,275,ease(u)),y=mix(500,600,ease(u));
  ctx.save();ctx.translate(x,y);ctx.rotate(mix(-.5,.18,u));runner(0,0,1.15,frame/24,{front:true,still:true});ctx.restore();
  if(frame>=60){const p=(frame-60)/12;for(let i=0;i<18;i++){ctx.strokeStyle=`rgba(255,244,224,${Math.max(0,1-p)})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(282,570,p*55+i*2,i*.3,i*.3+1.1);ctx.stroke();}}
 }else if(shot.id==='S03'){
  water(frame/24);const x=270+Math.sin(u*Math.PI*2)*8;swimmer(x,510,1.35,frame/24);
  const bx=((1000-frame*3.4)%720+720)%720-70;ctx.fillStyle=palette.gold;ctx.beginPath();ctx.ellipse(bx,440,44,25,0,0,Math.PI*2);ctx.fill();
 }else if(shot.id==='S04'){
  water(frame/24,true);ctx.fillStyle='rgba(233,196,106,.32)';ctx.beginPath();ctx.arc(260,150,86,0,Math.PI*2);ctx.fill();
  swimmer(194,520,1.2,frame/24,{under:true});if(frame>=150)swimmer(mix(590,365,ease((frame-150)/30)),600,1.0,frame/24,{kai:true,under:true});
 }else if(shot.id==='S05'){
  water(frame/24);ctx.fillStyle='#DAB77B';ctx.fillRect(0,500,W,460);for(let i=0;i<3;i++){ctx.fillStyle=i%2?palette.gold:palette.coral;ctx.fillRect(415+i*35,352,12,190);}
  const whip=local>=42?(local-42)/6:0;ctx.save();ctx.translate(-whip*220,0);runner(270,770,1.45,frame/24,{front:true,bib:true});ctx.restore();
  if(local<36){ctx.fillStyle=palette.gold;ctx.beginPath();ctx.arc(296,574,34*(1-u*.5),0,Math.PI*2);ctx.fill();}else{ctx.fillStyle=palette.teal;ctx.beginPath();ctx.ellipse(286,585,40,18,0,0,Math.PI*2);ctx.fill();}
  if(whip){for(let i=0;i<8;i++)line(i*85-whip*80,310,i*85+50-whip*80,310,'rgba(255,244,224,.55)',5);}
 }else if(shot.id==='S06'){
  road(frame/24);ctx.save();ctx.translate(270,500);ctx.rotate(-.08);bike(0,70,1.6,frame/24);ctx.restore();for(let i=0;i<14;i++){const y=430+i*28,x=(i*49-frame*7)%600;line(x,y,x-65,y,'rgba(255,244,224,.62)',4);}
 }else if(shot.id==='S07'){
  road(frame/24);const drift=18*Math.sin(u*Math.PI);bike(233-drift,570,1.12,frame/24);bike(355+drift,565,1.12,frame/24,{kai:true});
  if(frame>=336){ctx.strokeStyle=palette.cream;ctx.lineWidth=4;ctx.beginPath();ctx.arc(232-drift,467,12,.2,Math.PI-.2);ctx.stroke();ctx.beginPath();ctx.arc(354+drift,462,12,.2,Math.PI-.2);ctx.stroke();}
 }else if(shot.id==='S08'){
  hills(frame/24);ctx.fillStyle='#506872';ctx.beginPath();ctx.moveTo(30,680);ctx.bezierCurveTo(40,500,500,530,510,365);ctx.strokeStyle=palette.cream;ctx.lineWidth=122;ctx.stroke();ctx.strokeStyle=palette.coral;ctx.lineWidth=5;ctx.setLineDash([28,20]);ctx.stroke();ctx.setLineDash([]);
  bike(mix(155,340,u),mix(650,420,u),.65,frame/24,{overhead:true});bike(mix(105,410,u),mix(625,382,u),.6,frame/24,{kai:true,overhead:true});
 }else if(shot.id==='S09'){
  road(frame/24);ctx.fillStyle=palette.ink;ctx.beginPath();ctx.arc(270,610,95,0,Math.PI*2);ctx.strokeStyle=palette.ink;ctx.lineWidth=8;ctx.stroke();
  const dismount=ease(clamp((frame-408)/12,0,1));line(270,600,270+75*dismount,505,palette.skin,28);line(270,600,280+90*dismount,660,palette.skin,26);
  ctx.fillStyle=palette.cream;ctx.beginPath();ctx.ellipse(280+90*dismount,672,24,11,0,0,Math.PI*2);ctx.fill();
  if(frame>=420){ctx.strokeStyle=palette.coral;ctx.lineWidth=5;ctx.beginPath();ctx.arc(370,680,(frame-420)*4,0,Math.PI*2);ctx.stroke();}
  if(local>=18){const wh=(local-18)/6;ctx.save();ctx.translate(-wh*200,0);runner(270,800,1.0,frame/24,{front:true});ctx.restore();}
 }else if(shot.id==='S10'){
  runCourse(frame/24);const cameraBack=12*Math.sin(u*Math.PI);runner(270+cameraBack,830,1.38,frame/24,{front:true,bib:true});
 }else if(shot.id==='S11'){
  const drain=ease(clamp((frame-504)/36,0,1));ctx.filter=`saturate(${1-drain*.5})`;runCourse(frame/24);runner(mix(300,215,u),830,1.35,frame/24,{strain:true,bib:true});ctx.filter='none';
 }else if(shot.id==='S12'){
  runCourse(frame/24);runner(340,830,1.35,frame/24,{grin:frame>=600,bib:true});
  ctx.fillStyle=palette.ink;ctx.beginPath();ctx.ellipse(72,565,88,145,-.1,0,Math.PI*2);ctx.fill();ctx.fillStyle=palette.coral;ctx.beginPath();ctx.arc(86,472,40,0,Math.PI*2);ctx.fill();
  if(frame>=588){line(133,620,235,650,palette.skin2,14);ctx.fillStyle=palette.gold;ctx.beginPath();ctx.arc(237,650,13,0,Math.PI*2);ctx.fill();}
 }else if(shot.id==='S13'){
  runCourse(frame/24);ctx.fillStyle=palette.ink;ctx.fillRect(75,290,22,350);ctx.fillRect(443,290,22,350);ctx.fillStyle=palette.coral;ctx.fillRect(80,290,380,50);ctx.fillStyle=palette.cream;ctx.font='bold 28px Arial';ctx.textAlign='center';ctx.fillText('FINISH',270,325);
  const breakP=ease(clamp((frame-648)/24,0,1));line(90,524,270-180*breakP,524,palette.cream,7);line(270+180*breakP,524,450,524,palette.cream,7);
  runner(226,800,1.15,frame/24,{front:true,grin:frame>=660,bib:true,armUp:frame>=660});runner(338,800,1.15,frame/24,{kai:true,front:true,grin:frame>=660,bib:true,armUp:frame>=660});
  if(frame>=660){for(let i=0;i<200;i++){const x=(i*83+frame*4)%540,y=(i*47+(frame-660)*12)%640;ctx.fillStyle=[palette.gold,palette.coral,palette.teal,palette.cream][i%4];ctx.fillRect(x,y,5+(i%3),9+(i%5));}}
 }else{
  bg('#BFE6E0','#FFF4E0');
  if(frame<720){runner(225,760,1.08,frame/24,{front:true,grin:frame>=708,bib:true,armUp:frame>=708});runner(350,760,1.08,frame/24,{kai:true,front:true,grin:frame>=708,bib:true,armUp:frame>=708});
   if(frame>=708){line(258,625,316,625,palette.skin,12);ctx.fillStyle=palette.gold;ctx.beginPath();ctx.arc(287,625,13,0,Math.PI*2);ctx.fill();}}
  else {faceClose(frame-767,true);}
 }
 ctx.restore();title(shot.title,local,shot);
 return canvas;
}
window.animaticFrame=seconds=>drawFrame(Math.floor(seconds*24)).toDataURL('image/jpeg',.9);
window.animaticContact=()=>{
 const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=1920;const out=sheet.getContext('2d');out.fillStyle=palette.cream;out.fillRect(0,0,1080,1920);
 shots.forEach((shot,i)=>{drawFrame(shot.start_frame);const x=(i%4)*270,y=Math.floor(i/4)*480;out.drawImage(canvas,x,y,270,480);out.fillStyle='rgba(38,70,83,.92)';out.fillRect(x,y,270,36);out.fillStyle=palette.cream;out.font='bold 22px Arial';out.textAlign='left';out.fillText(`${shot.id}  ${shot.start_seconds.toFixed(1)}s`,x+12,y+25);});
 return sheet.toDataURL('image/png');
};
window.animaticAudit=()=>({fps:data.fps,totalFrames:data.total_frames,shotCount:shots.length,cutFrames:shots.slice(1).map(s=>s.start_frame),cutTypes:shots.slice(1).map(s=>s.cut_type)});
window.animaticReady=true;
