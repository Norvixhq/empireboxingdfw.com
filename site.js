/* Shared behavior for the full site and the portable preview. */
(() => {
'use strict';
const $ = (q,root=document) => root.querySelector(q);
const all = (q,root=document) => Array.from(root.querySelectorAll(q));
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(x,b));
const html = document.documentElement, body = document.body, nav = $('#nav');
const preview = body.dataset.preview === 'yes';
const install=$('#get-app');
if(!preview && install){
  let offer=null;
  window.addEventListener('beforeinstallprompt',e=>{
    if(typeof e.prompt!=='function')return;
    e.preventDefault();offer=e;install.hidden=false;
  });
  install.addEventListener('click',async()=>{
    const prompt=offer;
    if(!prompt)return;
    install.hidden=true;offer=null;
    try{await prompt.prompt();}catch{}
  });
  window.addEventListener('appinstalled',()=>{install.hidden=true;offer=null;});
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const motion = $('.motion'), menu = $('#mainNav'), toggle = $('.nav-toggle');
const mobile = matchMedia('(max-width: 1050px)');
let wantsMotion=true,animate=!reduce.matches;
try {
  const preference = localStorage.getItem('empire.motion');
  wantsMotion = preference!=='off';
  animate = !reduce.matches && wantsMotion;
} catch {}
html.classList.toggle('animated',animate);

// The full text stays available without script and on desktop.
const coachToggle=$('#coach-toggle');
if(coachToggle){
  coachToggle.hidden=false;
  coachToggle.addEventListener('click',()=>{
    const opening=coachToggle.getAttribute('aria-expanded')!=='true';
    coachToggle.setAttribute('aria-expanded',String(opening));
    $('span',coachToggle).textContent=opening?'Show less':'More about coaching';
    schedule();
  });
}

function trackMenu(){
  const on=menu.classList.contains('open')||groups.some(g=>g.classList.contains('on'));
  nav.classList.toggle('browsing',on);
}
// In the extracted package, file: URLs need explicit documents.
if (!preview && location.protocol==='file:') all('a[data-go]').forEach(link=>{
  const url=link.getAttribute('href');
  if(url.endsWith('/'))link.href=url+'index.html';
});
let hovering=null;
function drop(group,open) {
  if(!open && hovering===group)hovering=null;
  group.classList.toggle('on',open);
  $('.disclose',group).setAttribute('aria-expanded',String(open));trackMenu();
}
const groups = all('.navdrop');
// A mouse crossing the header must not hide a submenu being used by keyboard.
function hasKeyboardFocus(group){
  const item=document.activeElement;
  return group.contains(item) && item.matches(':focus-visible');
}
function fold(except) { groups.forEach(g=>{ if (g!==except) drop(g,false); }); }
function openMenu(on) {
  fold();
  menu.classList.toggle('open',on);trackMenu();
  toggle.setAttribute('aria-expanded',String(on));
  toggle.setAttribute('aria-label',on?'Close menu':'Open menu');
  schedule();
  if (on) {
    menu.scrollTop=0;
    $('.first',menu).focus({preventScroll:true});
  }
}
toggle.addEventListener('click',()=>openMenu(!menu.classList.contains('open')));
mobile.addEventListener('change',()=>openMenu(false));
groups.forEach(group=>{
  const btn = $('.disclose',group);
  btn.addEventListener('click',e=>{
    const on = hovering===group || !group.classList.contains('on');
    hovering=null;
    fold(group);drop(group,on);
    if(on && mobile.matches && menu.clientHeight>0){
      const r=group.getBoundingClientRect(),m=menu.getBoundingClientRect();
      if(r.bottom>m.bottom)menu.scrollTo({top:menu.scrollTop+Math.min(r.top-m.top,r.bottom-m.bottom)+5,behavior:animate?'smooth':'instant'});
    }
  });
  group.addEventListener('keydown',e=>{
    if(e.altKey || e.metaKey || e.ctrlKey || !['ArrowDown','ArrowUp'].includes(e.key))return;
    const links=all('.drop a',group);
    if(!links.length)return;
    e.preventDefault();
    const forward=e.key==='ArrowDown',at=links.indexOf(e.target);
    const next=at<0 ? (forward ? 0 : links.length-1) : (at+(forward?1:-1)+links.length)%links.length;
    hovering=null;
    fold(group);drop(group,true);
    links[next].focus();
  });
  group.addEventListener('pointerenter',e=>{
    if(mobile.matches || e.pointerType!=='mouse' || group.classList.contains('on'))return;
    if(groups.some(g=>g!==group && g.classList.contains('on') && hasKeyboardFocus(g)))return;
    fold(group);hovering=group;drop(group,true);
  });
  group.addEventListener('pointerleave',()=>{
    if(!mobile.matches && !hasKeyboardFocus(group))drop(group,false);
  });
  group.addEventListener('focusout',e=>{ if (e.relatedTarget && !group.contains(e.relatedTarget)) drop(group,false); });
});
document.addEventListener('click',e=>{
  if (nav.classList.contains('browsing') && (!nav.contains(e.target) || e.target.closest('a'))) openMenu(false);
});
document.addEventListener('focusin',e=>{if (nav.classList.contains('browsing') && !nav.contains(e.target)) openMenu(false);});
document.addEventListener('keydown',e=>{
  if (e.key!=='Escape' || $('dialog[open]')) return;
  const on=groups.find(g=>g.classList.contains('on'));
  if (on) { drop(on,false); $('.disclose',on).focus(); }
  else if (menu.classList.contains('open')) { openMenu(false); toggle.focus(); }
});

const request = $('#request'), viewer = $('#image-viewer'), films = $('#films');
function show(panel) {
  if (!panel.open) panel.showModal();
  panel.scrollTop=0;
  suspend();schedule();
}
all('dialog').forEach(d=>{
  d.addEventListener('close',()=>{suspend();schedule();});
  $('.close',d).addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{
    if (e.target!==d) return;
    const r=d.getBoundingClientRect();
    if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) d.close();
  });
});
function message() {
  const duration=$('input[name=duration]:checked',request).value;
  const topic = {
    'Youth Boxing':'youth boxing','Private Lessons':'private boxing',
    'All Fighters Welcome':'fight training','Strength & Conditioning':'strength and conditioning'
  }[$('#lesson').value] || 'private boxing';
  const time=$('#preference').value.trim();
  const content=encodeURIComponent('Hi Francisco, I’d like to book a '+duration+'-minute '+topic+' session.'+
    (time?' My preferred time is '+time+'.':'')+' What times do you have available?');
  const apple=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('#sms').href='sms:+12147787747'+(apple?'&':'?')+'body='+content;
  $('#msg').href='https://wa.me/12147787747?text='+content;
  $('#email').href='mailto:FranciscoRodriguez5@icloud.com?subject=Private%20boxing%20session&body='+content;
}
request.addEventListener('input',message);
request.addEventListener('change',message);
all('[data-program],[data-duration]').forEach(a=>a.addEventListener('click',e=>{
  if (!request.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (a.dataset.program) $('#lesson').value=a.dataset.program;
  if (a.dataset.duration) $('input[value="'+a.dataset.duration+'"]',request).checked=true;
  message(); show(request);
}));
all('.map-trigger').forEach(btn=>btn.addEventListener('click',()=>{
  const frame=document.createElement('iframe');
  frame.src=btn.dataset.map; frame.title='Empire Boxing DFW in Plano, Texas';
  frame.allowFullscreen=true; frame.referrerPolicy='strict-origin-when-cross-origin';
  btn.replaceWith(frame);
  if(animate && frame.animate)frame.animate([{opacity:.48},{opacity:1}],{duration:420,easing:'ease-out'});
  frame.focus({preventScroll:true});
}));
const mediaFilters=$('.media-choice'),categories=all('[data-show]');
if(mediaFilters){
  mediaFilters.hidden=false;
  categories.forEach(choice=>choice.addEventListener('click',()=>{
    const filter=choice.dataset.show;
    categories.forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
    for(const group of all('[data-album]')){
      const show=filter==='all'||group.dataset.album===filter;
      group.hidden=!show;
      if(show && animate && Element.prototype.animate)group.animate([
        {opacity:.38,transform:'translateY(10px)'},{opacity:1,transform:'none'}
      ],{duration:340,easing:'ease-out'});
    }
    schedule();
  }));
}
if (viewer && films) {
let album=[], current=0;
function photo(change) {
  current=(current+change+album.length)%album.length;
  const pic=album[current], label=pic.textContent.trim();
  const image=$('img',viewer);
  if(animate && viewer.open && image.animate) image.animate([{opacity:.6,transform:'scale(.99)'},{opacity:1,transform:'none'}],{duration:215,easing:'ease-out'});
  image.src=pic.href; image.alt=$('img',pic).getAttribute('alt')||label;
  $('.captions span',viewer).textContent=label+'  ·  '+(current+1)+' / '+album.length;
}
all('[data-photo]').forEach(pic=>pic.addEventListener('click',e=>{
  if (!viewer.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  album=all('[data-photo]',pic.closest('[data-panel]'));
  current=album.indexOf(pic); photo(0); show(viewer);
}));
$('#previous').addEventListener('click',()=>photo(-1));
$('#next').addEventListener('click',()=>photo(1));
viewer.addEventListener('keydown',e=>{
  if (e.key==='ArrowLeft'||e.key==='ArrowRight') {e.preventDefault();photo(e.key==='ArrowLeft'?-1:1);}
});
let finger;
viewer.addEventListener('touchstart',e=>{
  const hit=e.touches.length===1 && e.target===$('img',viewer) && (window.visualViewport?.scale||1)<=1;
  finger=hit?{touch:e.touches[0],time:performance.now()}:null;
},{passive:true});
function resetFinger(){finger=null;}
viewer.addEventListener('touchcancel',resetFinger,{passive:true});
viewer.addEventListener('close',resetFinger);
viewer.addEventListener('touchend',e=>{
  const start=finger,end=e.changedTouches[0];
  resetFinger();
  if(!start || e.touches.length || !end || end.identifier!==start.touch.identifier || performance.now()-start.time>850)return;
  const x=end.clientX-start.touch.clientX,y=end.clientY-start.touch.clientY;
  if(Math.abs(x)>45 && Math.abs(x)>Math.abs(y)*1.5)photo(x>0?-1:1);
},{passive:true});
films.addEventListener('close',()=>$('.screen',films).replaceChildren());
if (!preview && /^https?:$/.test(location.protocol)) {
  all('[data-film]').forEach(a=>a.addEventListener('click',e=>{
    if (!films.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const frame=document.createElement('iframe');
    frame.title=$('h2',films).textContent=a.dataset.film==='ogb2zYXrgmY'?'Francisco Rodriguez · Highlight reel':$('.film-name',a).textContent.trim();
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true; frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+a.dataset.film+'?autoplay=1&rel=0&playsinline=1';
    $('a.gold',films).href=a.href;
    $('.screen',films).replaceChildren(frame); show(films);
  }));
}

}

// The two showcases share playback, touch gestures and reduced motion.
const gloveMap=$('.glove-map');
const animationName=gloveMap?' glove animation':' belt animation';
const belt=$('#belt'),stage=$('.belt-stage'),clock=$('#clock'),pause=$('#pause-belt'),ring=$('.ring');
const replay=$('#replay'),slow=$('#slow'),sequence=$('#sequence');
let speed=1;

const run=(window.EmpireBelt?.seconds||5.4)*1000;
let enabled=false,ctx,texture,active=body.dataset.view,play=null,t=1;
let yaw=0,pitch=0,drag=null,waiting=false,scheduled=0,dirty=true;
let previous=0,aimYaw=0,aimPitch=0,smoothing=false;
const revealTargets='.reveal,.section-heading,.section-label,.local-photo,.waypoint,.journey,.round-list article,.coach-tip,.guide-links,.visit-note,.film,.channels,.connect,.visit,.city-card';
let revealed;
if ('IntersectionObserver' in window && Element.prototype.animate) {
  revealed=new IntersectionObserver(entries=>{
    const delays=new Map();
    for(const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el=entry.target;
      revealed.unobserve(el);
      if (!animate || el.closest('.champ-head') || entry.boundingClientRect.bottom<0) continue;
      const owner=el.parentElement;
      const delay=delays.get(owner)||0;
      delays.set(owner,Math.min(230,delay+67));
      const eased={delay,duration:545,easing:'cubic-bezier(.17,.78,.28,1)',fill:'backwards'};
      if(el.matches('.benefit')){
        el.animate([{opacity:.48,transform:'translateY(7px)'},{opacity:1,transform:'none'}],eased);
        $('.etched',el)?.animate([{opacity:.46,transform:'scale(.9)'},{opacity:1,transform:'none'}],{...eased,delay:delay+45,duration:485});
      } else if(el.matches('.waypoint')){
        el.animate([{opacity:.58,transform:'translateY(11px)'},{opacity:1,transform:'none'}],{...eased,duration:490});
        const pin=$('.route-number',el);
        if(pin)pin.animate([{transform:'translateY(-7px)',opacity:.22},{transform:'translateY(1px)',opacity:1,offset:.73},{transform:'none',opacity:1}],{...eased,duration:570,delay:delay+55});
      } else if(el.matches('.section-label')){
        el.animate([{opacity:.32,transform:'translateY(5px)'},{opacity:1,transform:'none'}],eased);
      } else if(el.matches('.champion-photo,.gallery-item,.film,.local-photo')) {
        el.animate([{opacity:.55,transform:'translateY(15px)'},{opacity:1,transform:'none'}],eased);
        const pic=$('img',el);
        if(pic && !el.matches('.highlights'))pic.animate([{transform:'scale(1.048)'},{transform:'scale(1)'}],{...eased,duration:830});
      } else {
        el.animate([{opacity:.42,transform:'translateY(12px)'},{opacity:1,transform:'none'}],eased);
      }
    }
  },{rootMargin:'0px 0px -4% 0px',threshold:.025});
}
function schedule(){if(!scheduled) scheduled=requestAnimationFrame(render)}
const compactBelt=matchMedia('(max-width: 820px), (max-width: 1050px) and (max-height: 520px)');
function fitBelt(){
  const css=belt.clientWidth||belt.parentElement?.clientWidth;
  if(!css)return;
  const phone=compactBelt.matches;
  const ratio=Math.min(phone?2:3,window.devicePixelRatio||1.25);
  const width=Math.max(phone?640:650,Math.min(phone?1024:1810,Math.round(css*ratio)));
  const height=Math.round(width*(phone?820:710)/1500);
  if(width!==belt.width||height!==belt.height){belt.width=width;belt.height=height;}
}
function measure(){
  if(enabled){
    const w=belt.width,h=belt.height;
    fitBelt();
    if(belt.width!==w || belt.height!==h)dirty=true;
  }
  schedule();
}
function showTransport(){
  const running=play && !play.held;
  const label=running?'Pause':play?'Resume':t===1?'Replay':'Play';
  if(pause.getAttribute('aria-label')!==label+animationName){
    pause.classList.toggle('finished',label==='Replay');
    pause.setAttribute('aria-label',label+animationName);
    pause.title=label;
    pause.classList.toggle('running',!!running);
    stage.classList.toggle('playing',!!running);
  }
}
function manual(end,duration,from=t){
  waiting=false;
  t=from;
  if (duration>0) play={end,from,last:performance.now(),elapsed:0,duration,held:false};
  else {play=null;t=end;}
  showTransport();dirty=true;schedule();
}
function startBelt(){
  if(!enabled)return;
  drag=null;smoothing=false;t=1;play=null;yaw=pitch=aimPitch=aimYaw=0;dirty=true;
  waiting=animate && (active==='top'||active==='champion');
  showTransport();
  measure();
}
function suspend(){
  if(play)play.last=null;
  if(stage)stage.classList.toggle('playing',false);
}
function render(now){
  scheduled=0;
  const dt=Math.min(54,Math.max(1,now-previous||16));
  previous=now;
  const height=innerHeight,pos=scrollY;
  nav.style.setProperty('--progress',clamp(pos/Math.max(html.scrollHeight-height,1)));
  if(ring && active==='top'){
    const y=clamp(pos/height);
    const transform=animate && !mobile.matches?'translateY('+(y*4)+'%) scale('+(1+y*.085)+')':'none';
    if(ring.style.transform!==transform)ring.style.transform=transform;
  }
  if(!enabled||!(active==='top'||active==='champion'))return;
  if(!waiting && !play && !dirty && yaw===aimYaw && pitch===aimPitch)return;
  // Visibility gates the clock. Scrolling never selects a frame or reverses a choice.
  const rect=belt.getBoundingClientRect(), top=nav.offsetHeight;
  const visible=Math.min(height,rect.bottom)-Math.max(rect.top,top);
  const fraction=visible/Math.max(1,Math.min(rect.height,height-top));
  if(document.hidden || fraction<=0 || menu.classList.contains('open') || $('dialog[open]')){suspend();return;}
  if(play && !play.held && !stage.classList.contains('playing'))stage.classList.toggle('playing',true);
  if(waiting && fraction>=.52){manual(1,run,0);play.last=now;}
  const before=t,oldYaw=yaw,oldPitch=pitch;
  if(play && !play.held){
    if(play.last!==null)play.elapsed+=Math.max(0,now-play.last)*speed;
    play.last=now;
    let u=clamp(play.elapsed/play.duration);

    t=play.from+(play.end-play.from)*u;
    if(u>=1){t=play.end;play=null;showTransport();}
    else schedule();
  }
  // A short, time-based settle prevents jitter with trackpads and high-refresh phones.
  const ease=animate?1-Math.exp(-dt/(drag?.moved?39:87)):1;
  yaw=Math.abs(aimYaw-yaw)<.001?aimYaw:yaw+(aimYaw-yaw)*ease;
  pitch=Math.abs(aimPitch-pitch)<.001?aimPitch:pitch+(aimPitch-pitch)*ease;
  if(yaw!==aimYaw||pitch!==aimPitch)schedule();
  if(dirty||before!==t||oldYaw!==yaw||oldPitch!==pitch){
    const turn=Math.sin(yaw)*-.99;
    const offset=t>.96&&Math.abs(turn)>.03?950-2600*Math.abs(turn):undefined;
    window.EmpireBelt.draw(ctx,texture,t,{yaw,pitch,light:offset,mobile:compactBelt.matches});
    if(!smoothing)sequence.value=String(Math.round(t*1000));
    sequence.style.setProperty('--mark',(t*100).toFixed(2)+'%');
    const seconds=(run*t/1000).toFixed(1);
    if(clock.textContent!==seconds+'s')clock.textContent=seconds+'s';
    const label=gloveMap
     ? t===0||t>=.98?'Gloves at rest':t<.38?'Gloves rise':t<.54?'Glove touch':'Guard'
     : t===0||t>=.98?'Belt at rest':t<.38?'Stitching lights up':t<.54?'Gold rim':'Gold shimmer';
    const description=(!play || play.held) && t<1 ? seconds+' seconds, '+label : label;
    if(description!==sequence.getAttribute('aria-valuetext'))sequence.setAttribute('aria-valuetext',description);
    dirty=false;
  }
}
function setup(){
  if(enabled||!texture.naturalWidth||!window.EmpireBelt)return;
  ctx=belt.getContext('2d');
  if(!ctx)return;
  try{fitBelt();window.EmpireBelt.draw(ctx,texture,1,{mobile:compactBelt.matches});}catch{return;}
  enabled=true;belt.hidden=false;$('.belt-fallback').hidden=true;
  $('.model-nav').hidden=$('.hint').hidden=$('.timeline').hidden=false;
  pause.addEventListener('click',()=>{
    if(!play){
      aimYaw=aimPitch=0;
      const from=t>=.999?0:t;
      manual(1,run*(1-from),from);
      return;
    }
    play.held=!play.held;
    play.last=play.held?null:performance.now();
    dirty=true;showTransport();schedule();
  });
  replay.addEventListener('click',()=>{aimYaw=aimPitch=0;manual(1,run,0);});
  slow.addEventListener('click',()=>{
    speed=speed===1 ? .5 : 1;
    slow.setAttribute('aria-pressed',String(speed!==1));
    slow.title=speed===1?'Half speed':'Normal speed';
  });
  function center(){
    aimYaw=aimPitch=0;
    dirty=true;schedule();
  }
  $('#center').addEventListener('click',center);
  // Touching a native range can send an input before the browser takes over a scroll.
  // Wait for a tap or horizontal intent. Keyboard and mouse input remain immediate.
  let scrub=null;
  function seek(value){aimYaw=aimPitch=0;manual(clamp(Number(value)/1000),0);}
  function intent(gesture,e){
    if(gesture.axis)return gesture.axis;
    const dx=Math.abs(e.clientX-gesture.x),dy=Math.abs(e.clientY-gesture.y);
    if(dy>=6 && dx<1.5*dy)gesture.axis='y';
    else if(dx>=12 && dx>=1.5*dy)gesture.axis='x';
    return gesture.axis;
  }
  sequence.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false)return;
    smoothing=true;
    if(e.pointerType==='touch')scrub={id:e.pointerId,x:e.clientX,y:e.clientY,axis:'',value:null};
  });
  sequence.addEventListener('input',()=>{
    if(scrub){
      scrub.value=sequence.value;
      if(scrub.axis!=='x')return;
    }
    seek(sequence.value);
  });
  sequence.addEventListener('pointermove',e=>{
    if(!scrub||scrub.id!==e.pointerId||scrub.axis)return;
    const dir=intent(scrub,e);
    if(dir==='y'){smoothing=false;dirty=true;schedule();}
    if(dir==='x' && scrub.value!==null)seek(scrub.value);
  });
  function endScrub(e){
    if(scrub && e.pointerId!=null && e.pointerId!==scrub.id)return;
    if(scrub && e.type==='pointerup' && !intent(scrub,e) && scrub.value!==null)seek(scrub.value);
    scrub=null;smoothing=false;dirty=true;schedule();
  }
  ['pointerup','pointercancel','lostpointercapture','blur','keydown'].forEach(type=>sequence.addEventListener(type,endScrub));
  sequence.addEventListener('change',()=>{if(!scrub){smoothing=false;dirty=true;schedule();}});
  // Report a useful position during a manual seek, while keeping autoplay quiet.
  sequence.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const increment={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10}[e.key];
    if(!increment && e.key!=='Home' && e.key!=='End')return;
    e.preventDefault();
    const target=e.key==='Home' ? 0 : e.key==='End' ? 1 : (Math.round(t*run/100)+increment)*100/run;
    seek(clamp(target)*1000);
  });
  // The camera and the playback clock are independent. A vertical pan never owns the belt.
  belt.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false,touch:e.pointerType==='touch',axis:''};
    if(!drag.touch)belt.setPointerCapture(e.pointerId);
  });
  belt.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved){
      if(drag.touch){
        if(intent(drag,e)!=='x')return;
      }else if(Math.abs(dx)<5 && Math.abs(dy)<5)return;
      drag.moved=true;
    }
    aimYaw=clamp(drag.yaw+dx*3.2/belt.clientWidth,-.69,.69);
    aimPitch=clamp(drag.pitch-dy*1.4/belt.clientHeight,-.25,.25);
    dirty=true;schedule();
  });
  function released(e){
    if(!drag || (e.pointerId!=null && e.pointerId!==drag.id))return;
    if(drag.moved && (waiting || (play && !play.held) || e.type==='pointercancel'))aimYaw=aimPitch=0;
    drag=null;schedule();
  }
  ['lostpointercapture','pointerup','pointercancel'].forEach(type=>belt.addEventListener(type,released));
  belt.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home')return center();
    // Like touch rotation, a camera movement doesn't pause the clock.
    aimYaw=clamp(aimYaw+(e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0),-.69,.69);
    aimPitch=clamp(aimPitch+(e.key==='ArrowUp'?.07:e.key==='ArrowDown'?-.07:0),-.25,.25);
    dirty=true;schedule();
  });
  function releaseKeys(e){
    if(e.type==='keyup'&&!e.key.startsWith('Arrow'))return;
    if(waiting || (play && !play.held)){aimYaw=aimPitch=0;schedule();}
  }
  belt.addEventListener('keyup',releaseKeys);
  belt.addEventListener('blur',releaseKeys);
  startBelt();
}

function setMotion(on) {
  animate=on; html.classList.toggle('animated',on);
  motion.hidden=false;motion.setAttribute('aria-pressed',String(on));
  motion.textContent=on?'Motion on':'Motion off';
  startBelt();schedule();
}
motion.addEventListener('click',()=>{
  wantsMotion=!animate;
  setMotion(wantsMotion);
  try {localStorage.setItem('empire.motion',animate?'on':'off');} catch {}
});
reduce.addEventListener('change',e=>setMotion(wantsMotion && !e.matches));
setMotion(animate);

const panels=all('main > [data-panel]'), homeTitle=document.title;
all('.program-row').forEach(row=>row.addEventListener('pointermove',e=>{
  if (!animate || e.pointerType!=='mouse') return;
  const rect=row.getBoundingClientRect();
  row.style.setProperty('--spotX',(e.clientX-rect.left)+'px');
  row.style.setProperty('--spotY',(e.clientY-rect.top)+'px');
}));
function navigate(initial=false) {
  const hash=location.hash.slice(1);
  if (preview) {
    let key=hash.startsWith('page-')?hash.slice(5):'top';
    if(hash.startsWith('landmarks-'))key='city-'+hash.slice(10);
    if (hash==='main-content') { $('#main-content').focus(); schedule(); return; }
    if (!panels.some(p=>p.dataset.panel===key)) key='top';
    active=body.dataset.view=key;
    panels.forEach(p=>{
      const name=p.dataset.panel;
      p.hidden=key==='top'?name.startsWith('city-'):name!==key;
      if (name!=='top' && !name.startsWith('city-')) {
        const heading=$('h1,h2',p), tag=key===name?'h1':'h2';
        if (heading && heading.tagName.toLowerCase()!==tag) {
          const next=document.createElement(tag);
          next.className=heading.className;
          if (heading.id) next.id=heading.id;
          next.append(...heading.childNodes);
          heading.replaceWith(next);
        }
      }
    });
    const label=all('#mainNav [data-go]').find(a=>a.dataset.go===active);
    document.title=label?label.textContent.trim()+' | Empire Boxing DFW':homeTitle;
    if (!initial) {
      all('dialog[open]').forEach(d=>d.close());
      $('#main-content').focus({preventScroll:true});
    }
    if (hash==='home'||hash.startsWith('page-')||!hash) {
      window.scrollTo(0,0);
    } else if (hash && document.getElementById(hash)) {
      document.getElementById(hash).scrollIntoView({behavior:animate&&!initial?'smooth':'instant'});
    }
  }
  all('#mainNav [data-go],.foot-nav [data-go]').forEach(a=>{
    const here=a.dataset.go===active || (a.dataset.go==='nearby' && active.startsWith('city-'));
    if (here) a.setAttribute('aria-current',a.dataset.go===active?'page':'location');
    else a.removeAttribute('aria-current');
  });
  if(revealed){
    revealed.disconnect();
    panels.filter(p=>!p.hidden).forEach(p=>{
      all(revealTargets,p).forEach(el=>{
        // Do not double the movement on nested elements, or animate the main city photo on initial load.
        if(el.matches('.section-label,.section-heading') && el.closest('.reveal,.journey,.champ-head,.local-copy'))return;
        if(el.matches('.local-photo') && initial)return;
        revealed.observe(el);
      });
    });
  }
  if (!initial && animate && active!=='top' && Element.prototype.animate) {
    $('#main-content').animate([{opacity:.55,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
  }
  if(preview)all('[data-panel] h3,[data-panel] h2').forEach(h=>{
    const owner=h.closest('[data-panel]');
    const name=owner?.dataset.panel;
    if(!['about','programs','why','contact'].includes(name)||h.className.includes('section-heading')||h.closest('.visit-note'))return;
    const tag=active===name?'h2':'h3';
    if(h.tagName.toLowerCase()===tag)return;
    const replacement=document.createElement(tag);
    replacement.className=h.className;
    replacement.append(...h.childNodes);h.replaceWith(replacement);
  });
  if(active==='champion' && prepareBelt)prepareBelt();
  startBelt();measure();
}
if (preview) {
  window.addEventListener('hashchange',()=>navigate());
  all('a[data-go]').forEach(a=>a.addEventListener('click',e=>{
    if (!e.defaultPrevented && a.hash===location.hash && !e.metaKey && !e.ctrlKey) {
      e.preventDefault(); navigate();
    }
  }));
}
// A same-page jump keeps the active city in the portable preview.
all('.landmark-jump,.back-places,.hours-link').forEach(link=>link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const target=$(link.hash);
  if(!target)return;
  e.preventDefault();
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:animate?'smooth':'instant'});
}));
const inPage=$('.meet');
if(inPage){
  inPage.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    $('#champion').scrollIntoView({behavior:animate?'smooth':'instant',block:'start'});
    startBelt();
  });
}
let prepareBelt;
if (belt) {
  texture=gloveMap||$('.champion-photo .img-13');
  let observer,requested=false;
  prepareBelt=()=>{
    if(requested)return;
    requested=true;
    if(observer)observer.disconnect();
    texture.loading='eager';
    const whenReady=()=>{
      // Do the initial leather and texture work outside the scroll event.
      if('requestIdleCallback' in window && active==='top')window.requestIdleCallback(setup,{timeout:180});
      else setup();
    };
    if (texture.complete && texture.naturalWidth) whenReady();
    else texture.addEventListener('load',whenReady,{once:true});
  };
  if ('IntersectionObserver' in window && active!=='champion'){
    observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))prepareBelt();
    },{rootMargin:'240px 0px'});
    observer.observe(stage);
  } else prepareBelt();
}

// Resolve old homepage bookmarks against the same page names used in navigation.
if(active==='top' && location.protocol.startsWith('http')){
  const moved={"#about": "about/", "#coach-toggle": "about/#coach-toggle", "#coach-more": "about/#coach-more", "#training": "about/#training", "#youth-boxing": "programs/#youth-boxing", "#private-lessons": "programs/#private-lessons", "#fight-training": "programs/#fight-training", "#conditioning": "programs/#conditioning", "#weekly-hours": "pricing/#weekly-hours", "#reviews": "pricing/#reviews", "#gallery": "media/", "#why": "why-us/", "#nearby": "near-you/"};
  const followBookmark=()=>{const target=moved[location.hash];if(target)location.replace(target);};
  followBookmark();
  window.addEventListener('hashchange',followBookmark);
}

navigate(true);
document.addEventListener('visibilitychange',()=>{suspend();schedule();});
window.addEventListener('pagehide',suspend);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',measure,{passive:true});
function restoreCanvas(){dirty=true;measure();}
window.addEventListener('pageshow',restoreCanvas);
if(belt)belt.addEventListener('contextrestored',restoreCanvas);
window.visualViewport?.addEventListener('resize',measure,{passive:true});
if(belt && 'ResizeObserver' in window)new ResizeObserver(measure).observe(belt);

if (document.fonts) document.fonts.ready.then(measure);
})();
