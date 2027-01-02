const guides = require('./comparison-guides');
const places = require('./home-places.json');

const css = `
.trip-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.trip-pair article,.trip-tips{background:#fff;border:1px solid #e6dfd0;border-radius:12px;padding:20px}
.trip-pair small{font:500 12px "DM Mono",monospace;text-transform:uppercase;letter-spacing:.07em;color:#785b18}
.trip-pair h3{margin:6px 0;font:700 19px "Playfair Display",Georgia,serif}
.trip-pair p,.trip-tips p{font-size:15px;line-height:1.65;color:#384457;margin-bottom:12px}
.trip-pair a,.trip-tips a{font-size:14px;text-underline-offset:3px}
.trip-choices{background:#162030;color:#fff;padding:18px 20px;margin:18px 0;border-radius:12px}
.trip-choices h2{font-size:17px}
.trip-choices nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.trip-choices a{flex:auto;text-align:center;padding:11px 14px;border:1px solid #d4b95a;border-radius:24px;text-decoration:none;font-size:14px;font-weight:700}
.trip-choices a:hover,.trip-choices a:focus-visible{background:#d4b95a;color:#162030}
.trip-tips{padding-block:4px}
.trip-tips summary{cursor:pointer;padding:14px 0;font-weight:700}
.trip-tips details+details{border-top:1px solid #ede8de}
.trip-tips p{max-width:70ch}
@media(max-width:620px){
.trip-pair{grid-template-columns:1fr}
.trip-choices nav{display:grid;grid-template-columns:1fr 1fr}
.container{padding:20px 14px}
.cmp-table{table-layout:fixed;overflow-wrap:anywhere}.cmp-table td,.cmp-table th{padding:10px 5px}.cta-row{flex-wrap:wrap}.cta-btn{min-width:120px}
.nav{padding:14px;flex-wrap:wrap;gap:6px}
.nav-link{margin-left:8px}
}
`;

module.exports = function comparisonPanel(city, pair, names, esc) {
  const guide = guides[city+'/'+pair];
  if (!guide) return null;
  const ids = names.map(name=>places[city][name].id).join(',');
  const source = ([label, url]) =>
    '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  const cards = guide.stops.map(([title,text,ref],i)=>
    '<article><small>'+esc(names[i])+'</small><h3>'+esc(title)+'</h3><p>'+esc(text)+'</p>'+source(ref)+'</article>').join('');
  const links = Object.entries({solo:'Solo',family:'Family',couple:'Couple',friends:'Friends'}).map(([group,label])=>
    '<a href="/?city='+city+'&amp;group='+group+'&amp;areas='+ids+'#comparison">'+label+' →</a>').join('');
  const tips = guide.tips.map(([q,a])=>
    '<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('');
  return {
    ...guide, css,
    intro:'<section><h2 class="sec">'+esc(guide.question)+'</h2><div class="trip-pair">'+cards+'</div></section>'+
      '<section class="trip-choices"><h2>Compare these two areas for your trip</h2><nav aria-label="Choose your travel group">'+links+'</nav></section>',
    faq:'<section><h2 class="sec">Before you book</h2><div class="trip-tips">'+tips+
      (guide.extra?'<p>'+source(guide.extra)+'</p>':'')+'</div></section>'
  };
};
