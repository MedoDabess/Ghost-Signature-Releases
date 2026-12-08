import fs from 'node:fs';
import assert from 'node:assert/strict';
const m=JSON.parse(fs.readFileSync('docs/progress.json','utf8'));
assert.equal(m.schemaVersion,1);assert(m.products.length);
const ids=new Set();
for(const p of m.products){assert(!ids.has(p.id));ids.add(p.id);assert(/^\d+\.\d+\.\d+$/.test(p.released.version));for(const url of [p.released.url,p.released.download,p.guide,p.changelog,p.releases]){const u=new URL(url);assert.equal(u.protocol,'https:');assert.equal(u.hostname,'github.com');assert(u.pathname.startsWith('/MedoDabess/Ghost-Signature-Releases'));}
if(p.next){assert.notEqual(p.next.version,p.released.version);assert(p.next.milestones.length);assert.equal(new Set(p.next.milestones.map(x=>x.id)).size,p.next.milestones.length);assert(p.next.milestones.every(x=>['complete','testing','development','planned','ready'].includes(x.status)));}}
for(const f of ['index.html','style.css','app.js'])assert(fs.statSync('docs/'+f).size>0);
console.log('PASS manifest schema, public links, unique IDs and required assets');
