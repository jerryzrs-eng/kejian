/* 本章独立物理模型。坐标：B 沿 +x，转轴沿 +z；θ=0 是中性面。
 * A、B 在 +u 边，u=(-sinθ, cosθ, 0)，正转的角速度沿 +z。
 * sinθ>0 时 v×B 沿 +z，因此 AB 边 B→A，外电路 E→F。
 * E、F 经相互绝缘的完整滑环 K、L 分别接 A、D，不使用换向器。
 */
Courseware.acPhysics=(function(){
 'use strict';
 const rad=Math.PI/180, eps=1e-10;
 function clean(x){return Math.abs(x)<eps?0:x;}
 function sample(angle,p={}){
  const {N=1,B=1,S=1,omega=1,R=1}=p;
  const theta=angle*rad,s=clean(Math.sin(theta)),c=clean(Math.cos(theta));
  const Em=N*B*S*omega,e=clean(Em*s),i=e/R;
  return {theta,sin:s,cos:c,phi:clean(B*S*c),Em,e,i,
   sign:Math.sign(e),neutral:Math.abs(s)<eps,maximum:Math.abs(c)<eps,
   ab:e>eps?'B → A':e< -eps?'A → B':'无电流',
   external:e>eps?'E → F':e< -eps?'F → E':'无电流'};
 }
 function geometry(angle,r=112,halfLength=94){
  const t=angle*rad,u=[-Math.sin(t),Math.cos(t),0];
  return {u,A:[r*u[0],r*u[1],halfLength],B:[r*u[0],r*u[1],-halfLength],
   C:[-r*u[0],-r*u[1],-halfLength],D:[-r*u[0],-r*u[1],halfLength],
   velocityA:[-Math.cos(t),-Math.sin(t),0],velocityD:[Math.cos(t),Math.sin(t),0]};
 }
 function wave(kind,t){return kind==='battery'?0.68:Math.sin(t*4*Math.PI);}
 function leds(angle){const s=sample(angle).sin;return {red:Math.max(0,s),blue:Math.max(0,-s)};}
 return {sample,geometry,wave,leds};
})();
