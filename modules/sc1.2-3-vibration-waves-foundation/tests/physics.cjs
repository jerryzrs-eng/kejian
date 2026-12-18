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

vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/wave-formation.js'),'utf8'),
  {Courseware,window:{BasicScenes:{}}});
const {pulse,vibration} = Courseware.foundationWaves;
// P. 63, Fig. 3.1-2. Rows are a quarter period apart. Columns are P0 through P9.
const h = Math.SQRT1_2;
const heights = [
  [0,0,0,0,0,0,0,0,0,0],
  [1,h,0,0,0,0,0,0,0,0],
  [0,h,1,h,0,0,0,0,0,0],
  [-1,-h,0,h,1,h,0,0,0,0],
  [0,-h,-1,-h,0,h,1,h,0,0]
];
heights.forEach((row,k)=>row.forEach((y,i)=>near(vibration(k/4,i),y)));
for(let i=0;i<10;i++){
  near(vibration(i/8-.01,i),0);
  assert(vibration(i/8+.01,i)>0);
}
for(const mode of ['up','down','repeat']){
  near(pulse(.3,.5,mode),0);
  for(let i=0;i<60;i++)near(pulse(.35+i/100,.5,mode),pulse(i/100,0,mode));
}
near(pulse(.5,.5,'up'),1);
near(pulse(.5,.5,'down'),-1);
near(pulse(.725,.5,'up'),0);
near(pulse(.725,.5,'repeat'),1);
console.log('PASS single pulse, repeated oscillations and all 50 positions in Fig. 3.1-2');

vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/wave-example.js'),'utf8'),
  {Courseware,window:{BasicScenes:{}}});
const {wavelength,elapsed,left,right,crest,height} = Courseware.foundationExample;
near(wavelength,24);
near(elapsed,.5);
for (const [shift,end,speed,T] of [[left,24,.12,2],[right,48,.36,2/3]]) {
  near(crest(shift,0),30);
  near(crest(shift,1),end);
  assert(Math.abs(shift)<wavelength);
  near(Math.abs(shift)/100/elapsed,speed);
  near(wavelength/100/speed,T);
  assert(T>elapsed);
  for (let frame=0;frame<=100;frame++){
    const u=frame/100;
    near(height(crest(shift,u),shift*u),1);
  }
}
for (let x=0;x<=66;x+=.25) {
  near(height(x,0),Math.sin(Math.PI*x/12));
  near(height(x,left),Math.cos(Math.PI*x/12));
  near(height(x,right),height(x,left));
}
console.log('PASS Fig. 3.2-5: both crest paths, final waveforms, speeds and periods');
