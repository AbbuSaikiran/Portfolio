/* A 3D trefoil with parallel strands, rendered using perspective projection. */
function drawOrbit(ctx, w, h, seconds, tilt=0, turn=0) {
 const {sin,cos,PI}=Math, a=seconds*.34+turn, b=.42*sin(seconds*.45)+tilt-.2, c=seconds*.19;
 const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),sc=sin(c),cc=cos(c);
 const size=Math.min(h,w)*.114, colors=['#956020','#cc7c12','#f5981b','#ffb32d','#ffcb4c','#ffde78','#fff1bd'];
 ctx.save();ctx.translate(w/2,h/2);ctx.lineCap='round';
 const glow=ctx.createRadialGradient(0,0,0,0,0,size*4.5);glow.addColorStop(0,'#ff900016');glow.addColorStop(1,'#ff900000');
 ctx.fillStyle=glow;ctx.fillRect(-w/2,-h/2,w,h);
 let paths=colors.map(()=>new Path2D());
 for(let i=0;i<25;i++){
  const phi=2*PI*i/25;
  let prev;
  for(let j=0;j<=210;j++){
   const u=2*PI*j/210, t=phi+u*3+seconds*.66;
   const x=sin(u)+2*sin(2*u)+.56*cos(t)*cos(2*u);
   const y=cos(u)-2*cos(2*u)+.56*cos(t)*sin(2*u);
   const z=-sin(3*u)+.56*sin(t);
   const X=x*ca-z*sa, Z=x*sa+z*ca, Y=y*cb-Z*sb, depth=Z*cb+y*sb;
   const k=size*11/(11-depth), px=k*(X*cc-Y*sc), py=k*(X*sc+Y*cc);
   if(prev){
    const shade=Math.max(0,Math.min(6,Math.round(3+depth*1.15+sin(t)*.8)));
    paths[shade].moveTo(...prev);paths[shade].lineTo(px,py);
   }
   prev=[px,py];
  }
 }
 paths.forEach((path,i)=>{ctx.globalAlpha=.37+.088*i;ctx.strokeStyle=colors[i];ctx.lineWidth=Math.max(.72,size*(.017+.0025*i));ctx.stroke(path)});
 ctx.restore();
}
if(typeof module!=='undefined')module.exports=drawOrbit;
