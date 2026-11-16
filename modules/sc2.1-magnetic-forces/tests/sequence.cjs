const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../src/content.html'),'utf8');
const sections=[...source.matchAll(/<section\b[\s\S]*?<\/section>/g)].map(x=>x[0]);
const ids=sections.map(x=>/data-sid="([^"]+)/.exec(x)[1]);
assert.deepEqual(ids,JSON.parse(fs.readFileSync(path.join(__dirname,'order.json'))));
for(const [a,b] of [['rod-observe','amp-direction'],['perpendicular','decompose'],['decompose','amp-size'],['charge-question','beam-discovery'],['beam-discovery','lorentz-concept'],['lorentz-concept','lorentz-direction'],['derive','lorentz-size'],['lorentz-size','beam'],['circle-predict','radius'],['radius','period'],['accelerator-question','cyclotron']])assert(ids.indexOf(a)<ids.indexOf(b),a+' precedes '+b);
assert(!/BIl|qvB|sin|class="equation"/.test(sections[1]),'overview must not preteach force formula');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/module.json')));assert(manifest.scripts.includes('shared/ui/lab-panel.js'));
console.log('PASS: known lesson-order regressions and shared inquiry dependency (not a teaching-quality verdict)');

const chapter=fs.readFileSync(path.join(__dirname,'../src/chapter.js'),'utf8');assert(!chapter.includes('slide.dataset.sid'),'interactive mode must survive page duplication');

for(const release of manifest.preservedReleases){const data=fs.readFileSync(path.resolve(__dirname,'../../..',release.path));assert.equal(require('crypto').createHash('sha256').update(data).digest('hex'),release.sha256,'historical release must remain unchanged');}
