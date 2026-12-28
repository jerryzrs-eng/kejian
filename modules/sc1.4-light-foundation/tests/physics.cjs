// npm run check -- sc1.4-light-foundation
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = file => fs.readFileSync(path.join(__dirname,'../src',file),'utf8');
const Courseware = {};
vm.runInNewContext(source('refraction-model.js'), {Courseware});
const {measure, materials} = Courseware.refractionModel;
const rad = Math.PI/180;
function near(actual,expected) {
  assert(Math.abs(actual-expected)<1e-9, actual+' vs '+expected);
}

for (const [key,n] of Object.entries({water:1.33,glass:1.50,diamond:2.42})) {
  assert.equal(materials[key].n,n);
  for (let angle=0;angle<=80;angle++) {
    const f=measure(angle,n), r=measure(angle,n,true);
    near(f.first,angle);
    near(Math.sin(f.first*rad),n*Math.sin(f.second*rad));
    near(f.second,r.first);
    near(f.first,r.second);
    if (angle===0) {
      near(f.second,0);
      for (const row of [f,r]) {
        assert.equal(row.sineRatio,null);
        assert.equal(row.angleRatio,null);
      }
    } else {
      assert(f.second>0 && f.second<angle);
      near(f.sineRatio,n);
      near(r.sineRatio,1/n);
      near(f.angleRatio*r.angleRatio,1);
    }
  }
}
assert.equal(measure(60,materials.glass.n).y.toFixed(1),'35.3');
assert.equal(measure(60,materials.water.n).y.toFixed(1),'40.6');
assert(measure(20,1.33).angleRatio < measure(75,1.33).angleRatio);

// 练习中的两条可逆光路。
const pairAngle = Math.asin(.8)/rad;
const pair = measure(pairAngle,.8/.6);
near(Math.sin(pair.second*rad),.6);
near(pair.sineRatio,4/3);
near(measure(pairAngle,.8/.6,true).sineRatio,3/4);
near(1.5*pair.sineRatio,2);
const toVacuum = measure(45,Math.SQRT2,true);
near(toVacuum.first,30);
near(toVacuum.second,45);
near(1/toVacuum.sineRatio,Math.SQRT2);
near(toVacuum.sineRatio,Math.SQRT2/2);
near(measure(45,Math.SQRT2).sineRatio,Math.SQRT2);

// 教材图 4.1-4 的 O 在桶中心线上，CN′ 为直径的四分之一。
const oil = Math.sin(45*rad)/Math.sin(Math.atan(.25/.5));
near(measure(45,oil).second, Math.atan(.5)/rad);
const content = source('content.html').split('<!-- ========== 4.2')[0];
assert(content.includes('>'+oil.toFixed(2)+'</span>'));
assert(content.includes('>'+(3/oil).toFixed(1)+'×10<sup>8</sup> m/s'));
const limit = Math.asin(1.52*12/Math.hypot(12,20))/rad;
assert(content.includes(limit.toFixed(1)+'°'));
assert(content.includes('>'+Math.round(2*limit)+'°</span>'));
console.log('PASS 正反向光路、垂直入射、三种介质、折射率练习、玻璃测角及教材两题');
