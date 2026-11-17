'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const sandbox={Courseware:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/physics.js'),'utf8'),sandbox);
const p=sandbox.Courseware.acPhysics,close=(a,b)=>assert(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
const params={N:12,B:.4,S:.03,omega:20,R:8};
for(const theta of [0,90,180,270,360]){
 const s=p.sample(theta,params);close(s.Em,2.88);
 if(theta%180===0){close(s.e,0);assert(s.neutral);assert.equal(s.ab,'无电流');close(Math.abs(s.phi),.012);}
 else{close(Math.abs(s.e),2.88);assert(s.maximum);close(s.phi,0);close(Math.abs(s.i),.36);}
}
for(let theta=0;theta<=360;theta++){
 const g=p.geometry(theta),s=p.sample(theta),led=p.leds(theta);
 // v×B z component = −vy for B=(1,0,0), so positive emf must point B→A (+z).
 close(-g.velocityA[1],s.sin);close(-g.velocityD[1],-s.sin);
 close(g.A[0]**2+g.A[1]**2,112**2);close(g.A[2]-g.B[2],188);
 assert(!(led.red>1e-9&&led.blue>1e-9),'the antiparallel LEDs cannot both conduct');
 // Faraday: e=−N dΦ/dt with normal n=(cosθ,sinθ,0), t=θ/ω.
 const h=1e-4,a=p.sample(theta-h,params).phi,b=p.sample(theta+h,params).phi;
 const estimate=-params.N*(b-a)/(2*h*Math.PI/180/params.omega);
 assert(Math.abs(estimate-p.sample(theta,params).e)<1e-7);
}
assert.equal(p.sample(90).ab,'B → A');assert.equal(p.sample(270).ab,'A → B');
for(const k of ['N','B','S','omega'])close(p.sample(61,{...params,[k]:2*params[k]}).e,2*p.sample(61,params).e);
for(const t of [0,.1,.4,.9,1])close(p.wave('battery',t),.68);
console.log('PASS AC model: cardinal positions, Faraday derivative, right-hand directions, antiparallel LEDs, amplitude scaling');
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/applications.js'),'utf8'),sandbox);
const app=sandbox.Courseware.acApplications;
close(app.stepHeat(1),2.8);close(app.stepHeat(.2),.2);close(app.stepHeat(.5),1.4);close(app.sineHeat(1),2);
for(let n1=400;n1<=1200;n1+=100)for(let n2=200;n2<=1000;n2+=100){const t=app.transformer(6,n1,n2,60);close(t.U1*t.I1,t.U2*t.I2);close(t.I1/t.I2,n2/n1);assert(t.U2<=15);}
close(app.line(200000,1100,.05).drop,100/11);close(app.line(200000,11000,.05).drop,10/11);
const design=app.design();close(design.I,25);close(design.drop,200);close(design.U2,4000);close(design.U3,3800);close(design.stepUp,1/16);close(design.stepDown,190/11);close(design.I4*220,95000);
console.log('PASS applications: heat equivalence, transformer energy, voltage drop, hydroelectric design');
