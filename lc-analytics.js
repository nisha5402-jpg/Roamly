// Only load GA4 after a visitor opts in. Do not send search text or URL parameters.
(function () {
  'use strict';
  const id = 'G-JP4YG5NBXW';
  const preference = 'lc_analytics_v1';
  const stored = () => { try { return localStorage.getItem(preference); } catch { return null; } };
  let enabled = false;
  function enable() {
    if (enabled) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',
      ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{page_title:document.title,page_location:location.origin+location.pathname,
      allow_google_signals:false, allow_ad_personalization_signals:false});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.appendChild(tag);
  }
  const panel = document.createElement('section');
  panel.setAttribute('aria-label','Analytics preferences');
  panel.style.cssText='position:fixed;bottom:12px;left:12px;max-width:min(390px,calc(100vw - 24px));box-sizing:border-box;z-index:2147483646;background:white;color:#162030;box-shadow:0 3px 20px #0003;padding:16px;border-radius:10px;font:14px/1.5 system-ui;text-align:left';
  panel.textContent='May we use Google Analytics cookies to measure page visits and clicks, including hotel searches? You can change this choice in Analytics settings at the bottom of the page.';
  function button(label,action) {
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;
    b.style.cssText='background:#fff;color:#162030;border:1px solid #66798d;border-radius:6px;cursor:pointer;font:14px system-ui;padding:9px;margin:6px 6px 0 0';
    b.onclick=action;return b;
  }
  function decide(answer) {
    try { localStorage.setItem(preference,answer); } catch {}
    panel.hidden=true;
    if(answer==='yes') enable();
    else if(enabled) {
      window['ga-disable-'+id]=true;
      location.reload();
    }
  }
  panel.append(document.createElement('br'),button('Allow analytics',()=>decide('yes')),
    button('Decline',()=>decide('no')));
  const settings=button('Analytics settings',()=>{panel.hidden=false;panel.querySelector('button').focus();});
  settings.style.display='block';settings.style.margin='8px auto';
  document.body.append(settings,panel);
  panel.hidden=['yes','no'].includes(stored());
  if(stored()==='yes') enable();
  document.addEventListener('click',function(e) {
    if(!enabled) return;
    const link=e.target.closest('a[href],.mag-card,.mag-search-item');
    if(!link) return;
    const url=new URL(link.href || location.href);
    if(url.hostname==='www.booking.com'){
      const params={source_path:location.pathname};
      if(link.dataset.rank && window.S){
        const rank=Number(link.dataset.rank);
        Object.assign(params,{rank,city:window.S.city,persona:window.S.persona,
          neighbourhood:window.currentRanked?.[rank-1]?.name});
      }
      window.gtag('event','hotel_search_clicked',params);
    }
    if(link.matches('.mag-card,.mag-search-item') && !document.getElementById('trip'))
      window.gtag('event','city_selected',{city_id:url.pathname.slice(1)});
  },true);
})();
