const fs=require('node:fs'), assert=require('node:assert/strict'), vm=require('node:vm');
const model=require('../lib/_scoring'), cities=require('../roamly_scores.json').cities;
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const known=new Set(urls.map(p=>p.replace(/\/$/,'')));
const bad=new Set(), links=new Set();
function render(name,query){
 const res={setHeader(){},status(s){this.code=s;return this;},send(x){this.html=x;}};
 require('../api/'+name)({query,headers:{}},res);
 if(res.code!==200) throw Error(name+' '+JSON.stringify(query)+' '+res.html);
 return res.html;
}
function page(path) {
 if(path==='/'||path.startsWith('/blog/'))return fs.readFileSync('.'+path+'index.html','utf8');
 const [city,hood,pair]=path.slice(1).split('/');
 if(city==='methodology')return render('methodology',{});
 if(city==='reports')return render('report_walkable_food',{});
 if(hood==='events')return render('events',{city});
 if(pair)return render('compare',{city,pair});
 if(model.PERSONAS.includes(hood))return render('persona',{city,persona:hood});
 return render(hood?'neighbourhood':'city',{city,hood});
}
for(const path of urls){
 try {
 const html=page(path);
 for(const [,attrs,src] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)){
   if(!/application\/|src=/.test(attrs))new vm.Script(src);
 }
 assert.equal(html.split('src="/lc-analytics.js"').length,2,path);
 for(const [,link] of html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi,"").matchAll(/<a\b[^>]*?href="(\/[^"]*)"/g)){
  let key=decodeURI(link.split(/[?#]/)[0]).replace(/\/$/,'');
  if(!known.has(key) && !key.startsWith("/api/"))links.add(key);
 }
 if(process.env.SAMPLE_DIR && ['/copenhagen/','/copenhagen','/copenhagen/family/','/copenhagen/frederiksberg/'].includes(path))
   fs.writeFileSync(process.env.SAMPLE_DIR+'/'+path.split('/').filter(Boolean).join('-')+'.html',html);
 }catch(e){bad.add(path+' '+e.message.slice(0,120));}
}
console.log(urls.length,'sitemap pages checked',bad.size,'errors',[...bad].slice(0,5),links.size,'non-sitemap links',[...links].slice(0,15));
assert.equal(bad.size,0);assert.equal(links.size,0);
const src=page('/'), ctx={};
const part=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
vm.runInNewContext(part('// BEGIN GENERATED MODEL','var INS =')+'\n'+part('function getWeights()', 'function lv('),ctx);
let count=0;
for(const [city,data] of Object.entries(cities)){
 for(const persona of model.PERSONAS) for(const budget of [true,false]){
  ctx.S={city,persona,budget,ans:{}};
  const w=ctx.getWeights();
  for(const n of ctx.NH[city]){
   const expected=model.personaScore(data.neighbourhoods[n.name],persona,budget);
   assert.equal(ctx.scoreN(n,w,persona).score,expected,city+n.name);
   count++;
  }
 }
}
console.log(count,'homepage vs model checks passed');
let apiCount=0;
for(const [key,c] of Object.entries(cities)){
 const city=ctx.cityPaths[key];
 const doc=JSON.parse(render('data',{city}));
 for(const row of doc.neighbourhoods){
   const item=JSON.parse(render('data',{city,hood:row.slug}));
   assert.deepEqual(item.persona_scores,row.persona_scores);
   for(const persona of model.PERSONAS)
     assert.equal(item.persona_scores[persona],model.personaScore(c.neighbourhoods[row.name],persona));
   apiCount++;
 }
}
console.log(apiCount,'neighbourhood API checks passed');
