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

// 教材图 4.1-4 的 O 在桶中心线上，CN′ 为直径的四分之一。
const oil = Math.sin(45*rad)/Math.sin(Math.atan(.25/.5));
near(measure(45,oil).second, Math.atan(.5)/rad);
const content = source('content.html').split('<!-- ========== 4.2')[0];
assert(content.includes('>'+oil.toFixed(2)+'</span>'));
assert(content.includes('>'+(3/oil).toFixed(1)+'×10<sup>8</sup> m/s'));
const limit = Math.asin(1.52*12/Math.hypot(12,20))/rad;
assert(content.includes(limit.toFixed(1)+'°'));
assert(content.includes('>'+Math.round(2*limit)+'°</span>'));
console.log('PASS 正反向光路、垂直入射、三种介质、玻璃测角及教材两题');

vm.runInNewContext(source('reflection-model.js'), {Courseware});
const {tick,critical,interfaceRay,filament} = Courseware.reflectionModel;
const section = source('content.html').split('<!-- ========== 4.2')[1].split('<!-- ========== 4.3')[0];
assert.equal(section.match(/<section /g).length,14);
for(let q=1;q<=4;q++) assert(section.includes('练习与应用 '+q+' · 第 94 页'));

// 半圆砖与第 2 题的临界刻度，以及不同折射率的临界角。
for (const [n,display] of [[1.33,48.8],[1.5,41.8],[2.42,24.4],[2.4,24.6],[Math.SQRT2,45]]) {
  const C = critical(n);
  assert.equal(tick(C),display);
  assert(section.includes(display+'°'));
  near(n*Math.sin(C),1);
  near(interfaceRay(n,0).R,((n-1)/(n+1))**2);
  let lastR=0;
  for(let j=0;j<=850;j++) {
    const x=j/10, {i,r,R,atLimit}=interfaceRay(n,x);
    assert(R>=lastR-1e-10 && R<=1);
    lastR=R;
    assert.equal(atLimit,x===display);
    if(x<display) {
      near(Math.sin(r),n*Math.sin(i));
      assert(r>=i && r<Math.PI/2 && R<1);
    } else {
      assert.equal(r,null);
      assert.equal(R,1);
      if (atLimit) near(i,C);
    }
  }
}
near(interfaceRay(Math.SQRT2,40).r,Math.asin(Math.SQRT2*Math.sin(40*rad)));
assert.equal(interfaceRay(1.33,60).r,null);
assert(interfaceRay(1.33,30).r>0);
assert(section.includes(2*tick(critical(1.33))+'°'));

// 图 4.2-11，按题设的截面角度检验实际绘制的每一段。
const drawings={};
const ray=(x,y,a,b)=>{drawings.paths.push([x,y,a,b]); return '';};
const noop=()=>'';
Courseware.light={};
vm.runInNewContext(source('prism-path.js'),{Courseware});
const {prismPath}=Courseware.light.prismPath({D2R:rad,ray,gradient:noop,ah:noop,tx:noop,it:noop,arcA:noop,dash:noop,uid:noop});
for(let step=0;step<=5;step++){
  drawings.paths=[];
  prismPath.draw({step});
  assert.equal(drawings.paths.length,Math.min(5,step+1));
}
const direction = ([x,y,a,b])=>Math.atan2(b-y,a-x)/rad;
const angles=drawings.paths.map(direction);
[0,0,120,60,60].forEach((a,j)=>near(angles[j],a));
for(let j=1;j<5;j++){
  near(drawings.paths[j][0],drawings.paths[j-1][2]);
  near(drawings.paths[j][1],drawings.paths[j-1][3]);
}
const [,inside,firstBounce,secondBounce]=drawings.paths;
near(inside[0],secondBounce[0]); // 两次经过 AB 面
assert(firstBounce[3]>inside[1]);
assert(30*rad>critical(2.4) && 60*rad>critical(2.4));

// 图 4.2-12。端面角增大，侧面角减小。等号时用理论值而非四舍五入的角。
for (const n of [1.1,1.3,1.4]) {
  const exact = Math.asin(Math.sqrt(n*n-1)), end=tick(exact);
  let previous=Infinity;
  for(let j=0;j<=800;j++) {
    const x=j/10, {i,r,theta,C,guided}=filament(n,x);
    near(Math.sin(i),n*Math.sin(r));
    near(theta+r,Math.PI/2);
    assert(theta<previous);
    previous=theta;
    assert.equal(guided,x<=end);
    assert.equal(guided,theta>=C-1e-10);
    if(x===end) { near(i,exact); near(theta,C); }
  }
}
// 折射出端面时，竖直分量不反向。相邻刻度可能改变沿途反射次数，逐格验证。
vm.runInNewContext(source('reflection.js'),{Courseware});
const {fiberCalc,fiber}=Courseware.light.reflection({D2R:rad,DN:Math.PI/2,ray,gradient:noop,dim:noop,tx:noop,it:noop,arcA:noop,dash:noop,uid:noop});
for(let j=200;j<=800;j++) {
  drawings.paths=[];
  fiberCalc.draw({step:3,x:j/10});
  const [last,exit]=drawings.paths.slice(-2);
  near(last[2],exit[0]); near(last[3],exit[1]);
  near(1.30*Math.sin(direction(last)*rad),Math.sin(direction(exit)*rad));
  near(Math.abs(direction(exit))*rad,filament(1.30,j/10).i);
}
drawings.paths=[];
fiber.draw({step:2});
const pathAngles=drawings.paths.map(direction);
assert.equal(pathAngles.length,6);
near(pathAngles[0],-pathAngles[5]);
near(Math.sin(pathAngles[5]*rad),1.50*Math.sin(pathAngles[4]*rad));
for(let k=1;k<4;k++) {
  near(pathAngles[k],-pathAngles[k+1]);
  assert(1.50*Math.cos(pathAngles[k]*rad)>1.35);
}
console.log('PASS 全反射 14 页、临界角及其相邻刻度、气泡和潜水员、四棱柱逐段光路及玻璃丝导光条件');
