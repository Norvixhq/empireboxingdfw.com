/* A projected model. World coordinates use the 1170 x 2532 source portrait
   for the plate faces. The leather, stitching, machined edges, recesses,
   rivets, reflected light and cast shadows are drawn separately. */
(function(scope){
'use strict';
const TAU=2*Math.PI,clip=x=>Math.min(1,Math.max(0,x)),smooth=x=>clip(x)**2*(3-2*clip(x));
const ramp=(a,b,t)=>smooth((t-a)/(b-a));
function grad(c,x,y,x2,y2,colors){
 const g=c.createLinearGradient(x,y,x2,y2);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function strap(c){
 c.beginPath();c.moveTo(-702,-49);
 c.quadraticCurveTo(-689,-85,-585,-86);c.bezierCurveTo(-290,-90,-235,-148,-74,-202);
 c.quadraticCurveTo(0,-224,74,-202);c.bezierCurveTo(235,-148,290,-90,585,-86);
 c.quadraticCurveTo(689,-85,702,-49);c.lineTo(702,49);
 c.quadraticCurveTo(689,85,585,86);c.bezierCurveTo(290,90,235,148,74,202);
 c.quadraticCurveTo(0,224,-74,202);c.bezierCurveTo(-235,148,-290,90,-585,86);
 c.quadraticCurveTo(-689,85,-702,49);c.closePath();
}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.closePath()}
function plate(c,id){
 c.beginPath();
 if(id===0){
  c.moveTo(409,1473);c.quadraticCurveTo(409,1465,426,1457);c.lineTo(551,1393);
  c.bezierCurveTo(598,1366,638,1368,677,1396);c.lineTo(810,1479);
  c.quadraticCurveTo(825,1487,825,1504);c.lineTo(822,1649);c.quadraticCurveTo(822,1665,806,1672);
  c.lineTo(679,1736);c.bezierCurveTo(633,1758,584,1753,547,1731);
  c.lineTo(417,1652);c.quadraticCurveTo(403,1642,404,1629);c.closePath();
 } else if(id===-1){
  c.moveTo(231,1486);c.lineTo(379,1461);c.quadraticCurveTo(388,1460,388,1475);c.lineTo(385,1630);c.quadraticCurveTo(385,1643,372,1640);
  c.lineTo(228,1608);c.quadraticCurveTo(221,1607,223,1596);c.lineTo(226,1494);c.closePath();
 } else if(id===1){
  c.moveTo(844,1492);c.quadraticCurveTo(844,1484,855,1488);c.lineTo(997,1520);c.quadraticCurveTo(1005,1522,1004,1534);
  c.lineTo(1001,1639);c.quadraticCurveTo(1000,1646,992,1647);c.lineTo(849,1666);c.quadraticCurveTo(840,1667,840,1658);c.closePath();
 } else if(id===2){
  c.moveTo(1027,1537);c.lineTo(1091,1541);c.lineTo(1089,1640);c.lineTo(1020,1634);c.closePath();
 } else if(id===-2){
  c.moveTo(144,1492);c.lineTo(209,1495);c.lineTo(204,1595);c.lineTo(138,1591);c.closePath();
 } else circle(c,615,1574,85.8);
}
const parts=[
 {id:-2,cx:174,cy:1543,w:72,h:109,reach:451,r:-.054},
 {id:2,cx:1056,cy:1588,w:72,h:109,reach:451,r:-.054},
 {id:-1,cx:304,cy:1552,w:165,h:182,reach:312,r:-.042},
 {id:1,cx:923,cy:1577,w:165,h:182,reach:312,r:-.046},
 {id:0,cx:615,cy:1562,w:429,h:390,reach:0,r:-.035},
 {id:3,cx:615,cy:1574,w:174,h:174,reach:0,r:-.035}
];
const seconds=5.4,burstAt=.42;
const sin=Math.sin,cos=Math.cos;
const fade=(a,b,d,e,t)=>ramp(a,b,t)*(1-ramp(d,e,t));
function ellipse(c,x,y,w,h,rgb='0,0,0',alpha=.5) {
 c.save();c.translate(x,y);c.scale(w,h);
 let a=c.createRadialGradient(0,0,0,0,0,1);
 a.addColorStop(0,'rgba('+rgb+','+alpha+')');
 a.addColorStop(.45,'rgba('+rgb+','+alpha*.43+')');
 a.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore()
}
let master;
function leather(c) {
 // Cache the leather, embossed edging, individual stitches and hollow brass studs.
 if(master) return master;
 let o;
 if(typeof document!=='undefined')o=document.createElement('canvas');
 else o=new c.canvas.constructor(1500,500);
 o.width=1500;o.height=500;
 const d=o.getContext('2d');
 d.save();d.translate(750,250);strap(d);
 d.fillStyle=grad(d,0,-220,0,220,['#34261c','#14100d','#36241f','#15110e','#221c19','#0c0908','#291914']);d.fill();
 d.save();d.clip();
 let n=15;
 function random(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 const bitmap=d.getImageData(0,0,1500,500),rgba=bitmap.data;
 for(let y=0;y<500;y++){
  for(let x=0;x<1500;x++){
   const k=(y*1500+x)*4;if(!rgba[k+3])continue;
   const v=12*(random()-.5)+3*(sin(.31*x+sin(.7*y))+cos(.45*y+sin(.38*x)));
   for(let j=0;j<3;j++)rgba[k+j]+=v;
  }
 }
 d.putImageData(bitmap,0,0);d.restore();
 const welt=(w,h,l,col,pattern=[])=>{d.save();d.scale(w,h);strap(d);d.setLineDash(pattern);d.lineJoin='round';d.lineWidth=l;d.strokeStyle=col;d.stroke();d.restore()};
 welt(1,1,10,'#330b05');
 welt(1,1,6,grad(d,-600,-180,600,180,['#811815','#e23f2d','#911414','#fee6a6','#ad2218','#71130f','#d84127']));
 welt(.992,.97,2.4,'#49180c');
 welt(.985,.932,2.8,'#050303');
 welt(.985,.932,1.5,'#eed09cba',[4,3]);
 welt(.978,.899,1.2,'#eacd993f');
 for(let s of [-1,1])for(let i=0;i<4;i++)for(let j of [-1,1]){
  const x=s*(522+46*i),y=31*j;
  ellipse(d,x+1,y+2,19,18,'0,0,0',.92);
  for(let a of [12,10,7,5.2]){
   circle(d,x,y,a);
   d.fillStyle=a===12?'#0b0502':a===10?grad(d,x-4,y-9,x+5,y+9,['#fbde87','#804514','#3e2005','#ffa849','#ffeea2']):a===7?grad(d,x,y-7,x,y+7,['#110802','#be762e']):'#100805';
   d.fill()
  }
  d.beginPath();d.arc(x,y,9,3.65,4.94);d.strokeStyle='#fff7c3';d.lineWidth=1.8;d.stroke();
 }
 d.restore();master=o;return o
}
// A single, rigid belt. Stamped metal and leather are pre-rendered once.
// Light and particle positions depend on the playhead, including during scrubs.
function surface(c,w,h){
 const o=typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(w,h);
 o.width=w;o.height=h;return o
}
let cached,sourceImage;
function makeMaterial(ctx,tex){
 if(cached && tex===sourceImage)return cached;
 const leatherMap=leather(ctx);
 const faces=parts.map(p=>{
   const {cx:x,cy:y,w,h,id}=p;
   const map=surface(ctx,w+26,h+26),d=map.getContext('2d');
   const u=x-map.width/2,v=y-map.height/2;
   d.translate(-u,-v);plate(d,id);
   d.lineWidth=id===3?8:7;
   d.strokeStyle=grad(d,x-w*.43,y-h*.5,x+w*.4,y+h*.45,['#fff4b8','#a5671f','#fff0a4','#fffdd0','#c7872d','#845318','#fff6bb']);d.stroke();
   d.save();d.clip();
   d.drawImage(tex,u,v,map.width,map.height,u,v,map.width,map.height);
   d.fillStyle=grad(d,u,v,x+w*.48,y+h*.44,['#53210059','#ffdc6c28','#38170255','#fff3bb30','#481b0344','#48200365','#ffdc7426','#3916035a']);d.fillRect(u,v,map.width,map.height);
   if(id===0){
     circle(d,615,1574,89.4);d.lineWidth=4;d.strokeStyle='#592e09';d.stroke();
   }
   d.restore();plate(d,id);d.strokeStyle='#fff2ba';d.lineWidth=1.5;d.stroke();
   // Use engraved edges from the real title plate as a reflectivity map.
   // If a browser restricts local image reads, the moving lights still work.
   let foil=null;
   try{
    const data=d.getImageData(0,0,map.width,map.height),a=data.data,stride=map.width*4;
    for(let i=0;i<a.length;i+=4){
     if(!a[i+3])continue;
     const lum=(a[i]*.47+a[i+1]*.41+a[i+2]*.12);
     const relief=Math.abs(a[i+1]-(a[i+stride+5]??a[i+1]))+Math.abs(a[i+1]-(a[i+9]??a[i+1]));
     a[i]=255;a[i+1]=242;a[i+2]=184;
     a[i+3]*=clip((relief-8)/80+Math.max(0,lum-154)/160)
    }
    foil=surface(ctx,map.width,map.height);foil.getContext('2d').putImageData(data,0,0)
   }catch{}
   return {...p,u,v,map,foil,z:id===3?28:id===0?16:10,x:Math.sign(id)*p.reach,y:id===3?12:0}
 });
 const glow=surface(ctx,128,128),d=glow.getContext('2d');
 const halo=d.createRadialGradient(64,64,0,64,64,64);
 for(const [n,col] of [[0,'#fffffb'],[.055,'#fffbd0ed'],[.17,'#ffc35eac'],[.38,'#ff8c263f'],[.64,'#ff761410'],[1,'#ff7a0000']])halo.addColorStop(n,col);
 d.fillStyle=halo;d.fillRect(0,0,128,128);
 sourceImage=tex;return cached={leatherMap,faces,glow}
}
// A narrow moving reflection on each hand-stitched edge. Its geometry follows
// the same Beziers as strap(), so every point stays anchored during a turn.
function seam(u,side,edge){
 let x,y;
 if(u<.152){
   const t=u/.152,v=1-t;
   x=702*v*v+1378*v*t+585*t*t;
   y=49*v*v+170*v*t+86*t*t
 }else if(u<.895){
   const t=(u-.152)/.743,v=1-t;
   x=585*v*v*v+870*v*v*t+705*v*t*t+74*t*t*t;
   y=86*v*v*v+270*v*v*t+444*v*t*t+202*t*t*t
 }else{
   const t=(u-.895)/.105;
   x=74*(1-t);y=213-11*(1-t)**2
 }
 return [side*x*.992,edge*y*.988]
}
const gold='253,197,96',green='38,218,160',red='240,83,51';
function thread(c,t,phone){
 const gain=fade(.018,.115,.359,.48,t);
 if(gain<.004)return;
 const progress=clip((t-.018)/.388);
 c.save();c.lineCap=c.lineJoin='round';
 for(const side of [-1,1]){
   const tint=side===-1?green:red;
   for(const edge of [-1,1]){
     const phase=edge*3+side*2+27*t;
     const q=progress*(1.16-.16*progress)+.012*sin(Math.PI*progress)*side*edge;
     const tail=Math.max(0,q-.45);
     const [x,y]=seam(q,side,edge),from=seam(tail,side,edge);
     const weight=phone?1.28:1;
     c.globalAlpha=gain;
     ellipse(c,x,y,74,29,tint,.32);
     c.beginPath();
     const path=[];
     for(let i=0;i<=46;i++){
       const u=i/46,p=seam(tail+(q-tail)*u,side,edge);
       path.push(p);
       if(!i)c.moveTo(...p);else c.lineTo(...p)
     }
     c.lineWidth=9*weight;
     c.strokeStyle=grad(c,...from,x+side*.01,y,['rgba('+tint+',0)','rgba('+tint+',.24)','rgba('+tint+',.71)']);
     c.stroke();
     // A fine uneven filament just above the seam.
     c.beginPath();
     for(let i=0;i<path.length;i++){
       const [px,py]=path[i],a=sin(i/46*Math.PI);
       const dy=a*(5+3*sin(i*1.74+phase)+3*cos(i*.6-phase)+2*cos(i*3+phase*.7));
       if(i)c.lineTo(px,py+dy*edge);else c.moveTo(px,py)
     }
     c.lineWidth=3.7*weight;
     c.strokeStyle=grad(c,...from,x+side*.01,y,['rgba('+tint+',0)','rgba('+tint+',.77)','rgba('+tint+',.95)','#ffde96']);
     c.stroke();
     c.lineWidth=1.34*weight;
     c.strokeStyle=grad(c,...from,x+side*.01,y,['#ffe7ab00','#ffefc630','#fff1b5be']);
     c.stroke();
     c.globalAlpha=gain*(.67+.10*cos(phase));
     c.drawImage(cached.glow,x-30,y-30,60,60)
   }
 }
 c.restore()
}
// The engraved center stays untouched. A travelling brass reflection follows
// the narrow raised bezel outside the medallion.
function rim(c,p,t,compact){
 const level=fade(.241,.37,.466,.651,t);
 if(level<.001)return;
 const q=ramp(.224,.644,t),width=compact?4.3:3.4;
 c.save();c.translate(p.cx,p.cy);c.lineCap='round';
 c.globalAlpha=level;
 for(let i=0;i<2;i++){
   const head=Math.PI*(q*1.13+i-.54);
   const x=88.7*cos(head),y=88.7*sin(head);
   c.beginPath();c.arc(0,0,88.7,head-1.67,head);
   c.strokeStyle=grad(c,88*cos(head-1.67),88*sin(head-1.67),x,y,['#a0630400','#fab64691','#ffdb88','#fff5be']);
   c.lineWidth=width;c.stroke();
   ellipse(c,x,y,26,26,gold,.37)
 }
 c.restore()
}
// Gently drifting metallic dust behind the leather. Seeded once, then
// positioned from the playhead so reversing or replaying remains exact.
const motes=(()=>{
 let seed=732;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 return Array.from({length:47},(_,i)=>{
   const side=i%2?1:-1,edge=i%4<2?-1:1;
   const q=.178+.789*rand(),[x,y]=seam(q,side,edge);
   return {x,y,side,edge,start:.042+q*.344+rand()*.106,life:.141+rand()*.24,s:1.6+rand()*2.7,
     dx:28+rand()*90,dy:38+rand()*97,phase:TAU*rand()}
 })
})();
function dust(c,t,compact){
 if(t<.1||t>.88)return;
 c.save();
 for(const p of motes){
   const u=(t-p.start)/p.life;
   if(u<=0||u>=1)continue;
   const x=p.x+p.side*p.dx*u+11*sin(6*u+p.phase);
   const y=p.y+p.edge*(p.dy*u+14)+18*u*u;
   const f=fade(0,.26,.36,1,u)*(1-ramp(268,322,Math.abs(y)))*(1-ramp(583,689,Math.abs(x)));
   if(f<.025)continue;
   const r=(compact?1.31:1)*p.s;
   c.globalAlpha=f*(.56+.21*cos(10*u+p.phase));
   c.drawImage(cached.glow,x-r*3,y-r*3,r*6,r*6);
   c.beginPath();c.ellipse(x,y,r*.94,r*.48,p.phase+u*3.86,0,TAU);
   c.fillStyle='#ffd48b';c.fill()
 }
 c.restore()
}
function reflected(c,p,lx,level){
 const {w,h,cx:x,cy:y,u,v,map,foil,id}=p;
 const half=w*.5;
 const local=lx-x,near=clip(1-(Math.abs(local)-half)/162);
 if(!near)return;
 c.save();plate(c,id);c.clip();
 // Screen blend rolls off on bright details instead of clipping the
 // photograph's highlights. The fine engraving picks up the most light.
 c.globalCompositeOperation='screen';
 c.fillStyle=grad(c,lx-135,y-55,lx+135,y+55,['#ffe49700','#ffbd5812','#f8d87f45','#ffe0978f','#fff5c230','#ffc55907','#fcd37e00']);
 c.globalAlpha=level;c.fillRect(u,v,map.width,map.height);
 if(foil){
   for(let band=-4;band<=4;band++){
     const left=Math.max(0,lx-u+band*18-9),width=Math.min(map.width,lx-u+band*18+9)-left;
     if(width<=0)continue;
     c.globalAlpha=level*near*.72*cos(band*.313)**2;
     c.drawImage(foil,left,0,width,map.height,u+left,v,width,map.height)
   }
 }
 c.restore();
 // Two grazing reflections along the outside edges of the large plate.
 const power=level*clip(1-Math.abs(local-w*.39)/68);
 if(power>.01){
   c.save();c.globalAlpha=power;
   const r=id===0?43:29;
   c.drawImage(cached.glow,x+w*(id===0 ? .37 : .35)-r,y-h*(id===0 ? .256 : .32)-r,2*r,2*r);
   c.restore()
 }
}
function draw(c,texture,t,parameters={}){
 t=clip(t);
 const W=c.canvas.width,H=c.canvas.height,compact=parameters.mobile===true;
 const {leatherMap,faces}=makeMaterial(c,texture);
 const warm=fade(.005,.27,.41,.57,t);
 const crest=fade(.226,burstAt,.46,.653,t);
 const after=fade(.506,.656,.71,1,t);
 // One shallow camera arc and a small push-in. All plates stay bolted to the same strap.
 const handYaw=parameters.yaw||0,handPitch=parameters.pitch||0;
 // Let the viewer take over the camera smoothly when turning the belt.
 const drift=1-ramp(.03,.58,Math.hypot(handYaw,handPitch*1.9));
 const yaw=.93*handYaw+(-.165*warm+.103*after)*drift;
 const pitch=.86*handPitch+(.058*warm-.026*after)*drift;
 const roll=(-.042*warm+.012*after)*drift;
 const size=Math.min(W/1500,H/710)*(1.018-.052*warm+.011*crest-.009*after);
 const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch),cr=cos(roll),sr=sin(roll);
 const axes=(x,y,z)=>{
  const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cx-zz*sx;
  return [xx*cr-yy*sr,yy*cr+xx*sr,y*sx+zz*cx]
 };
 const place=(x,y,z,ry=0,rz=0)=>{
  const [X,Y,Z]=axes(x,y,z),k=1/(1-Z/3900),u=axes(cos(ry),0,-sin(ry)),v=axes(0,1,0);
  const a=X*k,b=Y*k,s=size*k;
  c.setTransform(s*(u[0]+a*u[2]/3900),s*(u[1]+b*u[2]/3900),s*(v[0]+a*v[2]/3900),s*(v[1]+b*v[2]/3900),W/2+size*a,H/2+size*b);
  c.rotate(rz)
 };
 const sweep=parameters.light??(-890+1830*ramp(.505,.986,t));
 const line=sweep-handYaw*660;

 c.save();c.resetTransform();c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;
 c.translate(W/2,H/2);c.scale(size,size);
 ellipse(c,0,241,635,41,'0,0,0',.78);
 ellipse(c,0,0,635,306,'187,105,29',.07+.03*warm+.025*crest);
 dust(c,t,compact);
 // A narrow painted welt is visible when the user rotates the belt.
 for(let i=-15;i<=-3;i+=6){
   place(0,0,i);strap(c);c.lineWidth=6;c.strokeStyle=i===-15?'#953920':'#341308';c.stroke();c.fillStyle='#271812';c.fill()
 }
 place(0,0,0);c.drawImage(leatherMap,-750,-250);
 c.save();strap(c);c.clip();
 c.fillStyle=grad(c,line-208,-43,line+208,43,['#ffbb5300','#ffe59922','#ffe69900']);c.fillRect(-720,-238,1440,476);
 if(warm>.01){
  c.fillStyle='rgba(0,0,0,'+(.29*warm)+')';c.fillRect(-710,-230,1420,460);
 }
 c.restore();
 for(const p of faces){
   const {id,x,y,z,cx:ax,cy:ay,w,h,u,v,map}=p,ry=Math.sign(x)*.036;
   const thick=id===3?12:id===0?13:8;
   if(id!==3){
    place(x+2,y+5,z-thick-4,ry,p.r);c.translate(-ax,-ay);plate(c,id);c.lineWidth=6;
    c.strokeStyle='#10070499';c.stroke();c.fillStyle='#050302';c.fill()
   }
   for(let depth=thick;depth>=1;depth-=4){
    place(x,y,z-depth,ry,p.r);c.translate(-ax,-ay);plate(c,id);c.lineWidth=5;
    c.strokeStyle=depth===thick?'#dca958':depth<5?'#75400d':'#9f6520';c.stroke();
    c.fillStyle='#794617';c.fill()
   }
   place(x,y,z,ry,p.r);c.translate(-ax,-ay);
   c.drawImage(map,u,v);
   c.save();plate(c,id);c.clip();
   const ofs=sin(yaw+ry)*w;
   c.fillStyle=grad(c,ax-w*.65+ofs,ay-h*.3,ax+w*.65+ofs,ay+h*.28,['#45150633','#fff3aa40','#53100022','#ffe49c0e','#52190944']);
   c.fillRect(u,v,map.width,map.height);
   if(warm>.01){
    c.fillStyle='rgba(36,9,0,'+((id===3 ? .08 : .18)*warm)+')';c.fillRect(u,v,map.width,map.height)
   }
   c.restore();

   const lx=ax+line-x+ry*154+z*.31;
   if(id===3)rim(c,p,t,compact);
   else reflected(c,p,lx,compact ? .49 : .44);
   // A reflection passes over each side plate when the two currents arrive.
   if(t<.405 && x){
     const q=clip((t-.018)/.326),d=693*(1-q*(1.24-.24*q));
     reflected(c,p,ax+Math.sign(x)*d-x,.25);
   }
 }
 place(0,0,20);
 thread(c,t,compact);
 c.restore()
}
scope.EmpireBelt={draw,seconds,burstAt};
})(typeof window==='undefined'?module.exports:window);
