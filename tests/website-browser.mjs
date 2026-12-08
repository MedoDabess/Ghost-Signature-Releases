import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('docs/progress.json','utf8'));
const server=createServer((req,res)=>{const n=req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0].slice(1);if(!['index.html','app.js','style.css','progress.json','comparisons.json'].includes(n)){res.writeHead(404);return res.end();}res.setHeader('Content-Type',n.endsWith('.js')?'application/javascript':n.endsWith('.css')?'text/css':n.endsWith('.json')?'application/json':'text/html; charset=utf-8');res.end(fs.readFileSync('docs/'+n));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch({headless:true});const url='http://127.0.0.1:'+server.address().port;
 const p=manifest.products.find(x=>x.id==='ghost-signature'),expected=Math.round(p.next.milestones.filter(x=>x.status==='complete').length/p.next.milestones.length*100);
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://api.github.com/**',r=>r.fulfill({status:200,json:{tag_name:'v'+p.released.version,published_at:p.released.publishedAt,html_url:p.released.url,draft:false,prerelease:false,assets:[{name:'Ghost-Signature-'+p.released.version+'-x64-setup.exe',browser_download_url:p.released.download}]}}));await page.goto(url);await page.locator('.readinessHero').waitFor();
  assert.equal(await page.locator('.percentValue').textContent(),expected+'%');assert.equal(await page.locator('progress.srProgress').evaluate(x=>x.value),expected);
  assert.equal(await page.locator('.roadmapNode').count(),p.next.milestones.length);assert.equal(await page.locator('.node-complete').count(),p.next.milestones.filter(x=>x.status==='complete').length);
  const w=await page.locator('.roadmapFill').getAttribute('width');if(expected>0)assert(Math.abs(Number(w)-648*expected/100)<.01);
  await page.locator('.comparisonCard').waitFor();assert.equal(await page.locator('.compareMissing').count(),4);assert.equal(await page.locator('.compareBar').count(),0);assert.equal(await page.locator('.compareVersion strong').first().textContent(),'v1.5.0');assert.equal(await page.locator('.compareVersion strong').last().textContent(),'v1.5.1');
  const a=page.locator('#compare-version-a'),b=page.locator('#compare-version-b');assert.equal(await a.locator('option').count(),3);assert.equal(await b.locator('option').count(),3);assert.equal(await page.locator('.featureCompareRow').count(),11);assert.match(await page.locator('.featureComparison').textContent(),/Filled rectangles and ellipses/);
  await a.selectOption('1.4.2');assert.equal(await page.locator('.compareVersion strong').first().textContent(),'v1.4.2');assert.match(await page.locator('.featureComparison').textContent(),/Not verified/);await b.selectOption('1.5.0');assert.equal(await page.locator('.compareVersion strong').last().textContent(),'v1.5.0');
  await a.selectOption('1.5.1');assert.equal(await page.locator('.compareVersion strong').first().textContent(),'v1.5.1');assert.match(await page.locator('.featureComparison').textContent(),/Improved in v1.5.1/);
  await b.selectOption('1.5.1');assert.match(await page.locator('.comparisonBody').textContent(),/Choose two different versions/);await a.selectOption('1.5.0');
  await page.locator('.comparisonCard').screenshot({path:'progress-comparison-'+viewport.width+'-dark.png'});
  assert.equal(await page.locator('.blockerItem').count(),p.next.blockers.length);assert.equal(await page.locator('.changeGroup').count(),5);
  const notes=page.locator('details.changes');assert.equal(await notes.evaluate(x=>x.open),false);assert.equal(await page.locator('.changeGroup[open]').count(),0);assert.equal(await page.locator('.changeGroup').first().isVisible(),false);
  await notes.locator(':scope > summary').click();assert.equal(await notes.evaluate(x=>x.open),true);assert.equal(await page.locator('.changeGroup[open]').count(),0);
  const first=page.locator('.changeGroup').first();await first.locator('summary').click();assert.equal(await first.evaluate(x=>x.open),true);assert.equal(await first.locator('.changeItem').first().isVisible(),true);
  await first.locator('summary').click();await notes.locator(':scope > summary').click();assert.equal(await notes.evaluate(x=>x.open),false);
  await notes.screenshot({path:'progress-notes-'+viewport.width+'-dark.png'});
  await page.reload();await page.locator('.readinessHero').waitFor();assert.equal(await notes.evaluate(x=>x.open),false);assert.equal(await page.locator('.changeGroup[open]').count(),0);

  await page.locator('.legendItem').first().click();assert.equal(await page.locator('.milestoneDetailHeading strong').textContent(),p.next.milestones[0].title);assert.equal(await page.locator('.legendItem').first().getAttribute('aria-pressed'),'true');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');
  await page.locator('.readinessHero').screenshot({path:'progress-'+viewport.width+'-dark.png'});
  await page.locator('#theme').click();assert(await page.locator('html').evaluate(x=>x.classList.contains('light')));await page.locator('.readinessHero').screenshot({path:'progress-'+viewport.width+'-light.png'});
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage();await page.route('https://api.github.com/**',r=>r.fulfill({status:503,body:'Unavailable'}));await page.route('**/progress.json',r=>{const m=structuredClone(manifest);m.products[0].next.milestones.forEach(x=>x.status='planned');m.products[0].next.status='planned';return r.fulfill({json:m});});await page.goto(url);await page.locator('.readinessHero').waitFor();assert.equal(await page.locator('.percentValue').textContent(),'0%');assert.equal(await page.locator('.roadmapFill').count(),0);assert.equal(await page.locator('.node-complete').count(),0);assert.match(await page.locator('#releaseSource').textContent(),/snapshot/);await page.close();
 console.log('PASS responsive gradient roadmap, selectable milestones, light/dark modes, current progress, zero-progress and release API fallback');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
