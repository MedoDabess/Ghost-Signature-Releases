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
function render(m){if(m.schemaVersion!==1||!Array.isArray(m.products))throw Error('Unsupported progress data');$('count').textContent=m.products.length+' product'+(m.products.length===1?'':'s');$('updated').textContent='Reviewed '+m.updatedAt;$('methodology').textContent=m.methodology.description;
for(const p of m.products){if(!version.test(p.released.version))throw Error('Invalid release version');const card=el('article','product'),row=el('div','row'),mark=el('span','productIcon');mark.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17v-3a11 11 0 0 1 22 0v13l-5-3-6 3-6-3-5 3Z"/><circle cx="12" cy="15" r="1" fill="currentColor"/><circle cx="20" cy="15" r="1" fill="currentColor"/></svg>';row.append(mark,el('span','tag','v'+p.released.version+' · Released'));card.append(row,el('h3','',p.name),el('p','',p.description),el('span','subtle',p.platform+' · Local processing'));const actions=el('div','actions');actions.append(link('Download v'+p.released.version,p.released.download,'btn primary'),link('Release notes',p.released.url));card.append(actions);$('productList').append(card);
const resources=[['User guide','Installation, tools and troubleshooting.',p.guide],['Changelog','Published features and improvements.',p.changelog],['All releases','Official version history and downloads.',p.releases]];for(const [title,desc,url] of resources){const a=link('',url,'resource');a.append(el('strong','',p.name+' · '+title),el('p','',desc));$('resourceList').append(a);}
if(!p.next){const idle=el('article','progressCard');idle.append(el('h3','',p.name),el('p','subtle','The latest version is published. The next development cycle has not been announced.'));$('progressList').append(idle);renderHistory(p);continue;}if(!version.test(p.next.version))throw Error('Invalid target version');
const milestones=p.next.milestones||[],done=milestones.filter(x=>x.status==='complete').length,percent=milestones.length?Math.round(done/milestones.length*100):null;
const c=el('article','progressCard'),head=el('div','row');head.append(el('h3','',p.name),el('span','subtle',p.next.title));c.append(head);
if(p.next.summary)c.append(el('p','updateSummary',p.next.summary));
const percentage=el('div','percentage');percentage.append(el('strong','percentValue',percent===null?'—':percent+'%'),el('span','subtle','Release readiness'));c.append(percentage);
const vr=el('div','versionRow'),current=el('div','version'),next=el('div','version'),track=el('progress','track');current.append(el('small','','Released'),el('b','',p.released.version));next.append(el('small','','Upcoming'),el('b','',p.next.version));track.max=100;if(percent!==null)track.value=percent;track.setAttribute('aria-label','Release readiness');vr.append(current,track,next);c.append(vr);
const line=el('div','progressLine');line.append(el('span','','Verified development milestones'),el('strong','',states[p.next.status]||'In development'));c.append(line);
const blockerPanel=el('section','blockerPanel');blockerPanel.append(el('h4','','What is blocking release?'),el('p','subtle','Outstanding requirements before this update becomes publicly available.'));
const blockers=p.next.blockers||[];if(!blockers.length)blockerPanel.append(el('p','subtle','No outstanding blockers recorded.'));
for(const b of blockers){const item=el('div','blockerItem'),body=el('div','blockerBody');body.append(el('strong','',b.title),el('p','',b.detail),el('small','',b.impact));item.append(el('span','blockerMark','!'),body,el('span','status',states[b.status]||'Pending'));blockerPanel.append(item);}c.append(blockerPanel);
const changes=el('div','changes');changes.append(el('h4','','Detailed update notes'),el('p','subtle','Proposed changes for the upcoming release. Testing labels distinguish implementation from completed validation.'));
for(const [key,label,mark] of [['added','Added','+'],['changed','Changed','↻'],['fixed','Fixed','✓'],['removed','Removed / replaced','−'],['compatibility','Compatibility','↔']]){const group=el('details','changeGroup '+key);group.open=key==='added'||key==='changed'||key==='removed';const heading=el('summary');heading.append(el('span','changeMark',mark),el('strong','',label),el('span','changeCount',String((p.next.changes?.[key]||[]).length)));group.append(heading);const items=p.next.changes?.[key]||[];if(!items.length)group.append(el('p','subtle','None recorded.'));for(const x of items){const item=el('div','changeItem'),body=el('div');body.append(el('strong','',x.title),el('p','',x.detail));item.append(body,el('span','status',states[x.status]||'Pending'));group.append(item);}changes.append(group);}c.append(changes);
const ms=el('details','milestonePanel');ms.append(el('summary','','Verification milestones'));for(const x of milestones){if(!states[x.status])throw Error('Unknown milestone status');const a=el('div','milestone '+x.status),body=el('div');body.append(el('strong','',x.title),el('p','',x.detail));a.append(el('span','state',x.status==='complete'?'✓':x.status==='testing'?'◔':'○'),body,el('span','status',states[x.status]));ms.append(a);}c.append(ms);
if(p.next.notes?.length){const note=el('div','knownNotes');note.append(el('h4','','Current limitations & notes'));const ul=el('ul');for(const x of p.next.notes)ul.append(el('li','',x));note.append(ul);c.append(note);}
$('progressList').append(c);renderHistory(p);
}}
const cmp=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i];}return 0;};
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
fetch('progress.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Progress data unavailable');return r.json();}).then(refreshOfficialRelease).then(render).catch(()=>{$('error').textContent='Progress information is temporarily unavailable. Use the official release page for downloads.';const a=link('Official release page','https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest');$('error').append(document.createElement('br'),a);$('count').textContent='Unavailable';});
