// Flat picture overlays drawn on the 2D frame after the 3D scene.
// drawMicroscopeMask: a round eyepiece view. open runs 0..1 as the iris closes in from the full frame to its radius.
export function drawMicroscopeMask(ctx,{cx=540,cy=800,radius=490,open=1,surround='#0b1418'}={}){
  const W=ctx.canvas.width,H=ctx.canvas.height,far=Math.hypot(W,H),r=far+(radius-far)*open;
  ctx.save();
  ctx.fillStyle=surround;ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(cx,cy,r,0,Math.PI*2,true);ctx.fill('evenodd');
  // Soft darkening toward the rim, and a thin bright edge, as through a lens.
  const shade=ctx.createRadialGradient(cx,cy,r*.62,cx,cy,r);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,`rgba(0,0,0,${.38*open})`);
  ctx.fillStyle=shade;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=open;ctx.strokeStyle='rgba(255,244,224,.55)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,r-2,0,Math.PI*2);ctx.stroke();
  // Measuring ticks across the middle.
  ctx.strokeStyle='rgba(255,244,224,.4)';ctx.lineWidth=3;ctx.beginPath();
  for(let i=-4;i<=4;i++){const x=cx+i*radius*.2,h=i%2?10:20;ctx.moveTo(x,cy+radius*.78-h);ctx.lineTo(x,cy+radius*.78+h);}
  ctx.moveTo(cx-radius*.8,cy+radius*.78);ctx.lineTo(cx+radius*.8,cy+radius*.78);ctx.stroke();
  ctx.restore();
}
