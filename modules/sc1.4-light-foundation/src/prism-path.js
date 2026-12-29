// 教材图 4.2-11。正面用真实截面作图，厚度只在背面和侧面表现。
Courseware.light.prismPath = function(h) {
  'use strict';
  const {tx,it,ah,dash,ray,arcA,gradient,D2R} = h;
  const k = Math.sqrt(3);
  const x = 346, y = 106, bottom = 601, topWidth = 131, entry = y+50;
  // CD、BC 的斜率分别为 √3 和 −1/√3。先求 C，再逐面求交点。
  const cx = x + (k*(bottom-y) + 3*topWidth)/4;
  const cy = bottom - (cx-x)/k;
  const hitCD = x + topWidth + (entry-y)/k;
  const hitAB = entry + k*(hitCD-x);
  const footX = x + k*(bottom-hitAB)/4, footY = bottom-(footX-x)/k;
  const front = `M${x} ${y}h${topWidth}L${cx} ${cy}L${x} ${bottom}Z`;

  function prism() {
    const face = h.uid(), edge = h.uid(), cap = h.uid();
    return gradient(face,[[0,'#448eaa',.43],[.04,'#8ac5dc',.32],[.36,'#90d8ec',.12],
        [.83,'#74cde2',.24],[1,'#3189a1',.38]]) +
      gradient(edge,[[0,'#377393',.54],[.06,'#b5eaf7',.75],[.12,'#74c3dd',.49],
        [.49,'#23739b',.54],[.7,'#479cb9',.61],[.97,'#84c3d7',.79],[1,'#427998',.76]],true) +
      gradient(cap,[[0,'#c2e8fb',.61],[.5,'#74c0d3',.32],[1,'#558ead',.68]],true) + `
      <g stroke="#4384a0" stroke-width="3" stroke-linejoin="round">
        <path d="${front}" transform="translate(106 -72)" fill="#6bc6de" opacity=".14"/>
        <path d="M${x} ${y}l106-72h${topWidth}l-106 72Z" fill="url(#${cap})"/>
        <path d="M${x+topWidth} ${y}l106-72L${cx+106} ${cy-72}l-106 72Z" fill="url(#${edge})"/>
        <path d="${front}" fill="url(#${face})"/>
      </g>
      <g fill="none" stroke-linejoin="round">
        <path d="M${x} ${bottom}l106-72" stroke="#4088a6" opacity=".28" stroke-width="3"/>
        <path d="${front}" stroke="#c7f5ff" stroke-width="3" opacity=".69"
              transform="translate(24 14) scale(.95 .95)"/>
        <path d="M357 102l95-64h112M578 45L${cx+96} ${cy-75}l-93 63" stroke="#fff" stroke-width="4" opacity=".57"/>
      </g>
      <path d="M353 356L491 151l17 30-155 234Z M353 436l161-244 7 12-168 254Z"
            fill="#fff" opacity=".12"/>
      <path d="M497 131l100-67 16 28-100 67Z M518 167l100-67 6 10-100 67Z"
            fill="#fff" opacity=".27"/>
      <path class="gy" d="M${x} ${y+21}h21v-21"/>
      <path class="gy" transform="translate(${cx} ${cy}) rotate(-30)" d="M-24 0v-24h24"/>` +
      tx(x-27,y+2,it('A'),'tx',42) + tx(x-28,bottom+20,it('B'),'tx',42) +
      tx(cx+29,cy+37,it('C'),'tx',42) + tx(x+topWidth-22,y-14,it('D'),'tx',42);
  }

  // 原路返回时，在同一条光线上补反向箭头，避免错画成两条平行线。
  function back(x1,y1,x2,y2,at=.62) {
    return ah(x1+at*(x2-x1),y1+at*(y2-y1),Math.atan2(y1-y2,x1-x2)/D2R,16,'ink');
  }

  function draw({step}) {
    let svg = prism() + ray(76,entry,x,entry,'I',{at:.31,hs:16});
    if (step<3) {
      svg += arcA(x,bottom,65,-Math.PI/2,-Math.PI/6) +
        tx(x+54,bottom-83,'60°','tx',34);
    }
    if (step>=1) {
      svg += ah(x-78,entry,180,16,'acf') +
        ray(x,entry,hitCD,entry,'A',{at:.32,hs:16});
    }
    if (step>=2) {
      svg += dash(`M${hitCD-155} ${entry+155/k}l282 ${-282/k}`) +
        arcA(hitCD,entry,76,Math.PI,150*D2R,'acl') +
        tx(hitCD-112,entry+41,'30°','tA',36) +
        ray(hitCD,entry,x,hitAB,'A',{at:.32,hs:16});
    }
    if (step>=3) {
      svg += dash(`M${x-95} ${hitAB}h310`) +
        arcA(x,hitAB,62,-60*D2R,0,'acl') +
        tx(x+97,hitAB-45,'60°','tA',36) +
        ray(x,hitAB,footX,footY,'A',{at:.32,hs:16});
    }
    if (step>=4) {
      svg += `<path class="acl" transform="translate(${footX} ${footY}) rotate(-30)" d="M23 0v-23h-23"/>` +
        ray(footX,footY,footX+58,footY+58*k,'A',{hs:16}) +
        back(x,hitAB,footX,footY);
    }
    if (step>=5) {
      svg += back(hitCD,entry,x,hitAB) + back(x,entry,hitCD,entry,.73) +
        tx(209,entry+60,'出射光','tA cj',34) + tx(557,643,'出射光','tA cj',34);
    }
    const note = [
      '光垂直射向 <i>AB</i> 面',
      '<i>AB</i> 面上，一部分光沿原路反射',
      '<i>CD</i> 与水平线成 60°，入射角为 30°',
      '再次到达 <i>AB</i> 面时，入射角为 60°',
      '光垂直射出 <i>BC</i> 面，反射光原路返回',
      '光回到入口后，一部分射出，另一部分再次反射'
    ][step];
    return {svg,note};
  }

  return {prismPath:{label:'四棱柱中各界面的反射光线与折射光线',draw}};
};
