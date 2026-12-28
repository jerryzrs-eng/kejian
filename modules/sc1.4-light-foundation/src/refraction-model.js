// 量角盘上方为介质 1，下方为介质 2。角度以度为单位。
Courseware.refractionModel = (() => {
  'use strict';
  const D2R = Math.PI/180;
  const {sin,asin} = Math;
  const materials = {
    water:   {name:'水',     n:1.33, tint:'#219dbd'},
    glass:   {name:'玻璃',   n:1.50, tint:'#36afa0'},
    diamond: {name:'金刚石', n:2.42, tint:'#8e86dc'}
  };
  // x 是介质 1 一侧的角度，n 是介质 2 相对介质 1 的折射率。逆向时互换两角。
  function measure(x,n,reverse=false) {
    const y = asin(sin(x*D2R)/n)/D2R;
    const first = reverse ? y : x, second = reverse ? x : y;
    return {x,y,first,second,
      angleRatio: second ? first/second : null,
      sineRatio: second ? sin(first*D2R)/sin(second*D2R) : null};
  }

  return {materials,measure};
})();
