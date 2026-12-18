import {chromium,webkit,firefox} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('tests/fixtures/active-progress.json','utf8'));
const comparisonCatalog=JSON.parse(fs.readFileSync('docs/comparisons.json','utf8'));
const productIcons={'md-launcher':'icons/launcher.png','ghost-signature':'icons/final-ghost-signature-256.webp','md-system-monitor':'icons/final-md-system-monitor-256.webp','md-fynex':'icons/final-md-fynex-256.webp'};
const imageTypes={'.png':'image/png','.webp':'image/webp'};
const server=createServer((req,res)=>{let n=req.url.split('?')[0],actual=n.startsWith('/site/');n=actual?n.slice(6):n.slice(1);if(!n||n.endsWith('/'))n+='index.html';const allowed=['index.html','development/index.html','comparison/index.html','resources/index.html','about/index.html','pulse/index.html','insider/index.html','community.js','app.js','locale.js','style.css','legal.js','legal.css','legal/index.html','legal/terms-of-use/index.html','legal/privacy-policy/index.html','legal/software-license/index.html','legal/cookie-policy/index.html','icons/final-md-orbit-256.webp','progress.json','comparisons.json','launcher-performance.json','languages.json','resources.json','md-brand.svg','icons/md-system-monitor.svg','icons/md-fynex.svg',...Object.values(productIcons),...["icons/approved-md-photo-studio-256.webp","icons/approved-md-video-studio-256.webp","icons/approved-md-vector-studio-256.webp","icons/approved-md-pdf-studio-256.webp","icons/approved-md-capture-256.webp","icons/approved-md-writer-256.webp","icons/approved-md-sheets-256.webp","icons/approved-md-slides-256.webp","icons/approved-md-notes-256.webp","icons/approved-md-finance-256.webp","icons/approved-md-vault-256.webp","icons/approved-md-flow-256.webp"]];if(!allowed.includes(n)){res.writeHead(404);return res.end();}res.setHeader('Content-Type',imageTypes[n.slice(n.lastIndexOf('.'))]||(n.endsWith('.svg')?'image/svg+xml':n.endsWith('.js')?'application/javascript':n.endsWith('.css')?'text/css':n.endsWith('.json')?'application/json':'text/html; charset=utf-8'));res.end(n==='progress.json'?JSON.stringify(manifest):fs.readFileSync(!actual&&n==='index.html'?'tests/fixtures/website-shell.html':'docs/'+n));});

async function assertProductLogo(logo,id){
 assert.equal(await logo.getAttribute('src'),productIcons[id]);
 await logo.evaluate(img=>img.decode());
 assert(await logo.evaluate(img=>img.naturalWidth>0&&img.naturalHeight>0));
}


async function assertMDTheme(page,light){
 const result=await page.evaluate(light=>{
  const root=document.documentElement,style=getComputedStyle(root),v=n=>style.getPropertyValue('--'+n).trim().toLowerCase();
  const rgb=s=>s.startsWith('#')?s.slice(1).match(/../g).map(x=>parseInt(x,16)):s.match(/[\d.]+/g).slice(0,3).map(Number);
  const lum=s=>rgb(s).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((t,x,i)=>t+x*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  const pairs=[];
  for(const fg of ['text','muted','accent','good','brand-warning','brand-grad1','brand-grad2','brand-grad3'])for(const bg of ['bg','panel','panel2','readiness-inset'])pairs.push({fg,bg,ratio:ratio(v(fg),v(bg))});
  pairs.push({fg:'onaccent',bg:'accent',ratio:ratio(v('onaccent'),v('accent'))});
  const stops=Array.from(document.querySelectorAll('.roadmapSvg linearGradient stop')).slice(0,5);
  const progressStyle=getComputedStyle(document.querySelector('#progress'));
  const pv=n=>progressStyle.getPropertyValue('--'+n).trim().toLowerCase();
  const percent=document.querySelector('.readinessTop .percentValue');
  const logo=document.querySelector('.mdBrandMark .mdInk');
  const header=document.querySelector('.top');
  return {light:root.classList.contains('light'),theme:document.querySelector('#theme').getAttribute('aria-checked'),bg:v('bg'),accent:v('accent'),bodyColor:getComputedStyle(document.body).backgroundColor,bodyMatches:rgb(getComputedStyle(document.body).backgroundColor).join()===rgb(v('bg')).join(),logoMatches:!!logo&&rgb(getComputedStyle(logo).fill).join()===rgb(v('text')).join(),gradientMatches:stops.length===5&&stops.every((s,i)=>rgb(getComputedStyle(s).stopColor).join()===rgb(['#08b9aa','#179fc8','#80b8f7','#3f79f4','#8359f7'][i]).join()),progressGradient:pv('readiness-gradient'),percentGradient:percent?getComputedStyle(percent).backgroundImage:null,progressTrack:pv('roadmap-track'),progressNode:pv('roadmap-node'),progressActive:pv('roadmap-active'),progressBar:pv('bar'),progressPanel:pv('panel'),suite:document.querySelector('#products h2').textContent,violations:pairs.filter(p=>p.ratio<4.5),fits:root.scrollWidth<=innerWidth+1&&header.scrollWidth<=header.clientWidth+1};
 },light);
 assert.equal(result.light,light);assert.equal(result.theme,String(light));
 assert.equal(result.bg,light?'#f4f6fc':'#0e1118');assert.equal(result.accent,light?'#465bbd':'#b9c6ff');
 assert(result.bodyMatches&&result.logoMatches,'Brand theme must apply to page and logo');
 assert(result.gradientMatches,'Original five roadmap gradient stops must remain unchanged');
 assert.equal(result.progressGradient,'linear-gradient(108deg,#08b9aa 4%,#169fd1 36%,#527ff4 70%,#8359f7 100%)');
 assert(result.percentGradient?.includes('rgb(8, 185, 170)')&&result.percentGradient?.includes('rgb(131, 89, 247)'),'Progress percentage retains original gradient');
 assert.deepEqual([result.progressTrack,result.progressNode,result.progressActive,result.progressBar,result.progressPanel],light?['#e1e7f2','#f2f5fb','#3469cd','#dfe5f0','#fff']:['#242b3b','#222b3b','#70a8ff','#273044','#171c26']);
 assert.equal(result.suite,'MD Softwares Ecosystem');
 assert.deepEqual(await page.locator('.ecosystemGroupLabel h3').allTextContents(),['MD Launcher','MD Creative','MD Office','MD Originals']);
 assert.equal(await page.locator('.ecosystem-hub .product').count(),1,'Launcher stays outside the three suites');
 assert.equal(await page.locator('#aboutCards .aboutCard').count(),5);
 assert.equal(await page.locator('#portfolioStats .portfolioStat').count(),4);
 const stats=await page.locator('#portfolioStats .portfolioStat strong').allTextContents();assert.equal(Number(stats[0]),3);assert.equal(Number(stats[1]),await page.locator('#productList .product .actions a.primary').count());assert.equal(Number(stats[2]),await page.locator('#productList .product').count());assert.equal(Number(stats[3]),await page.locator('#productList .ecosystemPlaceholder').count());
 assert.equal(await page.locator('.standardItem').count(),6);assert.equal(await page.locator('.standardItem .standardIcon svg').count(),6);assert.deepEqual(await page.locator('.standardIcon').evaluateAll(nodes=>nodes.map(n=>n.classList[1])),['standardIcon-performance','standardIcon-innovation','standardIcon-privacy','standardIcon-compatibility','standardIcon-reliability','standardIcon-integration']);assert.equal(await page.locator('.standardIcon[aria-hidden=true]').count(),6);assert.equal(await page.locator('.trustTopic').count(),4);
 const map=page.locator('.connectMapPanel');for(const id of ['hub','creative','office','originals','connect']){await map.locator('[data-connect-node="'+id+'"]').click();assert.equal(await map.locator('[aria-pressed=true]').count(),1);assert.equal(await map.locator('[data-connect-node="'+id+'"]').getAttribute('aria-pressed'),'true');assert((await map.locator('.connectMapDetail p').textContent()).length>30);}
 await map.locator('.connectMapLearn').click();assert(await page.locator('#product-details-dialog').isVisible());await page.locator('#product-details-dialog .productDialogClose').click();
 const topic=page.locator('.trustTopic').first();await topic.locator('summary').click();assert(await topic.evaluate(e=>e.open));await topic.locator('summary').click();
 assert(await page.locator('#about').evaluate(e=>Boolean(e.compareDocumentPosition(document.getElementById('reportSystem'))&Node.DOCUMENT_POSITION_FOLLOWING)),'Report system follows About');
 const layout=await page.locator('#progressList .comparisonHead').evaluate(head=>{const h=head.getBoundingClientRect(),clock=head.querySelector('#completion-estimate').getBoundingClientRect();return {centerError:Math.abs((h.left+h.right-clock.left-clock.right)/2),selectors:[...head.querySelectorAll('.progressSelectorField')].map(field=>{const s=field.querySelector('select'),measure=field.querySelector('.progressSelectMeasure'),arrow=field.querySelector('.comparisonTitleArrow'),r=s.getBoundingClientRect(),m=measure.getBoundingClientRect(),a=arrow.getBoundingClientRect();return {selectWidth:r.width,measureWidth:m.width,arrowInside:a.left>=r.left-1&&a.right<=r.right+1};})};});assert(layout.centerError<=2,'Completion clock centered within the entire progress header');assert(layout.selectors.every(s=>Math.abs(s.selectWidth-s.measureWidth)<=2&&s.arrowInside),'Dropdown controls follow selected text width');const about=page.locator('#product-details-dialog');
 for(const id of ['connect','hub','creative','office','originals']){await page.locator('#aboutCards [data-about-id="'+id+'"]').click();assert(await about.isVisible());const contents=await about.locator('.aboutDialog').textContent();assert(contents.length>150);await about.locator('.productDialogClose').click();const top=page.locator(id==='connect'?'#connectAbout':'.ecosystemGroupTrigger[data-about-id="'+id+'"]');await top.click();assert.equal(await about.locator('.aboutDialog').textContent(),contents,'Both entry points must open identical information');await about.locator('.productDialogClose').click();}
 const previousFamily=await page.locator('#progress-family').inputValue(),previousProduct=await page.locator('#progress-product').inputValue();await page.locator('#progress-family').selectOption('creative');assert(await page.locator('#progress-product').isDisabled());assert(await page.locator('.progressFamilyEmpty').isVisible());assert.equal(await page.locator('#progressProductBody > section:visible').count(),0);await page.locator('#progress-family').selectOption('office');assert(await page.locator('.progressFamilyEmpty').isVisible());await page.locator('#progress-family').selectOption(previousFamily);if(previousProduct)await page.locator('#progress-product').selectOption(previousProduct);
 assert(await page.locator('.ecosystem-creative .ecosystemPlaceholder').count()>0,'Creative planned concepts are visible');
 assert(await page.locator('.ecosystem-office .ecosystemPlaceholder').count()>0,'Office planned concepts are visible');
 assert.equal(await page.locator('.ecosystemPlaceholder a,.ecosystemPlaceholder .actions').count(),0,'Planned concepts must not expose download actions');
 assert.equal(await page.locator('.ecosystemPlaceholder .productDetailsButton').count(),await page.locator('.ecosystemPlaceholder').count());
 for(const id of ["md-photo-studio","md-video-studio","md-vector-studio","md-pdf-studio","md-capture","md-writer","md-sheets","md-slides","md-notes","md-finance","md-vault","md-flow"]){const mark=page.locator('[data-planned-id="'+id+'"] img.productLogo');if(await mark.count()){assert.equal(await mark.getAttribute('src'),'icons/approved-'+id+'-256.webp');await mark.evaluate(img=>img.decode());assert.equal(await mark.evaluate(img=>img.naturalWidth),256);}}
 const holders=await page.locator('#productList [data-brand] .ecosystemAppMark,#productList [data-brand] .productIcon').evaluateAll(nodes=>nodes.map(n=>{const s=getComputedStyle(n);return {radius:parseFloat(s.borderRadius),border:parseFloat(s.borderTopWidth),padding:parseFloat(s.paddingTop),w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height};}));assert(holders.length>0);assert(holders.every(x=>x.radius>=13&&x.border>=1&&x.padding>=5&&Math.abs(x.w-x.h)<1),'Uniform translucent rounded logo holders');
 const planned=page.locator('.ecosystem-creative .ecosystemPlaceholder').first();await planned.locator('.productDetailsButton').click();const pd=page.locator('#product-details-dialog');assert(await pd.isVisible());assert.match(await pd.locator('.plannedDialogFeatures').textContent(),/Smart Submission/);assert.equal(await pd.locator('a,.productDialogProgress').count(),0);await pd.locator('.productDialogClose').click();assert(!(await pd.isVisible()));
 const boxes=await page.locator('.ecosystemGroup').evaluateAll(groups=>groups.map(g=>{const r=g.getBoundingClientRect();return [...g.querySelectorAll('.ecosystemGrid>article')].every(c=>{const b=c.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1;});}));assert(boxes.every(Boolean),'Ecosystem cards remain inside their groups');assert.deepEqual(result.violations,[],'Brand text contrast >= 4.5:1');assert(result.fits,'No horizontal overflow with brand');
}

async function assertResponsiveWorkspace(page){
 const panel=visibleProgress(page),workspace=panel.locator('.milestoneWorkspace');
 assert(await workspace.isVisible());
 // Every SVG milestone is directly operable and synchronized with the existing legend.
 const nodes=panel.locator('.roadmapTouchButton');
 assert.equal(await nodes.count(),await workspace.locator('.legendItem').count());
 assert.deepEqual(await panel.locator('.roadmapGlyph').allTextContents(),Array.from({length:await nodes.count()},(_,i)=>String(i+1)));
 const before=await panel.locator('.percentValue').textContent();
 for(const node of await nodes.all()){
  const id=await node.getAttribute('data-milestone');
  await node.click();
  assert.equal(await node.getAttribute('aria-pressed'),'true');
  assert.equal(await panel.locator('.roadmapTouchButton[aria-pressed=true]').count(),1);
  assert.equal(await workspace.locator('.legendItem[aria-pressed=true]').getAttribute('data-milestone'),id);
  assert.equal(await panel.locator('.readinessHero').getAttribute('data-selected-milestone'),id);
  assert.equal(await panel.locator('.roadmapNode.isSelected').getAttribute('data-milestone'),id);
  assert.equal(await panel.locator('.roadmapCurrentTitle').textContent(),await panel.locator('.milestoneDetailHeading strong').textContent());
  assert.equal(await panel.locator('.percentValue').textContent(),before);
 }
 await nodes.first().focus();await page.keyboard.press('Enter');
 assert.equal(await nodes.first().getAttribute('aria-pressed'),'true');
 await nodes.last().focus();await page.keyboard.press('Space');
 assert.equal(await nodes.last().getAttribute('aria-pressed'),'true');
 for(const button of await workspace.locator('.legendItem').all()){
  await button.click();
  assert.equal(await button.getAttribute('aria-pressed'),'true');
  assert.equal(await panel.locator('.legendItem[aria-pressed=true]').count(),1);
  await workspace.locator('.milestoneDetail').evaluate(async e=>{await Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{})));});
  const violations=await workspace.evaluate(root=>{
   const errors=[],legend=root.querySelector('.roadmapLegend'),detail=root.querySelector('.milestoneDetail');
   const rect=e=>e.getBoundingClientRect(),l=rect(legend),d=rect(detail),outer=rect(root),rtl=document.documentElement.dir==='rtl';
   const overlap=(a,b)=>a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5;
   if(innerWidth>=1100){if(overlap(l,d)||Math.abs(l.top-d.top)>2)errors.push('Desktop workspace is not side by side');}
   else if(d.top<l.bottom-.5)errors.push('Narrow workspace is not stacked');
   if(detail.scrollWidth>detail.clientWidth+1||d.left<outer.left-.5||d.right>outer.right+.5)errors.push('Detail overflow');
   for(const row of detail.querySelectorAll('.subcheck')){
    const label=row.children[1],status=row.children[2];
    if(!label||!status)continue;
    if(!status.querySelector('.taskCredit')||!/Weight:.*Earned:/.test(status.textContent))errors.push('Missing Weight/Earned: '+label.textContent.slice(0,80));
    const a=rect(label),b=rect(status),r=rect(row);
    if(overlap(a,b)||label.scrollWidth>label.clientWidth+1||status.scrollWidth>status.clientWidth+1||b.left<r.left-.5||b.right>r.right+.5)errors.push('Unreadable task: '+label.textContent.slice(0,80));
    if(innerWidth<=630&&b.top<a.bottom-.5)errors.push('Mobile status must stack below task');
   }
   if(document.documentElement.scrollWidth>innerWidth+1)errors.push('Document horizontal overflow');
   return errors;
  });
  assert.deepEqual(violations,[],'All milestones must remain readable on this viewport');
 }
}
async function assertReadableNotes(page){
 const violations=await page.evaluate(()=>{
  const failures=[];
  const rect=e=>e.getBoundingClientRect();
  const overlaps=(a,b)=>a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5;
  for(const row of document.querySelectorAll('.changeItem,.blockerItem,.milestone')){
   if(!row.getClientRects().length)continue;
   const body=row.querySelector(':scope > div'),status=row.querySelector(':scope > .status');
   if(!body||!status)continue;
   const r=rect(row),b=rect(body),s=rect(status),change=row.classList.contains('changeItem');
   const mobile=innerWidth<=630;
   if(b.width<r.width*(mobile&&change?.95:.48))failures.push('Narrow body: '+body.textContent.slice(0,70)+' ('+b.width+'/'+r.width+')');
   if(overlaps(b,s))failures.push('Overlapping status: '+body.textContent.slice(0,70));
   if(mobile&&(s.top<b.bottom-.5||(document.documentElement.dir!=='rtl'&&s.left<b.left-.5)||s.right>r.right+.5))failures.push('Incorrect stacked status: '+body.textContent.slice(0,70));
   if(b.left<r.left-.5||b.right>r.right+.5||body.scrollWidth>body.clientWidth+1)failures.push('Text overflow: '+body.textContent.slice(0,70));
  }
  if(document.documentElement.scrollWidth>innerWidth+1)failures.push('Page overflow');
  return failures;
 });
 assert.deepEqual(violations,[],'Release notes and milestone text must use readable columns, without overlapping statuses');
}
async function assertCollapsedNotes(page){
 const panel=visibleProgress(page);assert.equal(await panel.count(),1);
 assert(await panel.locator('.readinessHero').isVisible());
 assert.equal(await panel.locator('details[open]').count(),0);
 assert(await panel.locator('.changes > summary').isVisible());
 assert(await panel.locator('.milestonePanel > summary').isVisible());
 assert.equal(await panel.locator('.changeGroup').first().isVisible(),false);
 assert.equal(await panel.locator('.milestone').first().isVisible(),false);
}
async function setDisclosure(locator,open){
 if(await locator.evaluate(x=>x.open)!==open)await locator.locator(':scope > summary').click();
 assert.equal(await locator.evaluate(x=>x.open),open);
}
async function openAllNotes(page){
 const panel=visibleProgress(page);assert.equal(await panel.count(),1);
 await setDisclosure(panel.locator('.changes'),true);
 for(const group of await panel.locator('.changeGroup').all())await setDisclosure(group,true);
 for(const d of await panel.locator('.milestonePanel,.knownNotes,.historyCard').all())await setDisclosure(d,true);
 assert(await panel.locator('.changeGroup').first().isVisible());
 assert(await panel.locator('.milestone').first().isVisible());
}
async function closeAllNotes(page){
 const panel=visibleProgress(page);
 for(const group of await panel.locator('.changeGroup').all())await setDisclosure(group,false);
 for(const d of await panel.locator('.changes,.milestonePanel,.knownNotes,.historyCard').all())await setDisclosure(d,false);
 await assertCollapsedNotes(page);
}
const visibleProgress=page=>page.locator('#progressProductBody > section:visible');
async function selectProgress(page,id){
 await page.locator('#progress-family').selectOption(id==='md-launcher'?'hub':['ghost-signature','md-system-monitor','md-fynex'].includes(id)?'originals':'other');
 await page.locator('#progress-product').selectOption(id);
 assert.equal(await visibleProgress(page).getAttribute('data-product-id'),id);
 assert.equal(await visibleProgress(page).count(),1);
}

await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch({headless:true});const url='http://127.0.0.1:'+server.address().port;
 // Verify the actual published progress data, independently of the historical regression fixture.
 const actualManifest=JSON.parse(fs.readFileSync('docs/progress.json','utf8'));
 const actualGhost=actualManifest.products.find(p=>p.id==='ghost-signature');
 // Regression: historical and matched comparisons must have identical two-card grid geometry.
 for(const [engine,width] of [[webkit,320],[webkit,390],[webkit,430],[chromium,390],[chromium,1440]]){
  const comparisonBrowser=await engine.launch({headless:true});
  try{
   const page=await comparisonBrowser.newPage({viewport:{width,height:844}});
   await page.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   const comparisonManifest=structuredClone(actualManifest);
   comparisonManifest.products.find(p=>p.id==='ghost-signature').released.version='1.5.3';
   await page.route('**/progress.json',r=>r.fulfill({json:comparisonManifest}));
   await page.goto(url);await page.locator('#compare-product').waitFor();await page.locator('#compare-product').selectOption('ghost-signature');
   const a=page.locator('#compare-version-a'),b=page.locator('#compare-version-b');
   for(const light of [false,true]){
    if(light)await page.locator('#theme').click();
    for(const older of ['1.4.2','1.5.0','1.5.1','1.5.2']){
     for(const [from,to] of [[older,'1.5.3'],['1.5.3',older]]){
      await a.selectOption(from);await b.selectOption(to);
      await page.locator('.compareMetric').first().waitFor();
      const result=await page.locator('.compareMetric').evaluateAll(rows=>rows.map(row=>{
       const cards=[...row.querySelectorAll(':scope > .compareBarLine')];
       if(!cards.length)return {valid:row.children.length===2&&row.children[1].classList.contains('compareMissing')};
       if(cards.length!==2)return {valid:false};
       const [a,b]=cards.map(c=>c.getBoundingClientRect()),h=row.firstElementChild.getBoundingClientRect();
       return {valid:row.children.length===3&&Math.abs(a.y-b.y)<2&&Math.abs(a.width-b.width)<2&&a.right<=b.left+1&&a.top>=h.bottom-1&&row.scrollWidth<=row.clientWidth+1,label:row.firstElementChild.textContent};
      }));
      assert(result.length>0);
      assert(result.every(x=>x.valid),JSON.stringify({engine:engine.name(),width,light,from,to,result}));
      assert.match(await page.locator('.compareMetric').first().locator('.compareMetricHead').textContent(),/% (better|worse)|No measured change/);
     }
    }
   }
   await page.close();
  }finally{await comparisonBrowser.close();}
  console.log('PASS matched and historical comparison side-by-side geometry '+engine.name()+' '+width+'px in both themes');
 }

 if(actualGhost?.next?.version==='1.6.0'){
  const currentLanguages=JSON.parse(fs.readFileSync('docs/languages.json','utf8'));
  for(const [engine,viewport] of [[chromium,{width:1440,height:900}],[webkit,{width:390,height:844}]]){
   const liveBrowser=await engine.launch({headless:true});
   try{
    const page=await liveBrowser.newPage({viewport});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
    await page.route('**/progress.json',r=>r.fulfill({json:actualManifest}));
    await page.goto(url);
    await page.locator('#progress-product').waitFor();
    await selectProgress(page,'ghost-signature');
    const panel=visibleProgress(page);
    assert.equal(await panel.getAttribute('data-version'),'1.6.0');
    const src=fs.readFileSync('docs/app.js','utf8');
    const helpers=src.slice(src.indexOf('function milestoneWeights('),src.indexOf('function renderReadiness('));
    const {readinessPercent,featuresByMilestone,percentLabel}=new Function(helpers+';return {readinessPercent,featuresByMilestone,percentLabel};')();
    const rows=actualGhost.next.milestones;
    const groups=featuresByMilestone(actualGhost,rows);
    const expected=readinessPercent(rows.map(m=>({...m,features:groups.get(m.id)})),actualGhost.next.weights);
    assert(Number.isFinite(expected));
    assert.equal(await panel.locator('.percentValue').textContent(),percentLabel(expected));
    assert.equal(await panel.locator('.roadmapNode').count(),rows.length);
    await page.evaluate(()=>refreshLanguages());
    const card=panel.locator('.languageStats');
    assert((await card.locator('h4').textContent()).endsWith('v1.6.0'));
    const source=currentLanguages.sources?.['ghost-signature'];
    if(source?.version==='1.6.0'){
     const raw=currentLanguages.products['ghost-signature'];
     const total=Object.values(raw).reduce((a,b)=>a+b,0);
     await card.locator('.languageStatsBar').waitFor();
     const labels=await card.locator('.languageStatsItem').evaluateAll(items=>Object.fromEntries(items.map(row=>[row.querySelector('.languageStatsName').textContent,row.querySelector('.subtle').textContent])));
     assert.deepEqual(labels,Object.fromEntries(Object.entries(raw).map(([name,bytes])=>[name,(bytes/total*100).toFixed(1)+'%'])));
    }
    await assertResponsiveWorkspace(page);
    assert.deepEqual(errors,[]);
    await page.close();
   }finally{await liveBrowser.close();}
  }
  console.log('PASS actual native 1.6 snapshot, readiness and language panel in Chromium and WebKit');
 }
 const reportPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let reports=[],fail=true;await reportPage.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));await reportPage.route('https://md-report-intake.mohammeddabess359.workers.dev/api/v1/reports',async r=>{const data=r.request().postDataJSON();reports.push(data);return r.fulfill({status:fail?503:201,headers:{'Access-Control-Allow-Origin':'*'},json:fail?{error:'Unavailable'}:{id:data.requestId,status:'new',environment:'production'}});});await reportPage.goto(url);assert(await reportPage.locator('#websiteReportForm').isHidden());await reportPage.locator('#websiteReportOpen').click();await reportPage.locator('#websiteReportForm').waitFor();await reportPage.locator('#websiteReportTitle').fill('Synthetic website report');await reportPage.locator('#websiteReportDescription').fill('Synthetic production test only.');await reportPage.locator('#websiteReportSend').click();assert.equal(reports.length,0);await reportPage.locator('#websiteReportConsent').check();await reportPage.locator('#websiteReportSend').click();await reportPage.waitForFunction(()=>document.getElementById('websiteReportStatus').textContent.includes('not confirmed'));fail=false;await reportPage.locator('#websiteReportSend').click();await reportPage.waitForFunction(()=>document.getElementById('websiteReportStatus').textContent.startsWith('Report received.'));assert.equal(reports.length,2);assert.equal(reports[0].requestId,reports[1].requestId);assert.equal(reports[1].source,'website');assert.equal(await reportPage.locator('#websiteReportTitle').inputValue(),'');await reportPage.close();
 const desktopReport=await browser.newPage({viewport:{width:1440,height:900}});await desktopReport.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));await desktopReport.goto(url);assert(await desktopReport.locator('#websiteReportForm').isHidden());await desktopReport.locator('#websiteReportOpen').click();assert(await desktopReport.locator('#websiteReportForm').isVisible());await desktopReport.locator('#websiteReportOpen').click();assert(await desktopReport.locator('#websiteReportForm').isHidden());await desktopReport.close();
 const p=manifest.products.find(x=>x.id==='ghost-signature');
 const script=fs.readFileSync('docs/app.js','utf8'),pure=script.slice(script.indexOf('function milestoneWeights('),script.indexOf('function renderReadiness('));
 const {readinessPercent,featuresByMilestone,percentLabel}=new Function(pure+';return {readinessPercent,featuresByMilestone,percentLabel};')();
 const groups=featuresByMilestone(p,p.next.milestones),expected=readinessPercent(p.next.milestones.map(m=>({...m,features:groups.get(m.id)})),p.next.weights||manifest.methodology.weights);
 for(const viewport of [{width:1920,height:1080},{width:1440,height:900},{width:1280,height:900},{width:1024,height:768},{width:768,height:1024},{width:430,height:932},{width:390,height:844},{width:320,height:568}]){
  const page=await browser.newPage({viewport,isMobile:viewport.width<=430,hasTouch:viewport.width<=768});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://api.github.com/**',r=>r.fulfill({status:200,json:{tag_name:'v'+p.released.version,published_at:p.released.publishedAt,html_url:p.released.url,draft:false,prerelease:false,assets:[{name:'Ghost-Signature-'+p.released.version+'-x64-setup.exe',browser_download_url:p.released.download}]}}));await page.goto(url);await page.locator('.readinessHero:visible').waitFor();assert.equal(await page.locator('#progress-product').inputValue(),'md-launcher');await assertMDTheme(page,false);await assertCollapsedNotes(page);await assertResponsiveWorkspace(page);await openAllNotes(page);await assertReadableNotes(page);await closeAllNotes(page);assert.equal(await page.locator('.featureRoadmap').count(),0);const launchPanel=visibleProgress(page);await launchPanel.locator('.legendItem').filter({hasText:'Implementation'}).click();assert.match(await launchPanel.locator('.milestoneFeatures').textContent(),/Notification Center/);await launchPanel.locator('.legendItem').filter({hasText:'App library'}).click();assert.match(await launchPanel.locator('.milestoneFeatures').textContent(),/Offline Mode/);await selectProgress(page,'ghost-signature');await assertCollapsedNotes(page);await assertResponsiveWorkspace(page);
  // Language comparison uses only historical version records, never active progress.
  const languages=JSON.parse(fs.readFileSync('docs/languages.json','utf8'));
  const publishedChoices=comparisonCatalog.products.find(p=>p.id==='ghost-signature').versions.filter(v=>v.version.localeCompare(p.released.version,undefined,{numeric:true})<=0).map(v=>v.version);
  // Explicitly synthetic fixture for testing selection and arithmetic only.
  languages.archive={'ghost-signature':Object.fromEntries(publishedChoices.map((v,i)=>[v,{scope:'signed-preparation',languages:{Rust:100*(i+1),JavaScript:200}}])),'md-launcher':{'1.0.2':{scope:'publish-build',languages:{HTML:200,Rust:100}}}};
  await page.route('**/languages.json',r=>r.fulfill({json:languages}));
  await page.evaluate(()=>refreshLanguages());
  for(const id of ['ghost-signature','md-launcher']){
   await selectProgress(page,id);
   const liveStats=visibleProgress(page).locator('.languageStats');
   assert.equal(await liveStats.count(),1);
   const active=manifest.products.find(p=>p.id===id).next.version;
   assert((await liveStats.locator('h4').textContent()).endsWith('v'+active));
   const liveRaw=languages.products[id],liveSource=languages.sources[id];
   if(liveSource?.version===active&&liveSource.scope==='development-branch'){
    await liveStats.locator('.languageStatsBar').waitFor();
    const total=Object.values(liveRaw).reduce((a,b)=>a+b,0);
    const actual=await liveStats.locator('.languageStatsItem').evaluateAll(rows=>Object.fromEntries(rows.map(row=>[row.querySelector('.languageStatsName').textContent,row.querySelector('.subtle').textContent])));
    assert.deepEqual(actual,Object.fromEntries(Object.entries(liveRaw).map(([n,b])=>[n,(b/total*100).toFixed(1)+'%'])));
   }
   await page.locator('#compare-product').selectOption(id);
   const section=page.locator('.languageComparison');await section.waitFor();
   const cards=await section.locator('.languageStats').all();
   assert.equal(cards.length,id==='ghost-signature'?2:1);
   for(const card of cards){
    const v=await card.getAttribute('data-version'),raw=languages.archive[id][v].languages,total=Object.values(raw).reduce((a,b)=>a+b,0);
    const actual=await card.locator('.languageStatsItem').evaluateAll(rows=>Object.fromEntries(rows.map(row=>[row.querySelector('.languageStatsName').textContent,row.querySelector('.subtle').textContent])));
    assert.deepEqual(actual,Object.fromEntries(Object.entries(raw).map(([name,bytes])=>[name,(bytes/total*100).toFixed(1)+'%'])));
    assert(await card.evaluate(x=>x.scrollWidth<=x.clientWidth+1),'Language comparison must fit');
   }
  }
  await page.locator('#compare-product').selectOption('ghost-signature');
  await selectProgress(page,'ghost-signature');
  // Both product cards open the native dialog without hijacking download links.
  for(const id of ['md-launcher','ghost-signature']){
   const card=page.locator('.product[data-product-id="'+id+'"]'),dialog=page.locator('#product-details-dialog');
   await assertProductLogo(card.locator('.productLogo'),id);
   await card.locator('h3').click();await dialog.waitFor({state:'visible'});
   await assertProductLogo(dialog.locator('.productDialogLogo'),id);
   assert.equal(await dialog.locator('h2').textContent(),await card.locator('h3').textContent());
   assert.equal(await dialog.locator('.productDialogFact').count(),3);
   assert.equal(await dialog.locator('.productDialogQuickInfo > h3').textContent(),'QUICK INFO');
   assert.equal(await dialog.locator('.productDialogProgress').textContent(),'View Upcoming Version');
   assert(await dialog.locator('.productDialogQuickInfo + .productDialogNext').count()===1);
   assert.equal(await dialog.locator('a.btn.primary').getAttribute('href'),await card.locator('a.btn.primary').getAttribute('href'));
   assert(await dialog.evaluate(x=>{const r=x.getBoundingClientRect();return r.width<=innerWidth&&r.height<=innerHeight&&x.scrollWidth<=x.clientWidth+1}));
   await dialog.locator('.productDialogClose').click();await dialog.waitFor({state:'hidden'});
   await card.locator('.productDetailsButton').click();await dialog.waitFor({state:'visible'});
   await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
  }
  await page.locator('.product[data-product-id="ghost-signature"] .productDetailsButton').click();
  await page.locator('.productDialogProgress').click();
  assert.equal(await page.locator('#progress-product').inputValue(),'ghost-signature');
  assert.equal(await page.locator('#progress-product').evaluate(e=>getComputedStyle(e).borderTopWidth),'0px');
  assert.equal(await page.locator('#progress-product').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
  assert(await page.locator('.hero').evaluate(x=>x.scrollWidth<=x.clientWidth+1),'Hero must fit');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No studio layout overflow');
  assert.equal(await visibleProgress(page).locator('.percentValue').textContent(),percentLabel(expected));
  if(viewport.width<=860){for(const link of await page.locator('.top nav a').all()){assert((await link.boundingBox()).height>=44,'Mobile navigation touch target');}assert((await page.locator('#theme').boundingBox()).height>=44,'Theme touch target');assert.equal(await page.locator('#theme svg').count(),2);const track=await page.locator('.themeTrack').boundingBox();assert(track.width>track.height&&track.height===36,'Compact theme track');}
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No initial horizontal overflow');assert.equal(await visibleProgress(page).locator('progress.srProgress').evaluate(x=>x.value),expected);
  assert.equal(await visibleProgress(page).locator('.roadmapNode').count(),p.next.milestones.length);let threshold=0;const anchors=await visibleProgress(page).locator('.roadmapAnchor').all();for(let i=0;i<anchors.length;i++){threshold+=manifest.methodology.weights[p.next.milestones[i].id];assert(Math.abs(Number(await anchors[i].getAttribute('cx'))-(16+648*threshold/100))<.01);}assert.equal(await visibleProgress(page).locator('.node-complete').count(),p.next.milestones.filter(x=>x.status==='complete').length);
  const w=await visibleProgress(page).locator('.roadmapFill').getAttribute('width');if(expected>0)assert(Math.abs(Number(w)-648*expected/100)<.01);
  await page.locator('.comparisonCard').waitFor();const catalogProduct=comparisonCatalog.products.find(x=>x.id==='ghost-signature'),defaultVersions=catalogProduct.versions.filter(x=>x.version.localeCompare(p.released.version,undefined,{numeric:true})<=0).map(x=>x.version).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),defaultPair=catalogProduct.benchmarks.find(x=>x.from===defaultVersions.at(-2)&&x.to===defaultVersions.at(-1));assert(defaultPair);assert.equal(await page.locator('.compareMissing').count(),catalogProduct.metricDefinitions.filter(x=>!x.optional&&!defaultPair.metrics.some(y=>y.id===x.id)).length);assert.equal(await page.locator('.compareBar').count(),defaultPair.metrics.length*2);assert.equal(await page.locator('.compareVersion strong').first().textContent(),'v'+defaultVersions.at(-2));assert.equal(await page.locator('.compareVersion strong').last().textContent(),'v'+defaultVersions.at(-1));
  const a=page.locator('#compare-version-a'),b=page.locator('#compare-version-b');assert.equal(await a.locator('option').count(),defaultVersions.length);assert.equal(await b.locator('option').count(),defaultVersions.length);assert.equal(await page.locator('.featureCell .featureStatus[data-state=unknown]').count(),[await page.locator('#compare-version-a').inputValue(),await page.locator('#compare-version-b').inputValue()].reduce((sum,v)=>sum+catalogProduct.featureDefinitions.filter(f=>catalogProduct.versions.find(r=>r.version===v)?.features[f.id]?.state==='unknown').length,0));await a.selectOption('1.5.0');await b.selectOption('1.5.1');assert.equal(await page.locator('.featureCompareRow').count(),comparisonCatalog.products.find(x=>x.id==='ghost-signature').featureDefinitions.length);const more=page.locator('.featureDisclosure');assert.equal(await more.evaluate(x=>x.open),false);assert.equal(await page.locator('.featureCompareRow').first().isVisible(),false);const compactHeight=(await page.locator('.comparisonCard').boundingBox()).height;await more.locator('summary').click();assert.equal(await page.locator('.featureCompareRow').first().isVisible(),true);assert((await page.locator('.comparisonCard').boundingBox()).height>compactHeight+500);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No expanded comparison overflow');await more.locator('summary').click();assert.equal(await page.locator('.featureCompareRow').first().isVisible(),false);assert.match(await page.locator('.featureComparison').textContent(),/Filled rectangles and ellipses/);
  await a.selectOption('1.4.2');assert.equal(await page.locator('.compareVersion strong').first().textContent(),'v1.4.2');assert.match(await page.locator('.featureComparison').textContent(),/Image preparation tools inside Embed/);assert.match(await page.locator('.featureComparison').textContent(),/Verify & Reveal/);assert.match(await page.locator('.featureComparison').textContent(),/Legacy signature recovery/);assert.equal(await page.locator('.featureCell .featureStatus[data-state=unknown]').count(),[await page.locator('#compare-version-a').inputValue(),await page.locator('#compare-version-b').inputValue()].reduce((sum,v)=>sum+catalogProduct.featureDefinitions.filter(f=>catalogProduct.versions.find(r=>r.version===v)?.features[f.id]?.state==='unknown').length,0));await b.selectOption('1.5.0');assert.equal(await page.locator('.compareVersion strong').last().textContent(),'v1.5.0');
  await a.selectOption('1.5.1');assert.equal(await page.locator('.compareVersion strong').first().textContent(),'v1.5.1');assert.match(await page.locator('.featureComparison').textContent(),/Improved in v1.5.1/);
  await b.selectOption('1.5.1');assert.match(await page.locator('.comparisonBody').textContent(),/Choose two different versions/);await a.selectOption('1.5.0');
  assert.equal(await more.evaluate(x=>x.open),false);await page.locator('.comparisonCard').screenshot({path:'progress-comparison-'+viewport.width+'-dark.png'});await more.locator('summary').click();await page.locator('.comparisonCard').screenshot({path:'progress-comparison-expanded-'+viewport.width+'-dark.png'});await more.locator('summary').click();
  assert.equal(await visibleProgress(page).locator('.blockerItem').count(),p.next.blockers.length);assert.equal(await visibleProgress(page).locator('.changeGroup').count(),5);
  const notes=visibleProgress(page).locator('.changes');
  await openAllNotes(page);assert(await notes.locator('.changeItem').first().isVisible());await assertReadableNotes(page);await notes.screenshot({path:'progress-notes-'+viewport.width+'-dark.png'});await closeAllNotes(page);
  assert.equal(await a.locator('option[value="1.5.3"]').count(),0);await page.locator('#compare-product').selectOption('md-launcher');assert.match(await page.locator('.comparisonCard').textContent(),/v1\.0\.2/);assert.match(await page.locator('.comparisonCard').textContent(),/first published version/);assert.equal(await page.locator('.launcherPerfTrack').count(),11);assert.equal(await page.locator('progress.launcherPerfMeasured').count(),9);assert.equal(await page.locator('.launcherActiveReadiness').count(),0);assert.equal(await page.locator('progress.launcherPerfPending').count(),2);assert(await page.locator('progress.launcherPerfMeasured').evaluateAll(xs=>xs.every(x=>x.value>0&&x.max>=x.value&&x.getBoundingClientRect().height>=12)));assert(!/\d+(?:\.\d+)?\s*ms\b/.test(await page.locator('.launcherPerfContent').textContent()));assert.equal(await page.locator('.launcherPerfDisclosure').evaluate(x=>x.open),true);await page.locator('.launcherPerfDisclosure summary').click();assert.equal(await page.locator('.launcherPerfDisclosure').evaluate(x=>x.open),false);await page.locator('.launcherPerfDisclosure summary').click();await page.locator('.featureDisclosure summary').click();assert.match(await page.locator('.featureComparison').textContent(),/SHA-256/);await page.locator('#compare-product').selectOption('ghost-signature');
  await page.reload();await page.locator('.readinessHero:visible').waitFor();await page.locator('.featureDisclosure').waitFor();assert.equal(await page.locator('#progress-product').inputValue(),'md-launcher');await selectProgress(page,'ghost-signature');assert.equal(await page.locator('.featureDisclosure').evaluate(x=>x.open),false);await assertCollapsedNotes(page);await openAllNotes(page);

  await visibleProgress(page).locator('.legendItem').first().click();assert.equal(await visibleProgress(page).locator('.milestoneDetailHeading strong').textContent(),p.next.milestones[0].title);assert.equal(await visibleProgress(page).locator('.legendItem').first().getAttribute('aria-pressed'),'true');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');
  await visibleProgress(page).locator('.readinessHero').screenshot({path:'progress-'+viewport.width+'-dark.png'});
  await page.locator('#theme').click();assert(await page.locator('html').evaluate(x=>x.classList.contains('light')));await assertMDTheme(page,true);await visibleProgress(page).locator('.readinessHero').screenshot({path:'progress-'+viewport.width+'-light.png'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No light theme overflow');await assertResponsiveWorkspace(page);
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage();await page.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));await page.route('**/progress.json',r=>{const m=structuredClone(manifest);m.products.find(p=>p.id==='md-launcher').next.milestones.forEach(x=>{x.status='planned';for(const c of x.checks||[])c.status='planned';});m.products.find(p=>p.id==='md-launcher').next.status='planned';for(const rows of Object.values(m.products.find(p=>p.id==='md-launcher').next.changes))for(const feature of rows)feature.status='planned';return r.fulfill({json:m});});await page.goto(url);await visibleProgress(page).locator('.readinessHero').waitFor();assert.equal(await visibleProgress(page).locator('.percentValue').textContent(),'0.0%');assert.equal(await visibleProgress(page).locator('.roadmapFill').count(),0);assert.equal(await visibleProgress(page).locator('.node-complete').count(),0);assert.match(await page.locator('#releaseSource').textContent(),/synchronized|snapshot/);await page.close();
 // Simulate newly published releases not yet in the local comparison catalog.
 for(const touched of [false,true]){
  const q=await browser.newPage();let releaseResponse;const gate=new Promise(r=>releaseResponse=r);
  await q.route('https://api.github.com/**',async r=>{if(r.request().url().includes('releases/latest'))return r.fulfill({status:503,body:'Unavailable'});await gate;return r.fulfill({json:['1.5.3','1.5.2','1.5.1','1.5.0','1.4.2'].map(v=>({tag_name:'v'+v,draft:false,prerelease:false,published_at:'2026-12-08T00:00:00Z'})).concat([{tag_name:'v9.0.0',draft:true,published_at:'2026-12-08T00:00:00Z'},{tag_name:'v8.0.0',prerelease:true,published_at:'2026-12-08T00:00:00Z'}])});});
  await q.goto(url);const a=q.locator('#compare-version-a'),b=q.locator('#compare-version-b');await a.waitFor();
  if(touched){await a.selectOption('1.4.2');await b.selectOption('1.5.0');}
  releaseResponse();await a.locator('option[value="1.5.3"]').waitFor({state:'attached'});assert.equal(await a.inputValue(),touched?'1.4.2':'1.5.2');assert.equal(await b.inputValue(),touched?'1.5.0':'1.5.3');assert.equal(await a.locator('option').count(),5);assert.equal(await q.locator('.compareVersion strong').first().textContent(),'v'+(touched?'1.4.2':'1.5.2'));assert.equal(await q.locator('.compareVersion strong').last().textContent(),'v'+(touched?'1.5.0':'1.5.3'));await q.close();
 }
 for(const engine of [chromium,webkit]){
  const comparisonBrowser=await engine.launch({headless:true});
  try{
   const page=await comparisonBrowser.newPage({viewport:{width:390,height:844}});
   const nativeRelease=structuredClone(manifest),fixture=nativeRelease.products.find(p=>p.id==='ghost-signature');
   const releaseUrl='https://github.com/MedoDabess/Ghost-Signature-Releases/releases';
   fixture.released={version:'1.6.0',publishedAt:'2026-12-12',url:releaseUrl+'/tag/v1.6.0',download:releaseUrl+'/download/v1.6.0/Ghost-Signature-1.6.0-x64-setup.exe'};
   await page.route('**/progress.json',r=>r.fulfill({json:nativeRelease}));
   await page.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   await page.goto(url+'/#comparison');
   const a=page.locator('#compare-version-a'),b=page.locator('#compare-version-b');
   await a.waitFor();
   assert.equal(await a.inputValue(),'1.5.3');assert.equal(await b.inputValue(),'1.6.0');
   const nativeLanguages=page.locator('.languageComparison .languageStats[data-version="1.6.0"]');
   await nativeLanguages.locator('.languageStatsLegend').waitFor();
   assert.deepEqual(await nativeLanguages.locator('.languageStatsName').allTextContents(),['Rust']);
   assert.match(await page.locator('.languageComparison .languageChanges').textContent(),/HTML and JavaScript WebView/);
   await page.locator('.languageAdvantages > summary').click();
   assert.match(await page.locator('.languageAdvantages').textContent(),/NSIS still builds the Windows installer/);
   const startup=page.locator('.compareMetric').filter({hasText:'Windows app launch to first visible window (median)'});
   assert.deepEqual(await startup.locator('progress').evaluateAll(rows=>rows.map(x=>x.value)),[170.39,325.57]);
   assert.equal(await startup.locator('.compareLoss').count(),1);
   assert.equal(await page.locator('.measurementGroup').count(),2);
   await page.locator('.measurementGroup').last().locator('summary').click();
   assert.equal(await page.locator('.measurementGroup[open] .compareMetric:visible').count(),6);
   assert.match(await page.locator('.comparisonBody').textContent(),/Standalone measurement for v1.6.0/);
   await a.selectOption('1.6.0');await b.selectOption('1.5.3');
   assert.deepEqual(await startup.locator('progress').evaluateAll(rows=>rows.map(x=>x.value)),[325.57,170.39]);
   await a.selectOption('1.5.2');await b.selectOption('1.6.0');
   assert.deepEqual(await startup.locator('progress').evaluateAll(rows=>rows.map(x=>x.value)),[325.57]);
   assert.equal(await startup.locator('.compareGain,.compareLoss').count(),0);
  }finally{await comparisonBrowser.close();}
 }
 // Actual reloads land on What's next, even if a different hash was selected.
 for(const engine of [chromium,webkit]){
  const navBrowser=await engine.launch({headless:true});
  try{
   const q=await navBrowser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   await q.goto(url+'/#products');await visibleProgress(q).locator('.readinessHero').waitFor();
   assert.equal(new URL(q.url()).hash,'#products','First visit preserves explicit links');
   for(const target of ['products','comparison']){
    await q.locator('nav a[href="#'+target+'"]').click();
    await q.waitForFunction(t=>location.hash==='#'+t,target);
    await q.reload();await visibleProgress(q).locator('.readinessHero').waitFor();
    await q.waitForFunction(()=>location.hash==='#progress'&&Math.abs(document.querySelector('#progress').getBoundingClientRect().top-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)-(parseFloat(getComputedStyle(document.querySelector('#progress')).scrollMarginTop)||0))<=25);
   }
   await q.locator('nav a[href="#products"]').click();
   await q.waitForFunction(()=>location.hash==='#products'&&Math.abs(document.querySelector('#products').getBoundingClientRect().top-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)-(parseFloat(getComputedStyle(document.querySelector('#products')).scrollMarginTop)||0))<=25);
   await q.evaluate(()=>refreshLiveProgress());
   assert.equal(new URL(q.url()).hash,'#products','Background refresh must not change navigation');
   await q.waitForFunction(()=>Math.abs(document.querySelector('#products').getBoundingClientRect().top-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)-(parseFloat(getComputedStyle(document.querySelector('#products')).scrollMarginTop)||0))<=25);
   await q.close();
  }finally{await navBrowser.close();}
 }
 console.log('PASS refresh opens development section and manual navigation remains available');
 // Refresh both products while preserving the chosen dashboard, including a hidden product.
 const live=await browser.newPage();let snapshot=structuredClone(manifest);await live.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));await live.route('**/progress.json',r=>r.fulfill({json:snapshot}));await live.goto(url);await live.locator('.featureDisclosure').waitFor();
 await selectProgress(live,'ghost-signature');await assertCollapsedNotes(live);await setDisclosure(visibleProgress(live).locator('.changes'),true);await setDisclosure(visibleProgress(live).locator('.changeGroup').first(),true);const initial=await visibleProgress(live).locator('.percentValue').textContent();
 const launcher=snapshot.products.find(p=>p.id==='md-launcher');launcher.next.milestones.forEach(x=>{x.status='complete';for(const c of x.checks||[])c.status='complete';});for(const rows of Object.values(launcher.next.changes))for(const feature of rows)feature.status='complete';
 const refreshURL=live.url();await live.locator('#progress-refresh').click();await live.waitForFunction(()=>!document.getElementById('progress-refresh').disabled);assert.equal(live.url(),refreshURL);assert.equal(await live.locator('#progress-refresh').getAttribute('aria-busy'),'false');assert.match(await live.locator('#progress-refresh-status').textContent(),/refreshed|incomplete/);assert.equal(await live.locator('#progress-product').inputValue(),'ghost-signature');assert.equal(await visibleProgress(live).locator('.percentValue').textContent(),initial);assert.equal(await visibleProgress(live).locator('.changes').evaluate(x=>x.open),true);assert.equal(await visibleProgress(live).locator('.changeGroup').first().evaluate(x=>x.open),true);assert.equal(await visibleProgress(live).locator('.milestonePanel').evaluate(x=>x.open),false);
 await selectProgress(live,'md-launcher');assert.equal(await visibleProgress(live).locator('.percentValue').textContent(),'100.0%');await assertCollapsedNotes(live);await openAllNotes(live);await closeAllNotes(live);
 const ghost=snapshot.products.find(p=>p.id==='ghost-signature');ghost.next.milestones.forEach(x=>{x.status='planned';for(const c of x.checks||[])c.status='planned';});for(const rows of Object.values(ghost.next.changes))for(const feature of rows)feature.status='planned';
 await live.evaluate(()=>refreshLiveProgress());assert.equal(await live.locator('#progress-product').inputValue(),'md-launcher');await selectProgress(live,'ghost-signature');assert.equal(await visibleProgress(live).locator('.percentValue').textContent(),'0.0%');assert.equal(await visibleProgress(live).locator('.changes').evaluate(x=>x.open),true);await openAllNotes(live);await closeAllNotes(live);assert.equal(await live.locator('.product').count(),manifest.products.length);assert.match(await live.locator('#liveStatus').textContent(),/last checked/);await live.close();

 // Safari-family engine coverage, with nonempty rows in every release-note group.
 const safari=await webkit.launch({headless:true});
 try{
  for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]){
   const q=await safari.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:3});
   const fixture=structuredClone(manifest);
   for(const key of ['added','changed','fixed','removed','compatibility'])fixture.products.find(p=>p.id==='md-launcher').next.changes[key]=[{title:key+' · Lazy local font discovery and compatibility review',milestone:'foundation',weight:1,detail:'Load Windows font families when the text or layers tool is first used. Confirm the layout uses the entire available width, even with a long detailed description.',status:'testing'}];
   await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   await q.route('**/progress.json',r=>r.fulfill({json:fixture}));
   await q.goto(url);await visibleProgress(q).locator('.readinessHero').waitFor();await assertCollapsedNotes(q);await openAllNotes(q);
   assert.equal(await q.locator('.changeItem:visible').count(),5);await assertReadableNotes(q);
   await visibleProgress(q).locator('.changes').screenshot({path:'progress-notes-webkit-'+viewport.width+'-dark.png'});
   await q.locator('#theme').click();await assertReadableNotes(q);
   await visibleProgress(q).locator('.changes').screenshot({path:'progress-notes-webkit-'+viewport.width+'-light.png'});await closeAllNotes(q);await selectProgress(q,'ghost-signature');await assertCollapsedNotes(q);await openAllNotes(q);await assertReadableNotes(q);await closeAllNotes(q);
   // Real published language snapshots, actual touch events and mobile comparison layout.
   const actualLanguages=JSON.parse(fs.readFileSync('docs/languages.json','utf8'));
   await q.evaluate(()=>refreshLanguages());
   await q.locator('#compare-product').waitFor();
   async function verifyLanguageCard(card,raw){
    await card.locator('.languageStatsBar').waitFor();
    const total=Object.values(raw).reduce((a,b)=>a+b,0);
    const shown=await card.locator('.languageStatsItem').evaluateAll(rows=>Object.fromEntries(rows.map(row=>[row.querySelector('.languageStatsName').textContent,row.querySelector('.subtle').textContent])));
    assert.deepEqual(shown,Object.fromEntries(Object.entries(raw).map(([n,b])=>[n,(b/total*100).toFixed(1)+'%'])));
    assert(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Language card must fit on mobile WebKit');
   }
   for(const id of ['md-launcher','ghost-signature']){
    await selectProgress(q,id);
    const panel=visibleProgress(q),nodes=panel.locator('.roadmapTouchButton');
    for(const node of await nodes.all()){
     const size=await node.boundingBox();
     assert(size.width>=44&&size.height>=44,'Milestone touch target should be at least 44 CSS pixels');
     await node.tap();
     assert.equal(await node.getAttribute('aria-pressed'),'true');
     assert.equal(await panel.locator('.roadmapNode.isSelected').getAttribute('data-milestone'),await node.getAttribute('data-milestone'));
     assert.equal(await panel.locator('.roadmapCurrentTitle').textContent(),await panel.locator('.milestoneDetailHeading strong').textContent());
    }
    const liveCard=panel.locator('.languageStats');
    const source=actualLanguages.sources?.[id],active=await panel.getAttribute('data-version');
    if(source?.version===active&&source.scope==='development-branch')await verifyLanguageCard(liveCard,actualLanguages.products[id]);
    await q.locator('#compare-product').selectOption(id);
    const comparison=q.locator('.languageComparison');
    await comparison.waitFor();
    async function verifySelectedHistorical(){
     for(const card of await comparison.locator('.languageStats').all()){
      const v=await card.getAttribute('data-version'),raw=actualLanguages.archive?.[id]?.[v]?.languages;
      if(raw)await verifyLanguageCard(card,raw);
      else assert.match(await card.textContent(),/Verified historical language statistics are not available yet/);
     }
     assert(await comparison.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Historical comparison must fit on mobile WebKit');
     assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No whole-page horizontal overflow');
    }
    await verifySelectedHistorical();
    if(id==='ghost-signature'){
     const a=q.locator('#compare-version-a'),b=q.locator('#compare-version-b');
     const choices=await a.locator('option').evaluateAll(es=>es.map(e=>e.value));
     for(const v of choices){if(v===await b.inputValue())continue;await a.selectOption(v);await verifySelectedHistorical();}
    }
    const details=comparison.locator('.languageAdvantages');
    if(await details.count()){
     await details.locator('summary').tap();assert(await details.evaluate(e=>e.open));
     assert(await details.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Expanded language strengths must fit');
     await details.locator('summary').tap();
    }
    await q.locator('#theme').tap();await verifySelectedHistorical();
    await q.locator('#theme').tap();await verifySelectedHistorical();
   }
   console.log('PASS WebKit real language snapshots and milestone touch at '+viewport.width+'px');
   await q.close();
  }
 }finally{await safari.close();}
 console.log('PASS WebKit mobile expanded release notes, readable text, non-overlapping status labels and both themes');

 // Public Arabic feature is temporarily hidden, even for a previously saved Arabic preference.
 for(const engine of [chromium,webkit]){
  const publicBrowser=await engine.launch({headless:true});
  try{for(const width of [390,1280]){
   const q=await publicBrowser.newPage({viewport:{width,height:844}});
   await q.addInitScript(()=>localStorage.setItem('md-studio-language','ar'));
   await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   await q.goto(url);await visibleProgress(q).locator('.readinessHero').waitFor();
   assert.equal(await q.locator('#language').count(),1);
   assert.equal(await q.locator('#language').isVisible(),false);
   assert.equal(await q.locator('html').getAttribute('lang'),'en');
   assert.equal(await q.locator('html').getAttribute('dir'),'ltr');
   assert.equal(await q.locator('.product h3').first().textContent(),'MD Launcher');
   await q.locator('#theme').click();assert(await q.locator('html').evaluate(e=>e.classList.contains('light')));
   await q.reload();await visibleProgress(q).locator('.readinessHero').waitFor();
   assert.equal(await q.locator('#language').isVisible(),false);
   assert.equal(await q.locator('html').getAttribute('lang'),'en');
   await q.close();
  }}finally{await publicBrowser.close();}
 }
 console.log('PASS public Arabic disabled, stale preference ignored, theme remains functional');
 // Exercise the retained Arabic implementation only in isolated test pages.

 for(const engine of [chromium,webkit]){
  const arBrowser=await engine.launch({headless:true});
  try{for(const width of [390,1280]){
   const q=await arBrowser.newPage({viewport:{width,height:844}});
   await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   await q.route('**/locale.js?*',r=>r.fulfill({contentType:'application/javascript',body:fs.readFileSync('docs/locale.js','utf8').replace('const ARABIC_PUBLIC_ENABLED = false;','const ARABIC_PUBLIC_ENABLED = true;')}));
   await q.goto(url);await visibleProgress(q).locator('.readinessHero').waitFor();
   await q.locator('#language').click();await q.locator('html[lang="ar"]').waitFor();await visibleProgress(q).locator('.readinessHero').waitFor();await q.locator('.comparisonCard').waitFor();
   assert.equal(await q.locator('html').getAttribute('lang'),'ar');assert.equal(await q.locator('html').getAttribute('dir'),'rtl');
   assert.equal(await q.locator('.product[data-product-id=ghost-signature] h3').textContent(),'التوقيع الشبح');await selectProgress(q,'ghost-signature');
   assert.equal(await q.locator('nav a').first().textContent(),'البرامج');
   await openAllNotes(q);await q.locator('.featureDisclosure > summary').click();
   assert(await q.locator('.featureCell').count()>0);
   assert(await visibleProgress(q).locator('.percentValue').isVisible(),'Retained Arabic layout displays progress; untranslated dynamic text is explicitly marked while public Arabic is disabled');
   await assertReadableNotes(q);
   // Capture the tested feature area without exceeding browser bitmap limits on long expanded pages.
   await q.locator('.featureDisclosure > summary').scrollIntoViewIfNeeded();
   assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Arabic page must not overflow horizontally');
   await q.screenshot({path:'progress-arabic-'+engine.name()+'-'+width+'-dark.png',fullPage:false,scale:'css'});
   await q.locator('#theme').click();await assertReadableNotes(q);
   await q.reload();await visibleProgress(q).locator('.readinessHero').waitFor();assert.equal(await q.locator('html').getAttribute('lang'),'ar');
   assert(await q.locator('html').evaluate(e=>e.classList.contains('light')));
   await q.locator('#language').click();await q.locator('html[lang="en"]').waitFor();await visibleProgress(q).locator('.readinessHero').waitFor();await q.close();
  }}finally{await arBrowser.close();}
 }
 console.log('PASS English/Arabic switch, persistence, RTL layout, dynamic data and both browser engines');
 const rollover=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let published=false,draft=true;let pendingSnapshot=structuredClone(manifest);
 await rollover.route('**/progress.json',r=>r.fulfill({json:pendingSnapshot}));
 await rollover.route('https://api.github.com/**',r=>{if(!published||!r.request().url().includes('/Ghost-Signature-Releases/'))return r.fulfill({status:503,body:'Unavailable'});const v='1.5.3',base='https://github.com/MedoDabess/Ghost-Signature-Releases';return r.fulfill({json:{tag_name:'v'+v,published_at:'2026-12-08T12:00:00Z',html_url:base+'/releases/tag/v'+v,draft,prerelease:false,assets:['Ghost-Signature-'+v+'-x64-setup.exe','Ghost-Signature-'+v+'-x64-setup.exe.sig','latest.json','SHA256SUMS.txt'].map(name=>({name,browser_download_url:base+'/releases/download/v'+v+'/'+name}))}});});
 await rollover.goto(url);await rollover.locator('#progress-product').waitFor();await selectProgress(rollover,'ghost-signature');assert.equal(await visibleProgress(rollover).getAttribute('data-version'),'1.5.3');
 published=true;await rollover.evaluate(()=>refreshLiveProgress());assert.equal(await visibleProgress(rollover).getAttribute('data-version'),'1.5.3');
 draft=false;await rollover.evaluate(()=>refreshLiveProgress());assert.equal(await visibleProgress(rollover).getAttribute('data-version'),'1.5.3');assert.equal(await visibleProgress(rollover).locator('.percentValue').textContent(),'100.0%');assert.equal(await visibleProgress(rollover).locator('.emptyCycleBar').count(),0);assert.equal(await visibleProgress(rollover).locator('.milestone,.changeItem,.blockerItem,.roadmapNode').count(),0);assert.equal(await visibleProgress(rollover).locator('.historyCard').count(),1);
 const future=pendingSnapshot.products.find(x=>x.id==='ghost-signature');future.next={...future.next,version:'1.5.4',title:'Future reviewed scope'};await rollover.evaluate(()=>refreshLiveProgress());assert.match(await visibleProgress(rollover).textContent(),/Future reviewed scope/);assert.equal(await visibleProgress(rollover).locator('.emptyCycleBar').count(),0);await rollover.close();console.log('PASS publication-only empty rollover');

 async function dismissLegalNotice(q){const notice=q.locator('.mdLegalNotice');if(await notice.isVisible())await notice.getByRole('button',{name:'Got it'}).click();}
 async function clickMainNav(q,href){const toggle=q.locator('#site-menu-toggle');if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')==='false')await toggle.click();await q.locator('header.top nav a[href="'+href+'"]').click();}
 // Real static pages: serve below a subpath like GitHub Pages, verify route isolation and navigation.
 for(const engine of [chromium,webkit]){
  const routeBrowser=await engine.launch({headless:true});
  try{for(const width of [390,1440]){
   const q=await routeBrowser.newPage({viewport:{width,height:844}}),errors=[],requests=[];q.on('pageerror',e=>errors.push(e.message));q.on('request',r=>requests.push(r.url()));await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));
   const base=url+'/site/';await q.goto(base);await q.locator('#productList .product').first().waitFor();await dismissLegalNotice(q);assert.equal(await q.locator('#progress,#comparison,#resources,#about').count(),0);assert(!requests.some(u=>/comparisons\.json|languages\.json/.test(u)));assert.equal(await q.locator('nav [aria-current=page]').textContent(),'Home');assert.equal(await q.locator('#site-search-open').count(),1);await q.locator('#site-search-open').click();await q.locator('#site-search-input').fill('Ghost Signature');await q.locator('.siteSearchResult').filter({hasText:'MGhost Signature'}).first().waitFor();await q.keyboard.press('Escape');await q.locator('#site-search-dialog').waitFor({state:'hidden'});await q.waitForFunction(()=>document.activeElement?.id==='site-search-open');assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await q.locator('#connectAbout').click();assert(await q.locator('#product-details-dialog').isVisible());await q.locator('.productDialogClose').click();
   await q.locator('#theme').click();await q.locator('.product[data-product-id=ghost-signature] .productDetailsButton').click();await q.locator('.productDialogProgress').click();await q.waitForURL('**/development/?product=ghost-signature');await visibleProgress(q).waitFor();assert.equal(await q.locator('#progress-product').inputValue(),'ghost-signature');assert.equal(await q.locator('#products,#comparison,#about').count(),0);assert(await q.locator('html').evaluate(e=>e.classList.contains('light')));
   await q.reload();await visibleProgress(q).waitFor();assert.equal(await q.locator('#progress-product').inputValue(),'ghost-signature');assert(q.url().includes('/development/'));
   await q.locator('.sectionNav a[href="../comparison/"]').click();await q.locator('#comparisonList .comparisonCard').first().waitFor();assert.equal(await q.locator('#products,#progress,#about').count(),0);assert.equal(await q.locator('#performanceCenter,[data-dev-tab=performance]').count(),0);assert(await q.locator('#comparisonList').isVisible());assert.equal(await q.locator('.top nav a').count(),6);
   await clickMainNav(q,'../resources/');await q.locator('#resourceList .resourceProduct').first().waitFor();assert.equal(await q.locator('#products,#progress,#comparison').count(),0);assert.equal(await q.locator('#resourceList .resourceProduct').count(),manifest.products.length);const launcherResource=q.locator('.resourceProduct[data-product-id=md-launcher]');await launcherResource.locator(':scope > summary.resourceProductSummary').click();assert(await launcherResource.locator('a[href*="MD-Launcher-Releases"]').first().isVisible());const detail=launcherResource.locator('.resourceEntryInfo').first();assert.equal(await detail.evaluate(e=>e.open),false);await detail.locator('summary').click();assert.equal(await detail.evaluate(e=>e.open),true);await detail.locator('summary').click();await q.locator('#resource-search').fill('Ghost');assert(await q.locator('.resourceProduct[data-product-id=ghost-signature]').count());await q.locator('#resource-search').fill('');await q.locator('#resource-family').selectOption('creative');assert.equal(await q.locator('.resourceProduct').count(),5);await q.locator('#resource-family').selectOption('all');await q.locator('[data-category=downloads]').click();assert.equal(await q.locator('.resourceProduct[data-product-id=md-launcher] .resourceEntry').count(),1);await q.locator('[data-category=all]').click();assert.equal(await q.locator('#resourceSafety .trustTopic').count(),5);assert.equal(await q.locator('#publicReleaseNews .publicReleaseRow').count(),manifest.products.filter(p=>p.released).length);await q.goto(base+'resources/?product=md-launcher');await q.locator('.resourceProduct[data-product-id=md-launcher]').waitFor();assert.equal(await q.locator('#resource-search').inputValue(),'MD Launcher');assert(await q.locator('.resourceProduct[data-product-id=md-launcher]').evaluate(e=>e.open));assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await q.locator('#formatCompatibility').count(),1);await clickMainNav(q,'../pulse/');await q.locator('#pulseStories').waitFor();assert.equal(await q.locator('.pulseStory:visible').count(),6);assert(await q.locator('#featureRequests').isHidden());assert(await q.locator('#insiderNews').isVisible());assert.equal(await q.locator('#communityBoard').count(),1);let mockVotes=0;await q.route('https://md-community.mohammeddabess359.workers.dev/**',async r=>{const headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'Content-Type'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers});if(r.request().method()==='GET')return r.fulfill({headers,json:{ideas:[{id:'mock-idea',product:'ecosystem',title:'Mock community idea',body:'Fixture only, no production data.',source:'community',votes:mockVotes}]}});mockVotes++;return r.fulfill({headers,json:{status:'voted',votes:mockVotes}});});await q.route('https://challenges.cloudflare.com/turnstile/v0/api.js*',r=>r.fulfill({contentType:'application/javascript',body:'window.turnstile={render:(el,o)=>{o.callback("mock-token");return 1},remove:()=>{},reset:()=>{}};'}));await q.locator('[data-pulse-view=ideas]').click();assert(await q.locator('#pulseJournal').isHidden());await q.locator('.communityIdea').waitFor();assert.match(await q.locator('.communityIdea').textContent(),/Mock community idea/);await q.locator('.communityVote').click();await q.locator('.communityDialog button').last().click();await q.waitForFunction(()=>document.getElementById('communityStatus').textContent==='Vote recorded.');assert(await q.locator('.communityVote').isDisabled());assert.match(await q.locator('.communityVote').textContent(),/Voted · 1/);assert.equal(await q.locator('.communityStage').textContent(),'Proposed');await q.locator('#communityFilter').selectOption('md-launcher');assert.equal(await q.locator('.communityIdea').count(),0);await q.locator('#communityFilter').selectOption('all');assert.equal(await q.locator('.communityIdea').count(),1);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await clickMainNav(q,'../insider/');await q.locator('.insiderHero').waitFor();assert.equal(await q.locator('#communityBoard').count(),0);assert.match(await q.locator('.insiderState').textContent(),/Enrollment not open/);await q.locator('.insiderPrimary').click();await q.locator('.insiderPanel details summary').first().click();assert(await q.locator('.insiderPanel details').first().evaluate(e=>e.open));requests.length=0;await clickMainNav(q,'../about/');await q.locator('.standardIcon-reliability svg').waitFor();await q.locator('#mdCenterPreview').waitFor();assert.equal(await q.locator('#mdCenterPreview .centerStep').count(),3);await q.locator('[data-scenario=office]').click();assert.equal(await q.locator('[data-scenario=office]').getAttribute('aria-pressed'),'true');assert.match(await q.locator('.centerSteps').textContent(),/MD Sheets/);assert.match(await q.locator('.centerPreviewNotice').textContent(),/No files are sent/);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(await q.locator('.standardIcon').count(),6);assert.equal(await q.locator('#products,#progress,#comparison,#resources').count(),0);assert(!requests.some(u=>/progress\.json|comparisons\.json|languages\.json/.test(u)));assert.equal(await q.locator('#connectCompatibility').count(),1);assert.equal(await q.locator('#systemStatus').count(),1);assert.equal(await q.locator('#trustSecurity').count(),1);assert.match(await q.locator('#websiteDataState').textContent(),/Not checked/);await q.locator('#checkPublicData').click();await q.waitForFunction(()=>document.getElementById('websiteDataState').textContent.includes('Snapshot reachable'));assert(await q.locator('#websiteReportOpen').isVisible());await q.locator('#websiteReportOpen').click();assert(await q.locator('#websiteReportForm').isVisible());await q.locator('#websiteReportOpen').click();
   await q.locator('.trustFoot a[href="../comparison/"]').click();await q.locator('#comparisonList .comparisonCard').first().waitFor();await q.goBack();await q.locator('#aboutCards .aboutCard').first().waitFor();assert(q.url().includes('/about/'));
   await q.goto(base+'#progress');await q.waitForURL('**/development/');await visibleProgress(q).waitFor();assert.equal(await q.locator('nav [aria-current=page]').textContent(),'Development');assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await q.close();
  }}finally{await routeBrowser.close();}
 }

// Ecosystem-only preview: Orbit center, moving planets, palette, and floating return.
{
 const q=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
 const errors=[];q.on('pageerror',e=>errors.push(e.message));
 await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Offline fixture'}));
 await q.goto(url+'/site/');await q.locator('#productList .product').first().waitFor();await dismissLegalNotice(q);
 assert.equal(await q.locator('.mdEcoPlanet').count(),15);
 assert.equal(await q.locator('.mdEcoPlanet[data-eco-product=md-launcher]').count(),0);
 assert.equal(await q.locator('[data-eco-center=md-launcher] img').getAttribute('src'),'/site/icons/final-md-orbit-256.webp');
 assert.equal(await q.locator('#md-mission,#md-experience,#md-performance-lab').count(),0);
 assert.equal(await q.locator('.mdEcoRing').count(),3);
 assert.equal(await q.locator('.mdEcoCarrier').count(),2);
 assert(await q.locator('.mdEcoMotion').isHidden());
 const readBrand=()=>q.evaluate(()=>({header:getComputedStyle(document.querySelector('header .mdBlueStart')).stopColor,body:getComputedStyle(document.body).backgroundColor,theme:document.documentElement.dataset.mdProductTheme}));
 const initial=await readBrand();
 await q.locator('[data-eco-product="ghost-signature"]').click();
 const purple=await readBrand();assert.equal(purple.theme,'ghost-signature');assert.notEqual(purple.body,initial.body);assert.notEqual(purple.header,initial.header);
 assert.equal(await q.locator('#productList [data-eco-selected=true]').getAttribute('data-product-id'),'ghost-signature');
 await q.locator('.mdEcoQuickReturn').waitFor({state:'visible'});await q.locator('.mdEcoQuickReturn').click();assert(await q.locator('.mdEcoQuickReturn').isHidden());
 await q.locator('[data-eco-center=md-launcher]').click();assert.equal((await readBrand()).theme,'md-launcher');
 await q.locator('.mdEcoQuickReturn').waitFor({state:'visible'});await q.locator('.mdEcoQuickReturn').click();
 await q.locator('#theme').click();const light=await readBrand();assert.notEqual(light.body,purple.body);
 await q.locator('.mdEcoReset').click();assert.equal((await readBrand()).theme,undefined);
 assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(errors,[]);await q.close();console.log('PASS Orbit center, ecosystem palette, reduced motion and quick return');
}
// Shared footer: support link stays intact, accessible arrow, mobile layout.
{
 const q=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
 await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Offline fixture'}));
 for(const route of ['','development/','about/']){
  await q.goto(url+'/site/'+route);const foot=q.locator('footer .mdFooterShell');await foot.waitFor();
  assert.deepEqual(await q.locator('footer .mdLegalLinks a').allTextContents(),['Terms of Use','Privacy Policy','Software License','Cookie Policy','Legal Center']);
  if(route===''){await q.locator('.mdLegalNotice').waitFor();await dismissLegalNotice(q);await q.reload();await foot.waitFor();assert.equal(await q.locator('.mdLegalNotice').count(),0,'Notice stays dismissed after reload');}else assert.equal(await q.locator('.mdLegalNotice').count(),0);
  assert.equal(await foot.locator('.footerReport').count(),1);
  assert.match(await foot.locator('.footerReport').getAttribute('href'),/#reportSystem$/);
  assert.equal(await foot.locator('.siteBackTop').getAttribute('aria-label'),'Back to top');
  assert.equal(await foot.locator('.siteBackTop').textContent(),'');
  assert.equal(await foot.locator('.siteBackTop svg').count(),1);
  await foot.scrollIntoViewIfNeeded();await foot.locator('.siteBackTop').click();
  await q.waitForFunction(()=>scrollY<=1);
  assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 for(const route of ['legal/','legal/terms-of-use/','legal/privacy-policy/','legal/software-license/','legal/cookie-policy/']){await q.goto(url+'/site/'+route);await q.locator('.mdLegalArticle').waitFor();assert(await q.locator('.mdLegalArticle h2').count()>5);assert.equal(await q.locator('.mdLegalNotice').count(),0);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 await q.close();console.log('PASS organized shared footer, legal pages, persisted notice and accessible back-to-top arrow');
}
// Tooltip and palette transition: hover/focus only; no interception of product taps.
{
 const q=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Offline fixture'}));
 await q.goto(url+'/site/');await q.locator('#productList .product').first().waitFor();await dismissLegalNotice(q);
 await q.locator('#md-ecosystem').scrollIntoViewIfNeeded();await q.locator('.mdEcoMotion').click();
 const b=q.locator('[data-eco-product="ghost-signature"]');await b.hover();
 const tip=q.locator('#md-eco-tooltip');await tip.waitFor({state:'visible'});
 assert.equal(await tip.locator('strong').textContent(),'MGhost Signature');
 assert.match(await tip.locator('.mdEcoTipState').textContent(),/Released/);
 assert.equal(await tip.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 await q.keyboard.press('Escape');assert(await tip.isHidden());
 const before=await q.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--mdTweenAccent').trim());
 await b.click();await q.waitForTimeout(400);
 const after=await q.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--mdTweenAccent').trim());
 assert.notEqual(before,after);assert.equal(await q.locator('html').getAttribute('data-md-product-theme'),'ghost-signature');await q.close();
 console.log('PASS orbital tooltip and palette transition');
}
// Regression: genuine one-tap activation while moving, and no rotating-box viewport overflow.
for(const engine of [chromium,webkit]){
 const mobile=await engine.launch({headless:true});
 try{for(const width of [320,390,430]){
  const q=await mobile.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Offline fixture'}));
  await q.goto(url+'/site/');await q.locator('#productList .product').first().waitFor();await dismissLegalNotice(q);
  await q.locator('#md-ecosystem').scrollIntoViewIfNeeded();
  for(const id of ['ghost-signature','md-video-studio','md-finance','md-launcher']){
   const b=q.locator(id==='md-launcher'?'[data-eco-center=md-launcher]':'[data-eco-product="'+id+'"]');
   await q.waitForTimeout(180);
   const bounds=await b.boundingBox();assert(bounds&&bounds.width>=43);
   const dims=await q.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,inner:innerWidth}));
   assert(dims.scroll<=dims.client+1&&dims.inner===width,engine.name()+' mobile '+width+' '+JSON.stringify(dims));
   await q.touchscreen.tap(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
   await q.waitForFunction(id=>document.documentElement.dataset.mdProductTheme===id,id,{timeout:2000});
   await q.locator('.mdEcoQuickReturn').waitFor({state:'visible'});await q.locator('.mdEcoQuickReturn').click();await q.locator('#md-ecosystem').scrollIntoViewIfNeeded();
  }
  await q.close();console.log('PASS single tap and viewport '+engine.name()+' '+width);
 }}finally{await mobile.close();}
}
// Independent responsive smoke matrix: real engines, mocked external services.
for(const engine of [chromium,webkit,firefox]){
 const b=await engine.launch({headless:true});
 try{
  for(const [width,height] of [[320,640],[430,932],[768,1024],[1024,768],[1440,900],[2560,1440],[844,390]]){
   const q=await b.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<=844});const errors=[];q.on('pageerror',e=>errors.push(e.message));await q.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Offline fixture'}));
   for(const light of [false,true]){
    for(const [route,selector] of [['','#productList .product'],['development/','#progress-product'],['comparison/','#comparisonList .comparisonCard'],['resources/','#resourceList .resourceProduct'],['pulse/','#pulseStories'],['insider/','.insiderHero'],['about/','#mdCenterPreview']]){
     await q.goto(url+'/site/'+route);await q.locator(selector).first().waitFor();await dismissLegalNotice(q);
     await q.locator('#site-menu-toggle').waitFor({state:'attached'});
     if(await q.locator('html').evaluate(e=>e.classList.contains('light'))!==light)await q.locator('#theme').click();assert.equal(await q.locator('html').evaluate(e=>e.classList.contains('light')),light);
     const fits=()=>q.evaluate(()=>({doc:document.documentElement.scrollWidth,w:innerWidth,header:document.querySelector('header.top').scrollWidth,client:document.querySelector('header.top').clientWidth}));
     let dims=await fits();assert(dims.doc<=dims.w+1&&dims.header<=dims.client+1,engine.name()+' '+width+' '+route+' '+JSON.stringify(dims));
     const toggle=q.locator('#site-menu-toggle');if(width<=1100){assert(await toggle.isVisible());await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');assert.equal(await q.locator('header.top nav a:visible').count(),6);dims=await fits();assert(dims.doc<=dims.w+1&&dims.header<=dims.client+1);await q.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');}else{assert(await toggle.isHidden());assert.equal(await q.locator('header.top nav a:visible').count(),6);}
    }
   }
   assert.deepEqual(errors,[]);await q.close();console.log('PASS responsive matrix '+engine.name()+' '+width+'x'+height+' both themes');
  }
 }finally{await b.close();}
}

 console.log('PASS actual multipage routes, subpath assets, legacy anchors, cross-page product links and page-specific requests');
 console.log('PASS newest published default, asynchronous release list and preservation of manual choice');
 console.log('PASS responsive gradient roadmap, selectable milestones, light/dark modes, current progress, zero-progress and release API fallback');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
