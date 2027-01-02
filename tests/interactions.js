// In-memory DOM stub. No network calls, real cookies or third-party scripts.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scripts=fs.readFileSync('index.html','utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi);
const nodes={},events={},storage=new Map(),assets=[];
function element(){
 return {style:{},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},
 append(...els){this.children.push(...els)},appendChild(el){this.append(el);if(el.src)assets.push(el)},
 replaceChildren(...els){this.children=els},setCustomValidity(){},setAttribute(){},addEventListener(){},focus(){},scrollIntoView(){},
 querySelector:element,querySelectorAll:()=>[]};
}
const document={...element(),body:element(),head:element(),createElement:element,title:'Test',
 getElementById:id=>nodes[id]??=element(),addEventListener:(name,fn)=>(events[name]??=[]).push(fn)};
const ctx={document,console,URL,URLSearchParams,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
 location:{origin:'https://localhost',pathname:'/',search:'?city=copenhagen&persona=family',reload(){ctx.reloaded=true}},
 setTimeout(){},clearTimeout(){},requestAnimationFrame:fn=>fn(),addEventListener(){},navigator:{}};
ctx.window=ctx;
for(const [,attrs,src] of scripts) if(!/application\/ld|src=/.test(attrs))vm.runInNewContext(src,ctx);
vm.runInNewContext(fs.readFileSync('planner.js','utf8'),ctx);
const install=()=>vm.runInNewContext(fs.readFileSync('lc-analytics.js','utf8'),ctx);
install();
for(const cb of events.DOMContentLoaded) cb();
assert.equal(ctx.currentRanked[0].score,78);
assert.equal(assets.length,0);
const panel=document.body.children.at(-1);
panel.children[2].onclick();assert.equal(assets.length,0);
panel.children[1].onclick();assert.equal(assets.length,1);
assert.ok(ctx.CITIES.every(c=>ctx.NH[c.id] && ctx.cityPaths[c.id]));
ctx.magFilterCities('malmo');
assert.match(nodes['mag-search-dropdown'].innerHTML,/Malmö/);
assert.match(nodes.matrix.innerHTML,/Frederiksberg/);
ctx.openMap();assets[1].onerror();assert.match(nodes['map-empty'].children[1].href,/Copenhagen/);
ctx.closeMap();ctx.toggleBudget();ctx.toggleBudget();ctx.applyQ();
assert.equal(ctx.dataLayer.filter(x=>x[0]==='config').length,1);
assert.ok(ctx.dataLayer.some(x=>x[1]==='map_opened'));
panel.children[2].onclick();assert.ok(ctx.reloaded);
console.log('Simulated consent, map failure, city links, budget and preference tests passed');
const go=()=>nodes.trip.onsubmit({preventDefault(){}});
const choose=(id,choice)=>nodes[id].onclick({target:{dataset:{choice}},currentTarget:{...nodes[id],id}});
const compare=index=>nodes['compare-options'].onclick({target:{dataset:{index}}});
choose('groups','family');
choose('preferences','food');choose('preferences','walk');
go();
assert.ok(ctx.S.interests.includes('food') && ctx.S.persona==='family');
assert.notEqual(ctx.getWeights().food,ctx.PERSONA_WEIGHTS.family.food);
compare(2);compare(3);
assert.match(nodes.limit.textContent,/Remove/);
compare(0);compare(3);
const before=ctx.tripURL();
ctx.location.search=new URL(before).search;
ctx.startPlanner();assert.equal(ctx.tripURL(),before);
const {cities}=require('../roamly_scores.json');
let checked=0, hotelLinks=0;
for(const [id,city] of Object.entries(cities)){
 for(const group of ['solo','family','couple','friends']){
   nodes['mag-search-input'].value=ctx.CITIES.find(c=>c.id===id).name;
   choose('groups',group);
   go();
   assert.equal(ctx.S.city,id);
   assert.equal(ctx.currentRanked.length,Object.keys(city.neighbourhoods).length);
   assert.ok(ctx.currentRanked.every(h=>Number.isInteger(h.score)&&h.score>=0&&h.score<=100));
   assert.ok(!nodes.results.innerHTML.includes('undefined'));
   assert.ok(nodes.matrix.innerHTML.includes('<table>'));
   const links=[...nodes.results.innerHTML.matchAll(/<a class="(fc-book|sc-book)" href="([^"]+)"([^>]*)>/g)];
   assert.equal(links.length,ctx.currentRanked.length);
   links.forEach(([,cls,href,attrs],i)=>{
     const url=new URL(href);
     assert.equal(cls,i===0?'fc-book':'sc-book');
     assert.equal(url.origin+url.pathname,'https://www.booking.com/searchresults.html');
     assert.deepEqual([...url.searchParams],[['ss',ctx.currentRanked[i].name+', '+city.name]]);
     assert.doesNotMatch(attrs,/onclick/);
     assert.match(attrs,/ target="_blank"/);
     assert.match(attrs,/ rel="noopener"/);
     hotelLinks++;
   });
   checked++;
 }
}
console.log(checked,'city and group combinations passed');

console.log(hotelLinks,'hotel search links checked');

// Exercise the actual links from the family pages through the planner.
const {urlKey}=require('../lib/_slug');
const guides=require('../lib/family-guides.json');
const places=require('../lib/home-places.json');
let comparisons=0;
for(const id of Object.keys(cities)) for(const budget of [false,true]){
  const city=urlKey(id);
  const res={setHeader(){},status(s){this.code=s;return this;},send(x){this.html=x;}};
  require('../api/persona')({query:{city,persona:'family',budget:budget?'1':'0'},headers:{}},res);
  assert.equal(res.code,200);
  assert.equal(res.html.match(/<h1\b/g).length,1);
  assert.doesNotMatch(res.html,/undefined|NaN/);
  const schema=[...res.html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]));
  assert.equal(schema.find(s=>s['@type']==='Article').mainEntityOfPage,res.html.match(/rel="canonical" href="([^"]+)"/)[1]);
  const href=res.html.match(/class="family-compare" href="([^"]+)"/)[1];
  const link=new URL(href.replaceAll('&amp;','&'),ctx.location.origin);
  assert.equal(link.hash,'#comparison');
  ctx.location.search=link.search;
  ctx.location.hash=link.hash;
  ctx.startPlanner();
  assert.equal(ctx.S.city,id);
  assert.equal(ctx.S.persona,'family');
  assert.equal(ctx.S.budget,budget);
  const ids=link.searchParams.get('areas').split(',');
  assert.equal(new Set(ids).size,2);
  assert.deepEqual(Array.from(vm.runInNewContext('shortlist',ctx)),ids);
  if(guides[id]) guides[id].slice(1).forEach(([name,,,label,url],i)=>{
    assert.equal(ids[i],places[id][name].id);
    assert.ok(res.html.includes(url),label);
  });
  comparisons++;
}
console.log(comparisons,'family guide comparisons passed');

// A comparison must keep both selected neighbourhoods for every travel group.
const comparisonsByCity=require('../lib/comparison-guides');
let guidedLinks=0;
for(const key of Object.keys(comparisonsByCity)){
  const [city,pair]=key.split('/');
  const res={setHeader(){},status(s){this.code=s;return this;},send(x){this.html=x;}};
  require('../api/compare')({query:{city,pair},headers:{}},res);
  assert.equal(res.code,200);
  assert.ok(res.html.includes('href="https://www.localechoice.com/'+city+'/compare/'+pair+'/"'));
  assert.equal(res.html.match(/<details>/g).length,3);
  assert.equal(res.html.match(/<h1\b/g).length,1);
  assert.ok(res.html.includes(comparisonsByCity[key].summary));
  const groups=[];
  for(const [,href] of res.html.matchAll(/href="(\/\?city=[^"]+#comparison)"/g)){
    const target=new URL(href.replaceAll('&amp;','&'),ctx.location.origin);
    ctx.location.search=target.search;
    ctx.location.hash=target.hash;
    ctx.startPlanner();
    assert.equal(ctx.S.city,city);
    assert.deepEqual(Array.from(vm.runInNewContext('shortlist',ctx)),pair.split('-vs-'));
    assert.ok(nodes.matrix.innerHTML.includes('<table>'));
    groups.push(ctx.S.group);
    guidedLinks++;
  }
  assert.deepEqual(groups,['solo','family','couple','friends']);
}
console.log(guidedLinks,'comparison guide links passed');
