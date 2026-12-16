'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Courseware = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/motion-model.js'),'utf8'), {Courseware});
const {bar,released,driven,angle,lengths,driver,period} = Courseware.foundationMotion;
const near = (a,b) => assert(Math.abs(a-b)<1e-7, a+' vs '+b);
for(const fn of [bar,driven]){
  let up = 0;
  for(let i=1;i<=600;i++){
    const t=i/600;
    if(fn(t-1/600)<0 && fn(t)>=0) up++;
    near(fn(t),fn(t+1/3));
  }
  assert.equal(up,3);
}
assert(Math.abs(released(1))<.1*released(0));
near((released(1e-6)-released(-1e-6))/2e-6,0);
const peak = lengths.map(()=>0);
for(let i=0;i<7;i++){
  if(i!==driver){
    near(angle(i,0,false),0);
    near((angle(i,1e-6,false)-angle(i,-1e-6,false))/2e-6,0);
  }
  near(angle(i,period*Math.sqrt(lengths[i]/lengths[driver]),true),angle(i,0,true));
  for(let n=0;n<=800;n++){
    const t=n*period/100;
    if(n>=700) peak[i]=Math.max(peak[i],Math.abs(angle(i,t,false)));
    if(i===0||i===6) near(angle(i,t,true),angle(driver,t,true));
  }
}
near(peak[0],peak[6]);
assert(peak[0]>2*Math.max(peak[1],peak[2],peak[4],peak[5]));
console.log('PASS forced frequency, damping, free periods and resonance of A and G');
