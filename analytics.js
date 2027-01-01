/* Optional, production-only measurement from the original Empire Boxing site.
   No remote script is requested until the visitor turns on analytics. */
(() => {
  'use strict';
  if(location.origin!=='https://www.empireboxingdfw.com')return;
  const choice=document.getElementById('analytics-choice');
  if(!choice || navigator.globalPrivacyControl===true || navigator.doNotTrack==='1')return;
  const id='G-VBEST8CE8V', key='empire.analytics', disable='ga-disable-'+id;
  const label=choice.querySelector('button');
  const status=choice.querySelector('output');
  let allowed=false,loaded=false;
  function get(){try{return localStorage.getItem(key)==='yes';}catch{return false;}}
  function tag(){window.dataLayer.push(arguments);}
  function apply(next){
    allowed=next; window[disable]=!next;
    label.textContent=next?'Turn off analytics':'Allow analytics';
    status.textContent=next?'Analytics enabled.':'Analytics off.';
    if(!next){
      if(loaded)tag('consent','update',{analytics_storage:'denied'});
      return;
    }
    if(loaded){tag('consent','update',{analytics_storage:'granted'});return;}
    loaded=true;
    window.dataLayer=window.dataLayer||[];
    tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    tag('js',new Date());
    tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
    const remote=document.createElement('script');
    remote.async=true;remote.src='https://www.googletagmanager.com/gtag/js?id='+id;
    remote.onerror=()=>{if(allowed)status.textContent='Analytics could not load.';};
    document.head.append(remote);
  }
  choice.hidden=false;
  label.addEventListener('click',()=>{
    const next=!allowed;
    try{localStorage.setItem(key,next?'yes':'no');}catch{}
    apply(next);
  });
  window.addEventListener('storage',e=>{if(!e.key||e.key===key)apply(get());});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(get());});
  apply(get());
})();
