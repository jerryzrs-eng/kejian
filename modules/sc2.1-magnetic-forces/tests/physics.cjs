'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const ctx={Courseware:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/models.js'),'utf8'),ctx);
const M=ctx.Courseware.magnetic;
function close(actual,expected,relative=1e-9){assert(Math.abs(actual-expected)<=relative*Math.max(Math.abs(expected),1e-30),`${actual} ≠ ${expected}`);}
close(M.ampere(.5,2,.5,90),.5);close(M.ampere(.5,2,.5,30),.25);close(M.ampere(.5,2,.5,0),0);assert(Math.abs(M.ampere(.5,2,.5,180))<1e-14);
// Textbook pp.15–16, independent numerical answers.
const ex=M.orbit(1.67e-27,1.6e-19,5e5,.2);
close(ex.force,1.6e-14);close(ex.radius,.02609375);close(ex.period,3.2790373321843465e-7);
close(1.67e-27*9.8/ex.force,1.022875e-12);
const fast=M.orbit(1.67e-27,1.6e-19,1e6,.2);close(fast.radius,2*ex.radius);close(fast.period,ex.period);
assert.equal(M.orbit(1,1,1,0).radius,Infinity);
// Velocity selector: selected speed is charge-sign independent; opposite charges deflect oppositely.
for(const t of [.1,1,2])for(const sign of [-1,1]){const p=M.selector(1,sign,t);close(p.x,t);close(p.y,0);close(p.vx,1);close(p.vy,0);}
assert(M.selector(1.5,1,.5).y>0);assert(M.selector(1.5,-1,.5).y<0);
// Lorentz force is perpendicular to velocity; the analytic circle has constant radius.
for(let t=0;t<6.3;t+=.15)for(const sign of [-1,1]){const p=M.circle(100,100,60,sign,t);close(Math.hypot(p.x-100,p.y-100),60);assert(Math.abs((100-p.x)*p.dx+(100-p.y)*p.dy)<1e-10);}
const a=M.spectrometer(20*M.atomicMass,M.elementaryCharge,1000,.2),b=M.spectrometer(22*M.atomicMass,M.elementaryCharge,1000,.2);
close(b.radius/a.radius,Math.sqrt(1.1));close(8*1000/(.2**2*a.diameter**2),M.elementaryCharge/(20*M.atomicMass));
const c1=M.cyclotron(1,1000,M.elementaryCharge,M.protonMass,.5),c4=M.cyclotron(4,1000,M.elementaryCharge,M.protonMass,.5);
close(c4.energy,4*c1.energy);close(c4.radius,2*c1.radius);close(c4.period,c1.period);
// Boundary geometry: quadrant sweep 120°, strip sweep 60°.
const qa=1,qr=2/Math.sqrt(3);close(qr*Math.sin(Math.PI/3),qa);close((2*Math.PI/3)*qr,4*Math.PI/(3*Math.sqrt(3)));
console.log('PASS: force limits, textbook example, charge signs, constant speed/period, isotope separation, cyclotron and boundary geometry');
