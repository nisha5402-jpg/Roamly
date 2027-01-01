// Home planner. Draft options take effect together on submit.
const groups={solo:'Solo',family:'Family',couple:'Couple',friends:'Friends'};
const interests={walk:'Walking',transit:'Public transport',food:'Food',culture:'Culture',vibe:'Nightlife',family:'Child-friendly',cost:'Budget'};
const factors={walk:'Walkability',transit:'Transport',food:'Dining',family:'Family amenities',safety:'Safety',cost:'Affordability',vibe:'Atmosphere'};
const byId=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
let draftGroup='solo', draftInterests=[], shortlist=[], matches=[];
const search=byId('mag-search-input'), dropdown=byId('mag-search-dropdown');

function isCustomTrip(){
  return ['friends','couple'].includes(S.group)||S.interests.length>0;
}
function tripWeights(base){
  if(!isCustomTrip())return base;
  const w={...base};
  // Companions have no dedicated source scores. Blend existing adult profiles.
  if(['friends','couple'].includes(S.group)){
    const profiles=S.budget?PERSONA_WEIGHTS_BUDGET:PERSONA_WEIGHTS;
    for(const k of FACTORS) w[k]=(profiles.solo[k]+profiles.culture[k]+profiles.foodie[k])/3;
  }
  for(const key of S.interests){
    if(key==='culture'){
      for(const k of FACTORS)w[k]+=0.55*PERSONA_WEIGHTS.culture[k];
    }else w[key]+=0.18;
  }
  const total=FACTORS.reduce((sum,k)=>sum+w[k],0);
  for(const k of FACTORS)w[k]/=total;
  return w;
}
function drawOptions(){
  function make(options,active){
    return Object.entries(options).map(([key,title])=>'<button type="button" data-choice="'+key+'" aria-pressed="'+active.includes(key)+'">'+title+'</button>').join('');
  }
  byId('groups').innerHTML=make(groups,[draftGroup]);
  byId('preferences').innerHTML=make(interests,draftInterests);
}
function pickOption(e){
  const k=e.target.dataset.choice;
  if(!k)return;
  if(e.currentTarget.id==='groups') draftGroup=k;
  else draftInterests=draftInterests.includes(k)?draftInterests.filter(x=>x!==k):draftInterests.concat(k);
  drawOptions();
  e.currentTarget.querySelector('[data-choice="'+k+'"]').focus();
}
function closeCities(){
  dropdown.classList.remove('open');
  search.setAttribute('aria-expanded','false');
}
function magFilterCities(query){
  const q=fold(query);
  matches=CITIES.filter(c=>fold(c.name).includes(q)||fold(c.country).includes(q))
    .sort((a,b)=>Number(fold(b.name).startsWith(q))-Number(fold(a.name).startsWith(q)));
  dropdown.innerHTML=matches.slice(0,20).map(c=>'<button type="button" class="mag-search-item" data-city="'+esc(c.id)+'"><span class="mag-search-name">'+esc(c.name)+'</span><span class="mag-search-meta">'+esc(c.country)+'</span></button>').join('')||'<div class="mag-search-empty">No match. Try another city.</div>';
  dropdown.classList.add('open');search.setAttribute('aria-expanded','true');
}
function selectCity(city){
  search.value=city.name;search.setCustomValidity('');closeCities();
  document.querySelectorAll('.mag-card').forEach(el=>el.classList.toggle('picked',el.dataset.city===city.id));
}
function submitTrip(e){
  e.preventDefault();
  const q=fold(search.value);
  const city=CITIES.find(c=>fold(c.name)===q)||(q&&matches.length===1&&fold(matches[0].name).includes(q)?matches[0]:null);
  if(!city){
    search.setCustomValidity('Choose a city from the suggestions.');search.reportValidity();return;
  }
  selectCity(city);
  S={city:city.id,group:draftGroup,persona:draftGroup==='family'?'family':draftGroup==='solo'?'solo':'culture',
    budget:draftInterests.includes('cost'),interests:Object.keys(interests).filter(k=>k!=='cost'&&draftInterests.includes(k)),ans:{}};
  shortlist=[];
  gaEvent('city_selected',{city_id:S.city,city_name:city.name});
  gaEvent('persona_selected',{persona:S.group,city:S.city});
  gaEvent('preferences_applied',{city:S.city,interests:draftInterests.join(',')});
  renderResults();jump('results-panel');
}
function jump(id){byId(id).focus({preventScroll:true});byId(id).scrollIntoView({block:'start'});}
function editTrip(){byId('trip').scrollIntoView({block:'center'});byId('groups').querySelector('[aria-pressed=true]').focus({preventScroll:true});}
function tripURL(){
  const url=new URL(window.location.origin+'/');
  const q=url.searchParams;
  q.set('city',cityPaths[S.city]);q.set('persona',S.persona);
  if(S.group)q.set('group',S.group);
  if(S.budget)q.set('budget','1');
  if(S.interests.length)q.set('interests',S.interests.join(','));
  for(const [k,v] of Object.entries(S.ans))q.set('q_'+k,v);
  if(shortlist.length)q.set('areas',shortlist.join(','));
  return url.href;
}
function updateAddress(){
  if(window.history) window.history.replaceState(null,'',tripURL());
}
function startPlanner(){
  byId('groups').onclick=byId('preferences').onclick=pickOption;
  byId('trip').onsubmit=submitTrip;
  search.oninput=()=>{search.setCustomValidity('');magFilterCities(search.value);};
  search.onfocus=()=>magFilterCities(search.value);
  search.onkeydown=e=>{
    if(e.key==='Escape')closeCities();
    if(e.key==='ArrowDown'&&matches.length){e.preventDefault();dropdown.querySelector('button').focus();}
    if(e.key==='Enter'&&fold(search.value)&&dropdown.classList.contains('open')&&matches.length){
      e.preventDefault();selectCity(matches[0]);
    }
  };
  document.addEventListener('click',e=>{if(!e.target.closest('.mag-search-wrap'))closeCities();});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.mag-search-wrap'))closeCities();});
  for(const id of ['mag-grid','mag-search-dropdown']){
    byId(id).onclick=e=>{
      const item=e.target.closest('[data-city]');
      if(!item||e.metaKey||e.ctrlKey||e.shiftKey)return;
      e.preventDefault();selectCity(CITIES.find(c=>c.id===item.dataset.city));
    };
  }
  const params=new URLSearchParams(location.search);
  const city=CITIES.find(c=>[cityPaths[c.id],c.id].includes(params.get('city')));
  const persona=PERSONAS.find(p=>p.id===params.get('persona'))?.id||'solo';
  const group=Object.keys(groups).find(k=>k===params.get('group'));
  draftGroup=group||(persona==='family'?'family':'solo');
  const choices=(params.get('interests')||'').split(',');
  draftInterests=Object.keys(interests).filter(k=>k==='cost'?params.get('budget')==='1':choices.includes(k));
  if(!group&&['foodie','culture'].includes(persona))draftInterests.push(persona==='foodie'?'food':'culture');
  drawOptions();
  if(!city)return;
  selectCity(city);
  S={city:city.id,group:group||null,persona:group?(group==='family'?'family':group==='solo'?'solo':'culture'):persona,
    interests:group?draftInterests.filter(k=>k!=='cost'):[],budget:params.get('budget')==='1',ans:{}};
  for(const q of QS){
    const val=params.get('q_'+q.id);
    if(q.opts.some(o=>o.v===val))S.ans[q.id]=val;
  }
  shortlist=[...new Set((params.get('areas')||'').split(','))].filter(id=>NH[S.city].some(n=>n.id===id)).slice(0,3);
  const compareNow=location.hash==='#comparison';
  renderResults();
  if(compareNow)showComparison();else jump('results-panel');
  gaEvent('shared_link_opened',{city:S.city,persona:S.persona});
}
function updateTrip(city,w,rows){
  byId('results-panel').hidden=false;
  const labels=[S.group?groups[S.group]:PERSONAS.find(p=>p.id===S.persona).name,...S.interests.map(k=>interests[k])];
  if(S.budget)labels.push('Budget');
  byId('issue-meta').textContent=labels.join(' · ')+' · '+rows.length+' areas';
  byId('now-showing').textContent='Where to stay in '+city.name;
  byId('full-guide-link').href='/'+cityPaths[S.city]+'?persona='+S.persona+(S.budget?'&budget=1':'');
  if(shortlist.length<2)shortlist=rows.slice(0,Math.min(2,rows.length)).map(h=>h.id);
  const priorities=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,3);
  byId('why').innerHTML='<details><summary>How we ranked these areas</summary>Highest weights for this trip: '+
    priorities.map(k=>factors[k]+' '+Math.round(w[k]*100)+'%').join(', ')+'. '+
    (['friends','couple'].includes(S.group)?'Couples and friends use the same blend of solo, food and culture scores with the culture safety adjustment. ':'')+
    'Culture uses the culture profile. Nightlife uses atmosphere as a proxy. The city guide shows standard profiles. <a href="/methodology">Full methodology</a></details>';
}
function tradeoff(h,w){
  const order=[...FACTORS].sort((a,b)=>h.f[b]*w[b]-h.f[a]*w[a]);
  const weak=[...FACTORS].sort((a,b)=>h.f[a]-h.f[b])[0];
  const high=order.find(k=>k!==weak);
  const positive={family:'Family amenities',walk:'Exploring on foot',transit:'Getting around by public transport',safety:'Safety',food:'Eating out',vibe:'A lively atmosphere',cost:'Keeping costs down'};
  const caution={family:'Check for nearby parks and play areas',walk:'Check the walk to your main sights',transit:'Check routes before booking',safety:'Check recent local guidance',food:'Check nearby dining options',vibe:'Look elsewhere for more nightlife',cost:'Compare room rates carefully'};
  return '<div class="trade"><b>For your trip</b> '+positive[high]+' · '+h.f[high]+'/100<br><b>Lowest score</b> '+factors[weak]+' · '+h.f[weak]+'/100. '+caution[weak]+'.</div>';
}
function showComparison(){jump('comparison');gaEvent('comparison_opened',{city:S.city});}
function drawComparison(){
  const selected=currentRanked.filter(h=>shortlist.includes(h.id));
  const options=byId('compare-options');
  options.innerHTML=currentRanked.map((h,i)=>'<button type="button" data-index="'+i+'" aria-pressed="'+shortlist.includes(h.id)+'">'+esc(h.name)+'</button>').join('');
  options.onclick=e=>{
    const i=e.target.dataset.index,h=currentRanked[i];
    if(!h)return;
    const added=!shortlist.includes(h.id);
    if(added && shortlist.length===3){byId('limit').textContent='Remove an area before adding another.';return;}
    if(!added && shortlist.length===1){byId('limit').textContent='Keep one area selected.';return;}
    shortlist=added?shortlist.concat(h.id):shortlist.filter(id=>id!==h.id);
    drawComparison(); options.querySelector('[data-index="'+i+'"]').focus({preventScroll:true});
    gaEvent('comparison_changed',{city:S.city,count:shortlist.length});
  };
  updateAddress();
  let html='<p role="status" id="limit">'+shortlist.length+' of 3 selected. Tap a selected area to remove it.</p>';
  if(selected.length<2){byId('matrix').innerHTML=html+'Pick another area to compare.';return;}
  const keys=['score',...FACTORS];
  html+='<table><thead><tr><th scope="col">Out of 100</th>'+selected.map(h=>'<th scope="col">'+esc(h.name)+'</th>').join('')+'</tr></thead><tbody>';
  for(const k of keys){
    const values=selected.map(h=>k==='score'?h.score:h.f[k]);
    html+='<tr><th scope="row">'+(factors[k]||'Trip fit')+'</th>'+values.map(v=>'<td>'+(v===Math.max(...values)&&v!==Math.min(...values)?'<strong>'+v+'</strong>':v)+'</td>').join('')+'</tr>';
  }
  const [a,b]=selected;
  const diff=FACTORS.filter(k=>b.f[k]>a.f[k]).sort((i,j)=>(b.f[j]-a.f[j])-(b.f[i]-a.f[i]))[0];
  byId('matrix').innerHTML=html+'</tbody></table><p class="verdict">'+esc(a.name)+(a.score===b.score?' ties with '+esc(b.name)+' on trip fit.':' leads your selection by '+(a.score-b.score)+' points over '+esc(b.name)+'.')+(diff?' '+esc(b.name)+' scores higher for '+factors[diff].toLowerCase()+' ('+b.f[diff]+' vs '+a.f[diff]+').':'')+'</p>';
}
