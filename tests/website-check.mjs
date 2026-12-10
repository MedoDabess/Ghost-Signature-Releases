import fs from 'node:fs';
import assert from 'node:assert/strict';
const m=JSON.parse(fs.readFileSync('docs/progress.json','utf8'));
assert.equal(m.schemaVersion,1);assert(m.products.length);
const ids=new Set();
for(const p of m.products){
 assert(!ids.has(p.id));ids.add(p.id);
 if(p.released){assert(/^\d+\.\d+\.\d+$/.test(p.released.version));assert(p.released.url&&p.released.download);}
 for(const url of [p.released?.url,p.released?.download,p.guide,p.changelog,p.releases].filter(Boolean)){
  const u=new URL(url);assert.equal(u.protocol,'https:');assert.equal(u.hostname,'github.com');assert(!u.username&&!u.password);
  assert(['/MedoDabess/Ghost-Signature-Releases','/MedoDabess/MD-Launcher-Releases'].some(path=>u.pathname===path||u.pathname.startsWith(path+'/')));
 }
 if(p.next){assert.notEqual(p.next.version,p.released?.version);assert(Array.isArray(p.next.milestones));if(!p.next.milestones.length){assert.equal(p.next.status,'planned');assert(Object.values(p.next.changes).every(x=>Array.isArray(x)&&!x.length));assert(!p.next.blockers.length&&!p.next.notes.length);}assert.equal(new Set(p.next.milestones.map(x=>x.id)).size,p.next.milestones.length);assert(p.next.milestones.every(x=>['complete','testing','development','planned','ready'].includes(x.status)));}
}
assert(ids.has('md-launcher')&&ids.has('ghost-signature'));
for(const f of ['index.html','style.css','app.js'])assert(fs.statSync('docs/'+f).size>0);
console.log('PASS manifest schema, public links, unique IDs and required assets');

for(const p of m.products){if(!p.next)continue;const n=p.next;const weights=p.next.weights||(p.id==='ghost-signature'?m.methodology.weights:p.weights);if(n.milestones.length)assert.deepEqual(Object.keys(weights).sort(),n.milestones.map(x=>x.id).sort());assert(Math.abs(Object.values(weights).reduce((a,b)=>a+b,0)-100)<1e-8);assert(Number.isFinite(weights.windows)&&weights.windows>0,'Windows acceptance must have a positive version-specific weight');for(const key of ['added','changed','fixed','removed','compatibility']){assert(Array.isArray(n.changes[key]));for(const x of n.changes[key]){assert(x.title&&x.detail);assert(Number.isFinite(x.weight)&&x.weight>0&&n.milestones.some(m=>m.id===x.milestone));assert(['complete','testing','development','planned','ready'].includes(x.status));}}assert(Array.isArray(n.blockers));assert.equal(new Set(n.blockers.map(x=>x.id)).size,n.blockers.length);for(const x of n.blockers){assert(x.title&&x.detail&&x.impact);assert(['testing','development','planned'].includes(x.status));}}
assert(fs.readFileSync('docs/app.js','utf8').includes("function percentLabel("));console.log('PASS detailed notes, readiness percentage and outstanding gates');

const site=fs.readFileSync('docs/index.html','utf8'),script=fs.readFileSync('docs/app.js','utf8');assert(site.includes('connect-src \'self\' https://api.github.com https://md-report-intake.mohammeddabess359.workers.dev;'));assert(site.includes('id="releaseSource"'));assert(script.includes('refreshOfficialRelease'));assert(!script.includes('MGS_RELEASE_TOKEN'));console.log('PASS public release lookup and no embedded publishing credential');

assert(script.includes('renderReadiness'));assert(!script.includes('renderFeatureRoadmap'));assert(script.includes('milestoneFeatures'));assert(script.includes('function percentLabel('));assert(script.includes('milestoneWorkspace'));assert(script.includes("svgEl('linearGradient'"));assert(!script.includes("done+' / '"));console.log('PASS gradient roadmap, percentage and dynamic milestone states');

const comparisons=JSON.parse(fs.readFileSync('docs/comparisons.json','utf8'));assert.equal(comparisons.schemaVersion,2);for(const p of comparisons.products){assert.equal(new Set(p.versions.map(x=>x.version)).size,p.versions.length);for(const v of p.versions){assert(/^\d+\.\d+\.\d+$/.test(v.version));for(const f of p.featureDefinitions){assert(['available','improved','unavailable','unknown'].includes(v.features[f.id].state));assert(v.features[f.id].text);}}for(const b of p.benchmarks){assert(b.from!==b.to);for(const m of b.metrics)assert(Number.isFinite(m.before)&&Number.isFinite(m.after)&&m.before>=0&&m.after>=0);}}console.log('PASS independent version catalog, explicit feature evidence and matched benchmarks');

// Reviewed Arabic translations must cover every published visible text field.
const locale=fs.readFileSync('docs/locale.js','utf8');const dictionary=JSON.parse(locale.slice(locale.indexOf('const ARABIC = ')+15,locale.indexOf(';\nlet siteLanguage')));function assertTranslated(x){if(Array.isArray(x)){x.forEach(assertTranslated);return;}if(!x||typeof x!=='object')return;for(const [key,value] of Object.entries(x)){if(key==='benchmarkMethodology')continue;if(['title','description','summary','detail','impact','label','name','platform','kind','text','evidence','unit'].includes(key)&&typeof value==='string')assert(dictionary[value],'Missing Arabic translation: '+value);else if(key==='notes'&&Array.isArray(value))value.forEach(s=>assert(dictionary[s],'Missing Arabic note: '+s));else assertTranslated(value);}}assertTranslated(comparisons);if(locale.includes('const ARABIC_PUBLIC_ENABLED = true;'))assertTranslated(m);else assert(locale.includes('الترجمة العربية قيد المراجعة'));console.log('PASS reviewed comparison translations and explicit fallback for new live text while Arabic is disabled');

// Execute the actual pure readiness functions from app.js, not a duplicate implementation.
const calcSource=script.slice(script.indexOf('function milestoneWeights('),script.indexOf('function percentLabel('));
const calculate=new Function(calcSource+';return readinessPercent;')();
const w=m.methodology.weights,weightIds=Object.keys(w),fixture=weightIds.map(id=>({id,status:'planned'}));
const set=(id,status,checks)=>fixture.map(x=>x.id===id?{...x,status,checks}:x);
assert.equal(calculate(fixture,w),0);
assert.equal(calculate(set('windows','complete'),w),3);
assert.equal(calculate(set('windows','testing',[{status:'complete'}]),w),0);
assert.equal(calculate(set('performance','development',[{status:'complete'},{status:'complete'},{status:'testing'},{status:'planned'},{status:'planned'} ]),w),0);
const weightedFeatures=[{title:'Large feature',milestone:'performance',weight:12,status:'complete'},{title:'Small feature',milestone:'performance',weight:2,status:'testing'},{title:'Other feature',milestone:'performance',weight:5,status:'planned'}];
const weighted=(features,status='development')=>fixture.map(x=>x.id==='performance'?{...x,status,features}:x);
assert.equal(calculate(weighted(weightedFeatures),w),13);
assert.equal(calculate(weighted(weightedFeatures.map(f=>({...f,status:f.title==='Small feature'?'complete':'testing'}))),w),10.5);
assert.equal(calculate(weighted(weightedFeatures.map(f=>({...f,status:'testing'})),'complete'),w),9.5);
assert.equal(calculate(weighted(weightedFeatures.map(f=>({...f,status:'complete'}))),w),19);
assert.equal(calculate(weighted(weightedFeatures.map(f=>({...f,status:'complete'})),'complete'),w),25);
assert.equal(calculate(weighted([{title:'Unweighted',milestone:'performance',status:'complete'}]),w),null);
assert.equal(calculate(weighted([{title:'Oversized',milestone:'performance',weight:25,status:'complete'}]),w),null);
assert.equal(calculate(weighted([{title:'Wrong group',milestone:'ux',weight:2,status:'complete'}]),w),null);
const taskFixture=fixture.map(m=>m.id==='performance'?{...m,status:'testing',features:[{title:'Feature',milestone:'performance',weight:12,status:'testing',verification:['linked']}],checks:[{id:'linked',status:'complete'},{id:'independent',status:'complete',creditWeight:3}]}:m);
assert.equal(calculate(taskFixture,w),9);
const fullyAllocated=taskFixture.map(m=>m.id==='performance'?{...m,checks:m.checks.map(c=>c.id==='linked'?{...c,verificationWeight:2}:c)}:m);
assert.equal(calculate(fullyAllocated,w),11);
assert.equal(calculate(fullyAllocated.map(m=>m.id==='performance'?{...m,checks:m.checks.map(c=>c.id==='linked'?{...c,status:'testing'}:c)}:m),w),10);
assert.equal(calculate(fullyAllocated.map(m=>m.id==='performance'?{...m,checks:m.checks.map(c=>c.id==='linked'?{...c,creditWeight:2}:c)}:m),w),null);
const gateBreakdown=fixture.map(m=>m.id==='scope'?{...m,status:'testing',checks:[{id:'a',gateWeight:1,status:'complete'},{id:'b',gateWeight:1,status:'testing'}]}:m);
assert.equal(calculate(gateBreakdown,w),0);
assert.equal(calculate(gateBreakdown.map(m=>m.id==='scope'?{...m,status:'complete',checks:m.checks.map(c=>({...c,status:'complete'}))}:m),w),2);

assert.equal(calculate(taskFixture.map(m=>m.id==='performance'?{...m,checks:m.checks.map(c=>c.id==='independent'?{...c,status:'testing'}:c)}:m),w),7.5);
assert.equal(calculate(taskFixture.map(m=>m.id==='performance'?{...m,checks:m.checks.map(c=>c.id==='linked'?{...c,creditWeight:2}:c)}:m),w),null);
assert.equal(calculate(taskFixture.map(m=>m.id==='performance'?{...m,checks:m.checks.map(c=>c.id==='independent'?{...c,creditWeight:13}:c)}:m),w),null);
assert.equal(calculate(fixture.map(x=>({...x,status:'complete'})),w),100);
assert.equal(calculate(fixture.slice(1),w),null);
assert.equal(calculate(fixture,{...w,windows:11.11}),null);
assert.equal(calculate(fixture.map(x=>['scope','windows'].includes(x.id)?{...x,status:'complete'}:x),w),5);
console.log('PASS weighted importance: exact half credit for completed implementation, full verification credit, final acceptance reserve, 100% and invalid allocation rejection');

for(const p of m.products){if(!p.next)continue;const weights=p.next.weights||(p.id==='ghost-signature'?m.methodology.weights:p.weights);const raw=p.next.milestones;if(!raw.length)continue;const groups=new Function(script.slice(script.indexOf('function featuresByMilestone('),script.indexOf('function renderReadiness('))+';return featuresByMilestone;')()(p,raw);const rows=raw.map(x=>({...x,features:groups.get(x.id)}));const result=calculate(rows,weights);assert(Number.isFinite(result)&&result>=0&&result<=100);assert.equal(calculate(rows.map(x=>({...x,status:'planned',checks:(x.checks||[]).map(c=>({...c,status:'planned'})),features:(x.features||[]).map(f=>({...f,status:'planned'}))})),weights),0);assert.equal(calculate(rows.map(x=>({...x,status:'complete',checks:(x.checks||[]).map(c=>({...c,status:'complete'})),features:(x.features||[]).map(f=>({...f,status:'complete'}))})),weights),100);}
assert(script.includes("selector.id='progress-product'"));assert(script.includes("panel.hidden=panel.dataset.productId!==progressProduct"));console.log('PASS independent product weights, unpublished products and single dashboard selector');

const launchComparison=comparisons.products.find(x=>x.id==='md-launcher');assert(launchComparison.versions.some(v=>v.version==='1.0.2'));assert(launchComparison.featureDefinitions.length>=7);assert(script.includes('if(choices.length===1)'));const ghostComparison=comparisons.products.find(x=>x.id==='ghost-signature');assert(ghostComparison.versions.some(v=>v.version==='1.5.3'));assert(ghostComparison.benchmarks.some(b=>b.from==='1.5.2'&&b.to==='1.5.3'&&b.metrics.length>=10));console.log('PASS first-release details and prepared candidate comparison evidence');
const independentLookup=new Function(script.slice(script.indexOf('function independentBenchmark('),script.indexOf('function independentMetric('))+';return independentBenchmark;')();for(const older of ['1.4.2','1.5.0','1.5.1']){assert(independentLookup(ghostComparison,older,'startup'));assert(independentLookup(ghostComparison,'1.5.3','startup'));}assert.equal(independentLookup(ghostComparison,'0.0.0','startup'),null);assert(script.includes("if(!pair&&product.id==='ghost-signature')"));assert(script.includes('Separate runs · no percentage'));console.log('PASS unmatched releases expose independent measurements without fabricated deltas');
function fakeComparisonElement(tag,cls='',text=''){return {tag,cls,text,children:[],append(...items){this.children.push(...items)},setAttribute(k,v){this[k]=v}}}
const renderIndependent=new Function('el','t','metricNumber',script.slice(script.indexOf('function comparisonBar('),script.indexOf('const missingFeature='))+';return independentMetric;')(fakeComparisonElement,x=>x,String);
for(const older of ['1.4.2','1.5.0','1.5.1']){for(const [from,to] of [[older,'1.5.3'],['1.5.3',older]]){const row=renderIndependent(ghostComparison.metricDefinitions.find(d=>d.id==='startup'),ghostComparison,from,to);assert.equal(row.children[0].children[1].text,'Separate runs · no percentage');for(const [i,v,k] of [[1,from,'old'],[2,to,'new']]){const line=row.children[i];assert.equal(line.cls,'compareBarLine '+k);assert.equal(line.children[0].text,'v'+v);assert.equal(line.children[1].tag,'progress');assert.equal(line.children[1].cls,'compareBar');assert.equal(line.children[1].value,independentLookup(ghostComparison,v,'startup').value);}}}
const missingRow=renderIndependent(ghostComparison.metricDefinitions.find(d=>d.id==='editor-open'),ghostComparison,'1.5.0','1.5.3');assert.equal(missingRow.children[1].children[1].cls,'compareMissing');assert.equal(missingRow.children[2].children[1].cls,'compareBar');console.log('PASS historical comparison bars reuse original layout in both selection orders; unknown metrics remain blank');


const launcherPerf=JSON.parse(fs.readFileSync('docs/launcher-performance.json','utf8'));assert.equal(launcherPerf.schemaVersion,1);assert.equal(comparisons.products.find(x=>x.id==='md-launcher').metricDefinitions.length,9);assert(script.includes('loadLauncherPerformance'));console.log('PASS Launcher baseline schema and pending/verified performance rendering');

assert(script.includes('launcherPerfMeasured'));assert(!script.includes('launcherActiveReadiness'));assert(!script.includes('#e6a817'));const sharedBrandCss=fs.readFileSync('docs/style.css','utf8');assert(sharedBrandCss.includes('progress.launcherPerfMeasured::-webkit-progress-value{background:var(--readiness-gradient)'));assert(sharedBrandCss.includes('progress.launcherPerfMeasured::-moz-progress-bar{background:var(--readiness-gradient)'));assert(script.includes('shorter bars mean faster'));console.log('PASS compact Launcher timing bars and active readiness styling');

// Development closure cannot erase pending release acceptance or manufacture evidence.
const coverageSource=script.slice(script.indexOf('function developmentCoverage('),script.indexOf('function renderReadiness('));
const coverage=new Function(calcSource+coverageSource+';return developmentCoverage;')();
const closedFixture=fixture.map(x=>({...x,status:['scope','browser','windows'].includes(x.id)?'complete':'testing'}));
assert.equal(coverage({next:{developmentClosed:true}},closedFixture,w),93);
assert.equal(coverage({next:{developmentClosed:false}},closedFixture,w),null);
assert.equal(coverage({next:{developmentClosed:true}},closedFixture.map(x=>x.id==='browser'?{...x,status:'testing'}:x),w),null);
assert.equal(calculate(closedFixture,w),25);
console.log('PASS development closure indicator remains separate from verified acceptance');

assert(site.includes('id="websiteReportOpen"'));assert(script.includes('const REPORT_PRODUCTION_PUBLIC_ENABLED = true;'));assert(script.includes("receipt.environment!=='production'"));assert(!site.includes('md-report-intake-staging')&&!script.includes('md-report-intake-staging'));assert(!site.includes('md-control-center.')&&!script.includes('md-control-center.'));console.log('PASS production report wiring and no public admin URL');
