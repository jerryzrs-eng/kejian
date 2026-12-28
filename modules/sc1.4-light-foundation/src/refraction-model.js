// 入射光来自折射率近似为 1 的一侧，x 以度为单位。
Courseware.refractionModel = (() => {
  'use strict';
  const D2R = Math.PI/180;
  const {sin,asin} = Math;
  const materials = {
    water:   {name:'水',     n:1.33, tint:'#219dbd'},
    glass:   {name:'玻璃',   n:1.50, tint:'#36afa0'},
    diamond: {name:'金刚石', n:2.42, tint:'#8e86dc'}
  };
  // x 始终为空气或真空一侧的角度。逆向时互换两角，保证恰好沿原路返回。
  function measure(x,n,reverse=false) {
    const y = asin(sin(x*D2R)/n)/D2R;
    const first = reverse ? y : x, second = reverse ? x : y;
    return {x,y,first,second,
      angleRatio: second ? first/second : null,
      sineRatio: second ? sin(first*D2R)/sin(second*D2R) : null};
  }

  return {materials,measure};
})();
