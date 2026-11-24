const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = {Courseware:{}};
for(const name of ['physics','film-outline']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src', name+'.js'),'utf8'), context);
}
const {potential,force,oxygen,filmVolume} = context.Courseware.molecularPhysics;
assert.equal(force(1),0);
assert.equal(potential(1),-1);
for(const q of [.9,.99,1,1.15,1.5,2.5,10]) {
  const delta=1e-6;
  const slope=(potential(q+delta)-potential(q-delta))/(2*delta);
  assert.ok(Math.abs(force(q)+slope)<1e-7);
  assert.ok(potential(q)>=potential(1));
  assert.equal(Math.sign(force(q)),Math.sign(1-q));
}
assert.ok(Math.abs(potential(10))<1e-12);
assert.equal(oxygen[0].indexOf(Math.max(...oxygen[0])),3);
assert.equal(oxygen[1].indexOf(Math.max(...oxygen[1])),4);
for(const row of oxygen)assert.ok(Math.abs(row.reduce((sum,v)=>sum+v,0)-100)<.15);
const rows=context.Courseware.oilFilm.rows;
assert.equal(rows.length,22);
assert.ok(rows.every(row=>/^[01]{20}$/.test(row)));
const area=rows.join('').split('1').length-1;
assert.equal(area,257);
assert.equal((filmVolume/area/100).toPrecision(2),'6.7e-10');
console.log('PASS: force and potential, textbook oxygen bins, oil-film counting and SI conversion');
