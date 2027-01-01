// In-memory DOM stub. No network calls, real cookies or third-party scripts.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scripts=fs.readFileSync('index.html','utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi);
const nodes={},events={},storage=new Map(),assets=[];
function element(){
 return {style:{},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},
 append(...els){this.children.push(...els)},appendChild(el){this.append(el);if(el.src)assets.push(el)},
 replaceChildren(...els){this.children=els},setAttribute(){},addEventListener(){},focus(){},scrollIntoView(){},
 querySelector:element,querySelectorAll:()=>[]};
}
const document={...element(),body:element(),head:element(),createElement:element,title:'Test',
 getElementById:id=>nodes[id]??=element(),addEventListener:(name,fn)=>(events[name]??=[]).push(fn)};
const ctx={document,console,URL,URLSearchParams,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
 location:{origin:'https://localhost',pathname:'/',search:'?city=copenhagen&persona=family',reload(){ctx.reloaded=true}},
 setTimeout(){},clearTimeout(){},requestAnimationFrame:fn=>fn(),addEventListener(){},navigator:{}};
ctx.window=ctx;
for(const [,attrs,src] of scripts) if(!/application\/ld|src=/.test(attrs))vm.runInNewContext(src,ctx);
const install=()=>vm.runInNewContext(fs.readFileSync('lc-analytics.js','utf8'),ctx);
install();
for(const cb of events.DOMContentLoaded) cb();
assert.equal(ctx.currentRanked[0].score,78);
assert.equal(assets.length,0);
const panel=document.body.children.at(-1);
panel.children[2].onclick();assert.equal(assets.length,0);
panel.children[1].onclick();assert.equal(assets.length,1);
assert.ok(ctx.CITIES.every(c=>ctx.NH[c.id] && ctx.cityPaths[c.id]));
ctx.magSelectPersona('family');ctx.magFilterCities('malm');
assert.match(nodes['mag-search-dropdown'].innerHTML,/malmo\?persona=family/);
ctx.openMap();assets[1].onerror();assert.match(nodes['map-empty'].children[1].href,/Copenhagen/);
ctx.closeMap();ctx.toggleBudget();ctx.toggleBudget();ctx.applyQ();
assert.equal(ctx.dataLayer.filter(x=>x[0]==='config').length,1);
assert.ok(ctx.dataLayer.some(x=>x[1]==='map_opened'));
panel.children[2].onclick();assert.ok(ctx.reloaded);
console.log('Simulated consent, map failure, city links, budget and preference tests passed');
