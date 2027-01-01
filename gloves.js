/* Empire Boxing DFW · Touch gloves
   The two leather gloves are independently lit Blender renders. Sample their
   turntables as the wrists twist. All other motion is in real time. */
(function(scope){
'use strict';
const seconds=4.8,burstAt=.42,pi=Math.PI,rad=pi/180,cos=Math.cos,sin=Math.sin;
const clamp=x=>Math.max(0,Math.min(1,x)), s=(a,b,x)=>clamp((x-a)/(b-a)),
 ease=(a,b,x)=>{const t=s(a,b,x);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const hulls=[[[96,-251],[99,-245],[148,61],[149,73],[149,97],[147,109],[143,121],[120,187],[114,199],[106,211],[101,217],[95,223],[88,229],[79,235],[68,241],[51,247],[17,253]],[[97,-251],[100,-245],[151,61],[152,73],[152,85],[151,97],[149,109],[145,121],[119,187],[113,199],[105,211],[100,217],[94,223],[87,229],[79,235],[67,241],[51,247],[15,253]],[[97,-251],[100,-245],[151,37],[155,73],[155,79],[154,91],[151,109],[147,121],[118,187],[112,199],[104,211],[99,217],[87,229],[78,235],[67,241],[50,247],[15,253]],[[98,-251],[100,-245],[154,37],[157,67],[157,85],[154,103],[151,115],[117,187],[111,199],[99,217],[93,223],[86,229],[77,235],[66,241],[50,247],[13,253]],[[98,-251],[101,-245],[155,31],[158,49],[160,73],[160,79],[159,91],[154,109],[152,115],[107,205],[98,217],[92,223],[85,229],[77,235],[65,241],[49,247],[13,253]],[[98,-251],[101,-245],[158,31],[160,43],[162,67],[162,79],[161,91],[153,115],[150,121],[106,205],[102,211],[97,217],[91,223],[84,229],[76,235],[64,241],[48,247],[11,253]],[[99,-251],[102,-245],[162,37],[163,49],[164,67],[164,79],[162,91],[154,115],[151,121],[112,193],[105,205],[101,211],[96,217],[90,223],[83,229],[75,235],[63,241],[47,247],[11,253]],[[99,-251],[102,-245],[164,37],[165,49],[165,85],[164,91],[160,103],[155,115],[108,199],[100,211],[95,217],[89,223],[82,229],[74,235],[63,241],[46,247],[9,253]],[[100,-251],[102,-245],[164,31],[167,49],[167,79],[165,91],[163,97],[158,109],[152,121],[107,199],[99,211],[94,217],[88,223],[81,229],[73,235],[61,241],[45,247],[9,253]],[[100,-251],[103,-245],[167,37],[168,43],[168,79],[166,91],[164,97],[159,109],[156,115],[102,205],[98,211],[93,217],[87,223],[80,229],[72,235],[61,241],[45,247],[8,253]],[[100,-251],[103,-245],[163,13],[167,31],[170,49],[170,67],[169,79],[167,91],[165,97],[160,109],[157,115],[105,199],[97,211],[92,217],[86,223],[79,229],[71,235],[60,241],[44,247],[7,253]],[[100,-251],[103,-245],[168,25],[171,43],[172,55],[172,67],[170,79],[167,91],[161,109],[158,115],[101,205],[97,211],[92,217],[86,223],[79,229],[70,235],[59,241],[43,247],[6,253]],[[100,-251],[103,-245],[167,13],[173,49],[173,67],[170,85],[164,103],[159,115],[100,205],[96,211],[91,217],[85,223],[78,229],[69,235],[59,241],[43,247],[6,253]],[[100,-251],[103,-245],[167,7],[170,19],[173,37],[175,61],[174,73],[171,85],[167,97],[162,109],[159,115],[100,205],[96,211],[91,217],[77,229],[68,235],[58,241],[42,247],[4,253]],[[100,-251],[103,-245],[170,13],[175,43],[176,55],[176,61],[175,73],[174,79],[170,91],[165,103],[159,115],[95,211],[90,217],[84,223],[68,235],[57,241],[41,247],[3,253]],[[100,-251],[103,-245],[171,13],[175,37],[176,49],[176,67],[174,79],[168,97],[159,115],[99,205],[89,217],[83,223],[67,235],[56,241],[40,247],[3,253]],[[100,-251],[103,-245],[170,7],[173,19],[175,31],[177,55],[177,67],[176,73],[173,85],[171,91],[162,109],[98,205],[88,217],[82,223],[75,229],[66,235],[55,241],[39,247],[2,253]],[[100,-251],[103,-245],[172,13],[176,37],[177,49],[177,67],[175,79],[171,91],[168,97],[158,115],[93,211],[88,217],[74,229],[65,235],[54,241],[38,247],[2,253]],[[100,-251],[102,-245],[174,19],[175,25],[177,49],[177,67],[176,73],[173,85],[164,103],[157,115],[92,211],[87,217],[81,223],[65,235],[54,241],[38,247]],[[100,-251],[102,-245],[174,19],[175,25],[176,37],[177,55],[177,61],[174,79],[170,91],[167,97],[160,109],[87,217],[73,229],[65,235],[53,241],[37,247]],[[100,-251],[102,-245],[172,13],[175,31],[176,43],[176,67],[175,73],[172,85],[163,103],[91,211],[86,217],[80,223],[73,229],[64,235],[53,241],[36,247]],[[100,-251],[102,-245],[173,19],[175,31],[175,67],[173,79],[169,91],[163,103],[159,109],[86,217],[72,229],[63,235],[52,241],[36,247]],[[100,-251],[102,-245],[171,13],[174,25],[175,31],[175,55],[173,73],[172,79],[168,91],[162,103],[90,211],[85,217],[79,223],[63,235],[51,241],[35,247]],[[99,-251],[102,-245],[173,19],[175,31],[175,55],[171,79],[165,97],[89,211],[84,217],[78,223],[71,229],[62,235],[51,241],[34,247]]];
function support(i,a){
 let x=0;
 for(const [u,v] of hulls[i])x=Math.max(x,u*cos(a)+v*sin(a));
 return x
}
function glow(c,x,y,w,h,rgb,alpha){
 if(alpha<=.002)return;
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(.54,'rgba('+rgb+','+alpha*.34+')');g.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function gradient(c,x,y,X,Y,colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
function gold(c,x,y,X,Y){
 return gradient(c,x,y,X,Y,['#633818','#cf9039','#fae1a1','#fff4c5','#ca8e3a','#7e4618','#eeb957'])
}
function thread(c,points,w,col){
 c.beginPath();c.moveTo(...points[0]);c.bezierCurveTo(...points[1],...points[2],...points[3]);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function lace(c,g){
 const {dir,x,y,k,a,lag}=g;
 for(let j of [-1,1]){
  const endx=x+dir*k*(j*68*cos(a)-232*sin(a)), endy=y+k*(-j*68*sin(a)-232*cos(a));
  const w=g.pin+dir*(3+j*2.3),h=-308;
  const curve=(off)=>[[w+off,h],[mix(w,endx,.32)+off, mix(h,endy,.32)+lag+3],[mix(w,endx,.79)+off,mix(h,endy,.79)+lag*.6-(j*3)],[endx+off,endy]];
  const strip=gradient(c,w,h,endx,endy,['#b27b32','#fbdf9f','#aa6b25','#976629','#f2d383','#8c5824']);
  thread(c,curve(0),6.7,'#1c0e03');thread(c,curve(0),4.8,strip);thread(c,curve(-.88),1.51,'#fff0b1bf');
 }
}
function hanger(c){
 const bronze=gold(c,-13,0,13,0);
 c.beginPath();c.arc(0,-322,11,0,2*pi);c.lineWidth=6;c.strokeStyle=bronze;c.stroke();
 for(let i=0;i<3;i++){
  const x=11-i*1.3;
  thread(c,[[-x,-312+5*i],[-x*.4,-311+5*i],[x*.4,-313+5*i],[x,-314+5*i]],5.2,bronze);
 }
}
function leaf(c,x,y,angle,len,w,a){
 if(len<1)return;
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=a;
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.38*len,-w,.72*len,-w*.56,len,0);c.bezierCurveTo(.65*len,w*.85,.26*len,w,0,0);
 c.fillStyle=gradient(c,0,-.52*w,0,.72*w,['#7e4619','#eaba56','#ffe79c','#ab6d25','#613514']);c.fill();
 c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(len*.5,3,len,0);c.lineWidth=1.6;c.strokeStyle='#ffea998f';c.stroke();
 c.restore()
}
// The leaves grow from bottom to top like the sheaves in Empire's crest.
function laurel(c,t){
 const f=ease(.582,.936,t);
 if(f<=.001)return;
 for(const dir of [-1,1]){
  c.save(); c.scale(dir,1);c.globalAlpha=f;
  const point=u=>[356+155*sin(2.62*u),268-486*u-19*sin(pi*u)];
  const base=point(0);
  c.beginPath();c.moveTo(...base);
  for(let i=1;i<=45;i++)c.lineTo(...point(i/45*f));
  c.strokeStyle=gold(c,320,240,403,-190);c.lineWidth=3.3;c.stroke();
  for(let i=0;i<10;i++){
   const q=.06+.09*i;
   for(let j of [-1,1]){
    const u=q+j*.017,l=ease(u-.04,u+.118,f);
    if(l===0)continue;
    const [x,y]=point(u),[x2,y2]=point(u+.001);
    const ang=Math.atan2(y2-y,x2-x)+j*(.65-.22*u);
    const n=(.86+.19*sin(u*pi))*(i===9?.87:1);
    leaf(c,x,y,ang,78*l*n,20*l*n,.9)
   }
  }
  leaf(c,...point(.922),-2.17,84*ease(.85,1,f),19,1);
  c.restore()
 }
}
const dust=(()=>{
 let seed=80291;
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 return Array.from({length:138},(_,i)=>{
  const a=i*2.39996+random()*.1,r=.19+.81*random();
  return{vx:cos(a)*r*472,vy:sin(a)*r*312-135,k:random()*1.9+1.7,wind:random()*28,delay:random()**2*.093,
   size:random()**2*3.1+.64,phase:random()*pi*2,life:.57+1.72*random(),g:25+53*random(),col:i%5===0?'#ffffdb':i%2===0?'#e9b05a':'#f8d890'}
 })
})();
function chalk(c,t,mobile,front){
 const sec=(t-burstAt)*seconds;
 if(sec<0||sec>2.56)return;
 c.save();c.lineCap='round';
 const lim=mobile?99:138;
 for(let i=0;i<lim;i++){
  if((i%7<2)!==front)continue;
  const p=dust[i],u=sec-p.delay;
  if(u<=0||u>p.life)continue;
  const z=Math.exp(-u*p.k),q=1-z;
  const x=p.vx*q+(sin(u*4+p.phase)-sin(p.phase))*p.wind*u;
  const y=142+p.vy*q+p.g*u*u;
  const alpha=(1-ease(.19,1,u/p.life))*ease(0,.033,u)*(1-ease(270,333,Math.abs(y)))*(1-ease(526,618,Math.abs(x)))*(.74+.19*sin(p.phase+u*13));
  if(alpha<.012)continue;
  const r=p.size*(mobile?1.33:.96);
  if(i%11===0)glow(c,x,y,r*4,r*4,'255,180,53',alpha*.34);
  c.globalAlpha=alpha;c.strokeStyle=p.col;c.lineWidth=r;
  const trail=.011*(.44+r*.25)*p.k*z;
  c.beginPath();c.moveTo(x,y);c.lineTo(x-trail*p.vx-.03,y-trail*p.vy+.33);c.stroke()
 }
 c.restore()
}
function powder(c,t){
 const u=(t-burstAt)*seconds;
 if(u<0||u>1.38)return;
 const fade=ease(0,.095,u)*(1-ease(.09,1.37,u));
 const q=1-Math.exp(-3.78*u);
 for(let j=0;j<19;j++){
  const a=j*2.39996,k=sin(j*127.632)*.38+.62;
  const x=q*315*cos(a)*k,y=142+q*(157*sin(a)*k-67)-14*u;
  const d=34+52*q*(.88+.55*sin(j))+33*u;
  glow(c,x,y,d*1.1,d,'219,174,114',.103*fade)
 }
}
// Angular travel and rebound are functions of clock time. This keeps
// the short squeeze reproducible at 30, 60 and 120 Hz, even in reverse.
function pose(t,dir,yaw,pitch,mobile){
 const time=t*seconds,impact=seconds*burstAt,dt=time-impact,age=Math.max(0,dt);
 const open=.956+dir*.036;
 const up=.5-.5*cos(pi*clamp(time/open));
 const near=ease(.28,.409,t)*(1-ease(.444,.597,t));
 const hand=(1-.94*near)*(.57+.43*ease(.47,.72,t));
 const end=1-ease(.84,1,t);
 // Weight shifts onto the knuckles before the wrist rolls back.
 const free=age*age*age/(age*age+.139*.139);
 const tail=sin(5.05*free)*Math.exp(-2.86*free)*end;
 const wrist=sin(5.18*free)*Math.exp(-2.37*free)*end;
 const initial=-7.5+dir*1.24;
 const lift=mix(initial,(mobile?15:17)+dir*.48,up);
 const roll=mix(lift,-31.3,ease(open+.141,impact+.081,time))+
     44.3*ease(.45,.707,t)+13.8*wrist;
 const a=(roll+dir*(1.55+pitch*9+yaw*4)*hand+dir*.49*near)*rad;
 const spin=mix(-10,5.6+dir*1.2,up)-39.8*ease(.201,.438,t)+23.7*ease(.441,.752,t)
            +dir*2.5*hand+13*tail+dir*.84*(1-ease(.45,.82,t));
 const angle=Math.max(-38,Math.min(19.5,spin+yaw*dir*28*hand));
 const idx=(angle+38)/2.5,n=Math.min(22,Math.floor(idx)),v=idx-n;
 const k=.948+dir*.007+.014*near+.035*ease(.614,.905,t)+dir*yaw*.036*hand;
 // Compress the padding along the impact normal. Retain the size of
 // the wrist, and let the leather recover a little slower than it yields.
 const pressure=Math.exp(-Math.pow(dt/(dt<0?.061:.107),2));
 const face=mix(support(n,-a),support(n+1,-a),v)*k*(1-.019*pressure);
 // Leave room for only the very edge of the compressed knuckle.
 const target=mix(188,face-3.54,near);
 const d=Math.max(0,-dt);
 const brake=mobile ? .126 : .115;
 const close=x=>x*x*x/(x*x+brake*brake);
 const travel=sin(pi/2*clamp(close(d)/close(impact-open)));
 const center=mix(245+dir*8,(mobile?399:415)+dir*3,up);
 const rebound=(mobile?101:111)*sin(4.11*free)*Math.exp(-1.91*free);
 const rest=174+dir*2.5+11.4*sin(7.71*age-.72)*Math.exp(-1.96*Math.max(0,age-1.07))*end;
 const x0=mix(target,center,travel)+rebound+28*ease(.108,.44,age);
 const xc=mix(x0,rest,ease(.571,.793,t));
 const x=dir*xc+yaw*11;
 // Two laces hang from brass eyes, which come together over the crest.
 // Follow a circular arc from each eye, with the cuff trailing the turn.
 const rails=(mobile?252:267)*(1-ease(.536,.823,t)),pin=dir*rails;
 const bend=dir*(x-pin)-232*k*sin(a);
 const radius=147+dir*3.6+24*ease(.634,.83,t);
 const y=-311+Math.sqrt(Math.max(0,radius*radius-bend*bend))+232*k*cos(a)+pitch*13;
 return {x,y,k,a,dir,n,v,angle,pin,pressure,lag:1.5+1.5*sin(time*4+dir*.35)*end+tail*7}
}
// Crossfade adjacent views in a small, transparent layer. Weighted
// premultiplied colors keep the edges of the leather continuous too.
let buffer,blend;
function layer(c){
 if(!buffer){
   if(typeof document!=='undefined')buffer=document.createElement('canvas');
   else if(typeof OffscreenCanvas!=='undefined')buffer=new OffscreenCanvas(360,476);
   else buffer=new c.canvas.constructor(360,476);
   buffer.width=360;buffer.height=476;
   blend=buffer.getContext('2d');
 }
 return blend
}
function paint(c,map,o){
 const {dir,x,y,k,a,n,v,pressure}=o;
 const b=layer(c);
 b.clearRect(0,0,360,476);
 // The wrist label has a positive radius on the original 3D model.
 // Correct its horizontal parallax while interpolating the two views.
 const sample=(j,alpha)=>{
  if(alpha<=0)return;
  const tile=(dir<0?0:24)+j;
  const dx=-dir*67.375*(sin(o.angle*rad)-sin((-38+2.5*j)*rad));
  b.globalAlpha=alpha;
  b.drawImage(map,(tile%8)*350,Math.floor(tile/8)*476,350,476,5+dx,0,350,476);
 };
 b.globalCompositeOperation='source-over';
 sample(n,1-v);
 b.globalCompositeOperation='lighter';
 sample(n+1,v);
 c.save();c.translate(x,y);
 c.scale(1-.019*pressure,1+.004*pressure);
 c.rotate(-dir*a);c.scale(k,k);
 c.drawImage(buffer,-360*4/7,-272,360*8/7,544);
 c.restore()
}
function draw(c,texture,t,parameters={}){
 const W=c.canvas.width,H=c.canvas.height,mobile=parameters.mobile;
 const ratio=Math.min(W/1500,H/(mobile?820:710))*(mobile?1.16:1);
 const yaw=parameters.yaw||0,pitch=parameters.pitch||0;
 const a=pose(t,-1,yaw,pitch,mobile),b=pose(t,1,yaw,pitch,mobile);
 c.save();c.resetTransform();c.clearRect(0,0,W,H);
 c.imageSmoothingEnabled=true;
 c.translate(W/2,H/2);c.scale(ratio,ratio);c.lineCap='round';
 glow(c,0,-48,500,278,'174,91,37',.19);
 for(const o of [a,b]){
  const drop=clamp((o.y+29)/105);
  const center=o.x+o.dir*141*sin(o.a);
  glow(c,center,316,245-drop*28,23-drop*5,'6,2,1',.22+.45*drop);
 }
 powder(c,t);chalk(c,t,mobile,false);laurel(c,t);
 lace(c,a);lace(c,b);
 if(b.pin>.1){
  c.save();
  c.globalAlpha=.7*ease(2,40,b.pin);
  thread(c,[[a.pin,-322],[a.pin/3,-303],[b.pin/3,-303],[b.pin,-322]],2.42,gradient(c,a.pin,0,b.pin,0,['#ac7730','#ffdf9c','#bb8638']));
  c.restore()
 }
 c.save();c.translate(a.pin,0);hanger(c);c.restore();
 if(b.pin>0){c.save();c.globalAlpha=ease(0,15,b.pin);c.translate(b.pin,0);hanger(c);c.restore()}
 paint(c,texture,a);paint(c,texture,b);
 chalk(c,t,mobile,true);
 c.restore()
}
scope.EmpireBelt={seconds,burstAt,draw};
})(typeof window==='undefined'?module.exports:window);
