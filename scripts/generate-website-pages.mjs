// Generate the five public static pages from the shared HTML source. Run: node scripts/generate-website-pages.mjs
import fs from 'node:fs';
const template=fs.readFileSync('tests/fixtures/website-shell.html','utf8');
const sections={};
for(const id of ['products','progress','comparison','resources','pulse','insider','about']){
 const start=template.indexOf('<section id="'+id+'">'),end=template.indexOf('</section>',start);
 if(start<0||end<0)throw Error('Missing section '+id);
 sections[id]=template.slice(start,end+10);
}
const hero=template.match(/<section class="hero">[\s\S]*?<\/section>/)[0];
const report=template.match(/<div class="bottomReport">[\s\S]*?<\/form><\/div><\/div>/)[0];
const before=template.slice(0,template.indexOf('<main id="home">'));
const after=template.slice(template.indexOf('<p role="status" id="error">'));
const pages=[
 ['home','Home','products','Discover the MD Softwares ecosystem and official applications.','M3 10 12 3l9 7v11h-6v-7H9v7H3Z'],
 ['development','Development','progress','Follow verified development progress and upcoming features.','M3 12h4l3-7 4 14 3-7h4'],
 ['comparison','Comparison','comparison','Compare published versions and verified performance.','M4 20V10h4v10m3 0V4h4v16m3 0v-7h3v7'],
 ['resources','Resources','resources','Official user guides, releases and support resources.','M12 7C9 4 5 4 2 5v15c4-1 7 0 10 2 3-2 6-3 10-2V5c-3-1-7-1-10 2Zm0 0v15'],
 ['pulse','MD Pulse','pulse','Ideas, official announcements and the future of MD Softwares.','M2 12h4l3-6 5 12 3-6h5'],
 ['insider','MD Insider','insider','Explore the optional MD early-access testing program.','M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 16h8'],
 ['about','About','about','Explore MD Connect, the MD Standard and engineering commitments.','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 9v6m0-10v.1']
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
for(const [key,label,section,description] of pages){
 const prefix=key==='home'?'':'../',route=k=>prefix+(k==='home'?'./':k+'/');
 let header=before.replace('<body>','<body data-site-page="'+key+'" data-site-root="'+prefix+'">');
 header=header.replace(/<title>[\s\S]*?<\/title>/,'<title>'+label+' | MD Softwares</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(description)+'">');
 header=header.replace('</title>','</title><link rel="canonical" href="https://medodabess.github.io/Ghost-Signature-Releases/'+(key==='home'?'':key+'/')+'">');
 header=header.replace(/(href|src)="(md-brand\.svg|style\.css\?[^"]+|locale\.js\?[^"]+|app\.js\?[^"]+)"/g,(_,a,b)=>a+'="'+prefix+b+'"');
 header=header.replace('class="brand" href="#home"','class="brand" href="'+route('home')+'"');
 header=header.replace(/<nav aria-label="Main navigation">[\s\S]*?<\/nav>/,'<nav aria-label="Main navigation">'+pages.filter(([k])=>k!=='comparison').map(([k,n,,,d])=>'<a href="'+route(k)+'"'+(k===key||(key==='comparison'&&k==='development')?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="'+d+'"/></svg><span>'+n+'</span></a>').join('')+'</nav>');
 if(key==='pulse')header=header.replace(/(style\.css\?v=)[^"]+/,'$1product-brands-original-marks-20261215').replace(/(app\.js\?v=)[^"]+/,'$1product-brands-original-marks-20261215').replace("script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https://api.github.com https://md-report-intake.mohammeddabess359.workers.dev;","script-src 'self' https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data:; frame-src https://challenges.cloudflare.com; connect-src 'self' https://api.github.com https://md-report-intake.mohammeddabess359.workers.dev https://md-community.mohammeddabess359.workers.dev https://challenges.cloudflare.com;").replace('</head>',"<script defer src=\"../community.js?v=2\"></script></head>");
 let body=(key==='home'?hero.replace('href="#progress"','href="'+route('development')+'"'):'')+sections[section];
 if(key==='development'||key==='comparison')body="<nav class=\"sectionNav\" aria-label=\"Development sections\"><a href=\"../development/\" data-dev-tab=\"development\">Live development</a><a href=\"../comparison/\" data-dev-tab=\"comparison\">Version comparison</a><a href=\"../comparison/#performanceCenter\" data-dev-tab=\"performance\">Performance Center</a></nav>" .replace('data-dev-tab="'+key+'"','data-dev-tab="'+key+'" aria-current="location"')+body;
 if(key==='about')body+=report;
 const footer=after.replace('<footer>','<footer><a class="footerReport" href="'+route('about')+'#reportSystem">Report a problem</a>');
 const result=header+'<main id="home">'+body+footer;
 const file=key==='home'?'docs/index.html':'docs/'+key+'/index.html';
 if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==result)throw Error('Generated page out of date: '+file);}else{fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});fs.writeFileSync(file,result);}
}
