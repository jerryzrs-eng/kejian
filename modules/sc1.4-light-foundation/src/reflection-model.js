// 角度在界面上以度显示，三角计算用弧度。临界刻度吸附到未舍入的临界角。
Courseware.reflectionModel = (() => {
  'use strict';
  const rad = Math.PI/180;
  const {sin,cos,asin,sqrt} = Math;
  const tick = angle => +(angle/rad).toFixed(1);
  const critical = n => asin(1/n);
  // 从介质射向空气时，自然光的反射率。只用来表示强弱变化。
  function reflectance(n, incident, refracted) {
    const ci = cos(incident), cr = cos(refracted);
    const rs = (n*ci - cr) / (n*ci + cr);
    const rp = (ci - n*cr) / (ci + n*cr);
    return (rs*rs + rp*rp)/2;
  }
  function interfaceRay(n,x) {
    const C = critical(n), i = x===tick(C) ? C : x*rad;
    const r = i<C ? asin(n*sin(i)) : null;
    return {i,C,r,atLimit:i===C,R:r===null?1:reflectance(n,i,r)};
  }
  // 玻璃丝的端面和侧面相互垂直，题设 1 < n < √2。
  function filament(n,x) {
    const limit = asin(sqrt(n*n-1)), C = critical(n);
    const i = x===tick(limit) ? limit : x*rad;
    const r = asin(sin(i)/n), theta = Math.PI/2-r;
    return {i,r,theta,limit,C,guided:i<=limit};
  }
  return {tick,critical,interfaceRay,reflectance,filament};
})();
