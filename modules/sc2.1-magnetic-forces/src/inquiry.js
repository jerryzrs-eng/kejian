/* Scalar force inquiry uses the established shared panel; particle animations stay chapter-owned. */
Courseware.magneticInquiry=function(api,observation=false){
 const c={h:360,tag:observation?'揭晓观察':'揭晓规律',
 x:{name:'θ',unit:'°',min:0,max:180,step:1,big:1,def:90,dec:0},
 p:{B:.5,I:2},defs:[['B','B','T',0,1,.1],['I','I','A',0,4,.2]],cw:[370,180],
 calc:L=>({F:Courseware.magnetic.ampere(L.p.B,L.p.I,.5,L.x)}),
 rows:[{k:'F',name:'安培力 F / N',cls:'term',f:v=>v.toFixed(3),rel:observation?'平行零，垂直最大':'随 sin θ 变化'}],
 graph:['F'],xl:'θ / °',yl:{F:'F / N'},
 svg(L){
  const a=L.x*Math.PI/180,dx=115*Math.cos(a),dy=-115*Math.sin(a);let s='';
  if(L.p.B)for(const y of [90,180,270])s+=`<path d="M100 ${y}H820l-15 -8m15 8l-15 8" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
  s+=`<g class="el" data-el="F"><path d="M${460-dx} ${180-dy}L${460+dx} ${180+dy}" stroke="transparent" stroke-width="38"/><path d="M${460-dx} ${180-dy}L${460+dx} ${180+dy}" stroke="var(--ink)" stroke-width="8"/>`;
  if(L.p.I)s+=`<path d="M${460-dx*.5} ${180-dy*.5}L${460+dx*.5} ${180+dy*.5}" stroke="var(--current)" stroke-width="4"/><polygon points="0,0 -14,-7 -14,7" transform="translate(${460+dx*.5} ${180+dy*.5}) rotate(${-L.x})" fill="var(--current)"/>`;
  return s+`<text x="820" y="55" font-size="42" fill="var(--accent)">B</text><text x="${460+dx+20}" y="${180+dy+12}" font-size="42" fill="var(--current)">I</text><text x="110" y="350" font-size="42" fill="var(--ink)">l = 0.50 m；θ = ${L.x.toFixed(0)}°</text></g>`;
 }};
 // Keep the shared plotting algorithm; give 38px teaching ticks enough vertical room.
 const helpers=Object.assign({},api,{plot(svg,options){
  svg.setAttribute('viewBox','0 0 960 400');svg.style.height='375px';
  api.plot(svg,Object.assign({},options,{h:400}));
 }});
 return Courseware.createLabPanel({definitions:{ampere:c},helpers});
};
