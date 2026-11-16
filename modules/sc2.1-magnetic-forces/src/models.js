/* Pure non-relativistic models. q is the magnitude; sign is supplied separately. */
Courseware.magnetic = (() => {
  'use strict';
  const protonMass=1.67e-27, elementaryCharge=1.6e-19, atomicMass=1.66054e-27;
  const ampere=(B,I,l,theta)=>B*I*l*Math.sin(theta*Math.PI/180);
  const orbit=(m,q,v,B)=>B===0?{force:0,radius:Infinity,period:Infinity}:{force:q*v*Math.abs(B),radius:m*v/(q*Math.abs(B)),period:2*Math.PI*m/(q*Math.abs(B))};
  const spectrometer=(m,q,U,B)=>{const speed=Math.sqrt(2*q*U/m),o=orbit(m,q,speed,B);return {...o,speed,diameter:2*o.radius};};
  // Dimensionless crossed-field trajectory, drift speed E/B=1, |omega|=1.
  const selector=(u,sign,t)=>({x:t+(u-1)*Math.sin(t),y:sign*(u-1)*(1-Math.cos(t)),vx:1+(u-1)*Math.cos(t),vy:sign*(u-1)*Math.sin(t)});
  const circle=(cx,cy,r,sign,phase)=>({x:cx+r*Math.sin(phase),y:cy+sign*r*Math.cos(phase),dx:Math.cos(phase),dy:-sign*Math.sin(phase)});
  const cyclotron=(n,U,q,m,B)=>{const energy=n*q*U,speed=Math.sqrt(2*energy/m);return {energy,speed,...orbit(m,q,speed,B)};};
  return {protonMass,elementaryCharge,atomicMass,ampere,orbit,spectrometer,selector,circle,cyclotron};
})();
