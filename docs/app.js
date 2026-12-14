'use strict';
const $=id=>document.getElementById(id);
const sitePage=document.body.dataset.sitePage||'legacy',siteRoot=document.body.dataset.siteRoot||'',siteUrl=path=>siteRoot+path;
const requestedProduct=new URLSearchParams(location.search).get('product');
// Preserve historic public anchor links without redirecting normal page reloads.
if(sitePage==='home'){const routes={'#progress':'development/','#comparison':'comparison/','#resources':'resources/','#about':'about/','#reportSystem':'about/#reportSystem','#pulse':'pulse/','#mdInsider':'insider/'};if(Object.hasOwn(routes,location.hash))location.replace(siteUrl(routes[location.hash]));}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=t(text);return n;};
const allowedHost='github.com',allowedPaths=['/MedoDabess/Ghost-Signature-Releases','/MedoDabess/MD-Launcher-Releases'];
// Owner-approved display names independent of synchronized release metadata.
const productBrands=Object.freeze({"md-photo-studio":{"name":"Pixel Loom","icon":"icons/approved-md-photo-studio-256.webp"},"md-video-studio":{"name":"Reel Motion","icon":"icons/approved-md-video-studio-256.webp"},"md-vector-studio":{"name":"Curve Forge","icon":"icons/approved-md-vector-studio-256.webp"},"md-pdf-studio":{"name":"Papryx","icon":"icons/approved-md-pdf-studio-256.webp"},"md-capture":{"name":"Snap Frame","icon":"icons/approved-md-capture-256.webp"},"md-writer":{"name":"Quillane","icon":"icons/approved-md-writer-256.webp"},"md-sheets":{"name":"Grid Logic","icon":"icons/approved-md-sheets-256.webp"},"md-slides":{"name":"Slidra","icon":"icons/approved-md-slides-256.webp"},"md-notes":{"name":"Mind Pages","icon":"icons/approved-md-notes-256.webp"},"ghost-signature":{"name":"MGhost Signature","icon":"icons/final-ghost-signature-256.webp"},"md-system-monitor":{"name":"Vital Core","icon":"icons/final-md-system-monitor-256.webp"},"md-fynex":{"name":"Fynex","icon":"icons/final-md-fynex-256.webp"},"md-finance":{"name":"Monetra","icon":"icons/approved-md-finance-256.webp"},"md-vault":{"name":"Cipher Lock","icon":"icons/approved-md-vault-256.webp"},"md-flow":{"name":"Flux Engine","icon":"icons/approved-md-flow-256.webp"},"md-launcher":{"name":"MD Launcher","icon":null}});
function brandedProducts(products){return products.map(p=>({...p,name:productBrands[p.id]?.name||p.name}));}
function brandCard(card,id){if(productBrands[id])card.dataset.brand=id;}
function productLogo(id){
 if(productBrands[id]?.icon)return siteUrl(productBrands[id].icon);
 if(id==='ghost-signature')return siteUrl('icons/mghost-signature-v16.webp');
 if(id==='md-system-monitor')return siteUrl('icons/md-system-monitor.svg');
 if(id==='md-fynex')return siteUrl('icons/md-fynex.svg');
 return siteUrl(id==='md-launcher'?'icons/launcher.png':'icons/ghost-signature.png');
}
function safeLink(url){const u=new URL(url);if(u.protocol!=='https:'||u.hostname!==allowedHost||u.username||u.password||!allowedPaths.some(path=>u.pathname===path||u.pathname.startsWith(path+'/')))throw Error('Unexpected link');return u.href;}
function link(label,url,cls='btn'){const a=el('a',cls,label);a.href=safeLink(url);return a;}
function theme(light){document.documentElement.classList.toggle('light',light);$('theme').setAttribute('aria-checked',String(light));try{localStorage.setItem('md-studio-theme',light?'light':'dark');}catch(_){}}
localizeStatic();
// Keep anchored navigation below the full responsive sticky header.
const stickyHeader=document.querySelector('body > header.top');
function syncHeaderOffset(){
 if(stickyHeader)document.documentElement.style.setProperty('--sticky-header-height',Math.ceil(stickyHeader.getBoundingClientRect().height)+'px');
}
syncHeaderOffset();
if(stickyHeader&&typeof ResizeObserver==='function')new ResizeObserver(syncHeaderOffset).observe(stickyHeader);
window.addEventListener('resize',syncHeaderOffset,{passive:true});
window.addEventListener('load',syncHeaderOffset,{once:true});
let light=false;try{light=localStorage.getItem('md-studio-theme')==='light';}catch(_){}theme(light);$('theme').onclick=()=>theme(!document.documentElement.classList.contains('light'));
const states={complete:'Complete',testing:'Testing',development:'In Development',planned:'Not Started',ready:'Ready',released:'Released'};
const developmentFeatureStates={...states,testing:'Done – Testing'};
const featureLabel=status=>developmentFeatureStates[status]||'Pending';
const releaseGateIds=new Set(['scope','browser','windows','approval','packaging','review']);
function stageLabel(m){return releaseGateIds.has(m.id)?(states[m.status]||'Pending'):featureLabel(m.status);}
function checkLabel(m,c){return releaseGateIds.has(m.id)?(states[c.status]||'Pending'):featureLabel(c.status);}
function deriveStageStatus(m,features){
 const work=[...features,...(m.checks||[])];
 if(releaseGateIds.has(m.id))return m.status;
 if(m.status==='complete'&&work.every(x=>x.status==='complete'))return 'complete';
 if(features.some(f=>f.status==='development')||m.status==='development'&&features.some(f=>f.status==='planned'))return 'development';
 if(features.some(f=>f.status==='planned'))return work.some(x=>x.status!=='planned')?'development':'planned';
 if(features.length&&features.every(f=>['testing','complete'].includes(f.status)))return 'testing';
 if(work.some(x=>x.status==='development'))return 'development';
 return m.status==='complete'?'testing':m.status;
}
const version=/^\d+\.\d+\.\d+$/;
function renderHistory(p,target=$('progressList')){if(!p.history?.length)return;const box=el('details','historyCard');box.dataset.disclosure='history';box.append(el('summary','','Completed development cycles'));for(const h of [...p.history].reverse()){const row=el('div','archiveRow');row.append(el('strong','','v'+h.version+' · '+h.title),el('span','subtle','Released'));const a=link('Official release notes','https://github.com/MedoDabess/'+(p.id==='md-launcher'?'MD-Launcher-Releases':'Ghost-Signature-Releases')+'/releases/tag/v'+h.version,'archiveLink');row.append(a);box.append(row);}target.append(box);}
// An original software-release timeline: the gradient represents the verified percentage,
// and each milestone marker reflects its actual status, even when work finishes out of order.
let roadmapSerial=0;
const svgNS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},content){const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(content!==undefined)n.textContent=content;return n;}
const compactNames={scope:'Scope',foundation:'Implementation',browser:'Automated tests',windows:'Windows build',review:'Final acceptance'};
function milestoneWeights(milestones,weights){
 if(!milestones.length||!weights||typeof weights!=='object'||Array.isArray(weights))return null;
 const ids=milestones.map(m=>m.id);
 if(new Set(ids).size!==ids.length||Object.keys(weights).length!==ids.length||ids.some(id=>!Object.hasOwn(weights,id)||!Number.isFinite(weights[id])||weights[id]<=0))return null;
 const values=ids.map(id=>weights[id]);
 return Math.abs(values.reduce((a,b)=>a+b,0)-100)<1e-8?values:null;
}
function checkWeight(c){
 return c.creditWeight??c.verificationWeight??c.gateWeight??0;
}
function checkCredit(m,c){
 return Number.isFinite(c.gateWeight)?(milestoneComplete(m)?c.gateWeight:0):earnedWeight(c.status,checkWeight(c));
}
function featureAllocation(m,weight){
 const features=m.features||[],checks=m.checks||[],fields=['creditWeight','verificationWeight','gateWeight'],tasks=checks.filter(c=>fields.some(k=>Object.hasOwn(c,k)));
 if(tasks.some(c=>fields.filter(k=>Object.hasOwn(c,k)).length!==1||!Number.isFinite(checkWeight(c))||checkWeight(c)<=0)||new Set(tasks.map(c=>c.id)).size!==tasks.length)return null;
 if(['scope','browser','windows','approval','packaging','review'].includes(m.id)){
  if(features.length||tasks.some(c=>!Object.hasOwn(c,'gateWeight')))return null;
  if(tasks.length&&(tasks.length!==checks.length||Math.abs(tasks.reduce((s,c)=>s+checkWeight(c),0)-weight)>1e-8))return null;
  return {total:tasks.length?weight:0,reserve:tasks.length?0:weight,taskTotal:tasks.length?weight:0};
 }
 if(!features.length&&!tasks.length)return {total:0,reserve:weight,taskTotal:0};
 if(new Set(features.map(f=>f.title)).size!==features.length||features.some(f=>!Number.isFinite(f.weight)||f.weight<=0||f.milestone!==m.id))return null;
 const linked=new Set(features.flatMap(f=>f.verification||[]));
 if(tasks.some(c=>Object.hasOwn(c,'gateWeight')||Object.hasOwn(c,'verificationWeight')!==linked.has(c.id)))return null;
 if(tasks.some(c=>Object.hasOwn(c,'verificationWeight'))&&tasks.length!==checks.length)return null;
 const taskTotal=tasks.reduce((sum,c)=>sum+checkWeight(c),0);
 const total=features.reduce((sum,f)=>sum+f.weight,0)+taskTotal;
 if(total>=weight-1e-8)return null;
 return {total,reserve:weight-total,taskTotal};
}
function milestoneComplete(m){
 return m.status==='complete'&&(m.features||[]).every(f=>f.status==='complete')&&(m.checks||[]).every(c=>c.status==='complete');
}
function earnedWeight(status,weight){
 return status==='complete'?weight:status==='testing'?weight/2:0;
}
function milestoneCredit(m,weight){
 const allocation=featureAllocation(m,weight);
 if(!allocation)return null;
 if(milestoneComplete(m))return weight;
 return (m.features||[]).reduce((sum,f)=>sum+earnedWeight(f.status,f.weight),0)+(m.checks||[]).reduce((sum,c)=>sum+checkCredit(m,c),0);
}
function readinessPercent(milestones,weights){
 const values=milestoneWeights(milestones,weights);
 if(!values)return null;
 const credits=milestones.map((m,i)=>milestoneCredit(m,values[i]));
 if(credits.some(v=>v===null))return null;
 const sum=credits.reduce((total,v)=>total+v,0);
 return Math.min(milestones.every(milestoneComplete)?100:99.9,Math.round(sum*1000)/1000);
}
function percentLabel(percent){return percent===null?'—':Number(percent.toFixed(3)).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:3,useGrouping:false})+'%';}
// Existing weighted stages own the approved features; never duplicate them as a separate dashboard.
function featuresByMilestone(p,milestones){
 const ids=new Set(milestones.map(m=>m.id)),groups=new Map(milestones.map(m=>[m.id,[]]));
 const launcher=p.id==='md-launcher';
 const legacy=launcher?{
  'Notification Center':'foundation','Automatic Update Notifications':'downloads','Smart Download Manager':'downloads','Smart Update System':'downloads',
  'Repair Program':'library','Offline Mode':'library','System Tray Support':'library','Activity History':'library','Quick Launch':'library',
  'Performance Optimization':'security','Smart File Verification':'security','Performance Assessment':'security'
 }:{
  'Lazy local font discovery':'performance','Preview allocation and image resource cleanup':'performance','Workspace rendering':'performance',
  'Updated product branding':'ux','Dismissible dialogs':'ux','MD Launcher installation prerequisite':'soft-update',
  'In-app and website reporting':'features','Image Format Changer':'features','Image Compressor':'features','Existing signature formats':'features',
  'Full Program Performance Optimization':'performance','Drag & Drop':'ux','Multiple Drag & Drop':'ux','Copy & Paste':'ux','Quick Export':'ux',
  'Cancel Processing':'ux','Smart Progress Bar':'ux','Automatic Preview':'ux','Quick Reset':'ux'
 };
 const fallback=['features','ux','foundation','library','performance'].find(id=>ids.has(id))||milestones.find(m=>!['scope','browser','windows','approval','packaging','review'].includes(m.id))?.id;
 for(const item of Object.values(p.next?.changes||{}).flat()){
  if(!item?.title)continue;
  const target=[item.milestone,legacy[item.title],fallback].find(id=>ids.has(id));
  if(target){
   const checks=milestones.find(m=>m.id===target)?.checks||[];
   const explicit=item.verification;
   // Only named functional acceptance checks may be used for automatic feature credit.
   const legacyVerification=!launcher?{
    'Image Format Changer':['format-test','creative-save','creative-native'],
    'Image Compressor':['compress-test','creative-save','creative-native'],
    'Existing signature formats':['signature-compat'],
    'Lazy local font discovery':['fonts-native'],
    'Preview allocation and image resource cleanup':['preview','benchmark-review','benchmark-native'],
    'Workspace rendering':['render','benchmark-review','benchmark-native'],
    ...(p.next?.version==='1.5.4'?{'Drag & Drop':['drop'],'Multiple Drag & Drop':['multi-drop'],'Copy & Paste':['clipboard'],'Quick Export':['quick-export'],'Cancel Processing':['cancel'],'Smart Progress Bar':['smart-progress'],'Automatic Preview':['auto-preview'],'Quick Reset':['quick-reset']}: {})
   }:{};
   const required=Array.isArray(explicit)&&explicit.length?explicit:legacyVerification[item.title];
   let status=item.status;
   if(required?.length){
    if(required.every(id=>checks.some(c=>c.id===id&&c.status==='complete')))status='complete';
    else if(status==='complete')status='testing';
   }
   groups.get(target).push({...item,status,verification:required||[]});
  }
 }
 return groups;
}
// Owner-confirmed scope closure is distinct from verified acceptance.
function developmentCoverage(p,milestones,weights){
 if(p.next?.developmentClosed!==true||!milestoneWeights(milestones,weights))return null;
 const required=['scope','browser','windows'];
 if(!required.every(id=>milestones.some(m=>m.id===id&&m.status==='complete')))return null;
 const finalGates=new Set(['approval','packaging','review']);
 return Math.round(milestones.reduce((sum,m)=>sum+(!finalGates.has(m.id)||milestoneComplete(m)?weights[m.id]:0),0)*1000)/1000;
}
function renderReadiness(p,milestones,percent,weights){
 const idle=!p.next||isEmptyCycle(p.next),published=idle&&Boolean(p.released);
 const wrap=el('div','readinessHero'),tag=el('div','readinessKicker','OVERALL RELEASE READINESS');
 const top=el('div','readinessTop'),percentage=el('div','percentage'),number=el('strong','percentValue',percentLabel(percent));
 percentage.append(number,el('span','subtle',published?'Official release published':idle?'No active development cycle':percent===null?'Awaiting approved milestone weights':'Development progress weighted by importance'));
 const state=el('span','readinessState',published?'Released':idle?'Not started':states[p.next.status]||'In development');state.dataset.state=published?'released':idle?'planned':p.next.status||'development';
 top.append(percentage,state);wrap.append(tag,top);
 const coverage=developmentCoverage(p,milestones,weights);
 if(coverage!==null){
  const closed=el('div','readinessStat');
  closed.append(el('span','statLabel','Development and automated milestone coverage'),el('strong','statValue',percentLabel(coverage)),el('p','subtle','Owner-confirmed implementation complete; outstanding acceptance checks are shown below.'));
  wrap.append(closed);
  state.textContent=t('Development closed · finalization');
 }
 const last=[...milestones].reverse().find(x=>x.status==='complete'),active=milestones.find(x=>x.status==='testing'||x.status==='development')||milestones.find(x=>x.status!=='complete');
 const stats=el('div','readinessStats'),latest=el('div','readinessStat latestMilestone'),from=el('div','readinessStat'),to=el('div','readinessStat');
 latest.append(el('span','statLabel','LATEST VERIFIED MILESTONE'),el('strong','statValue',published?'Official publication':last?.title||'Not started'));
 from.append(el('span','statLabel','RELEASED'),el('strong','statValue',p.released?'v'+p.released.version:'Not released'));
 to.append(el('span','statLabel','IN DEVELOPMENT'),el('strong','statValue',!idle&&p.next?.version?'v'+p.next.version:'—'));
 stats.append(latest,from,to);wrap.append(stats);
 // Keep a native progress element for accessibility; the visible chart is SVG.
 const accessible=el('progress','srProgress');accessible.max=100;if(percent!==null)accessible.value=percent;accessible.setAttribute('aria-label',t('Release readiness'));wrap.append(accessible);
 const diagram=el('div','readinessDiagram'),id='roadmap-'+(++roadmapSerial),n=milestones.length;
 const svg=svgEl('svg',{viewBox:'0 0 680 154',class:'roadmapSvg','aria-hidden':'true',focusable:'false'});
 const defs=svgEl('defs'),gradient=svgEl('linearGradient',{id:id+'-gradient',x1:0,y1:0,x2:1,y2:0,gradientUnits:'objectBoundingBox'});
 for(const [offset,color] of [['0%','#08b9aa'],['35%','#179fc8'],['57%','#80b8f7'],['78%','#3f79f4'],['100%','#8359f7']])gradient.append(svgEl('stop',{offset,'stop-color':color}));
 defs.append(gradient);const clip=svgEl('clipPath',{id:id+'-clip'});clip.append(svgEl('rect',{x:16,y:105,width:648,height:30,rx:15}));defs.append(clip);svg.append(defs);
 const left=16,width=648,barY=105,values=milestoneWeights(milestones,weights),thresholds=[0];
 if(values)for(const weight of values)thresholds.push(thresholds.at(-1)+weight);
 svg.append(svgEl('rect',{x:left,y:barY,width,height:30,rx:15,class:'roadmapTrack'}));
 if(percent!==null&&percent>0)svg.append(svgEl('rect',{x:left,y:barY,width:width*percent/100,height:30,rx:15,fill:'url(#'+id+'-gradient)',class:'roadmapFill'}));
 // Dividers and anchors follow the approved cumulative weights; marker heads stay spaced for readability.
 if(values)for(let i=1;i<n;i++)svg.append(svgEl('line',{x1:left+width*thresholds[i]/100,x2:left+width*thresholds[i]/100,y1:barY,y2:barY+30,class:'roadmapDivider','clip-path':'url(#'+id+'-clip)'}));
 const featureGroups=new Map(milestones.map(m=>[m.id,m.features||[]]));
 const canvas=el('div','roadmapCanvas'),viewport=el('div','roadmapViewport'),controls=el('div','roadmapControls'),selection=el('div','roadmapCurrent');
 controls.setAttribute('role','group');controls.setAttribute('aria-label',t('Interactive milestone timeline'));controls.style.gridTemplateColumns='repeat('+Math.max(n,1)+',minmax(0,1fr))';
 const selectionTitle=el('strong','roadmapCurrentTitle'),selectionState=el('span','roadmapCurrentState');selection.append(selectionTitle,selectionState);
 const nodeButtons=[];
 const selectedDetail=el('div','milestoneDetail');selectedDetail.id=id+'-detail';selectedDetail.setAttribute('aria-live','polite');const legend=el('div','roadmapLegend'),nodes=[],buttons=[];legend.setAttribute('role','group');legend.setAttribute('aria-label',t('Verification milestones'));
 function selectMilestone(i){const m=milestones[i];if(!m)return;wrap.dataset.selectedMilestone=m.id;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));nodes.forEach((g,j)=>g.classList.toggle('isSelected',j===i));nodeButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));selectionTitle.textContent=t(m.title);selectionState.textContent=t(stageLabel(m));selectedDetail.replaceChildren();const row=el('div','milestoneDetailHeading');row.append(el('strong','',m.title),el('span','detailState',stageLabel(m)));selectedDetail.append(row,el('p','',m.detail));if(values)selectedDetail.append(el('p','subtle','Milestone weight: '+percentLabel(values[i])+' · '+ 'Earned: '+percentLabel(milestoneCredit(m,values[i])===null?null:Math.round(milestoneCredit(m,values[i])*1000)/1000)));if(m.checks?.length){const ul=el('ul','subcheckList');for(const c of m.checks){const li=el('li','subcheck');li.dataset.state=c.status;li.append(el('span','subcheckDot',c.status==='complete'?'✓':'○'),el('span','',c.title),el('small','',checkLabel(m,c)));const points=el('span','subtle taskCredit','Weight: '+percentLabel(checkWeight(c))+' · Earned: '+percentLabel(checkCredit(m,c)));li.children[2].append(points);if(!checkWeight(c))points.title=t('Unallocated legacy check; no independent credit');li.title=t(c.detail);ul.append(li);}selectedDetail.append(ul);}
 const items=featureGroups.get(m.id)||[];
 if(items.length){
  const featureList=el('ul','subcheckList milestoneFeatures');
  const allocation=values?featureAllocation(m,values[i]):null;
  const verified=items.filter(x=>x.status==='complete').length;
  selectedDetail.append(el('h4','','Feature development tracker'),el('p','subtle',verified+' / '+items.length+' verified · Done – Testing earns half; Complete earns full weight'));
  for(const item of items){
   const li=el('li','subcheck');li.dataset.state=item.status;li.title=t(item.detail);
   const content=el('span','');content.append(el('strong','',item.title),el('p','subtle',item.detail));
   const featureStatus=el('small','',featureLabel(item.status));
   if(allocation)featureStatus.append(el('span','subtle taskCredit','Weight: '+percentLabel(item.weight)+' · Earned: '+percentLabel(earnedWeight(item.status,item.weight))));
   li.append(el('span','subcheckDot',item.status==='complete'?'✓':'○'),content,featureStatus);featureList.append(li);
  }
  selectedDetail.append(featureList);
  if(allocation)selectedDetail.append(el('p','subtle','Reserved final milestone acceptance · Weight: '+percentLabel(allocation.reserve)+' · Earned: '+percentLabel(milestoneComplete(m)?allocation.reserve:0)));
 }
}
 // Circle and legend use the same detail renderer. Only direct timeline interaction scrolls.
 let detailMotion=null,nodeMotion=null;
 function activateRoadmap(i,scrollToDetails){
  selectMilestone(i);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   detailMotion?.cancel();nodeMotion?.cancel();
   if(selectedDetail.animate)detailMotion=selectedDetail.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
   const ring=nodes[i]?.querySelector('.roadmapSelectionRing');
   if(ring?.animate)nodeMotion=ring.animate([{opacity:1,strokeWidth:4},{opacity:.7,strokeWidth:1.5}],{duration:260,easing:'ease-out'});
  }
  if(scrollToDetails){
   const heading=selectedDetail.querySelector('.milestoneDetailHeading');
   const rect=heading?.getBoundingClientRect();
   if(rect&&(rect.top<0||rect.bottom>window.innerHeight)){
    heading.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   }
  }
 }
 // Space marker heads evenly to avoid collisions; their connectors terminate at weighted thresholds.
 milestones.forEach((m,i)=>{
   const x=left+width*(i+.5)/n,endX=left+width*(values?thresholds[i+1]/100:(i+1)/n),y=i%2===0?35:48;
   const g=svgEl('g',{class:'roadmapNode node-'+m.status,'data-milestone':m.id});
   g.append(svgEl('path',{d:'M '+x+' '+(y+19)+' C '+x+' '+(y+45)+', '+endX+' 79, '+endX+' '+barY,class:'roadmapConnector',fill:'none'}));
   g.append(svgEl('circle',{cx:endX,cy:barY,r:4,class:'roadmapAnchor'}));
   g.append(svgEl('circle',{cx:x,cy:y,r:23,class:'roadmapSelectionRing','aria-hidden':'true'}));
   g.append(svgEl('circle',{cx:x,cy:y,r:19,class:'roadmapCircle'}));
   g.append(svgEl('text',{x,y:y+1,'text-anchor':'middle','dominant-baseline':'middle',class:'roadmapGlyph'},String(i+1)));
   const nodeButton=el('button','roadmapTouchButton');nodeButton.type='button';nodeButton.dataset.milestone=m.id;nodeButton.setAttribute('aria-label',t(m.title+' — '+stageLabel(m)));nodeButton.setAttribute('aria-controls',selectedDetail.id);nodeButton.setAttribute('aria-pressed','false');nodeButton.title=t(m.title);nodeButton.append(el('span','roadmapButtonLabel',m.title));
   nodeButton.addEventListener('click',e=>activateRoadmap(i,e.detail>0));
   nodeButton.addEventListener('pointerenter',()=>g.classList.add('isHovered'));nodeButton.addEventListener('pointerleave',()=>g.classList.remove('isHovered'));
   nodeButton.addEventListener('focus',()=>g.classList.add('isFocused'));nodeButton.addEventListener('blur',()=>g.classList.remove('isFocused'));
   controls.append(nodeButton);nodeButtons.push(nodeButton);
   svg.append(g);nodes.push(g);
   const b=el('button','legendItem');b.type='button';b.dataset.state=m.status;b.dataset.milestone=m.id;b.setAttribute('aria-controls',selectedDetail.id);b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',t(m.title+' — '+(stageLabel(m))));b.append(el('span','legendDot'),el('span','legendLabel',compactNames[m.id]||m.title),el('span','legendState',stageLabel(m)));b.addEventListener('click',()=>selectMilestone(i));buttons.push(b);legend.append(b);
 });
 if(percent!==null){const x=left+width*percent/100;svg.append(svgEl('line',{x1:x,x2:x,y1:barY-6,y2:barY+36,class:'roadmapCursor'}));svg.append(svgEl('circle',{cx:x,cy:barY+15,r:5,class:'roadmapCursorDot'}));}
 canvas.append(svg);if(n){canvas.append(controls);viewport.classList.add('roadmapInteractive');}viewport.append(canvas);diagram.append(viewport);if(n){diagram.append(selection,el('p','roadmapInteractionHint','Tap a milestone circle to view its details. Swipe the timeline on smaller screens.'));}wrap.append(diagram);
 if(milestones.length){const workspace=el('div','milestoneWorkspace');workspace.append(legend,selectedDetail);wrap.append(workspace);selectMilestone(active?milestones.indexOf(active):milestones.length-1);}
 if(idle){if(!(published&&p.id==='ghost-signature'))wrap.append(el('p','subtle','The next development cycle has not been announced.'));return wrap;}
 const next=el('div','readinessFoot');next.append(el('span','',active?'Next gate: '+active.title:'All recorded readiness milestones complete'),el('span','',p.next.blockers?.length?String(p.next.blockers.length)+' outstanding release requirements':'No outstanding requirements recorded'));wrap.append(next);return wrap;
}

let progressProduct='md-launcher',progressFamily='hub';
let selectProgressProduct=null;

// Optimistic version-specific forecast; not release readiness credit.
const completionEstimates={
 'ghost-signature@1.6.0':{asOf:'2026-12-09T16:52:00Z',baseline:19,days:7},
 'md-launcher@1.1.0':{asOf:'2026-12-09T16:52:00Z',baseline:2.2,days:10}
};
function completionForecast(e,p,reviewed){
 if(!e||!Number.isFinite(p)||p<0||p>100)return null;
 const start=Date.parse(e.asOf),b=e.baseline,d=e.days*86400000,r=Date.parse(reviewed);
 if(!Number.isFinite(start)||!Number.isFinite(b)||b<0||b>=100||!Number.isFinite(d)||d<=0||d>365*86400000)return null;
 // Accelerate when verified progress is ahead of plan; do not reset on refresh.
 return Math.min(start+d,Math.max(start,Number.isFinite(r)?r:start)+(100-p)*d/(100-b));
}
function completionParts(deadline,now){
 const s=Math.max(0,Math.ceil((deadline-now)/1000));
 return [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0'));
}
let completionProducts=new Map(),completionClock=null;
function renderCompletion(){
 const box=$('completion-estimate');if(!box)return;
 const item=completionProducts.get(progressProduct),p=item?.product;
 let mode='pending',deadline=null;
 if(p&&(!p.next||isEmptyCycle(p.next)||p.next.version===p.released?.version))mode='idle';
 else if(item?.percent===100)mode='ready';
 else if(p?.next){
  deadline=completionForecast(p.next.estimatedCompletion||completionEstimates[p.id+'@'+p.next.version],item.percent,item.reviewedAt);
  if(deadline!==null)mode=deadline>Date.now()?'countdown':'elapsed';
 }
 if(!completionClock||completionClock.box!==box||completionClock.mode!==mode||completionClock.deadline!==deadline){
  box.replaceChildren();box.append(el('span','completionLabel','Estimated Completion'));const digits=[];
  if(mode==='countdown'){
   const timer=el('div','completionDigits');timer.dir='ltr';timer.setAttribute('role','timer');timer.setAttribute('aria-live','off');
   for(const [i,label] of ['Days','Hours','Minutes','Seconds'].entries()){
    if(i){const colon=el('span','completionColon',':');colon.setAttribute('aria-hidden','true');timer.append(colon);}
    const unit=el('span','completionUnit'),value=el('strong','completionValue');unit.append(el('small','completionUnitLabel',label),value);digits.push(value);timer.append(unit);
   }
   box.append(timer);box.title=t('Optimistic estimate assuming uninterrupted development and successful validation. Not a guaranteed release date.');
  }else{
   box.append(el('span','completionState',({idle:'No active development cycle',ready:'Ready for release',elapsed:'Estimate elapsed · reassessment needed',pending:'Estimate pending'})[mode]));box.removeAttribute('title');
  }
  completionClock={box,mode,deadline,digits};
 }
 if(mode==='countdown'){const parts=completionParts(deadline,Date.now());completionClock.digits.forEach((n,i)=>{if(n.textContent!==parts[i])n.textContent=parts[i];});}
}

function isEmptyCycle(n){return n?.status==='planned'&&Array.isArray(n.milestones)&&!n.milestones.length&&Object.values(n.changes||{}).every(x=>Array.isArray(x)&&!x.length)&&!n.blockers?.length&&!n.notes?.length;}
function progressPanel(p,percent){
 const group=el('section','progressProductPanel');group.dataset.productId=p.id;group.dataset.version=p.next?.version||p.released?.version||'';group.hidden=p.id!==progressProduct;
 group.append(el('p','subtle',p.next&&!isEmptyCycle(p.next)?(p.next.version?'v'+p.next.version+' · ':'')+p.next.title:(p.id==='ghost-signature'&&p.released?'v'+p.released.version+' · '+t('Released'):'Development status')));
 $('progressProductBody').append(group);return group;
}
function progressPicker(products){
 const familyOf=id=>ecosystemFamilies.find(f=>f.ids.includes(id))?.id||'other';
 const families=ecosystemFamilies.map(f=>({id:f.id,title:f.title}));if(products.some(p=>familyOf(p.id)==='other'))families.push({id:'other',title:'Other MD software'});
 if(!families.some(f=>f.id===progressFamily))progressFamily='hub';
 const card=el('article','progressCard'),head=el('div','comparisonHead'),heading=el('div','comparisonProductTitle progressSelectors');
 function control(id,label){const wrap=el('label','progressSelectorField'),caption=el('span','progressSelectorLabel',label),picker=el('span','comparisonTitleControl'),selector=el('select','comparisonTitleSelect');selector.id=id;selector.setAttribute('aria-label',t(label));const arrow=el('span','comparisonTitleArrow');arrow.setAttribute('aria-hidden','true');const measure=el('span','progressSelectMeasure');measure.setAttribute('aria-hidden','true');picker.append(measure,selector,arrow);wrap.append(caption,picker);heading.append(wrap);return selector;}
 const family=control('progress-family','Product family'),selector=control('progress-product','Choose product');
 for(const f of families){const option=el('option','',f.title);option.value=f.id;family.append(option);}
 const eta=el('div','completionEstimate');eta.id='completion-estimate';head.append(heading,eta);
 const refresh=el('button','progressRefresh');refresh.type='button';refresh.id='progress-refresh';refresh.setAttribute('aria-label',t('Refresh live data'));refresh.title=t('Refresh live data');refresh.disabled=Boolean(refreshBatch);refresh.setAttribute('aria-busy',String(Boolean(refreshBatch)));
 refresh.append(svgEl('svg',{viewBox:'0 0 24 24',width:18,height:18,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}),el('span','','Refresh'));
 refresh.firstChild.append(svgEl('path',{d:'M20 7v5h-5M4 17v-5h5M5.6 9a7 7 0 0 1 11.8-3L20 9M4 15l2.6 3A7 7 0 0 0 18.4 15'}));
 const status=el('span','srProgress');status.id='progress-refresh-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');head.append(refresh,status);
 refresh.addEventListener('click',()=>refreshDashboard(true));
 const body=el('div','');body.id='progressProductBody';const empty=el('div','progressFamilyEmpty');empty.setAttribute('role','status');empty.append(el('strong','','No tracked applications yet'),el('p','','This family contains planned concepts. Development progress will appear when an actual project is activated.'));card.append(head,empty,body);$('progressList').append(card);
 function updatePanels(){for(const select of [family,selector]){const measure=select.parentElement.querySelector('.progressSelectMeasure');measure.textContent=select.selectedOptions[0]?.textContent||'';}for(const panel of body.children)panel.hidden=panel.dataset.productId!==progressProduct;empty.hidden=Boolean(progressProduct);renderCompletion();}
 function populate(preferred){const matches=products.filter(p=>familyOf(p.id)===progressFamily);family.value=progressFamily;selector.replaceChildren();for(const p of matches){const option=el('option','',p.name);option.value=p.id;selector.append(option);}if(!matches.length){const option=el('option','','No tracked apps');option.value='';selector.append(option);}selector.disabled=!matches.length;progressProduct=matches.some(p=>p.id===preferred)?preferred:(matches[0]?.id||'');selector.value=progressProduct;updatePanels();}
 family.onchange=()=>{progressFamily=family.value;populate(progressProduct);};
 selector.onchange=()=>{progressProduct=selector.value;updatePanels();};
 selectProgressProduct=id=>{if(!products.some(p=>p.id===id))return;progressFamily=familyOf(id);populate(id);};
 populate(progressProduct);
}
// Preserve each product's disclosure state across background data refreshes.
function captureProgressDetails(){
 const saved=new Map();
 for(const panel of document.querySelectorAll('#progressProductBody > .progressProductPanel')){
  saved.set(panel.dataset.productId,{version:panel.dataset.version,milestone:panel.querySelector('.readinessHero')?.dataset.selectedMilestone,open:new Set([...panel.querySelectorAll('details[open][data-disclosure]')].map(d=>d.dataset.disclosure))});
 }
 return saved;
}
function restoreProgressDetails(saved){
 for(const panel of document.querySelectorAll('#progressProductBody > .progressProductPanel')){
  const old=saved.get(panel.dataset.productId);if(!old||old.version!==panel.dataset.version)continue;
  for(const d of panel.querySelectorAll('details[data-disclosure]'))d.open=old.open.has(d.dataset.disclosure);
  if(old.milestone){const selected=[...panel.querySelectorAll('.legendItem')].find(b=>b.dataset.milestone===old.milestone);selected?.click();}
 }
}
// Native product details dialog: one lightweight instance, no third-party dependencies.
let productDialog=null,dialogProductId=null,dialogTrigger=null;
function getProductDialog(){
 if(productDialog)return productDialog;
 const d=el('dialog','productDialog');d.id='product-details-dialog';
 d.setAttribute('aria-labelledby','product-details-title');
 d.setAttribute('aria-describedby','product-details-description');
 let outsideDown=false;
 d.addEventListener('pointerdown',e=>{outsideDown=e.target===d;});
 d.addEventListener('click',e=>{if(outsideDown&&e.target===d)d.close();outsideDown=false;});
 d.addEventListener('close',()=>{
  document.documentElement.classList.remove('productDialogOpen');
  if(dialogTrigger?.isConnected)dialogTrigger.focus({preventScroll:true});
  else if(dialogProductId?.startsWith('about-'))document.querySelector('[data-about-id="'+dialogProductId.slice(6)+'"]')?.focus({preventScroll:true});
  else document.querySelector('.product[data-product-id="'+dialogProductId+'"] .productDetailsButton,.ecosystemPlaceholder[data-planned-id="'+dialogProductId+'"] .productDetailsButton')?.focus({preventScroll:true});
  dialogTrigger=null;dialogProductId=null;
 });
 document.body.append(d);productDialog=d;return d;
}
function openProductDetails(p,trigger){
 const d=getProductDialog();if(d.open)return;
 dialogProductId=p.id;dialogTrigger=trigger;
 const shell=el('div','productDialogShell'),head=el('div','productDialogHeader'),identity=el('div','productDialogIdentity'),logo=el('img','productDialogLogo');
 logo.src=productLogo(p.id);logo.alt='';logo.width=64;logo.height=64;
 const titles=el('div','productDialogTitles'),title=el('h2','',p.name);title.id='product-details-title';
 titles.append(el('span','productDialogKicker','PRODUCT OVERVIEW'),title);identity.append(logo,titles);
 const close=el('button','productDialogClose');close.type='button';close.setAttribute('aria-label',t('Close product details'));close.textContent='×';close.addEventListener('click',()=>d.close());
 head.append(identity,close);
 const description=el('p','productDialogDescription',p.description);description.id='product-details-description';
 const facts=el('dl','productDialogFacts');
 for(const [label,value] of [['Platform',p.platform],['Latest release',p.released?'v'+p.released.version:'Not released'],['In development',p.next&&!isEmptyCycle(p.next)&&p.next.version?'v'+p.next.version:'—']]){
  const item=el('div','productDialogFact');item.append(el('dt','',label),el('dd','',value));facts.append(item);
 }
 const quickInfo=el('div','productDialogQuickInfo');
 const quickTitle=el('h3','productDialogKicker','QUICK INFO');quickInfo.append(quickTitle,facts);
 shell.append(head,description,quickInfo);
 if(p.next&&!isEmptyCycle(p.next)){
  const next=el('div','productDialogNext');next.append(el('span','productDialogKicker','UPCOMING UPDATE'),el('h3','',p.next.title));
  if(p.next.summary)next.append(el('p','',p.next.summary));shell.append(next);
 }
 const actions=el('div','productDialogActions');
 if(p.released)actions.append(link('Download v'+p.released.version,p.released.download,'btn primary'),link('Release notes',p.released.url));
 const hasUpcoming=Boolean(p.next&&!isEmptyCycle(p.next)&&p.next.version);
 const progress=el('button','btn productDialogProgress',hasUpcoming?'View Upcoming Version':'View Development Status');progress.type='button';
 progress.addEventListener('click',()=>{
  d.close();const picker=$('progress-product');if(!picker){location.assign(siteUrl('development/?product='+encodeURIComponent(p.id)));return;}
  selectProgressProduct?.(p.id);
  requestAnimationFrame(()=>{picker.focus({preventScroll:true});$('progress').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
 });
 if(sitePage!=='legacy'){const resources=el('a','btn','Product resources');resources.href=siteUrl('resources/?product='+encodeURIComponent(p.id));actions.append(resources);}actions.append(progress);shell.append(actions);d.replaceChildren(shell);
 d.showModal();document.documentElement.classList.add('productDialogOpen');close.focus({preventScroll:true});
}
function attachProductDetails(card,p){
 card.dataset.productId=p.id;brandCard(card,p.id);
 const details=el('button','productDetailsButton','View details');details.type='button';
 details.setAttribute('aria-haspopup','dialog');details.setAttribute('aria-controls','product-details-dialog');
 const arrow=el('span','productDetailsArrow');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';details.append(arrow);
 details.addEventListener('click',()=>openProductDetails(p,details));
 card.append(details);
 card.addEventListener('click',e=>{
  if(e.target.closest('a,button,input,select,textarea,label'))return;
  if(window.getSelection()?.toString().trim())return;
  openProductDetails(p,details);
 });
}

const ecosystemFamilies=[
 {id:'hub',title:'MD Launcher',tag:'Discover · Install · Update',icon:'launcher',ids:['md-launcher'],planned:[]},
 {id:'creative',title:'MD Creative',tag:'Create · Professional document and creative tools',icon:'pen',ids:['md-pdf-studio','md-photo-studio','md-vector-studio','md-capture','md-video-studio'],planned:[['md-pdf-studio','Papryx','Document editing, conversion and smart submission.'],['md-photo-studio','Pixel Loom','Image editing, layers and batch workflows.'],['md-vector-studio','Curve Forge','Vector design and precision graphics.'],['md-capture','Snap Frame','Screen capture, recording and connected editing.'],['md-video-studio','Reel Motion','Video editing and export.']]},
 {id:'office',title:'MD Office',tag:'Work · Everyday productivity',icon:'briefcase',ids:['md-writer','md-sheets','md-slides','md-notes'],planned:[['md-writer','Quillane','Documents, reports and formatting.'],['md-sheets','Grid Logic','Spreadsheets, formulas and analysis.'],['md-slides','Slidra','Presentations and visual storytelling.'],['md-notes','Mind Pages','Notes and connected project knowledge.']]},
 {id:'originals',title:'MD Originals',tag:'Innovate · Specialized software by MD',icon:'fingerprint',ids:['ghost-signature','md-system-monitor','md-fynex','md-finance','md-vault','md-flow'],planned:[['md-finance','Monetra','Private financial management · working title.'],['md-vault','Cipher Lock','Private encrypted storage and file protection.'],['md-flow','Flux Engine','Cross-app workflow automation · planned capability.']]}
];
function ecosystemIcon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
 const paths={connect:['M12 5v14M5 12h14','M9 2h6v6H9z M9 16h6v6H9z M2 9h6v6H2z M16 9h6v6h-6z'],launcher:['M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'],pen:['m12 19 7-7-3-3-7 7-2 5 5-2Z','m14 11 3 3','M5 19 3 21'],briefcase:['M3 7h18v13H3z','M8 7V4h8v3','M3 12h18','M10 12v2h4v-2'],fingerprint:['M4 12a8 8 0 0 1 16 0','M7 13a5 5 0 0 1 10 0c0 3-.5 6-2 8','M10 13a2 2 0 0 1 4 0c0 4-1 6-2 9','M7 16c0 2-1 3-2 4','M20 15v3','M4 15v1']};
 for(const d of paths[kind]||paths.launcher){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p);}return svg;
}

const ecosystemPlannedFeatures={"md-pdf-studio":["Edit, merge, split, organize and convert PDF documents.","Smart Submission: prepare files for size and submission requirements.","Target-size compression with quality preview.","OCR, annotations, forms and document integrity checks.","Two-way Acrobat compatibility is a P0 target within the tested scope."],"md-photo-studio":["Non-destructive image editing with layers, masks and adjustments.","Batch processing and reusable export presets.","Local processing and color management.","PSD/PSB editable structure and round-trip fidelity are P0 targets."],"md-vector-studio":["Precision paths, shapes, strokes and gradients.","Artboards, typography and reusable assets.","SVG and vector export with editable structure.","Illustrator format interoperability is a P0 research and testing target."],"md-capture":["Screenshots, region capture and screen recording.","Annotation and fast export.","Direct handoff to other MD applications through MD Connect.","Standard image and video format support."],"md-video-studio":["Responsive timeline editing and proxy workflows.","Clip, audio, transition and export controls.","Hardware-aware processing and reliable output.","Premiere interoperability and licensed codec support require validation."],"md-writer":["Documents, styles, tables, images and page layout.","Academic formatting, references and Arabic/English support.","DOCX import, edit, export and reopen in Word.","MD Connect workflows and reliable PDF export."],"md-sheets":["Formulas, tables, charts and data analysis.","Scalable calculation and large workbook handling.","XLSX round-trip fidelity with Excel.","Linked chart and table handoff to Quillane and Slidra."],"md-slides":["Slide layouts, themes, masters and media.","Responsive design tools, transitions and animations.","PPTX round-trip fidelity with PowerPoint.","Linked project assets and presentation export."],"md-notes":["Organize notes, sections, attachments and project references.","Local search and linked knowledge.","OneNote interoperability research and safe export.","MD Connect handoff to other productivity tools."],"md-finance":["Private budgets, expenses and financial summaries.","Local data storage and user-controlled imports.","Reports and optional spreadsheet export.","Financial data sharing must require explicit consent."],"md-vault":["Local encrypted storage and file protection.","Explicit access controls and recovery planning.","Safe file handoff with MD Connect.","Security review before any encryption or recovery claims."],"md-flow":["Reusable cross-app workflow recipes.","Preview, progress, cancellation and recovery.","Capability negotiation and explicit permissions.","Initially integrated with MD Launcher; standalone product is not committed."]};
function openPlannedDetails(f,id,name,desc,trigger){
 const d=getProductDialog();if(d.open)return;
 dialogProductId=id;dialogTrigger=trigger;
 const shell=el('div','productDialogShell'),head=el('div','productDialogHeader'),identity=el('div','productDialogIdentity'),icon=el('span','ecosystemIcon plannedDialogIcon ecosystem-'+f.id);
 const logo=el('img','productLogo');logo.src=productLogo(id);logo.alt='';logo.width=48;logo.height=48;icon.append(logo);const titles=el('div','productDialogTitles'),title=el('h2','',name);title.id='product-details-title';titles.append(el('span','productDialogKicker',f.title+' · Planned'),title);identity.append(icon,titles);
 const close=el('button','productDialogClose','×');close.type='button';close.setAttribute('aria-label',t('Close product details'));close.onclick=()=>d.close();head.append(identity,close);
 const description=el('p','productDialogDescription',desc);description.id='product-details-description';
 const status=el('div','productDialogNext');status.append(el('span','productDialogKicker','DEVELOPMENT STATUS'),el('h3','','Planned concept'),el('p','','Not released. Features are proposed and subject to validation; no release date is announced.'));
 const features=el('div','plannedDialogFeatures');features.append(el('h3','productDialogKicker','PLANNED FEATURES'));const list=el('ul','');for(const feature of ecosystemPlannedFeatures[id]||[])list.append(el('li','',feature));features.append(list);
 const connect=el('div','productDialogNext');connect.append(el('span','productDialogKicker','MD Connect'),el('p','','Designed for future MD Connect integration. Availability depends on implementation and testing.'));
 shell.append(head,description,status,features,connect);d.replaceChildren(shell);d.showModal();document.documentElement.classList.add('productDialogOpen');close.focus({preventScroll:true});
}


const ecosystemAbout={"connect":{"title":"MD Connect","tag":"One Ecosystem. Endless Possibilities.","icon":"connect","family":"hub","desc":"MD Softwares brings independent applications together through MD Connect, a planned interoperability layer designed for local, permission-based workflows. The goal is to make creative work, daily productivity and specialized tools feel like one connected ecosystem without requiring a permanent background app.","features":["Discover compatible applications and their available capabilities.","Share files and run authorized actions between apps without unnecessary manual exports.","Build reusable workflows with previews, cancellation and recovery.","Keep local work independent and protect user control, privacy and file integrity."],"example":"Example vision: capture an image, add an invisible ownership signature, assemble a PDF and organize the output using connected applications.","status":"MD Connect is in planning; integration will arrive in separately approved product updates."},"hub":{"title":"MD Launcher","tag":"Your ecosystem hub","icon":"launcher","family":"hub","desc":"MD Launcher is the central place to discover, install, update and launch MD software. Its future role is to organize the three product families and coordinate MD Connect workflows while installed applications remain independently usable.","features":["Discover and organize Creative, Office and Originals applications.","Manage installation, updates, verification and repair.","Plan unified notifications, favorites, search and activity history.","Future MD Connect workflow management and shared preferences."],"example":"Discover an application, install its verified release and open it directly from your library.","status":"Launcher is available; the expanded ecosystem and Connect capabilities are planned."},"creative":{"title":"MD Creative","tag":"Create. Professional creative tools.","icon":"pen","family":"creative","desc":"A planned family of professional tools for documents, images, vector graphics, screen capture and video. The focus is high-quality output, efficient processing and practical alternatives to expensive creative software.","features":["PDF Studio, Photo Studio, Vector Studio, Capture and Video Studio.","Performance-first design with local processing where practical.","Bidirectional compatibility with applicable Adobe formats is a P0 target for the tested scope.","Future cross-app editing, smart export and automation through MD Connect."],"example":"Edit an image, prepare a document and export a submission-ready PDF in a connected workflow.","status":"Product concepts are planned; capabilities and compatibility require implementation and testing."},"office":{"title":"MD Office","tag":"Work. Everyday productivity.","icon":"briefcase","family":"office","desc":"A planned productivity family for documents, spreadsheets, presentations and notes, designed for study, work and everyday organization.","features":["Quillane, Grid Logic, Slidra and Mind Pages.","Faithful document layouts, bilingual workflows and reliable calculation.","Bidirectional Microsoft Office compatibility is a P0 target within declared format profiles.","Future linked charts, tables and project assets through MD Connect."],"example":"Update a calculation in Sheets, then refresh the linked table in a report or presentation with your approval.","status":"Product concepts are planned; no full Office compatibility is claimed today."},"originals":{"title":"MD Originals","tag":"Innovate. Specialized software by MD.","icon":"fingerprint","family":"originals","desc":"The home of MD's specialized products and independent innovations, focused on solving specific problems rather than reproducing a single competitor.","features":["MGhost Signature, Vital Core and Fynex.","Future Monetra, Cipher Lock and Flux Engine concepts.","Privacy-first local workflows, measured performance and safe file handling.","Connect adapters planned for future approved versions."],"example":"Protect creative images with MGhost Signature and organize your files through Fynex as integration becomes available.","status":"Some applications are already released or in development; future integrations and concepts remain planned."}};
function openEcosystemAbout(id,trigger){
 const item=ecosystemAbout[id],d=getProductDialog();if(!item||d.open)return;
 dialogProductId='about-'+id;dialogTrigger=trigger;
 const shell=el('div','productDialogShell aboutDialog'),head=el('div','productDialogHeader'),identity=el('div','productDialogIdentity'),icon=el('span','ecosystemIcon plannedDialogIcon ecosystem-'+item.family);
 icon.append(ecosystemIcon(item.icon));const titles=el('div','productDialogTitles'),title=el('h2','',item.title);title.id='product-details-title';titles.append(el('span','productDialogKicker','ABOUT MD SOFTWARES'),title);identity.append(icon,titles);
 const close=el('button','productDialogClose','×');close.type='button';close.setAttribute('aria-label',t('Close product details'));close.onclick=()=>d.close();head.append(identity,close);
 const desc=el('p','productDialogDescription',item.desc);desc.id='product-details-description';
 const features=el('div','plannedDialogFeatures');features.append(el('h3','productDialogKicker','WHAT IT IS DESIGNED TO DO'));const list=el('ul','');for(const f of item.features)list.append(el('li','',f));features.append(list);
 const example=el('div','productDialogNext');example.append(el('span','productDialogKicker','WORKFLOW EXAMPLE'),el('p','',item.example));
 const status=el('p','subtle aboutStatus',item.status);
 shell.append(head,el('p','aboutDialogTag',item.tag),desc,features,example,status);d.replaceChildren(shell);d.showModal();document.documentElement.classList.add('productDialogOpen');close.focus({preventScroll:true});
}
function bindAbout(button,id){button.type='button';button.dataset.aboutId=id;button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','product-details-dialog');button.onclick=()=>openEcosystemAbout(id,button);}

const mdStandards=[["Performance","Measure startup, responsiveness, processing time and resource use without sacrificing output quality."],["Innovation","Build useful features around real problems, not feature counts."],["Privacy","Prefer local processing and explicit permission for sharing data."],["Compatibility","Test round-trip fidelity within declared format and feature profiles."],["Reliability","Protect originals, test recovery and block known critical regressions."],["Integration","Use a shared, versioned MD Connect contract as it is implemented."]];
const mdTrustTopics=[["Official distribution","Use the official download and release-note links on each released product card. Verify a release's published checksums or signatures when provided; their availability varies by release."],["Privacy and local processing","Local processing and user-controlled sharing are engineering goals. Product-specific behavior and permissions must be evaluated separately; we do not claim that every future app is offline or collects no data."],["Website reports","The current website report form is scoped to Ghost Signature v1.5.3. It asks for explicit consent and states a 90-day retention period for reports and 48 hours for abuse-prevention receipts. Never include passwords, private images or sensitive data."],["Security and evidence","Signed updates, dependency review, safe file handling and compatibility testing are engineering requirements. No blanket security audit, certification or universal compatibility is claimed. Published evidence and known limitations take priority over marketing claims."]];
const mdConnectMapDescriptions={"connect":["Planned interoperability layer","A shared, permission-based local protocol is planned to connect independent applications. No cross-app integration is certified yet."],"hub":["Ecosystem management","Launcher is released. Its future Connect role is to discover compatible applications and coordinate authorized workflows."],"creative":["Creative workflows","Planned image, document, vector, capture and video workflows. Integration is not yet verified."],"office":["Productivity workflows","Planned exchange of documents, spreadsheets, presentations and project data. Integration is not yet verified."],"originals":["Specialized workflows","Existing and planned tools will gain Connect adapters in future approved updates. Integration is not yet verified."]};
function renderPortfolioStats(products){
 const root=$('portfolioStats');if(!root)return;
 const ids=new Set(products.map(p=>p.id)),planned=new Set(ecosystemFamilies.flatMap(f=>f.planned.map(p=>p[0])).filter(id=>!ids.has(id)));
 const rows=[[ecosystemFamilies.filter(f=>f.id!=='hub').length,'Product families'],[products.filter(p=>Boolean(p.released)).length,'Released apps'],[products.length,'Tracked apps'],[planned.size,'Planned concepts']];
 root.replaceChildren();for(const [value,label] of rows){const card=el('div','portfolioStat');card.append(el('strong','',String(value)),el('span','',label));root.append(card);}
}

// MD Standard: original line icons, decorative because each card has a text heading.
const mdStandardIconSpecs=[
 ['performance',['m13 2-9 12h7l-1 8 10-12h-7l1-8Z']],
 ['innovation',['M9 18h6M10 22h4M12 2a7 7 0 0 0-4.2 12.6c.8.6 1.2 1.5 1.2 2.4h6c0-.9.4-1.8 1.2-2.4A7 7 0 0 0 12 2Z']],
 ['privacy',['M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z','m9 12 2 2 4-4']],
 ['compatibility',['M20 7v5h-5M4 17v-5h5','M5.6 9a7 7 0 0 1 11.8-3L20 9M4 15l2.6 3A7 7 0 0 0 18.4 15']],
 ['reliability',['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z','m8 12 3 3 5-6']],
 ['integration',['M12 7v4M5 17v-6h14v6','M9 2h6v5H9z M2 17h6v5H2z M16 17h6v5h-6z']]
];
function mdStandardIcon(index){
 const [kind,paths]=mdStandardIconSpecs[index],mark=el('span','standardIcon standardIcon-'+kind);
 mark.setAttribute('aria-hidden','true');
 const svg=svgEl('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round',focusable:'false','aria-hidden':'true'});
 for(const d of paths)svg.append(svgEl('path',{d}));mark.append(svg);return mark;
}

function renderEcosystemInsights(){
 const root=$('ecosystemInsights');if(!root||root.childElementCount)return;
 const map=el('div','insightPanel connectMapPanel'),mapHead=el('div','insightHeading');mapHead.append(el('h3','','MD Connect — Ecosystem Map'),el('p','subtle','Explore the planned relationship between the platform and product families.'));map.append(mapHead);
 const diagram=el('div','connectDiagram'),links=svgEl('svg',{viewBox:'0 0 300 180',preserveAspectRatio:'none','aria-hidden':'true',class:'connectDiagramLinks'});
 for(const [x,y] of [[150,30],[50,90],[250,90],[150,150]])links.append(svgEl('line',{x1:150,y1:90,x2:x,y2:y,stroke:'currentColor','stroke-width':1.4,'stroke-dasharray':'4 4','vector-effect':'non-scaling-stroke'}));
 diagram.append(links);const buttons=new Map();
 const detail=el('div','connectMapDetail'),title=el('strong'),desc=el('p',''),learn=el('button','connectMapLearn','View full overview');learn.type='button';detail.setAttribute('aria-live','polite');detail.append(title,desc,learn);
 function select(id){for(const [key,button] of buttons)button.setAttribute('aria-pressed',String(key===id));title.textContent=t(mdConnectMapDescriptions[id][0]);desc.textContent=t(mdConnectMapDescriptions[id][1]);learn.onclick=()=>openEcosystemAbout(id,learn);}
 for(const id of ['hub','creative','connect','office','originals']){const item=ecosystemAbout[id],button=el('button','connectNode connectNode-'+id+' ecosystem-'+item.family),icon=el('span','ecosystemIcon');button.type='button';button.dataset.connectNode=id;button.setAttribute('aria-pressed','false');icon.append(ecosystemIcon(item.icon));button.append(icon,el('span','',item.title));button.onclick=()=>select(id);buttons.set(id,button);diagram.append(button);}
 map.append(diagram,detail);select('connect');root.append(map);
 const standards=el('div','insightPanel standardPanel'),standardHead=el('div','insightHeading');standardHead.append(el('h3','','The MD Standard'),el('p','subtle','Our engineering commitments — measured before claims are made.'));standards.append(standardHead);
 const grid=el('div','standardGrid');for(const [name,description] of mdStandards){const item=el('div','standardItem'),icon=mdStandardIcon(grid.childElementCount);item.append(icon,el('strong','',name),el('p','',description));grid.append(item);}standards.append(grid,el('p','standardMotto','Built for Performance. Designed for People.'));root.append(standards);
 const trust=el('div','insightPanel trustPanel');if(sitePage==='about')trust.id='trustSecurity';const trustHead=el('div','insightHeading');trustHead.append(el('h3','',sitePage==='about'?'Trust & Security Center':'Trust & Security'),el('p','subtle','What is established today, and what remains an engineering commitment.'));trust.append(trustHead);
 for(const [label,description] of mdTrustTopics){const topic=el('details','trustTopic'),summary=el('summary','',label);topic.append(summary,el('p','',description));trust.append(topic);}
 const foot=el('div','trustFoot'),comparison=el('a','btn','View version comparison'),report=el('a','btn','Report a problem');comparison.href=sitePage==='legacy'?'#comparison':siteUrl('comparison/');report.href='#reportSystem';foot.append(comparison,report);trust.append(foot);root.append(trust);
}


/* Public concept preview only. No local app discovery, execution, or claimed connections. */
const centerScenarios=[
 {id:'signature',title:'Protect an image',desc:'Open a file, apply a hidden signature and organize the result.',steps:[['Fynex','Select an image'],['MGhost Signature','Preview signing and confirm'],['Fynex','Save a new copy']]},
 {id:'capture',title:'Capture to document',desc:'Turn a screenshot into a protected document.',steps:[['Snap Frame','Capture an image'],['MGhost Signature','Add an ownership signature'],['Papryx','Create a PDF']]},
 {id:'office',title:'Data to presentation',desc:'Use spreadsheet data in a presentation with a reviewed handoff.',steps:[['Grid Logic','Select chart'],['Slidra','Review imported asset'],['Slidra','Save presentation']]}
];
function renderCenterPreview(){
 if(sitePage!=='about'||$('mdCenterPreview'))return;
 const anchor=document.querySelector('.connectMapPanel');if(!anchor)return;
 const root=el('div','insightPanel centerPreview');root.id='mdCenterPreview';
 const head=el('div','insightHeading');head.append(el('h3','','MD Center — Launcher workspace'),el('p','subtle','Explore the proposed local interoperability experience. This website preview cannot detect or operate installed applications.'));root.append(head);
 const roles=el('div','centerRoleGrid');
 for(const [name,description,kind] of [['MD Launcher','Install, update, repair and discover applications.','launcher'],['MD Connect','Versioned local protocol, permissions and verified handoffs.','connect'],['MD Center','Connections, workflow previews, activity and preferences inside Launcher.','briefcase']]){
  const role=el('div','centerRole'),icon=el('span','ecosystemIcon');icon.append(ecosystemIcon(kind));const body=el('div','');body.append(el('strong','',name),el('p','subtle',description));role.append(icon,body);roles.append(role);
 }root.append(roles);
 const kicker=el('p','centerPreviewLabel','Workflow preview · Planned');root.append(kicker);
 const tabs=el('div','centerScenarioTabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',t('Choose a workflow preview'));
 const detail=el('div','centerScenarioDetail');detail.setAttribute('aria-live','polite');
 const choices=[];
 for(const scenario of centerScenarios){const b=el('button','centerScenarioButton',scenario.title);b.type='button';b.dataset.scenario=scenario.id;b.onclick=()=>select(scenario);tabs.append(b);choices.push(b);}
 function select(scenario){
  for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.scenario===scenario.id));
  detail.replaceChildren(el('p','subtle',scenario.desc));const steps=el('ol','centerSteps');
  for(const [app,action] of scenario.steps){const li=el('li','centerStep'),body=el('div','');body.append(el('strong','',app),el('span','subtle',action));li.append(body);steps.append(li);}detail.append(steps,el('p','centerPreviewNotice','Concept only. No files are sent, no commands are executed, and no integration is certified.'));
 }
 root.append(tabs,detail);select(centerScenarios[0]);anchor.after(root);
}

function renderAbout(){
 const top=$('connectAbout');if(top)bindAbout(top,'connect');
 const root=$('aboutCards');if(!root||root.childElementCount)return;
 for(const id of ['connect','hub','creative','office','originals']){
  const item=ecosystemAbout[id],card=el('button','aboutCard ecosystem-'+item.family+(id==='connect'?' aboutMainCard':'')),icon=el('span','ecosystemIcon'),body=el('span','aboutCardBody'),arrow=el('span','aboutArrow','↗');
  icon.append(ecosystemIcon(item.icon));body.append(el('strong','',id==='connect'?'MD Softwares Ecosystem · MD Connect':item.title),el('span','aboutCardTag',item.tag),el('span','aboutCardText',id==='connect'?'Explore our vision for connected applications.':'Explore this part of the ecosystem.'));arrow.setAttribute('aria-hidden','true');card.append(icon,body,arrow);bindAbout(card,id);root.append(card);
 }
}

function renderEcosystemGroups(products){
 const root=$('productList'),groups=new Map(),present=new Set(products.map(p=>p.id));root.replaceChildren();
 let plannedCount=0;
 for(const f of ecosystemFamilies){
  const group=el('div','ecosystemGroup ecosystem-'+f.id),head=el('div','ecosystemGroupHead'),icon=el('span','ecosystemIcon'),label=el('div','ecosystemGroupLabel'),grid=el('div','products ecosystemGrid');
  group.setAttribute('role','group');group.setAttribute('aria-label',t(f.title));
  icon.append(ecosystemIcon(f.icon));const title=el('h3',''),trigger=el('button','ecosystemGroupTrigger',f.title);bindAbout(trigger,f.id);title.append(trigger);label.append(title,el('p','subtle',f.tag));head.append(icon,label);const aboutArrow=el('span','ecosystemAboutArrow','↗');aboutArrow.setAttribute('aria-hidden','true');head.append(aboutArrow);
  const total=f.ids.filter(id=>present.has(id)).length+f.planned.filter(([id])=>!present.has(id)).length;
  if(f.id!=='hub')head.append(el('span','ecosystemFamilyCount',total+' '+t('apps')));
  group.append(head,grid);root.append(group);for(const id of f.ids)groups.set(id,grid);
  for(const [id,name,desc] of f.planned){
   if(present.has(id))continue;plannedCount++;
   const card=el('article','ecosystemPlaceholder'),top=el('div','ecosystemPlannedTop'),mark=el('span','ecosystemAppMark');const logo=el('img','productLogo');logo.src=productLogo(id);logo.alt='';logo.width=38;logo.height=38;mark.append(logo);brandCard(card,id);top.append(mark,el('span','ecosystemPlanned','Planned'));
   const details=el('button','productDetailsButton','View details');details.type='button';details.setAttribute('aria-haspopup','dialog');details.setAttribute('aria-controls','product-details-dialog');const arrow=el('span','productDetailsArrow','↗');arrow.setAttribute('aria-hidden','true');details.append(arrow);
   card.dataset.plannedId=id;card.append(top,el('h4','',name),el('p','',desc),details);
   details.onclick=()=>openPlannedDetails(f,id,name,desc,details);card.addEventListener('click',e=>{if(!e.target.closest('button,a')&&!window.getSelection()?.toString().trim())openPlannedDetails(f,id,name,desc,details);});
   grid.append(card);
  }
 }
 $('count').textContent=products.length+' '+t('tracked apps')+' · '+plannedCount+' '+t('planned concepts');
 return {append(p,card){const grid=groups.get(p.id);if(grid){const firstPlanned=grid.querySelector('.ecosystemPlaceholder');grid.insertBefore(card,firstPlanned);}else{let other=root.querySelector('.ecosystemOther');if(!other){other=el('div','ecosystemGroup ecosystemOther');other.append(el('h3','','Other MD software'),el('div','products ecosystemGrid'));root.append(other);}other.querySelector('.ecosystemGrid').append(card);}}};
}


let resourceCatalog=null;
const resourceCategories=[['all','All resources','M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'],['docs','Documentation','M12 7C9 4 5 4 2 5v15c4-1 7 0 10 2 3-2 6-3 10-2V5c-3-1-7-1-10 2Zm0 0v15'],['downloads','Downloads','M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'],['releases','Release notes','M4 5h16v15H4z M8 2v6m8-6v6M4 10h16m4 4h8'],['setup','Installation','M4 4h16v12H4z M8 21h8m-4-5v5'],['compatibility','Compatibility','M20 7v5h-5M4 17v-5h5M5.6 9a7 7 0 0 1 11.8-3L20 9M4 15l2.6 3A7 7 0 0 0 18.4 15'],['help','Help & FAQ','M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm-3-13a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2.2m0 3v.1']];
let resourceState={family:'all',query:'',category:'all',includePlanned:false,open:new Set()};
function resourceIcon(path){const svg=svgEl('svg',{viewBox:'0 0 24 24',width:21,height:21,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});svg.append(svgEl('path',{d:path}));return svg;}
async function refreshResourceCatalog(){try{const r=await fetch(siteUrl('resources.json'),{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Unavailable');const data=await r.json();if(data.schemaVersion!==1||!data.products||typeof data.products!=='object')throw Error('Invalid resources');for(const item of Object.values(data.products)){for(const url of [item.guide?.url,item.releases,item.changelog,...(item.topics||[]).map(x=>x.source)].filter(Boolean))safeLink(url);}resourceCatalog=data;return true;}catch(_){return false;}}
function resourceEntries(p){
 const c=resourceCatalog?.products?.[p.id]||{},rows=[];
 const add=(category,title,url,desc,docVersion)=>{if(!url)return;try{safeLink(url);rows.push({category,title,url,desc,version:docVersion});}catch(_){}};
 if(p.released){add('downloads','Official installer',p.released.download,'Latest published Windows installer.',p.released.version);add('releases','Current release notes',p.released.url,'Official release details and assets.',p.released.version);}
 const guide=c.guide;add('docs','User guide',guide?.url||p.guide,guide?.version?'Version-specific documentation.':'Published guide · version not confirmed.',guide?.version);
 add('releases','Release history',c.releases||p.releases,'All published releases.');
 add('releases','Changelog',c.changelog||p.changelog,'Published changes and known limitations.');
 for(const item of c.topics||[]){if(typeof item.text==='string'&&typeof item.title==='string')rows.push({...item,url:item.source,desc:item.text,topic:true});}
 return rows;
}
function renderResourceCenter(products){
 const root=$('resourceList'),tools=$('resourceCenterTools'),support=$('ecosystemResources');if(!root||!tools||sitePage!=='resources')return;
 for(const d of root.querySelectorAll('details.resourceProduct')){if(d.open)resourceState.open.add(d.dataset.productId);else resourceState.open.delete(d.dataset.productId);}
 const familyOf=id=>ecosystemFamilies.find(f=>f.ids.includes(id));
 const actual=products.map(p=>({...p,family:familyOf(p.id),entries:resourceEntries(p)}));if(requestedProduct&&!tools.childElementCount){const p=actual.find(p=>p.id===requestedProduct);if(p){resourceState.query=p.name;resourceState.open.add(p.id);}}
 const ids=new Set(actual.map(p=>p.id)),planned=ecosystemFamilies.flatMap(f=>f.planned.filter(([id])=>!ids.has(id)).map(([id,name,description])=>({id,name,description,family:f,entries:[],concept:true})));
 const all=[...actual,...planned];
 if(!tools.childElementCount){
  const controls=el('div','resourceControls'),searchLabel=el('label','resourceField'),input=el('input','resourceSearch');input.type='search';input.placeholder=t('Search products and resources');input.id='resource-search';searchLabel.append(el('span','','Search'),input);
  const familyLabel=el('label','resourceField'),family=el('select','resourceFamily');family.id='resource-family';familyLabel.append(el('span','','Product family'),family);
  for(const [id,name] of [['all','All products'],...ecosystemFamilies.map(f=>[f.id,f.title])]){const option=el('option','',name);option.value=id;family.append(option);}
  const showLabel=el('label','resourceShowPlanned'),show=el('input');show.type='checkbox';show.id='resource-show-planned';showLabel.append(show,el('span','','Include planned concepts'));controls.append(searchLabel,familyLabel,showLabel);tools.append(controls);
  const categories=el('div','resourceCategoryGrid');for(const [id,name,path] of resourceCategories){const b=el('button','resourceCategory');b.type='button';b.dataset.category=id;b.append(resourceIcon(path),el('span','',name));categories.append(b);}tools.append(categories);
  const summary=el('p','subtle resourceResultCount');summary.id='resource-result-count';summary.setAttribute('aria-live','polite');tools.append(summary);
 }
 const query=$('resource-search'),family=$('resource-family'),show=$('resource-show-planned');
 function draw(){
  for(const b of tools.querySelectorAll('.resourceCategory'))b.setAttribute('aria-pressed',String(b.dataset.category===resourceState.category));
  const needle=resourceState.query.toLowerCase().trim();
  const filtered=all.filter(p=>{
   if(resourceState.family!=='all'&&p.family?.id!==resourceState.family)return false;
   if(p.concept&&!resourceState.includePlanned&&resourceState.family==='all'&&!needle)return false;
   const hay=[p.name,p.description,p.family?.title,...p.entries.flatMap(e=>[e.title,e.desc])].filter(Boolean).join(' ').toLowerCase();
   return !needle||hay.includes(needle);
  });
  root.replaceChildren();$('resource-result-count').textContent=filtered.length+' '+t('matching products');
  for(const p of filtered){
   const d=el('details','resourceProduct ecosystem-'+(p.family?.id||'hub'));d.dataset.productId=p.id;d.open=resourceState.open.has(p.id);
   const summary=el('summary','resourceProductSummary'),icon=el('span','resourceProductIcon');{const img=el('img','');img.src=productLogo(p.id);img.alt='';img.width=38;img.height=38;icon.append(img);}
   const identity=el('span','resourceProductIdentity');identity.append(el('strong','',p.name),el('span','subtle',p.released?'v'+p.released.version+' · '+t('Released'):p.concept?t('Planned'):t('In development')));
   summary.append(icon,identity,el('span','resourceProductChevron','⌄'));d.append(summary);
   const content=el('div','resourceProductContent'),matches=p.entries.filter(e=>resourceState.category==='all'||e.category===resourceState.category);
   if(p.platform)content.append(el('p','subtle',p.platform));
   if(!matches.length)content.append(el('p','resourceUnavailable',p.released?'No published resources in this category yet.':p.concept?'Documentation will be published when this concept becomes an active product.':'Public documentation and installers are not available yet.'));
   for(const e of matches){
    const item=el('div','resourceEntry resourceCompactEntry'),label=el('div','resourceEntryLabel'),mark=el('span','resourceEntryIcon');mark.append(resourceIcon(resourceCategories.find(c=>c[0]===e.category)?.[2]||resourceCategories[1][2]));label.append(el('strong','',e.title));
    if(e.version){const outdated=p.released&&e.version!==p.released.version;label.append(el('span','resourceVersion',outdated?'v'+e.version+' · '+t('Historical reference — not current'): 'v'+e.version));}
    const a=link(e.topic?'Source':e.category==='downloads'?'Download':'Open',e.url,'resource resourceEntryLink');const info=el('details','resourceEntryInfo'),infoSummary=el('summary','','Details');info.append(infoSummary,el('p','subtle',e.desc));item.append(mark,label,a,info);content.append(item);
   }
   if(!p.concept&&!p.released){const a=el('a','btn','View development status');a.href=siteUrl('development/?product='+encodeURIComponent(p.id));content.append(a);}
   if(p.released&&resourceState.category==='all'&&!p.entries.some(e=>e.category==='compatibility'))content.append(el('p','subtle','Format compatibility profile not published.'));
   d.append(content);d.addEventListener('toggle',()=>{if(d.open)resourceState.open.add(p.id);else resourceState.open.delete(p.id);});root.append(d);
  }
  if(!filtered.length)root.append(el('p','resourceUnavailable','No matching products. Try another search or family.'));
 }
 query.value=resourceState.query;family.value=resourceState.family;show.checked=resourceState.includePlanned;
 query.oninput=()=>{resourceState.query=query.value;draw();};family.onchange=()=>{resourceState.family=family.value;draw();};show.onchange=()=>{resourceState.includePlanned=show.checked;draw();};
 for(const b of tools.querySelectorAll('.resourceCategory'))b.onclick=()=>{resourceState.category=b.dataset.category;draw();};
 draw();
 if(!support.childElementCount){
  support.append(el('h3','','Ecosystem resources'));
  for(const [title,desc,path] of [['MD Connect','Planned interoperability architecture and ecosystem overview.','about/'],['Trust & Security','Official distribution, privacy and download verification guidance.','about/'],['Version comparison','Published versions, measurements and available evidence.','comparison/'],['Help & Support','The existing report form currently supports Ghost Signature v1.5.3.','about/#reportSystem']]){const a=el('a','resource ecosystemResourceLink');a.href=siteUrl(path);a.append(el('strong','',title),el('p','subtle',desc));support.append(a);}
  support.append(el('p','subtle','Microsoft and Adobe format compatibility documentation will be published after verified testing. Private engineering documentation is not publicly exposed.'));
 }
}


/* Independent site-wide navigation and public information, no account or tracking. */
let sitePublicProducts=null,siteSearchCatalog=null,siteSearchDialog=null,siteSearchTrigger=null,siteSearchLoaded=false,siteSearchBusy=false,siteSearchUnavailable=false,siteSearchGeneration=0;
const siteSections=[['Home','Products, official applications, ecosystem',''],['Development','Live progress, milestones, roadmap and upcoming versions','development/'],['Comparison','Published versions, performance, languages and benchmarks','comparison/'],['Resources','Documentation, downloads, user guides and help','resources/'],['MD Pulse','News, ideas, coming soon and feature requests','pulse/'],['MD Insider','Early access, preview testing and enrollment information','insider/'],['Performance Center','Measured benchmark evidence','comparison/#performanceCenter'],['Format Compatibility Center','Adobe and Microsoft format targets','resources/#formatCompatibility'],['MD Connect Compatibility Center','Planned cross-version integrations','about/#connectCompatibility'],['MD System Status','Public service verification state','about/#systemStatus'],['About','MD Connect, MD Center, MD Standard, privacy and trust','about/'],['Report a problem','Support and feedback for Ghost Signature v1.5.3','about/#reportSystem']];
function searchGlyph(){return resourceIcon('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm6 14 5 5');}
function searchIndex(){
 const items=siteSections.map(([title,desc,url])=>({title,desc,url:siteUrl(url||'./'),kind:'Page'}));
 const products=sitePublicProducts||[],ids=new Set(products.map(p=>p.id));
 for(const p of products){
  const name=p.id==='ghost-signature'?'MGhost Signature':p.name;
  items.push({title:name,desc:p.description||p.platform,url:siteUrl('?product='+encodeURIComponent(p.id)),kind:'Product'});
  items.push({title:name+' · Development',desc:'Current development and release readiness',url:siteUrl('development/?product='+encodeURIComponent(p.id)),kind:'Development'});
  items.push({title:name+' · Resources',desc:'Official downloads, documentation and help',url:siteUrl('resources/?product='+encodeURIComponent(p.id)),kind:'Resources'});
  const meta=siteSearchCatalog?.products?.[p.id]||resourceCatalog?.products?.[p.id]||{};
  for(const topic of meta.topics||[])if(typeof topic.title==='string')items.push({title:name+' · '+topic.title,desc:topic.text,url:siteUrl('resources/?product='+encodeURIComponent(p.id)),kind:'Documentation'});
  if(p.released)items.push({title:name+' v'+p.released.version,desc:'Published release · official release notes and downloads',url:siteUrl('resources/?product='+encodeURIComponent(p.id)),kind:'Release'});
 }
 for(const f of ecosystemFamilies)for(const [id,name,desc] of f.planned)if(!ids.has(id))items.push({title:name,desc:desc+' · Planned concept',url:siteUrl('?product='+encodeURIComponent(id)),kind:'Planned'});
 return items;
}
async function loadSiteSearch(){
 if(siteSearchBusy||siteSearchLoaded)return;siteSearchBusy=true;siteSearchUnavailable=false;
 try{
  const [progress,resources]=await Promise.allSettled([fetch(siteUrl('progress.json'),{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>{if(!r.ok)throw Error();return r.json();}),fetch(siteUrl('resources.json'),{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>{if(!r.ok)throw Error();return r.json();})]);
  if(progress.status==='fulfilled'&&progress.value.schemaVersion===1&&Array.isArray(progress.value.products))sitePublicProducts=sitePublicProducts||brandedProducts(progress.value.products);
  if(resources.status==='fulfilled'&&resources.value.schemaVersion===1&&resources.value.products)siteSearchCatalog=resources.value;
  siteSearchLoaded=Boolean(sitePublicProducts&&siteSearchCatalog);siteSearchUnavailable=!siteSearchLoaded;
 }finally{siteSearchBusy=false;}
}
function openSiteSearch(){
 if(!siteSearchDialog){
  const d=el('dialog','siteSearchDialog'),shell=el('div','siteSearchShell'),head=el('div','siteSearchHeader'),title=el('h2','','Search MD Softwares'),close=el('button','siteSearchClose','×');
  d.id='site-search-dialog';title.id='site-search-title';d.setAttribute('aria-labelledby',title.id);close.type='button';close.setAttribute('aria-label',t('Close search'));close.onclick=()=>d.close();head.append(title,close);
  const field=el('label','siteSearchField'),input=el('input');input.type='search';input.id='site-search-input';input.placeholder=t('Search products, documentation and pages');field.append(el('span','siteSrOnly','Search MD Softwares'),searchGlyph(),input);
  const status=el('p','subtle siteSearchStatus');status.setAttribute('aria-live','polite');const results=el('div','siteSearchResults');
  function draw(){const query=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean),matches=searchIndex().filter(x=>query.every(q=>(x.title+' '+x.desc+' '+x.kind).toLowerCase().includes(q)));results.replaceChildren();
   status.textContent=siteSearchBusy?t('Loading searchable resources…'):siteSearchUnavailable?t('Some resources are unavailable. Page links remain available.'):matches.length+' '+t('matching results');
   for(const item of matches.slice(0,30)){const a=el('a','siteSearchResult');a.href=item.url;a.append(el('strong','',item.title),el('span','subtle',item.desc),el('small','',item.kind));results.append(a);}
   if(!matches.length&&!siteSearchBusy)results.append(el('p','subtle','No matching results. Try a different search.'));
  }
  input.oninput=draw;input.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=results.querySelector('a');if(a){e.preventDefault();a.click();}}});shell.append(head,field,status,results);d.append(shell);document.body.append(d);
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();d.close();}});d.addEventListener('close',()=>siteSearchTrigger?.focus({preventScroll:true}));d.addEventListener('click',e=>{if(e.target===d)d.close();});siteSearchDialog=d;d.draw=draw;
 }
 if(siteSearchDialog.open)return;siteSearchDialog.showModal();$('site-search-input').focus();siteSearchDialog.draw();const generation=++siteSearchGeneration;const pending=loadSiteSearch();siteSearchDialog.draw();pending.then(()=>{if(generation===siteSearchGeneration&&siteSearchDialog.open)siteSearchDialog.draw();});
}

function initMobileMenu(){
 const header=document.querySelector('header.top'),nav=header?.querySelector('nav[aria-label="Main navigation"]'),controls=header?.querySelector('.headerControls');if(!nav||!controls)return;
 const button=el('button','siteMenuButton');button.type='button';button.id='site-menu-toggle';nav.id='site-main-nav';button.setAttribute('aria-controls',nav.id);button.setAttribute('aria-label','Open navigation');button.setAttribute('aria-expanded','false');button.append(resourceIcon('M4 6h16M4 12h16M4 18h16'));controls.append(button);
 const small=matchMedia('(max-width:1100px)');let open=false;
 function setOpen(next,focus=false){open=Boolean(next&&small.matches);header.classList.toggle('siteMenuOpen',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close navigation':'Open navigation');if(focus&&small.matches)button.focus();syncHeaderOffset();}
 header.classList.add('siteMenuReady');button.onclick=()=>setOpen(!open);
 small.addEventListener('change',()=>setOpen(false));
 header.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.preventDefault();setOpen(false,true);}});
 document.addEventListener('pointerdown',e=>{if(open&&!header.contains(e.target))setOpen(false);});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
 setOpen(false);
}

function initSiteQuality(){
 if(sitePage==='legacy')return;
 const main=$('home');main.tabIndex=-1;const skip=el('a','siteSkip','Skip to main content');skip.href='#home';document.body.prepend(skip);skip.onclick=e=>{e.preventDefault();main.focus({preventScroll:true});main.scrollIntoView({block:'start'});};
 const controls=document.querySelector('.headerControls'),button=el('button','siteSearchButton');button.type='button';button.id='site-search-open';button.setAttribute('aria-label',t('Search website'));button.setAttribute('aria-haspopup','dialog');button.append(searchGlyph());button.onclick=openSiteSearch;controls.prepend(button);siteSearchTrigger=button;initMobileMenu();
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSiteSearch();}});
 if(sitePage!=='home'){const crumb=el('nav','siteBreadcrumb'),home=el('a','','Home');home.href=siteUrl('./');crumb.setAttribute('aria-label',t('Breadcrumb'));const current=el('span','',sitePage==='pulse'?'MD Pulse':sitePage==='insider'?'MD Insider':sitePage[0].toUpperCase()+sitePage.slice(1));current.setAttribute('aria-current','location');crumb.append(home,el('span','siteBreadcrumbDivider','/'),current);main.prepend(crumb);}
 const top=el('button','siteBackTop','Back to top');top.type='button';top.onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('footer')?.append(top);
 if(sitePage!=='about'&&sitePage!=='pulse'&&sitePage!=='insider'){const status=el('div','siteLoadStatus');status.id='site-load-status';status.setAttribute('role','status');status.textContent=t('Loading verified public data…');main.insertBefore(status,main.querySelector('section')); }
}
function siteLoadState(mode){const status=$('site-load-status');if(!status)return;status.replaceChildren();status.hidden=mode==='ready';if(mode==='ready')return;status.append(el('span','',mode==='cached'?'Live connection unavailable — showing previously loaded data.':mode==='loading'?'Loading verified public data…':'Public data unavailable. Please retry.'));if(mode!=='loading'){const retry=el('button','btn','Retry');retry.type='button';retry.onclick=()=>{siteLoadState('loading');refreshDashboard(true);};status.append(retry);}}
let directProductOpened=false;
function openRequestedProduct(products){
 if(sitePage!=='home'||!requestedProduct||directProductOpened)return;directProductOpened=true;
 const p=products.find(p=>p.id===requestedProduct);if(p){const card=[...document.querySelectorAll('.product')].find(n=>n.dataset.productId===p.id);if(card)openProductDetails(p,card.querySelector('.productDetailsButton'));return;}
 const planned=[...document.querySelectorAll('.ecosystemPlaceholder')].find(n=>n.dataset.plannedId===requestedProduct);planned?.querySelector('.productDetailsButton')?.click();
}
function renderPublicReleaseNews(products){
 if(sitePage!=='resources')return;let root=$('publicReleaseNews');if(!root){root=el('div','publicReleaseNews');root.id='publicReleaseNews';$('ecosystemResources').after(root);}root.replaceChildren();
 root.append(el('h3','','Latest published releases'),el('p','subtle','Generated from official release records, not development estimates.'));
 for(const p of products.filter(p=>p.released).sort((a,b)=>Date.parse(b.released.publishedAt)-Date.parse(a.released.publishedAt))){const row=el('div','publicReleaseRow'),body=el('div','');body.append(el('strong','',p.name+' v'+p.released.version),el('span','subtle',p.released.publishedAt.slice(0,10)+' · '+t('Published')));row.append(body,link('Release notes',p.released.url,'btn'));root.append(row);}
}
function renderResourceSafety(){
 const root=$('ecosystemResources');if(!root||$('resourceSafety'))return;const panel=el('div','resourceSafety');panel.id='resourceSafety';panel.append(el('h3','','Download verification & help'));
 for(const [title,desc] of [
 ['How do I identify an official installer?','Use the Download or Current release notes link for the published version. Check that the download belongs to the official GitHub release repository.'],
 ['What do .sig and latest.json mean?','These are update verification assets when supplied. They are not first-time installers, and an updater signature is not the same as a Windows publisher certificate.'],
 ['What if a checksum is published?','Compare the SHA-256 checksum of the downloaded file against the checksum published for that exact release. Do not install a file that fails the check.'],
 ['Can I use all MD Connect integrations now?','MD Connect remains planned. Current interoperability and competitor format support are not certified; consult version-specific documentation for published capabilities.'],
 ['Where can I report a problem?','The current report form is specifically scoped to Ghost Signature v1.5.3. Do not send passwords, private images or sensitive personal details.']
 ]){const d=el('details','trustTopic');d.append(el('summary','',title),el('p','',desc));panel.append(d);}
 const a=el('a','btn','Trust & Security');a.href=siteUrl('about/');panel.append(a);root.after(panel);
}

function render(m){getProductDialog();renderAbout();if(m.schemaVersion!==1||!Array.isArray(m.products))throw Error('Unsupported progress data');m.products=brandedProducts(m.products);sitePublicProducts=m.products;renderPortfolioStats(m.products);renderEcosystemInsights();if($('count'))$('count').textContent=t(m.products.length+' product'+(m.products.length===1?'':'s'));if($('updated'))$('updated').textContent=t('Reviewed '+m.updatedAt);if($('methodology'))$('methodology').textContent=t(m.methodology.description);
completionProducts=new Map();
 const products=[...m.products].sort((a,b)=>Number(b.id==='md-launcher')-Number(a.id==='md-launcher'));if($('progressList')){progressPicker(products);if(!lastSnapshot&&requestedProduct)selectProgressProduct?.(requestedProduct);}const ecosystem=$('productList')?renderEcosystemGroups(products):null;
for(const p of products){if(p.released&&!version.test(p.released.version))throw Error('Invalid release version');if(ecosystem){const card=el('article','product'),row=el('div','row'),mark=el('span','productIcon');const img=el('img','productLogo');img.src=productLogo(p.id);img.alt='';img.width=52;img.height=52;mark.append(img);row.append(mark,el('span','tag',p.released?'v'+p.released.version+' · Released':'Coming soon'));card.append(row,el('h3','',p.name),el('p','',p.description),el('span','subtle',p.platform+(p.id==='ghost-signature'?' · Local processing':'')));const actions=el('div','actions');if(p.released)actions.append(link('Download v'+p.released.version,p.released.download,'btn primary'),link('Release notes',p.released.url));else{const pending=el('button','btn','Download — coming soon');pending.disabled=true;pending.type='button';actions.append(pending);}card.append(actions);attachProductDetails(card,p);ecosystem.append(p,card);}
const resources=[['User guide','Installation, tools and troubleshooting.',p.guide],['Changelog','Published features and improvements.',p.changelog],['All releases','Official version history and downloads.',p.releases]];for(const [title,desc,url] of resources){if(sitePage==='resources'||!url||!$('resourceList'))continue;const a=link('',url,'resource');a.append(el('strong','',p.name+' · '+title),el('p','',desc));$('resourceList').append(a);}
if(!$('progressList'))continue;
if(!p.next||isEmptyCycle(p.next)){completionProducts.set(p.id,{product:p,percent:p.released?100:0,reviewedAt:m.updatedAt});const idle=progressPanel(p,p.released?100:0);idle.append(renderReadiness(p,[],p.released?100:0,null));renderHistory(p,idle);continue;}if(p.next.version!=null&&!version.test(p.next.version))throw Error('Invalid target version');
const raw=p.next.milestones||[],groups=featuresByMilestone(p,raw);
const milestones=raw.map(x=>{const features=groups.get(x.id)||[];return {...x,features,status:deriveStageStatus(x,features)};});
const weights=p.next.weights||p.weights||(p.id==='ghost-signature'?m.methodology.weights:null),percent=readinessPercent(milestones,weights);
completionProducts.set(p.id,{product:p,percent,reviewedAt:m.updatedAt});
 const c=progressPanel(p,percent);
if(p.next.summary)c.append(el('p','updateSummary',p.next.summary));
c.append(renderReadiness(p,milestones,percent,weights));
const blockerPanel=el('section','blockerPanel');blockerPanel.append(el('h4','','What is blocking release?'),el('p','subtle','Outstanding requirements before this update becomes publicly available.'));
const blockers=p.next.blockers||[];if(!blockers.length)blockerPanel.append(el('p','subtle','No outstanding blockers recorded.'));
for(const b of blockers){const item=el('div','blockerItem'),body=el('div','blockerBody');body.append(el('strong','',b.title),el('p','',b.detail),el('small','',b.impact));item.append(el('span','blockerMark','!'),body,el('span','status',states[b.status]||'Pending'));blockerPanel.append(item);}c.append(blockerPanel);
const changes=el('details','changes');changes.dataset.disclosure='changes';const changesSummary=el('summary','changesSummary'),changesLabel=el('span','changesLabel');changesLabel.append(el('strong','','Detailed update notes'),el('span','subtle','Added, changed, fixed, removed and compatibility'));changesSummary.append(changesLabel,el('span','changesToggle',''));changes.append(changesSummary,el('p','subtle','Proposed changes for the upcoming release. Testing labels distinguish implementation from completed validation.'));
for(const [key,label,mark] of [['added','Added','+'],['changed','Changed','↻'],['fixed','Fixed','✓'],['removed','Removed / replaced','−'],['compatibility','Compatibility','↔']]){const group=el('details','changeGroup '+key);group.dataset.disclosure='change-'+key;const heading=el('summary');heading.append(el('span','changeMark',mark),el('strong','',label),el('span','changeCount',String((p.next.changes?.[key]||[]).length)));group.append(heading);const items=p.next.changes?.[key]||[];if(!items.length)group.append(el('p','subtle','None recorded.'));for(const x of items){const item=el('div','changeItem'),body=el('div');body.append(el('strong','',x.title),el('p','',x.detail));if(x.checks?.length){const list=el('ul','subcheckList');for(const c of x.checks){const li=el('li','subcheck');li.dataset.state=c.status;li.append(el('span','subcheckDot',c.status==='complete'?'✓':'○'),el('span','',c.title),el('small','',states[c.status]||'Pending'));list.append(li);}body.append(list);}const tracked=milestones.flatMap(m=>m.features||[]).find(f=>f.title===x.title)||x;const status=el('span','status',featureLabel(tracked.status));status.append(el('span','subtle taskCredit','Weight: '+percentLabel(tracked.weight??0)+' · Earned: '+percentLabel(earnedWeight(tracked.status,tracked.weight??0))));item.append(body,status);group.append(item);}changes.append(group);}c.append(changes);
const ms=el('details','milestonePanel');ms.dataset.disclosure='milestones';ms.append(el('summary','','Verification milestones'));for(const x of milestones){if(!states[x.status])throw Error('Unknown milestone status');const a=el('div','milestone '+x.status),body=el('div');body.append(el('strong','',x.title),el('p','',x.detail));const status=el('span','status',stageLabel(x));status.append(el('span','subtle taskCredit','Weight: '+percentLabel(weights?.[x.id]??null)+' · Earned: '+percentLabel(weights?milestoneCredit(x,weights[x.id]):null)));a.append(el('span','state',x.status==='complete'?'✓':x.status==='testing'?'○':'○'),body,status);ms.append(a);}c.append(ms);
if(p.next.notes?.length){const note=el('details','knownNotes');note.dataset.disclosure='limitations';note.append(el('summary','','Current limitations & notes'));const ul=el('ul');for(const x of p.next.notes)ul.append(el('li','',x));note.append(ul);c.append(note);}
renderHistory(p,c);
 }if(sitePage==='resources'){renderResourceCenter(products);renderResourceSafety();renderPublicReleaseNews(products);}openRequestedProduct(products);renderCompletion();}
const cmp=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i];}return 0;};

const metricNumber=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
function comparisonBar(value,max,label){const bar=el('progress','compareBar');bar.max=max||1;bar.value=value;bar.setAttribute('aria-label',t(label));return bar;}
function comparisonDelta(m){
 if(!Number.isFinite(m.before)||!Number.isFinite(m.after)||m.before<0||m.after<0||m.before===0)return null;
 return (m.direction==='lower'?m.before-m.after:m.after-m.before)/m.before*100;
}
function comparisonDeltaLabel(m){
 const delta=comparisonDelta(m);
 const known=Number.isFinite(m.before)&&Number.isFinite(m.after)&&m.before>=0&&m.after>=0;
 const label=!known?'Not measured':delta===null?'Percentage unavailable':delta===0?'No measured change':metricNumber(Math.abs(delta))+'% '+(delta>0?'better':'worse');
 return el('span',delta>0?'compareGain':delta<0?'compareLoss':'compareUnknown',label);
}
function compareMetric(m,from,to){
 const row=el('div','compareMetric'),head=el('div','compareMetricHead');head.append(el('strong','',m.label));row.append(head);
 const delta=m.nativeReference?el('span','compareUnknown','No matched benchmark'):comparisonDeltaLabel(m);head.append(delta);
 if(m.referenceOnly)delta.title=t('Separate benchmark runs; observed difference only, not a verified performance change.');
 const valid=n=>Number.isFinite(n)&&n>=0;
 if(!valid(m.before)&&!valid(m.after)||!m.referenceOnly&&(!valid(m.before)||!valid(m.after))){
  const track=el('div','compareMissing');track.append(el('span','','Benchmark unavailable'));row.append(track);return row;
 }
 const scale=Math.max(1,...[m.before,m.after].filter(valid));
 for(const [v,n,k,detail] of [[from,m.before,'old',m.beforeDetail],[to,m.after,'new',m.afterDetail]]){
  const line=el('div','compareBarLine '+k);
  const track=valid(n)?comparisonBar(n,scale,m.label+' v'+v+(m.referenceOnly?' · separate benchmark run':'')):el('div','compareMissing');
  if(!valid(n))track.setAttribute('aria-label',t('Benchmark unavailable'));
  line.append(el('span','','v'+v),track,el('strong','',valid(n)?metricNumber(n)+' '+m.unit:'Not measured'));
  if(detail)line.title=t(detail);
  row.append(line);
 }
 if(m.detail)row.title=t(m.detail);return row;
}
// Unmatched runs: show observed numerical differences, not verified performance improvements.
function independentBenchmark(product,version,id){
 for(const pair of product.benchmarks){
  if(pair.from!==version&&pair.to!==version)continue;
  const metric=pair.metrics.find(m=>m.id===id);
  const value=metric&&(pair.from===version?metric.before:metric.after);
  if(Number.isFinite(value)&&value>=0)return {value,detail:metric.detail};
 }
 return null;
}
function independentMetric(def,product,from,to,nativeReference=false){
 const before=independentBenchmark(product,from,def.id),after=independentBenchmark(product,to,def.id);
 return compareMetric({...def,before:before?.value??null,after:after?.value??null,beforeDetail:before?.detail,afterDetail:after?.detail,referenceOnly:true,nativeReference},from,to);
}
const missingFeature={state:'unknown',text:'Not documented for this version'};
const featureStates={available:'Available',improved:'Available',unavailable:'Not available',unknown:'Not verified'};
function featureCell(v,f){const cell=el('div','featureCell');cell.append(el('span','featureVersion','v'+v));const status=el('span','featureStatus',featureStates[f.state]||'Not verified');status.dataset.state=f.state;cell.append(status,el('p','',f.text));return cell;}
function featureResult(a,b,from,to){if(a.state==='unknown'||b.state==='unknown')return ['unknown','Not fully verified'];if(from===to)return ['same','Same version'];if(a.state==='unavailable'&&b.state!=='unavailable')return ['added','Added in v'+to];if(a.state!=='unavailable'&&b.state==='unavailable')return ['changed','Unavailable in v'+to];if(a.state===b.state&&a.text===b.text||a.state==='unavailable'&&b.state==='unavailable')return ['same','Unchanged'];if(cmp(from,to)<0&&b.state==='improved')return ['added','Improved in v'+to];if(cmp(from,to)>0&&a.state==='improved')return ['changed','Improved in v'+from];return ['same','Available in both'];}
async function publicVersionList(){const found=[];try{for(let page=1;page<=20;page++){const r=await fetch('https://api.github.com/repos/MedoDabess/Ghost-Signature-Releases/releases?per_page=100&page='+page,{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Unavailable');const items=await r.json();if(!Array.isArray(items))throw Error('Invalid release list');for(const x of items){const v=x.tag_name?.replace(/^v/,'');if(version.test(v||'')&&!x.draft&&!x.prerelease&&x.published_at)found.push(v);}if(items.length<100)return found;}return found;}catch(_){return null;}}
let comparisonProduct='ghost-signature';
const comparisonSelections=new Map();
function renderComparisons(data,manifest,live){
 if(data.schemaVersion!==2||!Array.isArray(data.products))throw Error('Unsupported comparison data');
 const host=$('comparisonList');host.replaceChildren();
 if(!manifest.products.some(p=>p.id===comparisonProduct))comparisonProduct=manifest.products[0]?.id;
 function comparisonHeading(status){const head=el('div','comparisonHead'),heading=el('h3','comparisonProductTitle'),picker=el('span','comparisonTitleControl'),selector=el('select','comparisonTitleSelect');selector.id='compare-product';selector.setAttribute('aria-label',t('Choose product'));for(const p of manifest.products){const option=el('option','',p.name);option.value=p.id;selector.append(option);}selector.value=comparisonProduct;const arrow=el('span','comparisonTitleArrow');arrow.setAttribute('aria-hidden','true');picker.append(selector,arrow);heading.append(picker);head.append(heading,el('span','subtle',status));selector.onchange=()=>{comparisonProduct=selector.value;renderComparisons(data,manifest,live);$('compare-product')?.focus();};return head;}
 const selectedProduct=manifest.products.find(p=>p.id===comparisonProduct),product=data.products.find(p=>p.id===comparisonProduct);
 const published=selectedProduct?.released?.version;
 if(!published){const empty=el('article','comparisonCard');empty.append(comparisonHeading('Not released'),el('p','comparisonSummary',selectedProduct?.next?.version?'First version v'+selectedProduct.next.version+' is planned or in development. Official feature and performance comparisons will appear after verified releases.':'No official versions have been published yet. Published versions will appear here once released.'));host.append(empty);return;}
 if(!product){const empty=el('article','comparisonCard');empty.append(comparisonHeading('Published versions only'),el('p','comparisonSummary','Published version: v'+published+'. Detailed comparison data is not yet available.'));host.append(empty);return;}
 {
 const records=new Map(product.versions.map(v=>[v.version,v]));const choices=[...new Set([...(product.id==='ghost-signature'?(live||[]):[]),...product.versions.filter(x=>cmp(x.version,published)<=0).map(x=>x.version),published])].filter(v=>version.test(v)).sort(cmp);if(!choices.length)return;
 if(choices.length===1){
 const record=records.get(choices[0]),card=el('article','comparisonCard');
 card.append(comparisonHeading('Published versions only'),el('p','comparisonSummary',"This is the first published version. Feature details are available now; a performance comparison requires a second public release and matched measurements."));
 const versionBox=el('div','compareVersion');versionBox.append(el('strong','','v'+choices[0]),el('span','subtle',record?.kind||'Published · detailed data pending'));card.append(versionBox,languageComparisonSlot(product.id,[choices[0]]));
 if(product.id==='md-launcher'){
 const group=el('details','launcherPerfDisclosure');const summary=el('summary','featureDisclosureSummary');summary.append(el('strong','','Performance & speed'),el('span','featureDisclosureToggle'));group.append(summary);
 const content=el('div','launcherPerfContent'),baseline=product.performanceBaseline;
 content.append(el('p','subtle','Measured baseline · shorter bars mean faster within each group. Simulated operations are not real Windows installation times.'));
 const simulated=new Set(['install-flow','uninstall-flow']);
 for(const [label,defs] of [['Interface & catalog',product.metricDefinitions.filter(d=>!simulated.has(d.id))],['Simulated install & uninstall',product.metricDefinitions.filter(d=>simulated.has(d.id))]]){
 const section=el('div','launcherPerfSection');section.append(el('h5','launcherPerfSectionTitle',label));
 const scale=Math.max(1,...defs.map(d=>baseline?.metrics?.[d.id]?.median||0));
 for(const def of defs){
 const metric=baseline?.metrics?.[def.id],row=el('div','launcherPerfRow'),heading=el('div','compareMetricHead');
 heading.append(el('strong','',def.label));if(!metric)heading.append(el('span','compareUnknown','Awaiting benchmark'));row.append(heading);
 const track=comparisonBar(metric?.median||0,scale,def.label+' · '+(metric?'Measured baseline':'Awaiting benchmark'));track.classList.add('launcherPerfTrack');if(metric)track.classList.add('launcherPerfMeasured');else track.classList.add('launcherPerfPending');row.append(track);section.append(row);
 }
 content.append(section);
 }
 const nativeSection=el('div','launcherPerfSection');nativeSection.append(el('h5','launcherPerfSectionTitle','Native Windows'));
 for(const label of ['Native Windows startup','Native Windows RAM']){const row=el('div','launcherPerfRow'),heading=el('div','compareMetricHead');heading.append(el('strong','',label),el('span','compareUnknown','Not measured'));const track=comparisonBar(0,1,label+' · Not measured');track.classList.add('launcherPerfTrack','launcherPerfPending');row.append(heading,track);nativeSection.append(row);}
 content.append(nativeSection);
 group.append(content);group.open=true;card.append(group);
 }

 if(record){const disclosure=el('details','featureDisclosure'),summary=el('summary','featureDisclosureSummary');summary.append(el('strong','',"More details · Release features"),el('span','featureDisclosureToggle'));disclosure.append(summary);const group=el('div','compareGroup featureComparison');for(const def of product.featureDefinitions){const row=el('div','featureCompareRow');row.append(el('strong','',def.label),featureCell(record.version,record.features[def.id]||missingFeature));group.append(row);}disclosure.append(group);card.append(disclosure,el('h4','',"Release verification"),el('p','compareEvidence',record.evidence));}
 if(product.source)card.append(link('View published changelog',product.source,'archiveLink'));host.append(card);return;
 }
 const card=el('article','comparisonCard');card.append(comparisonHeading('Published versions only'),el('p','comparisonSummary','The two latest published versions are selected by default. Choose any two releases to compare; detailed data is shown when verified.'));
 const controls=el('div','compareSelectors');function select(label,id){const wrap=el('label','compareVersionPicker');wrap.append(el('span','statLabel',label));const s=el('select','comparisonSelect');s.id=id;s.setAttribute('aria-label',t(label));for(const v of choices){const opt=el('option','','v'+v+(records.get(v)?.kind==='Update validation build'?' · validation':''));opt.value=v;s.append(opt);}wrap.append(s);controls.append(wrap);return s;}
 const a=select('Version A','compare-version-a'),b=select('Version B','compare-version-b');const remembered=comparisonSelections.get(product.id);a.value=remembered&&choices.includes(remembered.a)?remembered.a:choices[Math.max(0,choices.length-2)];b.value=remembered&&choices.includes(remembered.b)?remembered.b:choices[choices.length-1];card.append(controls);const body=el('div','comparisonBody');card.append(body);
 function show(){const current=body.querySelector(':scope > .featureDisclosure');const expanded=current?current.open:(comparisonSelections.get(product.id)?.expanded||false);comparisonSelections.set(product.id,{...comparisonSelections.get(product.id),expanded});const from=a.value,to=b.value,va=records.get(from),vb=records.get(to);body.replaceChildren();if(from===to){body.append(el('p','comparisonSummary','Choose two different versions to see changes.'));return;}
 const versions=el('div','compareVersions');for(const [v,t,r] of [[from,'Version A',va],[to,'Version B',vb]]){const item=el('div','compareVersion');item.append(el('span','statLabel',t),el('strong','','v'+v),el('span','subtle',r?.kind||'Published · detailed data pending'));versions.append(item);}body.append(versions,languageComparisonSlot(product.id,[from,to]));
 const metrics=el('div','compareGroup');metrics.append(el('h4','','Performance & speed'),el('p','subtle',product.id==='md-launcher'?'Measured UI timings with fixed simulated Tauri operations. These are not native Windows startup, internet download, installer duration or RAM measurements.':(from==='1.6.0'||to==='1.6.0')?'Native 1.6.0 uses a different runtime. Browser-engine and native Windows measurements are not interchangeable. Percentages require comparable measured values.':'Measured browser-engine performance on identical workloads, not native Windows app timings. Percentages compare Version B with Version A.'));
 for(const record of [va,vb])if(record?.performanceNotes?.length){const notes=el('div','comparisonSummary');notes.append(el('strong','','v'+record.version+' · Published performance findings'));for(const note of record.performanceNotes)notes.append(el('p','subtle',note));metrics.append(notes);}
 const pair=product.benchmarks.find(x=>x.from===from&&x.to===to||x.from===to&&x.to===from);
 if(pair?.detail)metrics.append(el('p','subtle',pair.detail));
 if(!pair&&product.id==='ghost-signature'){
 const nativeReference=from==='1.6.0'||to==='1.6.0';
 metrics.append(el('p','subtle',nativeReference?'No matched benchmark for these two versions yet. Verified measurements for each selected release are shown side by side where available. The native 1.6.0 benchmark uses different workloads or runtime measurements from older browser benchmarks; missing values are not zero, and no Better/Worse percentage is calculated.':'No matched benchmark for these two versions yet. Bars and Better/Worse percentages show observed differences between separate benchmark runs, for reference only. Test environment differences may affect these numbers; they are not verified version-to-version performance improvements.'));
 const referenceGroups=new Map();
 for(const def of product.metricDefinitions){
  const before=independentBenchmark(product,from,def.id),after=independentBenchmark(product,to,def.id);
  if((nativeReference||def.optional)&&!before&&!after)continue;
  if(nativeReference&&def.group&&!referenceGroups.has(def.group)){
   const group=el('details','featureDisclosure measurementGroup'),summary=el('summary','featureDisclosureSummary');
   summary.append(el('strong','',def.group),el('span','featureDisclosureToggle'));group.append(summary);metrics.append(group);referenceGroups.set(def.group,group);
  }
  const target=referenceGroups.get(def.group)||metrics;
  target.append(independentMetric(def,product,from,to,nativeReference));
 }
 }else{
 const disclosures=new Map();
 for(const def of product.metricDefinitions){
  const value=pair?.metrics.find(x=>x.id===def.id),reverse=pair&&pair.from!==from;
  if(!value&&(def.optional||pair?.detail))continue;
  if(def.group&&!disclosures.has(def.group)){
   const group=el('details','featureDisclosure measurementGroup'),summary=el('summary','featureDisclosureSummary');
   summary.append(el('strong','',def.group),el('span','featureDisclosureToggle'));group.append(summary);metrics.append(group);disclosures.set(def.group,group);
  }
  const target=disclosures.get(def.group)||metrics;
  target.append(compareMetric({...def,before:value?(reverse?value.after:value.before):null,after:value?(reverse?value.before:value.after):null,detail:value?.detail},from,to));
 }
 }body.append(metrics);
 const disclosure=el('details','featureDisclosure');disclosure.open=expanded;disclosure.addEventListener('toggle',()=>{if(!disclosure.isConnected)return;comparisonSelections.set(product.id,{...comparisonSelections.get(product.id),expanded:disclosure.open});});const summary=el('summary','featureDisclosureSummary');const label=el('span','featureDisclosureLabel');label.append(el('strong','','More details · Feature comparison'),el('span','subtle',product.featureDefinitions.length+' features — expand to compare'));summary.append(label,el('span','featureDisclosureToggle'));disclosure.append(summary);const featureGroup=el('div','compareGroup featureComparison');featureGroup.append(el('h4','','Feature comparison'),el('p','subtle','See exactly what each version offers. Not verified means evidence is missing, not that a feature is absent.'));
 for(const def of product.featureDefinitions){const fa=va?.features?.[def.id]||missingFeature,fb=vb?.features?.[def.id]||missingFeature;const row=el('div','featureCompareRow'),heading=el('div','compareMetricHead'),[kind,label]=featureResult(fa,fb,from,to);const result=el('span','featureResult',label);result.dataset.kind=kind;heading.append(el('strong','',def.label),result);const cols=el('div','compareFeatureCols');cols.append(featureCell(from,fa),featureCell(to,fb));row.append(heading,cols);featureGroup.append(row);}disclosure.append(featureGroup,el('p','compareEvidence','Feature availability does not imply a new native installer test. No arbitrary feature scores or unmeasured performance claims.'));for(const record of [va,vb])if(record?.evidence)disclosure.append(el('p','compareEvidence','v'+record.version+' evidence: '+record.evidence));if(product.source)disclosure.append(link('View published changelog',product.source,'archiveLink'));body.append(disclosure);
 }
 a.onchange=b.onchange=()=>{controls.dataset.userSelected='true';comparisonSelections.set(product.id,{...comparisonSelections.get(product.id),a:a.value,b:b.value});show();};controls.addEventListener('comparison-refresh',show);show();host.append(card);
 }
 if(!host.children.length)host.append(el('p','subtle','No published-version comparison is available yet.'));
}
async function loadLauncherPerformance(data){
 try{const response=await fetch(siteUrl('launcher-performance.json'),{cache:'no-cache'});if(!response.ok)return;const report=await response.json(),p=data.products.find(x=>x.id==='md-launcher');if(!p||report.schemaVersion!==1)return;
 const valid=r=>r&&r.method==='chromium-mocked-bridge-v1'&&version.test(r.version||'')&&p.metricDefinitions.every(d=>{const m=r.metrics?.[d.id];return m&&Number.isFinite(m.median)&&m.median>=0&&Number.isFinite(m.p95)&&m.p95>=m.median&&m.samples===10;});
 if(valid(report.baseline)&&report.baseline.version==='1.0.2')p.performanceBaseline=report.baseline;
 for(const [v,pair] of Object.entries(report.comparisons||{})){if(!valid(pair.baseline)||!valid(pair.candidate)||pair.baseline.version!=='1.0.2'||pair.candidate.version!==v||v==='1.0.2')continue;
 p.benchmarks.push({from:'1.0.2',to:v,metrics:p.metricDefinitions.map(d=>({id:d.id,before:pair.baseline.metrics[d.id].median,after:pair.candidate.metrics[d.id].median,detail:'Matched simulated Launcher UI operations on the same runner; not actual installation or download duration.'}))});}
 }catch(_){}
}
async function loadComparisons(manifest){try{const r=await fetch(siteUrl('comparisons.json'),{cache:'no-cache'});if(!r.ok)throw Error('Unavailable');const data=await r.json();await loadLauncherPerformance(data);renderComparisons(data,manifest,null);document.dispatchEvent(new CustomEvent('mdx:comparison-data',{detail:{data,manifest}}));const live=await publicVersionList();if(live)renderComparisons(data,manifest,live);}catch(_){$('comparisonList').textContent=t('Version comparisons are temporarily unavailable.');}}

async function refreshOfficialRelease(m){
  // Independent public read-only checks for BOTH products, regardless of the selected dashboard.
  const repositories={'ghost-signature':'Ghost-Signature-Releases','md-launcher':'MD-Launcher-Releases'};
  const results=await Promise.all(m.products.map(async p=>{
    const repo=repositories[p.id];if(!repo)return true;
    try{
      const r=await fetch('https://api.github.com/repos/MedoDabess/'+repo+'/releases/latest',{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(5000)});
      if(r.status===404&&!p.released)return true;
      if(!r.ok)throw Error('Release API unavailable');
      const latest=await r.json(),v=latest.tag_name?.replace(/^v/,'');
      if(!version.test(v||'')||latest.draft||latest.prerelease||!latest.published_at||(p.released&&cmp(v,p.released.version)<0))throw Error('Unexpected release metadata');
      const assets=latest.assets||[];
      const names=p.id==='md-launcher'?['MD.Launcher_'+v+'_x64-setup.exe','MD Launcher_'+v+'_x64-setup.exe','MD-Launcher-'+v+'-x64-setup.exe','MD-Launcher_'+v+'_x64-setup.exe']:['Ghost-Signature-'+v+'-x64-setup.exe'];
      const asset=assets.find(x=>names.includes(x.name));
      if(!asset)throw Error('Official installer not found');
      if((p.id==='md-launcher'||(p.id==='ghost-signature'&&cmp(v,'1.5.3')>=0))&&(!assets.some(x=>x.name===asset.name+'.sig')||!assets.some(x=>x.name==='latest.json')||(p.id==='ghost-signature'&&!assets.some(x=>x.name==='SHA256SUMS.txt'))))throw Error('Signed update assets not found');
      const current={version:v,publishedAt:latest.published_at,url:safeLink(latest.html_url),download:safeLink(asset.browser_download_url)};
      p.released=current;
      if(p.next?.version&&cmp(p.next.version,v)<=0){p.history=p.history||[];if(!p.history.some(x=>x.version===p.next.version))p.history.push({version:p.next.version,title:p.next.title,changes:p.next.changes});p.next=null;}
      if(isEmptyCycle(p.next))p.next=null;
      return true;
    }catch(_){return false;}
  }));
  if($('releaseSource'))$('releaseSource').textContent=t(results.every(Boolean)?'Official download versions checked against GitHub Releases.':'Using last synchronized release details for any unavailable release checks.');
  return m;
}
// On an actual browser reload, start at the development section, not the previous anchor.
let reloadToProgress=sitePage==='legacy'&&performance.getEntriesByType('navigation')[0]?.type==='reload';
if(reloadToProgress){
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 history.replaceState(history.state,'',location.pathname+location.search+'#progress');
 // Respect an intentional navigation or scrolling gesture while the feed loads.
 const cancelReloadScroll=()=>{reloadToProgress=false;};
 window.addEventListener('hashchange',cancelReloadScroll,{once:true});
 window.addEventListener('wheel',cancelReloadScroll,{once:true,passive:true});
 window.addEventListener('touchmove',cancelReloadScroll,{once:true,passive:true});
 document.addEventListener('keydown',e=>{if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))cancelReloadScroll();});
 document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))cancelReloadScroll();});
}
function finishReloadNavigation(){
 if(!reloadToProgress)return;
 reloadToProgress=false;
 // The asynchronously rendered products above this section change its position.
 // Scroll once after that content exists; never jump on background refreshes.
 requestAnimationFrame(()=>$('progress').scrollIntoView({block:'start',behavior:'instant'}));
}
// GitHub Linguist byte counts are synchronized server-side; never request private repos in the browser.
const languageColors=Object.freeze({Python:'#3572A5',HTML:'#e34c26',JavaScript:'#f1e05a',Rust:'#dea584',Batchfile:'#C1F12E',TypeScript:'#3178c6',CSS:'#563d7c',Shell:'#89e051',PowerShell:'#012456',C:'#555555','C++':'#f34b7d','C#':'#178600',Go:'#00ADD8',Java:'#b07219',Ruby:'#701516',Swift:'#F05138',Kotlin:'#A97BFF'});
let languageSnapshot=null;
const languageAdvantages=Object.freeze({
 Rust:'Native systems programming with compile-time memory safety and no garbage collector; well suited to performance-sensitive processing.',
 JavaScript:'Flexible event-driven UI and web ecosystem; runtime and rendering architecture influence performance.',
 TypeScript:'Static type checking on top of JavaScript; useful for maintaining larger interfaces.',
 HTML:'Declarative structure for web interfaces; not a general-purpose programming language.',
 CSS:'Responsive presentation and styling; not a general-purpose programming language.',
 Python:'Readable scripting and rapid automation or prototyping; performance depends on the workload and implementation.',
 PowerShell:'Windows automation and administrative scripting.',
 Batchfile:'Lightweight Windows command automation and compatibility scripts.',
 NSIS:'Installer packaging and Windows setup automation.',
 Shell:'Command-line automation and build orchestration.',
 C:'Low-level systems programming with explicit memory management.',
 'C++':'Native performance and extensive systems libraries, with greater manual memory-safety responsibilities.',
 'C#':'Managed application development with strong tooling and a broad .NET ecosystem.',
 Go:'Compiled services and tools with built-in concurrency and garbage collection.',
 Java:'Portable managed applications and a mature ecosystem.',
 Swift:'Strongly typed native application development, especially in Apple ecosystems.',
 Kotlin:'Concise strongly typed application development and JVM interoperability.',
 Ruby:'Readable scripting and rapid tooling development.'
});
function languageComparisonSlot(productId,versions){
 const section=el('section','languageComparison compareGroup');section.dataset.productId=productId;section.dataset.versions=versions.join(',');renderLanguageSection(section);return section;
}
function languageEntries(product,v){
 const record=languageSnapshot?.archive?.[product]?.[v];
 const scopes=['signed-preparation','publish-build','source-tag','native-runtime-tree'];
 if(!record||!scopes.includes(record.scope))return null;
 const entries=Object.entries(record.languages||{}).filter(([name,bytes])=>name.length>0&&name.length<=80&&Number.isSafeInteger(bytes)&&bytes>0).sort((a,b)=>b[1]-a[1]);
 const total=entries.reduce((sum,[,bytes])=>sum+bytes,0);
 return total?{scope:record.scope,entries,total}:null;
}
function renderLanguageSection(section){
 const expanded=section.querySelector('.languageAdvantages')?.open||false;
 const versions=section.dataset.versions.split(','),product=section.dataset.productId,sets=versions.map(v=>languageEntries(product,v));
 section.replaceChildren(el('h4','','Languages Used'),el('p','subtle','Source composition by version · code bytes from verified release source, not runtime performance. Native runtime and historical whole-source scopes may differ.'));
 const cols=el('div','languageCompareColumns');cols.dataset.count=String(versions.length);
 const scopes={'signed-preparation':'Signed release preparation source','publish-build':'Published build source','source-tag':'Version-tagged source','native-runtime-tree':'Official preparation source · native-v16/src (runtime Rust only)'};
 versions.forEach((v,i)=>{
  const card=el('div','languageStats'),data=sets[i];card.dataset.version=v;card.append(el('h5','','v'+v));
  if(!data){if(section.dataset.productId==='ghost-signature'&&v==='1.6.0'){card.append(el('strong','','Rust · Iced'),el('p','subtle','All first-party desktop runtime code is Rust. Packaging and operating-system dependencies are outside that scope. Exact GitHub Linguist code-byte statistics for the signed release are pending.'));}else card.append(el('p','subtle','Verified historical language statistics are not available yet.'));cols.append(card);return;}
  const bar=el('div','languageStatsBar'),legend=el('ul','languageStatsLegend');bar.setAttribute('aria-hidden','true');
  for(const [name,bytes] of data.entries){
   const percentage=bytes/data.total*100,label=percentage.toFixed(1)+'%',color=Object.hasOwn(languageColors,name)?languageColors[name]:name==='NSIS'?'#a0a0a0':'#8b949e';
   const segment=el('span','languageStatsSegment');segment.style.flexBasis=percentage+'%';segment.style.backgroundColor=color;segment.title=name+' '+label;bar.append(segment);
   const row=el('li','languageStatsItem'),dot=el('span','languageStatsDot'),language=el('span','languageStatsName'),value=el('span','subtle');
   dot.style.backgroundColor=color;dot.setAttribute('aria-hidden','true');language.textContent=name;value.textContent=label;row.append(dot,language,value);legend.append(row);
  }
  card.append(bar,legend,el('p','subtle languageStatsSource',scopes[data.scope]+(data.scope==='native-runtime-tree'?' · GitHub tree bytes':' · GitHub Linguist')));cols.append(card);
 });section.append(cols);
 const names=[...new Set(sets.flatMap(x=>x?x.entries.map(([n])=>n):[]))];
 const nativeRewrite=product==='ghost-signature'&&versions.includes('1.6.0');
 if(nativeRewrite){
  const changes=el('div','languageChanges');
  changes.append(el('p','','Adopted in v1.6.0: Rust for the entire desktop app, with Iced for the interface.'),el('p','','Removed from the desktop runtime: the HTML and JavaScript WebView interface and its image-processing code. Rust and Iced replaced them.'));
  section.append(changes);
 }
 if(!names.length)return;
 if(sets.length===2&&sets.every(Boolean)&&!sets.some(x=>x.scope==='native-runtime-tree')){
  const [before,after]=sets.map(x=>new Map(x.entries)),added=names.filter(n=>!before.has(n)&&after.has(n)),removed=names.filter(n=>before.has(n)&&!after.has(n));
  const changes=el('div','languageChanges');
  changes.append(el('p','',added.length?'Added in v'+versions[1]+': '+added.join(', '):'No newly introduced languages.'),el('p','',removed.length?'Absent from v'+versions[1]+': '+removed.join(', '):'No languages removed.'));
  const differences=el('div','languageDifferenceRows');
  for(const name of names){const a=(before.get(name)||0)/sets[0].total*100,b=(after.get(name)||0)/sets[1].total*100,d=b-a;const row=el('div','languageDifferenceRow');row.append(el('strong','',name),el('span','subtle',a.toFixed(1)+'% → '+b.toFixed(1)+'%'),el('span','languageDelta',(d>0?'+':'')+d.toFixed(1)+' pp'));differences.append(row);}
  changes.append(differences);section.append(changes);
 }
 const disclosure=el('details','languageAdvantages');disclosure.open=expanded;const summary=el('summary','featureDisclosureSummary');summary.append(el('strong','','Language strengths & trade-offs'),el('span','featureDisclosureToggle'));disclosure.append(summary);
 if(nativeRewrite){
  for(const [name,detail] of [
   ['Rust','Rust and Iced let the interface and image engine run natively in one application. The rewrite removes the WebView dependency from the desktop runtime and lets the app manage image buffers directly.'],
   ['Packaging & tooling','NSIS still builds the Windows installer. PowerShell, Python and batch scripts were counted in historical source snapshots for packaging or automation, outside the v1.6.0 desktop runtime. The website and older source are maintained separately.'],
   ['Performance trade-off','The measured Rust image operations used less time and the installed process tree used less idle memory. The first visible window took longer in the measured Windows launches.']
  ]){const row=el('div','languageAdvantage');row.append(el('strong','',name),el('p','subtle',detail));disclosure.append(row);}
 }else{
  for(const name of names){const row=el('div','languageAdvantage');row.append(el('strong','',name),el('p','subtle',languageAdvantages[name]||'See the language documentation for its intended use and trade-offs.'));disclosure.append(row);}
  disclosure.append(el('p','compareEvidence','No universal best language: native processing, interface design and automation have different requirements. Use the measured performance comparison to judge the actual versions.'));
 }
 section.append(disclosure);
}
function renderDevelopmentLanguages(){
 for(const panel of document.querySelectorAll('#progressProductBody > .progressProductPanel')){
  panel.querySelector('.languageStats')?.remove();
  const section=el('div','languageStats'),heading=el('h4','','Languages Used');
  const version=panel.dataset.version;
  if(version)heading.append(document.createTextNode(' — v'+version));
  section.append(heading);
  const source=languageSnapshot?.sources?.[panel.dataset.productId];
  const raw=source?.version===version&&source?.scope==='development-branch'?languageSnapshot?.products?.[panel.dataset.productId]:null;
  const entries=raw?Object.entries(raw).filter(([name,bytes])=>name.length>0&&Number.isSafeInteger(bytes)&&bytes>0).sort((a,b)=>b[1]-a[1]):[];
  const total=entries.reduce((sum,[,bytes])=>sum+bytes,0);
  if(!total){section.append(el('p','subtle','Development language statistics are not available yet.'));panel.append(section);continue;}
  const bar=el('div','languageStatsBar'),legend=el('ul','languageStatsLegend');
  bar.setAttribute('aria-hidden','true');
  for(const [name,bytes] of entries){
   const percentage=bytes/total*100,label=percentage.toFixed(1)+'%',color=Object.hasOwn(languageColors,name)?languageColors[name]:'#8b949e';
   const segment=el('span','languageStatsSegment');segment.style.flexBasis=percentage+'%';segment.style.backgroundColor=color;segment.title=name+' '+label;bar.append(segment);
   const row=el('li','languageStatsItem'),dot=el('span','languageStatsDot'),language=el('span','languageStatsName'),value=el('span','subtle');
   dot.style.backgroundColor=color;dot.setAttribute('aria-hidden','true');language.textContent=name;value.textContent=label;row.append(dot,language,value);legend.append(row);
  }
  section.append(bar,legend,el('p','subtle languageStatsSource',source?.path==='native-v16'?'GitHub Linguist · Native application source':'GitHub Linguist · Development branch'));
  panel.append(section);
 }
}
function renderLanguages(){
 renderDevelopmentLanguages();
 for(const section of document.querySelectorAll('#comparisonList .languageComparison'))renderLanguageSection(section);
}
async function refreshLanguages(){
 try{
  const response=await fetch(siteUrl('languages.json'),{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('Unavailable');
  const data=await response.json();
  if(data.schemaVersion!==1||!data.products||typeof data.products!=='object')throw Error('Invalid language data');
  const changed=JSON.stringify(languageSnapshot)!==JSON.stringify(data);languageSnapshot=data;
  if(changed)renderLanguages();return true;
 }catch(_){/* Retain the previous successfully retrieved GitHub statistics. */return false;}
}
let lastSnapshot=null,refreshing=false,refreshBatch=null;
function refreshDashboard(manual=false){
 if(refreshBatch)return refreshBatch;
 const focused=manual&&document.activeElement?.id==='progress-refresh';
 const button=$('progress-refresh');if(button){button.disabled=true;button.setAttribute('aria-busy','true');}
 if(manual&&$('progress-refresh-status'))$('progress-refresh-status').textContent=t('Refreshing live data…');
 refreshBatch=Promise.all([refreshLiveProgress(manual),$('progressList')||$('comparisonList')?refreshLanguages():Promise.resolve(true)]).then(([progressOK,languagesOK])=>{
  if(manual&&$('progress-refresh-status'))$('progress-refresh-status').textContent=t(progressOK&&languagesOK?'Live data refreshed.':'Refresh incomplete · showing last verified data');
  if(manual&&!languagesOK&&progressOK&&$('liveStatus'))$('liveStatus').textContent+=' · '+t('Language refresh unavailable');
  return progressOK&&languagesOK;
 }).finally(()=>{refreshBatch=null;const b=$('progress-refresh');if(b){b.disabled=false;b.setAttribute('aria-busy','false');if(focused&&document.activeElement===document.body)b.focus({preventScroll:true});}});
 return refreshBatch;
}
async function refreshLiveProgress(manual=false){
 if(refreshing)return;refreshing=true;
 try{
  const r=await fetch(siteUrl('progress.json'),{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Progress data unavailable');
  const m=await refreshOfficialRelease(await r.json());m.products=brandedProducts(m.products);const resourceBefore=sitePage==='resources'?JSON.stringify(resourceCatalog):null;if(sitePage==='resources')await refreshResourceCatalog();const resourcesChanged=sitePage==='resources'&&resourceBefore!==JSON.stringify(resourceCatalog);const snapshot=JSON.stringify({...m,cloudCheckedAt:undefined}),previous=lastSnapshot;
  if(snapshot!==lastSnapshot||resourcesChanged){
   const pickerFocused=['progress-product','progress-family'].includes(document.activeElement?.id)?document.activeElement.id:null;
   const savedDetails=captureProgressDetails();
   const previousProducts=previous?JSON.parse(previous).products:[];
   const previousGhost=previousProducts.find(p=>p.id==='ghost-signature');
   for(const id of ['productList','progressList','resourceList'])if(!(id==='resourceList'&&sitePage==='resources'))$(id)?.replaceChildren();
   render(m);
   renderLanguages();
   restoreProgressDetails(savedDetails);
   finishReloadNavigation();
   if(pickerFocused)$(pickerFocused)?.focus({preventScroll:true});
   const releaseChanged=!previous||JSON.stringify(previousProducts.map(p=>[p.id,p.released?.version]))!==JSON.stringify(m.products.map(p=>[p.id,p.released?.version]));
   if(releaseChanged&&$('comparisonList')){
    await loadComparisons(m);
   }
   lastSnapshot=snapshot;
  }
  if(manual&&snapshot===previous&&$('comparisonList'))await loadComparisons(m);
  const cloudTime=Date.parse(m.cloudCheckedAt||''),cloudFresh=Number.isFinite(cloudTime)&&Date.now()-cloudTime<=10*60*1000;
  const cloudLabel=Number.isFinite(cloudTime)?t('Cloud verified '+new Date(cloudTime).toLocaleString(isArabic?'ar':'en')):t('Last cloud verification unavailable');
  if($('liveStatus'))$('liveStatus').textContent=t('Live · last checked '+new Date().toLocaleTimeString(isArabic?'ar':'en',{hour:'2-digit',minute:'2-digit',second:'2-digit'}))+' · '+cloudLabel+' · '+t('Data changed '+new Date(m.updatedAt).toLocaleString(isArabic?'ar':'en'))+(cloudFresh?'':' · '+t('Cloud verification delayed'));
  $('error').textContent='';siteLoadState('ready');document.dispatchEvent(new CustomEvent('mdx:public-snapshot',{detail:m}));return true;
 }catch(_){
  siteLoadState(lastSnapshot?'cached':'error');if($('liveStatus'))$('liveStatus').textContent=t('Live check unavailable · showing last verified snapshot');
  if(!lastSnapshot){$('error').textContent=t('Progress information is temporarily unavailable. Use the official release page for downloads.');$('error').append(document.createElement('br'),link('Official release page','https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest'));if($('count'))$('count').textContent=t('Unavailable');}
  return false;
 }finally{finishReloadNavigation();refreshing=false;}
}

function initPulse(){
 const journal=$('pulseJournal'),ideas=$('featureRequests');if(!journal||!ideas)return;
 const controls=[...document.querySelectorAll('[data-pulse-view]')];
 function show(view){journal.hidden=view==='ideas';ideas.hidden=view!=='ideas';for(const b of controls)b.setAttribute('aria-pressed',String(b.dataset.pulseView===view));document.dispatchEvent(new Event('md-pulse-view'));}
 function route(){show(location.hash==='#featureRequests'||location.hash.startsWith('#idea-')?'ideas':'journal');}
 for(const b of controls)b.onclick=()=>{const v=b.dataset.pulseView;history.replaceState(null,'',v==='ideas'?'#featureRequests':location.pathname+location.search);show(v);};
 window.addEventListener('hashchange',route);route();
}
function initServiceStatus(){
 const button=$('checkPublicData'),state=$('websiteDataState');if(!button||!state)return;
 button.onclick=async()=>{button.disabled=true;state.textContent=t('Checking public snapshot…');try{const r=await fetch(siteUrl('progress.json'),{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error();const m=await r.json();if(m.schemaVersion!==1||!Array.isArray(m.products))throw Error();state.textContent=t('Snapshot reachable')+' · '+new Date().toLocaleTimeString();}catch(_){state.textContent=t('Check failed — service health unknown');}finally{button.disabled=false;}};
}

initSiteQuality();if(sitePage==='insider'){}else if(sitePage==='pulse'){if(location.hash==='#mdInsider')location.replace(siteUrl('insider/'));else initPulse();}else if(sitePage==='about'){getProductDialog();renderAbout();renderEcosystemInsights();renderCenterPreview();initServiceStatus();}else{refreshDashboard();
if($('progressList'))setInterval(()=>{if(!document.hidden)renderCompletion();},1000);
setInterval(()=>{if(!document.hidden)refreshDashboard();},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderCompletion();refreshDashboard();}});}

// Approved production reporting, activated after stable v1.5.3 publication.
const REPORT_PRODUCTION_PUBLIC_ENABLED = true;
(()=>{if(!REPORT_PRODUCTION_PUBLIC_ENABLED||!$('websiteReportForm'))return;const form=$('websiteReportForm'),status=$('websiteReportStatus'),open=$('websiteReportOpen');open.hidden=false;$('reportUnavailable').hidden=true;let submitting=false,payloadKey='',requestId='';open.onclick=()=>{if(submitting)return;form.hidden=!form.hidden;open.setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)$('websiteReportTitle').focus();};
const message=v=>status.textContent=t(v);
form.onsubmit=async e=>{e.preventDefault();if(submitting||!form.reportValidity())return;const title=$('websiteReportTitle').value.trim(),description=$('websiteReportDescription').value.trim();if(title.length<3||description.length<10){message('Enter a title and description.');return;}const data={product:'Ghost Signature',version:'1.5.3',source:'website',category:$('websiteReportCategory').value,title,description,consent:$('websiteReportConsent').checked},key=JSON.stringify(data);if(payloadKey!==key){payloadKey=key;requestId=crypto.randomUUID();}submitting=true;for(const el of form.elements)el.disabled=true;message('Sending report…');
try{const r=await fetch('https://md-report-intake.mohammeddabess359.workers.dev/api/v1/reports',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),body:JSON.stringify({...data,requestId})});if(r.status===429){message('Report limit reached. Try again later.');return;}if(!r.ok)throw Error('Rejected');const receipt=await r.json();if(receipt.id!==requestId||receipt.environment!=='production'||receipt.status!=='new')throw Error('Invalid receipt');form.reset();payloadKey='';requestId='';message('Report received.');status.append(document.createTextNode(' '+receipt.id));}catch{message('Report not confirmed. Check your connection and retry.');}finally{submitting=false;for(const el of form.elements)el.disabled=false;}};})();

/* MD Next Evolution — isolated presentation layer on the verified public data engine. */
(()=>{
'use strict';
if(!['home','development','comparison','resources','pulse','insider','about'].includes(sitePage))return;
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=t(text);return e;};
const btn=(text,cls='mdxButton')=>{const b=node('button',cls,text);b.type='button';return b;};
const url=(label,path)=>{const a=node('a','btn',label);a.href=path.startsWith('#')?path:siteUrl(path);return a;};
const panel=(id,kicker,title,desc)=>{const s=node('section','mdxPanel');s.id=id;s.append(node('div','mdxKicker',kicker),node('h2','',title),node('p','mdxSub',desc));return s;};
const brand=(e,id)=>{e.dataset.brand=id;return e;};
const getProduct=id=>(sitePublicProducts||[]).find(p=>p.id===id);
const allIds=()=>[...new Set([...ecosystemFamilies.flatMap(f=>f.ids),...(sitePublicProducts||[]).map(p=>p.id)])];
const info=id=>{const p=getProduct(id),family=ecosystemFamilies.find(f=>f.ids.includes(id)),planned=family?.planned.find(x=>x[0]===id);return {p,family,planned,name:p?.name||productBrands[id]?.name||planned?.[1]||id,desc:p?.description||planned?.[2]||'Public release information is loading.',state:p?.released?'Released · v'+p.released.version:p?.next?.status==='development'?'In development':p?.next?.status==='testing'?'In testing':p||planned?'Planned':'Awaiting public data'};};
const image=(id,size=48)=>{const img=node('img','mdxLogo');img.src=productLogo(id);img.alt='';img.width=size;img.height=size;img.decoding='async';return img;};
const format=x=>Number.isFinite(x)?new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(x):'Not measured';
const active=p=>p.next&&!isEmptyCycle(p.next);
const event=(name,fn)=>document.addEventListener(name,e=>fn(e.detail));
const snapshotEvent='mdx:public-snapshot',comparisonEvent='mdx:comparison-data';
const sections=[
 ['MD Ecosystem','Interactive product constellation and official application marks','./#md-ecosystem'],
 ['MD Experience Center','Interactive concept simulations','./#md-experience'],
 ['MD Mission Control','Verified development snapshots, testing and release readiness','development/#md-mission'],
 ['MD Evolution','Published version history and evidence','comparison/#md-evolution'],
 ['MD Performance Lab','Matched measured benchmarks and test methodology','comparison/#md-performance-lab'],
 ['MD Trust Center','Local file hashing, official sources and service verification','about/#md-trust'],
 ['MD Developer resources','Release references and integration status','resources/#md-developer']
];
siteSections.push(...sections);
document.documentElement.classList.add('mdxEvolution');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const heroSurface=document.querySelector('.hero');
if(heroSurface&&matchMedia('(pointer: fine)').matches){heroSurface.addEventListener('pointermove',e=>{if(motion.matches)return;const r=heroSurface.getBoundingClientRect();heroSurface.dataset.mdxGlow=e.clientX<r.left+r.width/3?'left':e.clientX>r.right-r.width/3?'right':'center';},{passive:true});heroSurface.addEventListener('pointerleave',()=>delete heroSurface.dataset.mdxGlow,{passive:true});}
const search=$('site-search-open');
if(search){search.title='MD Command Center · Ctrl / ⌘ + K';search.setAttribute('data-mdx-command','');const hint=node('span','mdxKey','Ctrl K');hint.setAttribute('aria-hidden','true');search.append(hint);}
const footer=document.querySelector('footer');
if(footer){const rail=node('div','mdxFooterLinks');rail.append(url('Ecosystem','./#md-ecosystem'),url('Performance Lab','comparison/#md-performance-lab'),url('Trust Center','about/#md-trust'),url('MD Pulse','pulse/'));footer.prepend(rail);}
if(sitePage==='home'){
 const hero=document.querySelector('.hero'),copy=node('div','mdxHeroCopy');while(hero.firstChild)copy.append(hero.firstChild);hero.append(copy);
 const orbit=brand(node('div','mdxOrbitCard'),'md-launcher');orbit.id='md-ecosystem';orbit.setAttribute('aria-label','MD Ecosystem');
 const header=node('div','mdxOrbitHeader');header.append(node('span','mdxKicker','01 / MD ECOSYSTEM'),node('span','mdxOrbitHint','Select an application'));orbit.append(header);
 const map=node('div','mdxOrbit');map.setAttribute('role','group');map.setAttribute('aria-label','Explore applications');
 const rings=node('div','mdxRings');rings.setAttribute('aria-hidden','true');const core=node('div','mdxCore');const mark=node('img','');mark.src=siteUrl('md-brand.svg');mark.alt='MD Softwares';mark.width=76;mark.height=46;core.append(mark,node('small','','MD CONNECT · PLANNED'));map.append(rings,core);orbit.append(map);
 const detail=node('div','mdxOrbitDetail');detail.setAttribute('aria-live','polite');orbit.append(detail);hero.append(orbit);
 const choices=new Map();let selected='md-launcher';let shownState='';
 function select(id){selected=id;const e=info(id),nextState=JSON.stringify([id,e.name,e.state,e.desc,Boolean(e.p)]);if(nextState===shownState)return;shownState=nextState;brand(orbit,id);brand(hero,id);for(const [key,b] of choices)b.setAttribute('aria-pressed',String(key===id));detail.replaceChildren();const top=node('div','mdxIdentity');top.append(image(id,42));const text=node('div','');text.append(node('strong','',e.name),node('small','',e.state+' · '+(e.family?.title||'MD Softwares')));top.append(text);detail.append(top,node('p','',e.desc));const open=btn('Explore product ↗');open.disabled=!e.p&&!e.planned;open.onclick=()=>{const fresh=info(id);if(fresh.p)openProductDetails(fresh.p,open);else if(fresh.planned)openPlannedDetails(fresh.family,id,fresh.name,fresh.desc,open);};detail.append(open);}
 function sync(){const ids=allIds();for(const id of ids){if(choices.has(id))continue;const index=choices.size,e=info(id),b=brand(btn(undefined,'mdxPlanet'),'md-launcher');brand(b,id);b.classList.add('mdxSlot'+index);if(index>=16)b.classList.add('mdxOverflowPlanet');b.dataset.mdxProduct=id;b.title=e.name;b.setAttribute('aria-label',e.name);b.setAttribute('aria-pressed','false');b.append(image(id,44));b.onclick=()=>select(id);choices.set(id,b);map.append(b);}select(selected);}
 sync();event(snapshotEvent,()=>{const focused=document.activeElement;const id=focused?.dataset?.mdxProduct;sync();if(id)choices.get(id)?.focus({preventScroll:true});});
 const nav=node('div','mdxPortalRail');for(const [num,title,desc,route] of [['01','Mission Control','Development, tests and readiness','development/#md-mission'],['02','Performance Lab','Measured speed and memory','comparison/#md-performance-lab'],['03','Trust Center','Official sources and verification','about/#md-trust']]){const a=node('a','mdxPortal');a.href=siteUrl(route);a.append(node('span','mdxKicker',num),node('strong','',title),node('small','',desc),node('span','mdxArrow','↗'));nav.append(a);}hero.after(nav);
 const experience=panel('md-experience','02 / EXPERIENCE','MD Experience Center','Explore representative workflows before downloading. These interactive concepts are browser-only simulations, not the real applications.');
 const tabs=node('div','mdxTabs'),work=node('div','mdxDemo');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Choose a simulation');experience.append(tabs,work);
 const demos=[
 {id:'ghost-signature',steps:['Select sample image','Set a sample credit','Preview signature result'],results:['A synthetic sample is selected. No personal image is accessed.','Sample credit configured for this demonstration.','Simulation complete. No real encryption or image export occurred.']},
 {id:'md-launcher',steps:['Discover sample application','Preview installation','Preview launch'],results:['The sample catalog is displayed.','Installation simulated; no files are downloaded or installed.','Launch simulated; no native application is opened.']},
 {id:'md-system-monitor',steps:['Inspect sample resources','Review suggested actions','Preview optimization'],results:['Synthetic resource overview, not actual device telemetry.','A simulated recommendation is ready for review.','Preview complete; no files, services or settings were changed.']},
 {id:'md-fynex',steps:['Open sample workspace','Review example operation','Preview result'],results:['Illustrative workspace only.','A sample interaction is selected.','Preview complete. No filesystem access or native execution occurred.']}
 ];
 let current=demos[0],step=0;const demoButtons=new Map();
 function drawDemo(){const e=info(current.id);brand(work,current.id);for(const [id,b] of demoButtons)b.setAttribute('aria-pressed',String(id===current.id));work.replaceChildren();const bar=node('div','mdxDemoBar');bar.append(image(current.id,32),node('strong','',e.name),node('span','mdxSimulation','SIMULATION'));const workspace=node('div','mdxDemoWorkspace');workspace.setAttribute('aria-label','Illustrative application workspace');if(current.id==='ghost-signature'){const sample=node('div','mdxSampleImage');sample.append(node('span','','MD'),node('small','','SYNTHETIC IMAGE'));const inspector=node('div','mdxInspector');inspector.append(node('strong','','Signature workspace'),node('span','','Source · Sample.png'),node('span','','Credit · MD Softwares'),node('span','',step===3?'Preview · Simulated result':'Preview · Waiting'));workspace.append(sample,inspector);}else if(current.id==='md-launcher'){const tile=node('div','mdxSampleApp');tile.append(image('ghost-signature',48),node('strong','','MGhost Signature'),node('small','',step>=2?'Sample status · Installed (simulation)':'Sample status · Available'));workspace.append(tile,node('div','mdxInspector','Catalog · Sample application only'));}else if(current.id==='md-system-monitor'){for(const [label,value] of [['CPU','Sample · 28%'],['RAM','Sample · 42%'],['Storage','Sample · 64%']]){const meter=node('div','mdxSampleApp');meter.append(node('small','',label),node('strong','',value));workspace.append(meter);}}else{const sample=node('div','mdxSampleApp');sample.append(image('md-fynex',48),node('strong','','Fynex'),node('small','','Concept workspace'));workspace.append(sample,node('div','mdxInspector','Illustrative interaction · No native execution'));}const stages=node('div','mdxDemoStages');current.steps.forEach((label,i)=>{const item=node('div','mdxDemoStep');item.dataset.step=i<step?'done':i===step?'current':'pending';item.append(node('span','',i<step?'✓':String(i+1).padStart(2,'0')),node('strong','',label));stages.append(item);});const message=node('p','mdxDemoResult',step?current.results[step-1]:'Choose Next to explore the sample workflow.');message.setAttribute('role','status');const actions=node('div','mdxActions');const reset=btn('Reset preview'),next=btn(step===0?'Start preview':step===current.steps.length?'Complete':'Next step','mdxButton mdxPrimary');next.disabled=step===current.steps.length;next.onclick=()=>{step++;drawDemo();(work.querySelector('.mdxPrimary:not(:disabled)')||work.querySelector('.mdxButton'))?.focus({preventScroll:true});};reset.onclick=()=>{step=0;drawDemo();work.querySelector('.mdxPrimary')?.focus({preventScroll:true});};actions.append(reset,next);work.append(bar,workspace,stages,message,actions);}
 for(const demo of demos){const b=btn(info(demo.id).name,'mdxTab');b.setAttribute('aria-pressed','false');b.onclick=()=>{current=demo;step=0;drawDemo();};demoButtons.set(demo.id,b);tabs.append(b);}drawDemo();$('products').after(experience);
}
if(sitePage==='development'){
 const root=panel('md-mission','01 / MISSION CONTROL','MD Mission Control','A portfolio-wide operational view of published development evidence. Readiness uses the existing approved weighting engine; private runner logs are not exposed.');
 const summary=node('div','mdxMetrics'),cards=node('div','mdxGrid'),status=node('p','mdxSub','Awaiting public snapshot…'),actions=node('div','mdxActions'),refresh=btn('Refresh verified data','mdxButton mdxPrimary');status.setAttribute('role','status');actions.append(refresh,url('Detailed milestones','#progress'));root.append(summary,cards,status,actions);$('progress').before(root);
 function renderMission(m){summary.replaceChildren();cards.replaceChildren();const products=m.products;for(const [label,value] of [['Tracked applications',products.length],['Published applications',products.filter(p=>p.released).length],['Active cycles',products.filter(active).length]]){const c=node('div','mdxMetric');c.append(node('strong','',String(value)),node('span','',label));summary.append(c);}
 for(const p of products){const c=brand(node('article','mdxMiniCard'),p.id),head=node('div','mdxIdentity');head.append(image(p.id,36),node('strong','',p.name));const cycle=active(p),checks=(p.next?.milestones||[]).flatMap(m=>m.checks||[]),done=checks.filter(x=>x.status==='complete').length,readiness=completionProducts.get(p.id)?.percent;c.append(head,node('p','mdxValue',cycle?(Number.isFinite(readiness)?percentLabel(readiness):'Weights pending'):p.released?'Released':'Planned'),node('p','mdxSub',cycle?'v'+(p.next.version||'—')+' · '+(states[p.next.status]||'Pending'):p.released?'v'+p.released.version:'Not released'));if(cycle)c.append(node('p','mdxSub','Recorded checks awaiting completion: '+(checks.length-done)));const open=btn('View milestones ↗');open.onclick=()=>{selectProgressProduct?.(p.id);$('progress').scrollIntoView({block:'start'});};c.append(open);cards.append(c);}
 const date=new Date(m.updatedAt);status.textContent='Snapshot data changed: '+(Number.isFinite(date.getTime())?date.toLocaleString():'Not recorded')+' · '+($('liveStatus')?.textContent||'Verification status pending');}
 let missionState='';event(snapshotEvent,m=>{const next=JSON.stringify([m.updatedAt,m.products]);if(next!==missionState){missionState=next;renderMission(m);}else{status.textContent='Snapshot data changed: '+new Date(m.updatedAt).toLocaleString()+' · '+($('liveStatus')?.textContent||'Verification status pending');}});refresh.onclick=async()=>{refresh.disabled=true;try{const ok=await refreshDashboard(true);if(!ok)status.textContent='Live check unavailable. Last verified snapshot retained.';}finally{refresh.disabled=false;}};
}
if(sitePage==='comparison'){
 const evolution=panel('md-evolution','01 / RELEASE HISTORY','MD Evolution','Select a documented version to explore its feature evidence and release history. Unreleased versions never appear as published.');
 const eSelect=node('select','mdxSelect'),timeline=node('div','mdxTimeline'),evidence=node('div','mdxEvidence');eSelect.setAttribute('aria-label','Evolution product');evidence.setAttribute('aria-live','polite');evolution.append(eSelect,timeline,evidence);$('comparison').before(evolution);
 const lab=panel('md-performance-lab','02 / MEASURED ENGINEERING','MD Performance Lab','Matched measurements only. Browser, native and simulated test results are kept distinct; an unavailable measurement is not zero.');
 const lSelect=node('select','mdxSelect'),pairs=node('select','mdxSelect'),results=node('div','mdxGrid'),method=node('p','mdxSub');lSelect.setAttribute('aria-label','Performance product');pairs.setAttribute('aria-label','Measured version pair');const controls=node('div','mdxActions');controls.append(lSelect,pairs);lab.append(controls,results,method,url('Full Performance Center','#performanceCenter'));$('comparison').after(lab);
 let data=null,manifest=null;const option=(value,label)=>{const o=node('option','',label);o.value=value;return o;};
 const visible=p=>{const published=manifest?.products.find(x=>x.id===p.id)?.released?.version;return published?p.versions.filter(v=>cmp(v.version,published)<=0).sort((a,b)=>cmp(a.version,b.version)):[];};
 function drawEvolution(){const p=data?.products.find(x=>x.id===eSelect.value);timeline.replaceChildren();evidence.replaceChildren();if(!p)return;const versions=visible(p);if(!versions.length){evidence.append(node('p','mdxSub','No documented published versions.'));return;}let selected=versions.at(-1).version;const buttons=new Map();function choose(v){selected=v.version;for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===selected));evidence.replaceChildren();const count=Object.values(v.features||{}).filter(f=>['available','improved'].includes(f.state)).length;evidence.append(node('div','mdxKicker',v.kind||'Published version'),node('h3','','v'+v.version),node('p','',count+' documented available or improved features'),node('p','mdxSub',v.evidence||'Detailed evidence unavailable.'));if(v.performanceNotes){const notes=typeof v.performanceNotes==='string'?[v.performanceNotes]:Array.isArray(v.performanceNotes)?v.performanceNotes.filter(x=>typeof x==='string'):[];for(const note of notes)evidence.append(node('p','mdxSub',note));}const go=btn('Open version comparison ↗');go.onclick=()=>{const select=$('compare-product');if(select&&[...select.options].some(o=>o.value===p.id)){select.value=p.id;select.dispatchEvent(new Event('change',{bubbles:true}));const b=$('compare-version-b');if(b&&[...b.options].some(o=>o.value===v.version)){b.value=v.version;b.dispatchEvent(new Event('change',{bubbles:true}));}}$('comparison').scrollIntoView({block:'start'});};evidence.append(go);}
 for(const v of versions){const b=btn('v'+v.version,'mdxVersion');b.setAttribute('aria-pressed','false');b.onclick=()=>choose(v);buttons.set(v.version,b);timeline.append(b);}choose(versions.at(-1));}
 function drawLab(reset=false){const p=data?.products.find(x=>x.id===lSelect.value);results.replaceChildren();if(!p)return;const published=manifest?.products.find(x=>x.id===p.id)?.released?.version;const available=(p.benchmarks||[]).filter(b=>published&&cmp(b.from,published)<=0&&cmp(b.to,published)<=0);if(reset){pairs.replaceChildren();available.forEach((b,i)=>pairs.append(option(String(i),'v'+b.from+' → v'+b.to)));if(!available.length)pairs.append(option('','Baseline / no matched comparison'));pairs.value=available.length?String(available.length-1):'';}const pair=pairs.value!==''?available[Number(pairs.value)]:null;const defs=p.metricDefinitions||[];
 if(pair){for(const m of pair.metrics){const d=defs.find(d=>d.id===m.id);if(!d||!Number.isFinite(m.before)||!Number.isFinite(m.after))continue;const c=node('article','mdxMiniCard');const values=node('div','mdxCompareValues');values.append(node('div','',format(m.before)+' '+d.unit),node('span','','→'),node('strong','',format(m.after)+' '+d.unit));c.append(node('strong','',d.label),values);const delta=m.before>0?(m.after-m.before)/m.before*100:null;c.append(node('p','mdxSub',delta===null?'Change unavailable':(delta>0?'+':'')+format(delta)+'% · '+(delta===0?'Unchanged':d.direction==='lower'?(delta<0?'Lower is better':'Higher is worse'):'Change from baseline')),node('p','mdxEvidenceText',m.detail||'Test detail not supplied.'));results.append(c);}method.textContent='Matched pair: v'+pair.from+' → v'+pair.to+'. See each metric for test conditions; do not compare unrelated environments.';}
 else if(p.performanceBaseline&&published&&cmp(p.performanceBaseline.version,published)<=0){for(const d of defs){const m=p.performanceBaseline.metrics?.[d.id];if(!m)continue;const c=node('article','mdxMiniCard');c.append(node('strong','',d.label),node('p','mdxValue',format(m.median)+' '+d.unit),node('p','mdxSub','p95 '+format(m.p95)+' · '+m.samples+' samples'));results.append(c);}method.textContent='Simulated Launcher UI baseline; not actual native installation duration.';}
 else{method.textContent='No matched public measurement is available for this product.';}}
 event(comparisonEvent,payload=>{data=payload.data;manifest=payload.manifest;const eOld=eSelect.value,lOld=lSelect.value;eSelect.replaceChildren();lSelect.replaceChildren();for(const p of data.products){eSelect.append(option(p.id,info(p.id).name));lSelect.append(option(p.id,info(p.id).name));}if([...eSelect.options].some(o=>o.value===eOld))eSelect.value=eOld;if([...lSelect.options].some(o=>o.value===lOld))lSelect.value=lOld;drawEvolution();drawLab(true);});
 eSelect.onchange=drawEvolution;lSelect.onchange=()=>drawLab(true);pairs.onchange=()=>drawLab();
}
if(sitePage==='about'){
 const root=panel('md-trust','01 / TRUST & TRANSPARENCY','MD Trust Center','Official release sources, privacy and explicit verification. A reachable snapshot is not a guarantee that every backend service is healthy.');
 const cards=node('div','mdxGrid');for(const [title,desc,path] of [['Official release channels','Use published GitHub releases and the official Launcher. Never trust a filename alone.','resources/'],['Service verification','Check whether the public snapshot is reachable. Other services remain unknown unless monitored.','#systemStatus'],['Privacy and reporting','Local processing is preferred. Website reports are submitted only through the existing consent flow.','#reportSystem']]){const c=node('article','mdxMiniCard');c.append(node('strong','',title),node('p','mdxSub',desc),url('Open ↗',path));cards.append(c);}root.append(cards);
 const hash=node('div','mdxEvidence');hash.append(node('h3','','Local SHA-256 verifier'),node('p','mdxSub','Select a file up to 128 MiB and optionally paste a trusted SHA-256 checksum from its official publisher. The file stays in this browser. A match confirms integrity against that checksum, not publisher identity or malware safety.'));
 const file=node('input','mdxSelect');file.type='file';file.setAttribute('aria-label','Choose file to hash');const expected=node('input','mdxSelect');expected.type='text';expected.placeholder='Optional trusted SHA-256 (64 hexadecimal characters)';expected.setAttribute('aria-label','Expected SHA-256');expected.maxLength=66;
 const compute=btn('Compute SHA-256','mdxButton mdxPrimary'),out=node('output','mdxHashResult','No file selected.');out.setAttribute('aria-live','polite');const copy=btn('Copy checksum');copy.disabled=true;let digest='',generation=0;function verdict(){copy.disabled=!digest;const input=expected.value.trim().toLowerCase();out.textContent=digest?(digest+'\n'+(!input?'Computed locally. No trusted checksum provided.':! /^[a-f0-9]{64}$/.test(input)?'Expected checksum must contain 64 hexadecimal characters.':input===digest?'Checksum matches.':'Checksum mismatch — do not use this file until verified.')):'No checksum computed.';}
 file.onchange=()=>{generation++;digest='';compute.disabled=false;verdict();};expected.oninput=verdict;compute.onclick=async()=>{const selected=file.files?.[0],token=++generation;digest='';copy.disabled=true;if(!selected){out.textContent='Choose a local file first.';return;}if(selected.size>128*1024*1024){out.textContent='File exceeds the 128 MiB browser verification limit.';return;}if(!globalThis.crypto?.subtle){out.textContent='SHA-256 requires a secure HTTPS context.';return;}compute.disabled=true;out.textContent='Computing locally…';try{const result=await crypto.subtle.digest('SHA-256',await selected.arrayBuffer());if(token!==generation)return;digest=Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join('');verdict();}catch(_){if(token===generation)out.textContent='Unable to calculate checksum.';}finally{if(token===generation)compute.disabled=false;}};copy.onclick=async()=>{try{await navigator.clipboard.writeText(digest);copy.textContent='Copied';}catch(_){copy.textContent='Select checksum to copy';}};const fields=node('div','mdxHashFields');fields.append(file,expected);const actions=node('div','mdxActions');actions.append(compute,copy);hash.append(fields,actions,out);root.append(hash);$('about').before(root);
}
if(sitePage==='resources'){
 const root=panel('md-developer','01 / KNOWLEDGE & INTEGRATION','MD Knowledge Base & Developer Resources','Official documentation, release references, and the proposed MD Connect integration model. No public developer API is available unless explicitly published.');
 const cards=node('div','mdxGrid');for(const [title,desc,path] of [['User knowledge base','Installation, troubleshooting and published product guides.','#resources'],['Release engineering','Version-specific feature and performance evidence.','comparison/#md-evolution'],['Integration compatibility','Planned cross-application contracts and version compatibility.','about/#connectCompatibility'],['Feedback and feature requests','The existing MD Pulse community board and reporting channels.','pulse/#featureRequests']]){const c=node('article','mdxMiniCard');c.append(node('strong','',title),node('p','mdxSub',desc),url('Explore ↗',path));cards.append(c);}root.append(cards);$('resources').before(root);
}
if(sitePage==='pulse'||sitePage==='insider'){const main=$('home'),strip=node('div','mdxPortalRail');for(const [title,desc,path] of [['MD Pulse','Ideas and announcements','pulse/'],['MD Insider','Optional preview program','insider/'],['Development','Verified release status','development/']]){const a=node('a','mdxPortal');a.href=siteUrl(path);a.append(node('strong','',title),node('small','',desc),node('span','mdxArrow','↗'));strip.append(a);}main.querySelector('section')?.after(strip);}
})();
