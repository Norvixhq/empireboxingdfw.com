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
// Millimetre-scale motion is defined in one timeline shared by scroll, replay and the layer control.
const layersAt=.365, seconds=5.4;
const sin=Math.sin,cos=Math.cos;
const curve=(a,b,t)=>{const p=clip((t-a)/(b-a));return p*p*p*(10+p*(-15+6*p))};
function lift(u,v,w,x,t){return curve(u,v,t)*(1-curve(w,x,t))}
function settle(t,at) {
 const p=clip((t-at)/.092);
 return Math.sin(Math.PI*p)*Math.exp(-p*2.8)*2;
}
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
function gleam(c,x,y,power,angle=.22) {
 if(power<.005)return;
 c.save();c.translate(x,y);c.rotate(angle);
 c.globalAlpha=clip(power);c.globalCompositeOperation='lighter';
 ellipse(c,0,0,49,49,'255,176,59',.28);
 ellipse(c,0,0,6,6,'255,255,238',.96);
 for(const len of [64,44,27,18]){
   ellipse(c,0,0,len*(.48+.52*power),1.3,'255,238,178',.98);
   c.rotate(len===44?Math.PI*.25:Math.PI*.5)
 }
 c.restore()
}
function goldDust(c,t,x,y,impact){
 const q=clip((t-.708)/.24);
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
 if(impact>.01){
  ellipse(c,0,0,380,208,'254,171,47',.25*impact);
  ellipse(c,0,0,530,9,'255,185,65',.24*impact);
 }
 for(let i=1;i<=68;i++){
  const a=i*2.39996,d=((i*41)%79)/79,m=((i*19)%59)/59;
  const active=clip((q-.21*m)/.79),energy=sin(active*Math.PI)*(.57+.4*d);
  if(energy<.015) continue;
  const r=1-(1-active)**2.4;
  const dx=cos(a)*(83+(280+290*m)*r);
  const dy=sin(a)*(84+(44+180*d)*r)+active*active*95-60*active;
  c.save();c.translate(dx,dy);c.rotate(Math.atan2(dy,dx));
  c.globalAlpha=energy;
  ellipse(c,0,0,4.2+7*m,3,'255,152,20',.58);
  c.fillStyle=i%4===0?'#fffbe5':'#ffce72';c.fillRect(-1,-.8,1.2+9*d*(1-active),.6+1.45*m);
  c.restore()
 }
 c.restore()
}
function draw(c,texture,t,parameters={}){
 t=clip(t);
 const W=c.canvas.width,H=c.canvas.height,compact=parameters.mobile===true;
 const open=lift(.018,.37,.395,.733,t);
 const yaw=(parameters.yaw||0)*(1-.5*open) - .092*(1-t)-(compact?.445:.495)*open+(compact?.154:.118)*lift(.435,.67,.69,.975,t);
 const pitch=(parameters.pitch||0)*(1-.48*open)+.073*(1-t)-.235*open+.026*sin(2*Math.PI*t);
 const impact=settle(t,.71),roll=-.035*open+.035*(1-curve(.01,.28,t));
 const size=Math.min(W/1500,H/710)*(1.018-(compact?.134:.158)*open+.004*(1-curve(.01,.26,t))+.018*impact);
 const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch),cr=cos(roll),sr=sin(roll);
 const axes=(x,y,z)=>{
  const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cx-zz*sx;
  return [xx*cr-yy*sr,yy*cr+xx*sr,y*sx+zz*cx]
 };
 const point=(x,y,z)=>{
   const [X,Y,Z]=axes(x,y,z),k=1/(1-Z/3900);
   return [(X-23*open)*k,(Y-4*open)*k,k];
 };
 const raise=compact?open*64:0;
 const place=(x,y,z,ry=0,rx=0,rz=0,seal=0)=>{
  const a=point(x,y,z),u=axes(cos(ry),0,-sin(ry)),v=axes(0,cos(rx),sin(rx));
  const b=size*a[2];
  // As the seal lifts, turn its face toward the phone and keep Texas in view.
  if(compact && seal>0){
    const f=seal*(2-seal);
    a[0]+=(-112*sin(Math.PI*seal)+96*(parameters.yaw||0)-a[0])*f;
    a[1]+=(-355+47*(parameters.pitch||0)-a[1])*f;
  }
  c.setTransform(b*(u[0]+a[0]*u[2]/3900),b*(u[1]+a[1]*u[2]/3900),b*(v[0]+a[0]*v[2]/3900),b*(v[1]+a[1]*v[2]/3900),W*.5+size*a[0],H*.5+size*(a[1]+raise));
  c.rotate(rz)
 };
 const light=parameters.light??(t<.39?585-1400*curve(0,.36,t):-790+1690*curve(.68,1,t));
 const shine=light-(parameters.yaw||0)*730;
 c.resetTransform();c.clearRect(0,0,W,H);c.save();
 c.imageSmoothingEnabled=true;
 c.translate(W/2,H/2);c.scale(size,size);
 ellipse(c,0,241+20*open+raise,635,41,'0,0,0',.78);
 ellipse(c,0,0,635,306,'219,133,28',.075+.18*impact);
 const dz=-144*open;
 for(let i=-16;i<=-2;i+=compact?8:4){
   place(0,0,dz+i);strap(c);c.lineWidth=6;c.strokeStyle=i===-16?'#9f3922':'#41160b';c.stroke();
   c.fillStyle='#24140d';c.fill()
 }
 place(0,0,dz);c.drawImage(leather(c),-750,-250);
 c.save();strap(c);c.clip();
 c.fillStyle=grad(c,shine-212,0,shine+212,36,['#ffbb5300','#ffe59927','#ffe69900']);c.fillRect(-720,-238,1440,476);
 const pieces=parts.map(part=>{
   const {id,reach}=part,dir=Math.sign(id),med=id===3,mid=!reach,outer=Math.abs(id)===2;
   const split=med?lift(.025,.36,.408,.724,t):mid?lift(.058,.36,.392,.65,t):outer?lift(.115,.34,.37,.538,t):lift(.079,.365,.4,.595,t);
   const snap=med?impact:mid?settle(t,.64):settle(t,outer?.53:.582);
   // Independent depth, pitch and travel give the face plates room to settle before the seal lands.
   let x=med?(compact?214:-283+208*clip(-(parameters.yaw||0)/.69))*split:mid?0:dir*(reach+(outer?123:109)*split);
   let y=med?12-(compact?207:178)*split:mid?-15*split:(outer?(compact?176:155):(compact?-158:-141))*split;
   let z=med?34+(compact?890:665)*split:mid?17+91*split:11+(outer?25:86)*split;
   z+=snap*5;
   const ry=mid?(med?(compact?(-yaw+.12):.68):.17)*split:dir*(.036+.23*split);
   const rx=med?(compact?-pitch:-.13)*split:outer?.15*split:-.065*split;
   const rotation=part.r+(med?-(compact?.08:.28)*split:mid?.028*split:dir*(outer?.13:-.084)*split);
   return {...part,x,y,z,med,mid,ry,rx,rotation,split,snap}
 });
 for(const p of pieces){
   if(p.med)continue;
   const {cx,cy,id,reach,w,h,split}=p;
   c.save();c.translate(Math.sign(id)*reach,2);c.rotate(p.r);c.translate(-cx,-cy);
   plate(c,id);c.fillStyle='#0008';c.fill();c.lineWidth=3;c.strokeStyle='#ce98522e';c.stroke();
   if(split>.06){
     for(let u of [-1,1])for(let v of [-1,1]){
       circle(c,cx+u*w*.32,cy+v*h*.23,3.1);c.fillStyle='#000';c.fill();c.strokeStyle='#cca0638f';c.lineWidth=1;c.stroke();
     }
   }
   c.restore()
 }
 c.restore();
 for(const p of pieces){
   const {id,cx:ax,cy:ay,w,h,x,y,z,rx,ry,rotation,med,mid,split,snap}=p;
   // Graduated contact shadow and two separately lit steps around each rim.
   const thick=med?15:mid?13:8;
   if(!med){
     place(x+3,y+6,z-thick-6,ry,rx,rotation);c.translate(-ax,-ay);
     plate(c,id);c.fillStyle='rgba(3,1,0,'+(.72*(1-split))+')';c.fill();
     c.lineWidth=6;c.strokeStyle='rgba(3,1,0,'+(.4*(1-split))+')';c.stroke()
   }
   for(let k=thick;k>0;k-=compact?4:2){
     place(x,y,z-k,ry,rx,rotation,med?split:0);c.translate(-ax,-ay);
     plate(c,id);c.lineWidth=med?3:5;c.strokeStyle=k>=thick-1?'#f4cd75':k<4?'#422000':'#875017';
     c.stroke();c.fillStyle=grad(c,ax-w*.47,ay-h*.43,ax+w*.49,ay+h*.49,['#764312','#ffe795','#764312','#3c1e06','#ce8736','#fff0ae','#a56d27']);c.fill()
   }
   place(x,y,z,ry,rx,rotation,med?split:0);c.translate(-ax,-ay);
   plate(c,id);c.strokeStyle=grad(c,ax-w*.43,ay-h*.51,ax+w*.44,ay+h*.46,['#ffeda4','#966129','#ffe8a2','#fffdd0','#c88727','#6e3f0a','#fff090']);c.lineWidth=med?6:7;c.stroke();
   c.save();plate(c,id);c.clip();
   c.drawImage(texture,ax-w/2-5,ay-h/2-5,w+10,h+10,ax-w/2-5,ay-h/2-5,w+10,h+10);
   // Translucent warm/cool bands follow the angle of the piece, like reflected ring lights.
   const offset=sin(yaw+ry)*w*.88;
   const band=grad(c,ax-w*.66+offset,ay-h*.34,ax+w*.6+offset,ay+h*.25,
     ['#42170176','#ffdf7a24','#4315025c','#fff1b52c','#4015044f','#170b036e','#efb95719','#35140180']);
   c.fillStyle=band;c.fillRect(ax-w,ay-h,2*w,2*h);
   if(id===0){
     circle(c,615,1574,88.8);c.fillStyle=grad(c,564,1499,675,1648,['#3a1804','#975314','#3b1704','#ab6423','#e9b851']);c.fill();
     for(let k=0;k<5;k++){circle(c,615,1574,86-k*4);c.lineWidth=1.6;c.strokeStyle=k%2?'#ffde7970':'#391805a0';c.stroke()}
     // An engraved rosette remains beneath the removable Texas cap.
     for(let j=0;j<42;j++){
       c.save();c.translate(615,1574);c.rotate(j*TAU/42);
       c.fillStyle='#fbd48766';c.fillRect(0,43,1.34,23);c.restore()
     }
     c.beginPath();
     for(let i=0;i<10;i++){let a=-Math.PI*.5+i*Math.PI/5,rad=i%2?19:45;c.lineTo(615+rad*cos(a),1574+rad*sin(a))}
     c.closePath();c.fillStyle=grad(c,589,1540,644,1610,['#fff1a1','#aa5c1a','#ffe18c']);c.fill();c.strokeStyle='#6f3e02';c.stroke()
   }
   const lx=ax+shine-x+ry*154+z*.31;
   c.fillStyle=grad(c,lx-108,ay-40,lx+108,ay+40,['#ffd75400','#ffd16817','#fff4a65c','#fff6c7b4','#fffff35a','#fee7ac0c','#ffce5300']);
   c.fillRect(ax-w,ay-h,2*w,2*h);
   if(med&&impact>.002)ellipse(c,ax,ay,132,132,'255,239,152',.48*impact);
   c.restore();
   plate(c,id);c.lineWidth=1.45;c.strokeStyle='#ffedaa';c.stroke();
   const flare=clip(1-Math.abs(lx-ax-w*.22)/(w*.57));
   gleam(c,ax+w*.285,ay-h*(mid?.325:.31),Math.max(flare**2*.92,snap*.78),.17+ry*.35);
   if(med)gleam(c,ax-56,ay+65,impact,.2)
 }
 place(0,0,0);goldDust(c,t,0,0,impact);c.restore()
}
scope.EmpireBelt={draw,layersAt,seconds};
})(typeof window==='undefined'?module.exports:window);
