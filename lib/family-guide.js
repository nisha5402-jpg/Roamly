const guides = require('./family-guides.json');
const places = require('./home-places.json');
const {urlKey, slugify} = require('./_slug');

module.exports = function familyGuide(cityKey, city, ranked, budget, esc) {
  const [a,b] = ranked;
  const key = urlKey(cityKey);
  const local = guides[cityKey];
  const heading = 'Where to stay in '+city+' with kids'+(budget?' on a budget':'');
  const title = heading+' | '+ranked.length+' areas compared';
  const desc = 'Compare '+a.name+' and '+b.name+
    ' for a family trip to '+city+'. See how they score on '+(budget?'affordability, safety and transit.':'safety, walking and transit.');
  const verdict = a.score===b.score
    ? a.name+' and '+b.name+' share the top spot at '+a.score+'/100.'
    : a.name+' leads our '+(budget?'budget ':'')+'family ranking at '+a.score+'/100, followed by '+b.name+' at '+b.score+'/100.';
  const criteria = budget ? ['cost','family','transit','walk','safety'] : ['family','walk','transit','cost','safety'];
  const labels = {family:'family amenities',walk:'walkability',transit:'public transport',cost:'affordability',safety:'safety'};
  function difference(x,y) {
    const f = criteria.slice().sort((i,j)=>(x.h[j]-y.h[j])-(x.h[i]-y.h[i]))[0];
    return x.h[f]>y.h[f] ? x.name+' scores higher for '+labels[f]+' ('+x.h[f]+' vs '+y.h[f]+').' : '';
  }
  const detail = [difference(a,b),difference(b,a)].filter(Boolean).join(' ') ||
    'Check the route from each hotel to your first stop and back at bedtime.';
  const leader = fn => ranked.reduce((best,r)=>fn(r.h)>fn(best.h)?r:best);
  const carFree = leader(h=>h.walk+h.transit);
  const value = leader(h=>h.cost);
  const faqs = [
    {q:'Where can we stay in '+city+' without a car?',
     a:'Start with '+carFree.name+'. It scores '+carFree.h.walk+'/100 for walking and '+carFree.h.transit+'/100 for public transport. If you have a pushchair, check for step-free access at both ends of your route.'},
    {q:'Which area of '+city+' should we check first for a lower price?',
     a:value.name+' has an affordability score of '+value.h.cost+'/100. Higher scores mean better relative value within '+city+'. Compare live prices for your full group, including extra beds and transport.'},
    {q:'How should we choose between '+a.name+' and '+b.name+' with children?',
     a:detail+' Map your hotel against the places you plan to visit twice, especially if you return for naps.'}
  ];
  if (cityKey === 'berlin') {
    const district = ranked.find(r=>r.name==='Kreuzberg');
    if (district) faqs.push({
      q:'Is Kreuzberg safe for a family stay?',
      a:'We rate Kreuzberg '+district.h.safety+'/100 for safety. This editorial score cannot predict conditions on a particular street. Check recent hotel reviews and the evening walk from the station. On busy trains, keep bags closed and within sight.'
    });
  }
  const rows = local ? local.slice(1) : [a,b].map(r=>[r.name,'',
    'Walking '+r.h.walk+'/100 · Transit '+r.h.transit+'/100 · Affordability '+r.h.cost+'/100']);
  const ids = rows.map(([n])=>places[cityKey][n].id);
  const cards = rows.map(([n,label,note,source,url])=>
    '<article><strong><a href="/'+key+'/'+slugify(n)+'/">'+esc(n)+'</a></strong>'+
    (label?'<b>'+esc(label)+'</b>':'')+'<p>'+esc(note)+'</p>'+
    (url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(source)+' ↗</a>':'')+'</article>').join('');
  const html = '<section class="family-choice"><h2>'+esc(local?local[0]:'Your top two areas side by side')+'</h2>'+
    '<div>'+cards+'</div><a class="family-compare" href="/?city='+key+'&amp;persona=family'+(budget?'&amp;budget=1':'')+
    '&amp;areas='+ids.join(',')+'#comparison">Compare '+esc(rows[0][0])+' and '+esc(rows[1][0])+' →</a>'+
    (cityKey==='berlin'?'<p><a href="https://www.visitberlin.de/en/safety-berlin">Berlin visitor safety advice ↗</a></p>':'')+'</section>';
  const style = '.family-choice>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:12px}'+
    '.family-choice article{padding:18px;border:1px solid #e8e4da;background:white;border-radius:12px;font-size:14px;line-height:1.55;color:#39465a}'+
    '.family-choice a{color:#162030;text-underline-offset:3px}.family-choice strong{display:block;font: bold 20px Georgia,serif;margin-bottom:8px}'+
    '.family-choice p{margin:6px 0 12px}.family-choice .family-compare{display:block;background:#162030;color:white;font-size:14px;font-weight:bold;text-align:center;padding:14px;border-radius:10px;text-decoration:none;margin:12px 0 24px}';
  return {heading,title,desc,verdict,detail,faqs,style,html};
};
