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

for(const p of m.products){if(!p.next)continue;const n=p.next;const weights=p.next.weights||(p.id==='ghost-signature'?m.methodology.weights:p.weights);if(n.weightsPendingApproval===true){assert.equal(p.released,null);assert.equal(weights,undefined);assert(n.milestones.every(m=>['planned','development'].includes(m.status)));assert(Object.values(n.changes).every(a=>!a.length));}else{if(n.milestones.length)assert.deepEqual(Object.keys(weights).sort(),n.milestones.map(x=>x.id).sort());assert(Math.abs(Object.values(weights).reduce((a,b)=>a+b,0)-100)<1e-8);assert(Number.isFinite(weights.windows)&&weights.windows>0,'Windows acceptance must have a positive version-specific weight');}for(const key of ['added','changed','fixed','removed','compatibility']){assert(Array.isArray(n.changes[key]));for(const x of n.changes[key]){assert(x.title&&x.detail);assert(Number.isFinite(x.weight)&&x.weight>0&&n.milestones.some(m=>m.id===x.milestone));assert(['complete','testing','development','planned','ready'].includes(x.status));}}assert(Array.isArray(n.blockers));assert.equal(new Set(n.blockers.map(x=>x.id)).size,n.blockers.length);for(const x of n.blockers){assert(x.title&&x.detail&&x.impact);assert(['testing','development','planned'].includes(x.status));}}
assert(fs.readFileSync('docs/app.js','utf8').includes("function percentLabel("));console.log('PASS detailed notes, readiness percentage and outstanding gates');

const site=fs.readFileSync('tests/fixtures/website-shell.html','utf8'),script=fs.readFileSync('docs/app.js','utf8');assert(site.includes('connect-src \'self\' https://api.github.com https://md-report-intake.mohammeddabess359.workers.dev;'));assert(site.includes('id="releaseSource"'));assert(script.includes('refreshOfficialRelease'));assert(!script.includes('MGS_RELEASE_TOKEN'));console.log('PASS public release lookup and no embedded publishing credential');

assert(script.includes('renderReadiness'));assert(!script.includes('renderFeatureRoadmap'));assert(script.includes('milestoneFeatures'));assert(script.includes('function percentLabel('));assert(script.includes('milestoneWorkspace'));assert(script.includes("svgEl('linearGradient'"));assert(!script.includes("done+' / '"));console.log('PASS gradient roadmap, percentage and dynamic milestone states');

const comparisons=JSON.parse(fs.readFileSync('docs/comparisons.json','utf8'));assert.equal(comparisons.schemaVersion,2);for(const p of comparisons.products){assert.equal(new Set(p.versions.map(x=>x.version)).size,p.versions.length);for(const v of p.versions){assert(/^\d+\.\d+\.\d+$/.test(v.version));for(const f of p.featureDefinitions){assert(['available','improved','unavailable','unknown'].includes(v.features[f.id].state));assert(v.features[f.id].text);}}for(const b of p.benchmarks){assert(b.from!==b.to);for(const m of b.metrics)assert(Number.isFinite(m.before)&&Number.isFinite(m.after)&&m.before>=0&&m.after>=0);}}console.log('PASS independent version catalog, explicit feature evidence and matched benchmarks');

// Reviewed Arabic translations must cover every published visible text field.
const locale=fs.readFileSync('docs/locale.js','utf8').replace(/\r\n/g,'\n');const dictionary=JSON.parse(locale.slice(locale.indexOf('const ARABIC = ')+15,locale.indexOf(';\nlet siteLanguage')));function assertTranslated(x){if(Array.isArray(x)){x.forEach(assertTranslated);return;}if(!x||typeof x!=='object')return;for(const [key,value] of Object.entries(x)){if(key==='benchmarkMethodology')continue;if(['title','description','summary','detail','impact','label','name','platform','kind','text','evidence','unit'].includes(key)&&typeof value==='string')assert(dictionary[value],'Missing Arabic translation: '+value);else if(key==='notes'&&Array.isArray(value))value.forEach(s=>assert(dictionary[s],'Missing Arabic note: '+s));else assertTranslated(value);}}assertTranslated(comparisons);if(locale.includes('const ARABIC_PUBLIC_ENABLED = true;'))assertTranslated(m);else assert(locale.includes('الترجمة العربية قيد المراجعة'));console.log('PASS reviewed comparison translations and explicit fallback for new live text while Arabic is disabled');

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

for(const p of m.products){if(!p.next)continue;const weights=p.next.weights||(p.id==='ghost-signature'?m.methodology.weights:p.weights);const raw=p.next.milestones;if(!raw.length)continue;const groups=new Function(script.slice(script.indexOf('function featuresByMilestone('),script.indexOf('function renderReadiness('))+';return featuresByMilestone;')()(p,raw);const rows=raw.map(x=>({...x,features:groups.get(x.id)}));const result=calculate(rows,weights);if(p.next.weightsPendingApproval===true){assert.equal(result,null);continue;}assert(Number.isFinite(result)&&result>=0&&result<=100);assert.equal(calculate(rows.map(x=>({...x,status:'planned',checks:(x.checks||[]).map(c=>({...c,status:'planned'})),features:(x.features||[]).map(f=>({...f,status:'planned'}))})),weights),0);assert.equal(calculate(rows.map(x=>({...x,status:'complete',checks:(x.checks||[]).map(c=>({...c,status:'complete'})),features:(x.features||[]).map(f=>({...f,status:'complete'}))})),weights),100);}
assert(script.includes("control('progress-family','Product family')"));assert(script.includes("control('progress-product','Choose product')"));assert(script.includes("products.filter(p=>familyOf(p.id)===progressFamily)"));assert(script.includes("panel.hidden=panel.dataset.productId!==progressProduct"));assert(script.includes("selector.disabled=!matches.length"));console.log('PASS independent product weights, unpublished products and dependent family/product selectors');

const launchComparison=comparisons.products.find(x=>x.id==='md-launcher');assert(launchComparison.versions.some(v=>v.version==='1.0.2'));assert(launchComparison.featureDefinitions.length>=7);assert(script.includes('if(choices.length===1)'));const ghostComparison=comparisons.products.find(x=>x.id==='ghost-signature');assert(ghostComparison.versions.some(v=>v.version==='1.5.3'));assert(ghostComparison.benchmarks.some(b=>b.from==='1.5.2'&&b.to==='1.5.3'&&b.metrics.length>=10));console.log('PASS first-release details and prepared candidate comparison evidence');
const independentLookup=new Function(script.slice(script.indexOf('function independentBenchmark('),script.indexOf('function independentMetric('))+';return independentBenchmark;')();for(const older of ['1.4.2','1.5.0','1.5.1']){assert(independentLookup(ghostComparison,older,'startup'));assert(independentLookup(ghostComparison,'1.5.3','startup'));}assert.equal(independentLookup(ghostComparison,'0.0.0','startup'),null);assert(script.includes("if(!pair&&product.id==='ghost-signature')"));assert(script.includes('referenceOnly:true'));assert(script.includes('for reference only'));console.log('PASS unmatched releases expose independent measurements with explicit reference-only context');
function fakeComparisonElement(tag,cls='',text=''){return {tag,cls,text,children:[],append(...items){this.children.push(...items)},setAttribute(k,v){this[k]=v}}}
const comparisonRenderers=new Function('el','t','metricNumber',script.slice(script.indexOf('function comparisonBar('),script.indexOf('const missingFeature='))+';return {independentMetric,compareMetric,comparisonDelta};')(fakeComparisonElement,x=>x,String);
let comparisonCases=0;
for(const older of ghostComparison.versions.map(v=>v.version).filter(v=>v!=='1.5.3')){
 for(const [from,to] of [[older,'1.5.3'],['1.5.3',older]]){
  const pair=ghostComparison.benchmarks.find(b=>b.from===from&&b.to===to||b.from===to&&b.to===from);
  for(const def of ghostComparison.metricDefinitions){
   const metric=pair?.metrics.find(m=>m.id===def.id);
   const vals=pair?[metric?(pair.from===from?metric.before:metric.after):null,metric?(pair.from===from?metric.after:metric.before):null]:[independentLookup(ghostComparison,from,def.id)?.value??null,independentLookup(ghostComparison,to,def.id)?.value??null];
   const data={...def,before:vals[0],after:vals[1]};
   const row=pair?comparisonRenderers.compareMetric(data,from,to):comparisonRenderers.independentMetric(def,ghostComparison,from,to);
   const known=vals.every(v=>Number.isFinite(v)&&v>=0);
   const expected=known&&vals[0]>0?(def.direction==='lower'?vals[0]-vals[1]:vals[1]-vals[0])/vals[0]*100:null;
   const label=row.children[0].children[1];
   assert.equal(label.text,!known?'Not measured':expected===null?'Percentage unavailable':expected===0?'No measured change':Math.abs(expected)+'% '+(expected>0?'better':'worse'));
   assert.equal(label.cls,expected>0?'compareGain':expected<0?'compareLoss':'compareUnknown');
   if(!pair)assert(label.title.includes('Separate benchmark runs'));
   const hasBars=known||(!pair&&vals.some(v=>Number.isFinite(v)&&v>=0));
   // Direct children must exactly match the CSS grid contract: full-width head, then two cards (or full-width unavailable).
   assert.equal(row.children.length,hasBars?3:2);
   assert.equal(row.children[0].cls,'compareMetricHead');
   if(hasBars){for(const [i,v,k] of [[0,from,'old'],[1,to,'new']]){const line=row.children[i+1];assert.equal(line.cls,'compareBarLine '+k);assert.equal(line.children[0].text,'v'+v);assert.equal(line.children[1].cls,Number.isFinite(vals[i])?'compareBar':'compareMissing');if(Number.isFinite(vals[i]))assert.equal(line.children[1].value,vals[i]);}}
   else assert.equal(row.children[1].cls,'compareMissing');
   comparisonCases++;
  }
 }
}
assert.equal(comparisonRenderers.comparisonDelta({before:0,after:10,direction:'lower'}),null);
assert.equal(comparisonRenderers.comparisonDelta({before:10,after:10,direction:'lower'}),0);
assert.equal(comparisonRenderers.comparisonDelta({before:10,after:5,direction:'lower'}),50);
assert.equal(comparisonRenderers.comparisonDelta({before:5,after:10,direction:'lower'}),-100);
assert.equal(comparisonRenderers.comparisonDelta({before:5,after:10,direction:'higher'}),100);
console.log('PASS '+comparisonCases+' historical comparison metric cases; percentages, direction, bars, missing data, zero baseline and separate-run disclosure');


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

assert(site.includes('id="portfolioStats"')&&site.includes('id="ecosystemInsights"'));assert(script.includes('function renderPortfolioStats(products)')&&script.includes('products.filter(p=>Boolean(p.released))'));assert(script.includes('function renderEcosystemInsights()'));console.log('PASS data-driven portfolio statistics, planned ecosystem map and evidence-based trust content');

const realPages=[['index.html','products'],['development/index.html','progress'],['comparison/index.html','comparison'],['resources/index.html','resources'],['pulse/index.html','pulse'],['insider/index.html','insider'],['about/index.html','about']];
for(const [file,id] of realPages){const html=fs.readFileSync('docs/'+file,'utf8');assert(html.includes('id="'+id+'"'));assert.equal((html.match(/aria-current="page"/g)||[]).length,1);for(const [,other] of realPages)if(other!==id)assert(!html.includes('<section id="'+other+'"'));assert(html.includes('class="footerReport"'));}
console.log('PASS seven static routes with six primary tabs, isolated content and shared footer');

const resourceCatalog=JSON.parse(fs.readFileSync('docs/resources.json','utf8'));assert.equal(resourceCatalog.schemaVersion,1);assert(resourceCatalog.products['md-launcher'].guide.url.includes('MD-Launcher-Releases'));assert.equal(resourceCatalog.products['ghost-signature'].guide.version,'1.5.1');for(const p of Object.values(resourceCatalog.products))for(const url of [p.guide?.url,p.releases,p.changelog,...(p.topics||[]).map(x=>x.source)].filter(Boolean))assert(/^https:\/\/github\.com\/MedoDabess\/(Ghost-Signature-Releases|MD-Launcher-Releases)(?:[\/#]|$)/.test(url));assert(fs.readFileSync('docs/resources/index.html','utf8').includes('MD Resource Center'));console.log('PASS approved resource catalog links, guide version and dedicated Resources layout');

for(const [file,route] of [["index.html",""],["development/index.html","development/"],["comparison/index.html","comparison/"],["resources/index.html","resources/"],["about/index.html","about/"]])assert(fs.readFileSync('docs/'+file,'utf8').includes('rel="canonical" href="https://medodabess.github.io/Ghost-Signature-Releases/'+route+'"'));assert(fs.readFileSync('docs/sitemap.xml','utf8').includes('https://medodabess.github.io/Ghost-Signature-Releases/resources/'));assert(script.includes('function openSiteSearch()'));assert(script.includes('function renderPublicReleaseNews(products)'));console.log('PASS canonical URLs, sitemap, search and release news foundations');

assert(script.includes('function renderCenterPreview()'));assert(script.includes('No files are sent, no commands are executed'));console.log('PASS Center concept stays distinct from real native integration');

assert(fs.readFileSync('docs/pulse/index.html','utf8').includes('MD Insider'));assert(fs.readFileSync('docs/about/index.html','utf8').includes('Not monitored'));assert(!fs.readFileSync('docs/comparison/index.html','utf8').includes('id="performanceCenter"'));assert(!fs.readFileSync('docs/development/index.html','utf8').includes('data-dev-tab="performance"'));assert(fs.readFileSync('docs/resources/index.html','utf8').includes('Format Compatibility Center'));console.log('PASS editorial, evidence centers and honest service states');

const pulseCommunity=fs.readFileSync('docs/pulse/index.html','utf8'),communityClient=fs.readFileSync('docs/community.js','utf8');assert(pulseCommunity.includes('communityBoard')&&pulseCommunity.includes('frame-src https://challenges.cloudflare.com'));assert(communityClient.includes('turnstile.render')&&communityClient.includes('credentials:\'omit\''));assert(!communityClient.includes('TURNSTILE_SECRET')&&!communityClient.includes('HASH_SECRET'));console.log('PASS community client wiring and no server secrets');

new Function(communityClient);assert(script.includes('function initPulse()')&&script.includes('function initServiceStatus()'));console.log('PASS community client syntax and page initialization definitions');

assert(fs.readFileSync('docs/insider/index.html','utf8').includes('Enrollment not open yet'));assert(!fs.readFileSync('docs/insider/index.html','utf8').includes('id="communityBoard"'));assert.equal((pulseCommunity.match(/id="communityBoard"/g)||[]).length,1);assert(script.includes('function initMobileMenu()'));console.log('PASS dedicated Insider, single voting board, mobile disclosure');

assert(pulseCommunity.includes('data-pulse-view="ideas"')&&pulseCommunity.includes('data-pulse-view="journal"')&&pulseCommunity.includes('communityFilter'));assert(communityClient.includes('votes never change a development state'));console.log('PASS organized Pulse journal and voting roadmap');

// Owner-approved names remain separate from synced product IDs.
assert(script.includes('function brandedProducts('));
assert(script.includes("Pixel Loom"));
assert(script.includes("Reel Motion"));
assert(script.includes("Curve Forge"));
assert(script.includes("Papryx"));
assert(script.includes("Snap Frame"));
assert(script.includes("Quillane"));
assert(script.includes("Grid Logic"));
assert(script.includes("Slidra"));
assert(script.includes("Mind Pages"));
assert(script.includes("Vital Core"));
assert(script.includes("Fynex"));
assert(script.includes("Monetra"));
assert(script.includes("Cipher Lock"));
assert(script.includes("Flux Engine"));
for(const id of ["md-photo-studio","md-video-studio","md-vector-studio","md-pdf-studio","md-capture","md-writer","md-sheets","md-slides","md-notes","md-system-monitor","md-fynex","md-finance","md-vault","md-flow"]){assert(fs.existsSync('docs/icons/brand-'+id+'.svg'));assert(sharedBrandCss.includes('[data-brand="'+id+'"]'));}
console.log('PASS approved branding assets and scoped color rules');

assert(script.includes('"name":"MGhost Signature","icon":"icons/final-ghost-signature-256.webp"'));assert(fs.existsSync('docs/icons/final-ghost-signature-256.webp'));
assert(script.includes('"name":"Vital Core","icon":"icons/final-md-system-monitor-256.webp"'));assert(fs.existsSync('docs/icons/final-md-system-monitor-256.webp'));
assert(script.includes('"name":"Fynex","icon":"icons/final-md-fynex-256.webp"'));assert(fs.existsSync('docs/icons/final-md-fynex-256.webp'));
console.log('PASS final approved core marks');

// Owner-approved geometric marks must resolve to the actual raster crops.
for(const id of ["md-photo-studio","md-video-studio","md-vector-studio","md-pdf-studio","md-capture","md-writer","md-sheets","md-slides","md-notes","md-finance","md-vault","md-flow"]){assert(fs.existsSync('docs/icons/approved-'+id+'-256.webp'));assert(script.includes('icons/approved-'+id+'-256.webp'));}
assert(!script.includes('icons/brand-md-photo-studio.svg'));console.log('PASS twelve approved geometric product marks');

assert(sharedBrandCss.includes('Consistent translucent rounded holder'));console.log('PASS unified logo holder rule');
