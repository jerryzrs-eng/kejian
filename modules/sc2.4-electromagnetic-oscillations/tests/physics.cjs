'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = {Courseware:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/physics.js'),'utf8'),context);
const {state,sensorVoltage} = context.Courseware.oscillationPhysics;
function near(actual,expected,tolerance = 1e-9) {
  assert.ok(Math.abs(actual-expected) < tolerance, `${actual} differs from ${expected}`);
}

// Figure 4.1-2 uses positive charge on the upper plate and positive current into it.
for (const [phase,q,i] of [[0,1,0],[0.25,0,-1],[0.5,-1,0],[0.75,0,1],[1,1,0]]) {
  assert.equal(state(phase).q,q);
  assert.equal(state(phase).i,i);
}
const h = 1e-6;
for (let k = 0; k <= 100; k++) {
  const t = k/100, {q,i} = state(t);
  near(q*q + i*i,1);
  near((state(t+h).q - state(t-h).q)/(2*h*2*Math.PI),i);
}
near(sensorVoltage(0),1);
near((sensorVoltage(h) - sensorVoltage(-h))/(2*h),0,1e-7);
for (let k = 1; k <= 8; k++) {
  const peak = sensorVoltage(k/8);
  assert.equal(Math.sign(peak),(-1)**k);
  assert.ok(Math.abs(peak) < Math.abs(sensorVoltage((k-1)/8)));
}
console.log('PASS oscillation phases, current orientation, energy conservation, and decaying sensor trace');

const {period,modulated,response}=context.Courseware.oscillationPhysics;
near(1e-6/period(30e-6,1.2e-12),26.52582385,1e-6);
near(1e-6/period(30e-6,270e-12),1.76838826,1e-6);
near(period(4e-3,2e-9)/period(1e-3,2e-9),2);
for(const t of [0,.125,.25,.375,.5,.75,1]) {
  near(modulated(t,0,'fm'),modulated(t,0,'am'));
  near(modulated(t,.7,'am'),(1+.7*Math.sin(2*Math.PI*t))*modulated(t,0,'carrier'));
}
for(const station of [300000/566,300000/397,300000/290]) {
  near(response(station,station),1);
  assert(response(station,station)>response(station,station*1.05));
  assert(response(station,station)>response(station,station*.95));
}
console.log('PASS textbook frequency limits, period scaling, modulation and tuning');
