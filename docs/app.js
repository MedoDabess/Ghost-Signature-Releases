'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const allowedHost='github.com',allowedPath='/MedoDabess/Ghost-Signature-Releases';
function safeLink(url){const u=new URL(url);if(u.protocol!=='https:'||u.hostname!==allowedHost||u.username||u.password||!(u.pathname===allowedPath||u.pathname.startsWith(allowedPath+'/')))throw Error('Unexpected link');return u.href;}
function link(label,url,cls='btn'){const a=el('a',cls,label);a.href=safeLink(url);return a;}
function theme(light){document.documentElement.classList.toggle('light',light);$('theme').setAttribute('aria-checked',String(light));try{localStorage.setItem('md-studio-theme',light?'light':'dark');}catch(_){}}
let light=false;try{light=localStorage.getItem('md-studio-theme')==='light';}catch(_){}theme(light);$('theme').onclick=()=>theme(!document.documentElement.classList.contains('light'));
const states={complete:'Complete',testing:'Testing',development:'In development',planned:'Planned',ready:'Ready',released:'Released'};
const version=/^\d+\.\d+\.\d+$/;
function renderHistory(p){if(!p.history?.length)return;const box=el('details','historyCard');box.append(el('summary','','Completed development cycles'));for(const h of [...p.history].reverse()){const row=el('div','archiveRow');row.append(el('strong','','v'+h.version+' · '+h.title),el('span','subtle','Released'));const a=link('Official release notes','https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v'+h.version,'archiveLink');row.append(a);box.append(row);}$('progressList').append(box);}
// An original software-release timeline: the gradient represents the verified percentage,
// and each milestone marker reflects its actual status, even when work finishes out of order.
let roadmapSerial=0;
const svgNS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},content){const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(content!==undefined)n.textContent=content;return n;}
const compactNames={scope:'Scope',foundation:'Implementation',browser:'Automated tests',windows:'Windows build',review:'Final acceptance'};
function renderReadiness(p,milestones,percent){
 const wrap=el('div','readinessHero'),tag=el('div','readinessKicker','OVERALL RELEASE READINESS');
 const top=el('div','readinessTop'),percentage=el('div','percentage'),number=el('strong','percentValue',percent===null?'—':percent+'%');
 percentage.append(number,el('span','subtle','Verified development milestones'));
 const state=el('span','readinessState',states[p.next.status]||'In development');state.dataset.state=p.next.status||'development';
 top.append(percentage,state);wrap.append(tag,top);
 const last=[...milestones].reverse().find(x=>x.status==='complete'),active=milestones.find(x=>x.status==='testing'||x.status==='development')||milestones.find(x=>x.status!=='complete');
 const stats=el('div','readinessStats'),latest=el('div','readinessStat latestMilestone'),from=el('div','readinessStat'),to=el('div','readinessStat');
 latest.append(el('span','statLabel','LATEST VERIFIED MILESTONE'),el('strong','statValue',last?.title||'Not started'));
 from.append(el('span','statLabel','RELEASED'),el('strong','statValue','v'+p.released.version));
 to.append(el('span','statLabel','IN DEVELOPMENT'),el('strong','statValue','v'+p.next.version));
 stats.append(latest,from,to);wrap.append(stats);
 // Keep a native progress element for accessibility; the visible chart is SVG.
 const accessible=el('progress','srProgress');accessible.max=100;if(percent!==null)accessible.value=percent;accessible.setAttribute('aria-label','Release readiness');wrap.append(accessible);
 const diagram=el('div','readinessDiagram'),id='roadmap-'+(++roadmapSerial);
 const svg=svgEl('svg',{viewBox:'0 0 680 154',class:'roadmapSvg','aria-hidden':'true',focusable:'false'});
 const defs=svgEl('defs'),gradient=svgEl('linearGradient',{id:id+'-gradient',x1:0,y1:0,x2:1,y2:0,gradientUnits:'objectBoundingBox'});
 for(const [offset,color] of [['0%','#08b9aa'],['35%','#179fc8'],['57%','#80b8f7'],['78%','#3f79f4'],['100%','#8359f7']])gradient.append(svgEl('stop',{offset,'stop-color':color}));
 defs.append(gradient);const clip=svgEl('clipPath',{id:id+'-clip'});clip.append(svgEl('rect',{x:16,y:105,width:648,height:30,rx:15}));defs.append(clip);svg.append(defs);
 const left=16,width=648,barY=105,n=milestones.length;
 svg.append(svgEl('rect',{x:left,y:barY,width,height:30,rx:15,class:'roadmapTrack'}));
 if(percent!==null&&percent>0)svg.append(svgEl('rect',{x:left,y:barY,width:width*percent/100,height:30,rx:15,fill:'url(#'+id+'-gradient)',class:'roadmapFill'}));
 // Separators correspond to equal-weight milestones, not invented build positions.
 for(let i=1;i<n;i++)svg.append(svgEl('line',{x1:left+width*i/n,x2:left+width*i/n,y1:barY,y2:barY+30,class:'roadmapDivider','clip-path':'url(#'+id+'-clip)'}));
 const selectedDetail=el('div','milestoneDetail');selectedDetail.setAttribute('aria-live','polite');const legend=el('div','roadmapLegend'),nodes=[],buttons=[];
 function selectMilestone(i){const m=milestones[i];if(!m)return;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));nodes.forEach((g,j)=>g.classList.toggle('isSelected',j===i));selectedDetail.replaceChildren();const row=el('div','milestoneDetailHeading');row.append(el('strong','',m.title),el('span','detailState',states[m.status]||'Pending'));selectedDetail.append(row,el('p','',m.detail));}
 // Center markers above their own segment. Each connector terminates at its end threshold.
 milestones.forEach((m,i)=>{
   const x=left+width*(i+.5)/n,endX=left+width*(i+1)/n,y=i%2===0?35:48;
   const g=svgEl('g',{class:'roadmapNode node-'+m.status,'data-milestone':m.id});
   g.append(svgEl('path',{d:'M '+x+' '+(y+19)+' C '+x+' '+(y+45)+', '+endX+' 79, '+endX+' '+barY,class:'roadmapConnector',fill:'none'}));
   g.append(svgEl('circle',{cx:endX,cy:barY,r:4,class:'roadmapAnchor'}));
   g.append(svgEl('circle',{cx:x,cy:y,r:19,class:'roadmapCircle'}));
   g.append(svgEl('text',{x,y:y+1,'text-anchor':'middle','dominant-baseline':'middle',class:'roadmapGlyph'},m.status==='complete'?'✓':m.status==='testing'?'◔':m.status==='development'?'↻':String(i+1)));
   svg.append(g);nodes.push(g);
   const b=el('button','legendItem');b.type='button';b.dataset.state=m.status;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',m.title+' — '+(states[m.status]||'Pending'));b.append(el('span','legendDot'),el('span','legendLabel',compactNames[m.id]||m.title),el('span','legendState',states[m.status]||'Pending'));b.addEventListener('click',()=>selectMilestone(i));buttons.push(b);legend.append(b);
 });
 if(percent!==null){const x=left+width*percent/100;svg.append(svgEl('line',{x1:x,x2:x,y1:barY-6,y2:barY+36,class:'roadmapCursor'}));svg.append(svgEl('circle',{cx:x,cy:barY+15,r:5,class:'roadmapCursorDot'}));}
 diagram.append(svg);wrap.append(diagram,legend);
 if(milestones.length){wrap.append(selectedDetail);selectMilestone(active?milestones.indexOf(active):milestones.length-1);}
 const next=el('div','readinessFoot');next.append(el('span','',active?'Next gate: '+active.title:'All recorded readiness milestones complete'),el('span','',p.next.blockers?.length?String(p.next.blockers.length)+' outstanding release requirements':'No outstanding requirements recorded'));wrap.append(next);return wrap;
}

function render(m){if(m.schemaVersion!==1||!Array.isArray(m.products))throw Error('Unsupported progress data');$('count').textContent=m.products.length+' product'+(m.products.length===1?'':'s');$('updated').textContent='Reviewed '+m.updatedAt;$('methodology').textContent=m.methodology.description;
for(const p of m.products){if(!version.test(p.released.version))throw Error('Invalid release version');const card=el('article','product'),row=el('div','row'),mark=el('span','productIcon');mark.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17v-3a11 11 0 0 1 22 0v13l-5-3-6 3-6-3-5 3Z"/><circle cx="12" cy="15" r="1" fill="currentColor"/><circle cx="20" cy="15" r="1" fill="currentColor"/></svg>';row.append(mark,el('span','tag','v'+p.released.version+' · Released'));card.append(row,el('h3','',p.name),el('p','',p.description),el('span','subtle',p.platform+' · Local processing'));const actions=el('div','actions');actions.append(link('Download v'+p.released.version,p.released.download,'btn primary'),link('Release notes',p.released.url));card.append(actions);$('productList').append(card);
const resources=[['User guide','Installation, tools and troubleshooting.',p.guide],['Changelog','Published features and improvements.',p.changelog],['All releases','Official version history and downloads.',p.releases]];for(const [title,desc,url] of resources){const a=link('',url,'resource');a.append(el('strong','',p.name+' · '+title),el('p','',desc));$('resourceList').append(a);}
if(!p.next){const idle=el('article','progressCard');idle.append(el('h3','',p.name),el('p','subtle','The latest version is published. The next development cycle has not been announced.'));$('progressList').append(idle);renderHistory(p);continue;}if(!version.test(p.next.version))throw Error('Invalid target version');
const milestones=p.next.milestones||[],done=milestones.filter(x=>x.status==='complete').length,percent=milestones.length?Math.round(done/milestones.length*100):null;
const c=el('article','progressCard'),head=el('div','row');head.append(el('h3','',p.name),el('span','subtle',p.next.title));c.append(head);
if(p.next.summary)c.append(el('p','updateSummary',p.next.summary));
c.append(renderReadiness(p,milestones,percent));
const blockerPanel=el('section','blockerPanel');blockerPanel.append(el('h4','','What is blocking release?'),el('p','subtle','Outstanding requirements before this update becomes publicly available.'));
const blockers=p.next.blockers||[];if(!blockers.length)blockerPanel.append(el('p','subtle','No outstanding blockers recorded.'));
for(const b of blockers){const item=el('div','blockerItem'),body=el('div','blockerBody');body.append(el('strong','',b.title),el('p','',b.detail),el('small','',b.impact));item.append(el('span','blockerMark','!'),body,el('span','status',states[b.status]||'Pending'));blockerPanel.append(item);}c.append(blockerPanel);
const changes=el('details','changes');const changesSummary=el('summary','changesSummary'),changesLabel=el('span','changesLabel');changesLabel.append(el('strong','','Detailed update notes'),el('span','subtle','Added, changed, fixed, removed and compatibility'));changesSummary.append(changesLabel,el('span','changesToggle',''));changes.append(changesSummary,el('p','subtle','Proposed changes for the upcoming release. Testing labels distinguish implementation from completed validation.'));
for(const [key,label,mark] of [['added','Added','+'],['changed','Changed','↻'],['fixed','Fixed','✓'],['removed','Removed / replaced','−'],['compatibility','Compatibility','↔']]){const group=el('details','changeGroup '+key);const heading=el('summary');heading.append(el('span','changeMark',mark),el('strong','',label),el('span','changeCount',String((p.next.changes?.[key]||[]).length)));group.append(heading);const items=p.next.changes?.[key]||[];if(!items.length)group.append(el('p','subtle','None recorded.'));for(const x of items){const item=el('div','changeItem'),body=el('div');body.append(el('strong','',x.title),el('p','',x.detail));item.append(body,el('span','status',states[x.status]||'Pending'));group.append(item);}changes.append(group);}c.append(changes);
const ms=el('details','milestonePanel');ms.append(el('summary','','Verification milestones'));for(const x of milestones){if(!states[x.status])throw Error('Unknown milestone status');const a=el('div','milestone '+x.status),body=el('div');body.append(el('strong','',x.title),el('p','',x.detail));a.append(el('span','state',x.status==='complete'?'✓':x.status==='testing'?'◔':'○'),body,el('span','status',states[x.status]));ms.append(a);}c.append(ms);
if(p.next.notes?.length){const note=el('div','knownNotes');note.append(el('h4','','Current limitations & notes'));const ul=el('ul');for(const x of p.next.notes)ul.append(el('li','',x));note.append(ul);c.append(note);}
$('progressList').append(c);renderHistory(p);
}}
const cmp=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i];}return 0;};

const metricNumber=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
function comparisonBar(value,max,label){const bar=el('progress','compareBar');bar.max=max||1;bar.value=value;bar.setAttribute('aria-label',label);return bar;}
function compareMetric(m,from,to){
 const row=el('div','compareMetric'),head=el('div','compareMetricHead');head.append(el('strong','',m.label));row.append(head);
 const known=Number.isFinite(m.before)&&Number.isFinite(m.after)&&m.before>=0&&m.after>=0&&m.before>0;
 if(!known){head.append(el('span','compareUnknown','Not measured'));const track=el('div','compareMissing');track.append(el('span','','Benchmark pending'));row.append(track,el('p','compareDetail',m.detail));return row;}
 const delta=(m.direction==='lower'?m.before-m.after:m.after-m.before)/m.before*100;
 head.append(el('span',delta>0?'compareGain':delta<0?'compareLoss':'compareUnknown',(delta>0?'+':'')+metricNumber(delta)+'% '+(delta<0?'change':'improvement')));
 const scale=Math.max(m.before,m.after,1);
 for(const [v,n,k] of [[from,m.before,'old'],[to,m.after,'new']]){const line=el('div','compareBarLine '+k);line.append(el('span','','v'+v),comparisonBar(n,scale,m.label+' v'+v),el('strong','',metricNumber(n)+' '+m.unit));row.append(line);}
 row.append(el('p','compareDetail',m.detail));return row;
}
function compareCapability(m,from,to){const row=el('div','compareMetric'),head=el('div','compareMetricHead');head.append(el('strong','',m.label),el('span','compareGain',(m.after-m.before>=0?'+':'')+(m.after-m.before)+' capabilities'));row.append(head);for(const [v,n,k] of [[from,m.before,'old'],[to,m.after,'new']]){const line=el('div','compareBarLine '+k);line.append(el('span','','v'+v),comparisonBar(n,m.total,m.label+' v'+v),el('strong','',n+' / '+m.total));row.append(line);}row.append(el('p','compareDetail',m.detail));return row;}
function renderComparisons(data,manifest){
 if(data.schemaVersion!==1||!Array.isArray(data.products))throw Error('Unsupported comparison data');
 const host=$('comparisonList');host.replaceChildren();
 for(const product of data.products){const released=manifest.products.find(p=>p.id===product.id)?.released.version;if(!released)continue;const pairs=product.pairs.filter(p=>version.test(p.from)&&version.test(p.to)&&cmp(p.from,p.to)<0&&cmp(p.to,released)<=0).sort((a,b)=>cmp(b.to,a.to)||cmp(b.from,a.from));if(!pairs.length)continue;
 const card=el('article','comparisonCard'),head=el('div','comparisonHead');head.append(el('h3','',product.name),el('span','subtle','Published versions only'));card.append(head);
 const selector=el('select','comparisonSelect');selector.setAttribute('aria-label','Compare published versions');pairs.forEach((p,i)=>{const opt=el('option','','v'+p.from+' → v'+p.to);opt.value=String(i);selector.append(opt);});card.append(selector);const body=el('div','comparisonBody');card.append(body);
 function show(pair){body.replaceChildren();const versions=el('div','compareVersions');for(const [v,t] of [[pair.from,'Earlier release'],[pair.to,'Newer release']]){const item=el('div','compareVersion');item.append(el('span','statLabel',t),el('strong','','v'+v));versions.append(item);}body.append(versions,el('p','comparisonSummary',pair.summary));
 const metrics=el('div','compareGroup');metrics.append(el('h4','','Performance & speed'),el('p','subtle','Measured changes only. A missing benchmark is not a 0% improvement.'));for(const m of pair.metrics||[])metrics.append(compareMetric(m,pair.from,pair.to));body.append(metrics);
 const caps=el('div','compareGroup');caps.append(el('h4','','Feature improvements'),el('p','subtle','Bars show available capabilities within each named feature set, not subjective quality scores.'));for(const m of pair.capabilities||[])caps.append(compareCapability(m,pair.from,pair.to));body.append(caps);
 const details=el('details','compareDetails');details.append(el('summary','','Detailed feature comparison'));for(const f of pair.features||[]){const item=el('div','compareFeature');item.append(el('strong','',f.label));const cols=el('div','compareFeatureCols');cols.append(el('p','',f.before),el('p','',f.after));item.append(cols);details.append(item);}body.append(details,el('p','compareEvidence',pair.evidence));if(pair.source)body.append(link('View published changelog',pair.source,'archiveLink'));}
 selector.onchange=()=>show(pairs[Number(selector.value)]);show(pairs[0]);host.append(card);
 }
 if(!host.children.length)host.append(el('p','subtle','No verified published-version comparison is available yet.'));
}
async function loadComparisons(manifest){try{const r=await fetch('comparisons.json',{cache:'no-cache'});if(!r.ok)throw Error('Unavailable');renderComparisons(await r.json(),manifest);}catch(_){$('comparisonList').textContent='Version comparisons are temporarily unavailable.';}}

async function refreshOfficialRelease(m){
  // A public, read-only API check. The site never receives repository secrets.
  const p=m.products.find(x=>x.id==='ghost-signature');
  if(!p)return m;
  try{
    const r=await fetch('https://api.github.com/repos/MedoDabess/Ghost-Signature-Releases/releases/latest',{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(5000)});
    if(!r.ok)throw Error('Release API unavailable');
    const latest=await r.json(),v=latest.tag_name?.replace(/^v/,'');
    if(!version.test(v||'')||latest.draft||latest.prerelease||cmp(v,p.released.version)<0)throw Error('Unexpected release metadata');
    const asset=latest.assets?.find(x=>x.name==='Ghost-Signature-'+v+'-x64-setup.exe');
    if(!asset)throw Error('Official installer not found');
    const current={version:v,publishedAt:latest.published_at,url:safeLink(latest.html_url),download:safeLink(asset.browser_download_url)};
    p.released=current;
    if(p.next&&cmp(p.next.version,v)<=0){p.history=p.history||[];if(!p.history.some(x=>x.version===p.next.version))p.history.push({version:p.next.version,title:p.next.title,changes:p.next.changes});p.next=null;}
    $('releaseSource').textContent='Official download version checked against GitHub Releases.';
  }catch(_){$('releaseSource').textContent='Using the last synchronized release snapshot. Check All releases for the newest published version.';}
  return m;
}
fetch('progress.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Progress data unavailable');return r.json();}).then(refreshOfficialRelease).then(m=>{render(m);loadComparisons(m);}).catch(()=>{$('error').textContent='Progress information is temporarily unavailable. Use the official release page for downloads.';const a=link('Official release page','https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest');$('error').append(document.createElement('br'),a);$('count').textContent='Unavailable';});
