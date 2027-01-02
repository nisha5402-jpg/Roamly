// Refresh the inline browser model before the existing image build.
const fs = require('node:fs');
const file = require.resolve('../index.html');
const cities = require('../roamly_scores.json').cities;
const scoring = require('../lib/_scoring');
const { urlKey } = require('../lib/_slug');
const { deepStrictEqual } = require('node:assert');
const meta = require('../lib/home-places.json');
const factors = ['walk','transit','safety','food','vibe','family','cost'];
const places = {}, paths = {};
for (const [key,city] of Object.entries(cities)) {
  const values = city.neighbourhoods;
  paths[key] = urlKey(key);
  deepStrictEqual(Object.keys(meta[key]).sort(), Object.keys(values).sort());
  places[key] = Object.entries(values).map(([name,h])=>{
    const f = {};
    for(const k of factors) {
      if(!Number.isFinite(h[k])) throw Error(key+' '+name+' '+k);
      f[k] = h[k];
    }
    return {...meta[key][name],name,f};
  });
}
const encode = data => JSON.stringify(data).replace(/</g,'\\u003c');
const js = [
  'var NH = '+encode(places)+';',
  'var cityPaths = '+encode(paths)+';',
  'var PERSONA_WEIGHTS = '+encode(scoring.PERSONA_WEIGHTS)+';',
  'var PERSONA_WEIGHTS_BUDGET = '+encode(scoring.PERSONA_WEIGHTS_BUDGET)+';',
  scoring.calcScore, scoring.gatekeepPenalty, scoring.personaScore
].join('\n');
const src = fs.readFileSync(file,'utf8');
const range = /\/\/ BEGIN GENERATED MODEL[\s\S]*?\/\/ END GENERATED MODEL/;
if(!range.test(src)) throw Error('Missing scoring markers');
// Keep the static planner date aligned with the server-rendered guides.
const dated = src.replace(/(Scores updated|Rankings checked) [A-Za-z]+ [0-9]{4}\. Affordability compares/,
  'Rankings checked '+scoring.DATA_UPDATED+'. Affordability compares');
if (!dated.includes('Rankings checked '+scoring.DATA_UPDATED+'.')) throw Error('Missing ranking date');
const out = dated.replace(range,()=> '// BEGIN GENERATED MODEL\n'+js+'\n// END GENERATED MODEL');
if(src!==out) fs.writeFileSync(file,out);
