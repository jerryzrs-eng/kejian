/* 教材图 2.4-1。取摆球在 P 点刚释放的瞬间，此时绳的拉力与重力的径向分力平衡。 */
;(() => {
  'use strict';
  window.BasicScenes.pendulumForce=function(host) {
    const ink='#17364c',teal='#047669',blue='#235ba2',orange='#c64c19',gray='#587084';
    const a=Math.PI/6, s=Math.sin(a), c=Math.cos(a);
    const x0=300, y0=62, l=356, G=205;
    const px=x0+l*s, py=y0+l*c, rx=G*c*s, ry=G*c*c;
    const sub=n=>`<tspan baseline-shift="sub" font-size="26" font-style="normal">${n}</tspan>`;
    const symbol=(x,y,t,col)=>`<text x="${x}" y="${y}" fill="${col}" font-size="42" font-weight="600" font-style="italic" font-family="Times New Roman,Georgia,serif">${t}</text>`;
    function vector(dx,dy,col,weight=6) {
      const r=Math.hypot(dx,dy);
      return `<g transform="rotate(${Math.atan2(dy,dx)*180/Math.PI})" fill="${col}">
          <path d="M0 0H${r-16}" stroke="${col}" stroke-width="${weight}"/>
          <path d="M${r} 0l-23 -10 4 10 -4 10Z"/></g>`;
    }
    const row=(y,what,name,col)=>symbol(713,y,what,col)+`<text x="796" y="${y}" fill="${col}">${name}</text>`;
    host.innerHTML=`<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" fill="${ink}" font-size="35">
      <defs><radialGradient id="pf-metal" cx=".3" cy=".22" r=".8"><stop stop-color="white"/>
        <stop offset=".28" stop-color="#cadbe7"/><stop offset=".75" stop-color="#668298"/><stop offset="1" stop-color="#244259"/></radialGradient></defs>
      <rect x="188" y="35" width="224" height="26" rx="6" fill="#537381"/>
      <path d="M194 41H406" stroke="#b0c5cd" stroke-width="5"/>
      <path d="M300 62V418 M300 62L${x0-l*s} ${py}" stroke="#93aebb" stroke-width="3" stroke-dasharray="10 9" fill="none"/>
      <path d="M${x0-l*s} ${py}A356 356 0 0 0 ${px} ${py}" fill="none" stroke="#619fba" stroke-dasharray="9 7" stroke-width="4"/>
      <path d="M300 62V167A105 105 0 0 0 ${x0+105*s} ${y0+105*c}Z" fill="#e1f2ef"/>
      <path d="M300 167A105 105 0 0 0 ${x0+105*s} ${y0+105*c}" fill="none" stroke="${teal}" stroke-width="4"/>
      <path d="M300 62L${px} ${py}" stroke="${ink}" stroke-width="5"/>
      <circle cx="300" cy="62" r="9" fill="${ink}"/>
      ${symbol(323,211,'θ',teal)}${symbol(167,220,'l',gray)}
      <circle cx="300" cy="418" r="8" fill="${teal}"/>${symbol(281,474,'O',ink)}
      <g transform="translate(${px} ${py})">
        <path d="M${-rx} ${G-ry}L0 ${G}L${rx} ${ry}" stroke="#7590a0" stroke-width="3" stroke-dasharray="8 7" fill="none"/>
        <path d="M0 92 A92 92 0 0 0 ${92*s} ${92*c}" fill="none" stroke="${teal}" stroke-width="3"/>
        ${symbol(17,134,'θ',teal)}
        <circle r="24" fill="url(#pf-metal)"/>
        ${vector(-rx,-ry,blue)}${vector(0,G,ink)}${vector(rx,ry,gray)}${vector(-rx,G-ry,orange,8)}
        <circle r="4" fill="white"/>
        ${symbol(31,1,'P',ink)}${symbol(-41,-115,'F'+sub('T'),blue)}
        ${symbol(-46,G+25,'G',ink)}${symbol(rx+7,ry+21,'F'+sub('1'),gray)}
        ${symbol(-108,22,'F',orange)}
      </g>
      <path d="M660 70V580" stroke="#dbe5ea" stroke-width="2"/>
      <g font-weight="650"><text x="710" y="125">摆球受力</text><text x="710" y="386">重力的分力</text></g>
      ${row(204,'G','重力',ink)}${row(281,'F'+sub('T'),'拉力',blue)}
      ${row(466,'F'+sub('1'),'沿摆线',gray)}${row(545,'F','沿切线',orange)}
    </svg>`;
  };
})();
