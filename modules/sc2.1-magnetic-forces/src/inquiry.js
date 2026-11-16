/* Scalar force inquiry uses the established shared panel; particle animations stay chapter-owned. */
Courseware.magneticInquiry=function(api,observation=false,visual=false){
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
 if(visual){
  c.h=480;c.x.name='<i>θ</i>';c.cw=[330,200];
  c.rows[0].name='安培力 <i>F</i> / N';
  c.svg=function(L){
   const a=L.x*Math.PI/180,cx=480,cy=232,dx=176*Math.cos(a),dy=-176*Math.sin(a);
   const note=L.root.querySelector('.mv-conditions');if(note)note.innerHTML='<i>B</i> = '+L.p.B.toFixed(2)+' T · <i>I</i> = '+L.p.I.toFixed(1)+' A · <i>l</i> = 0.50 m';
   let s='<g stroke="var(--accent)" stroke-width="3" opacity=".55">';
   if(L.p.B)for(const y of [80,232,384])s+=`<path d="M72 ${y}H876l-16 -8m16 8l-16 8" fill="none"/>`;
   s+='</g><text x="850" y="52" class="mv-math" fill="var(--accent)">B</text>';
   s+=`<g class="el" data-el="F"><path d="M${cx-dx} ${cy-dy}L${cx+dx} ${cy+dy}" stroke="transparent" stroke-width="44"/><path d="M${cx-dx} ${cy-dy}L${cx+dx} ${cy+dy}" stroke="var(--ink)" stroke-width="8"/>`;
   if(L.p.I)s+=`<path d="M${cx-dx*.55} ${cy-dy*.55}L${cx+dx*.55} ${cy+dy*.55}" stroke="var(--current)" stroke-width="5"/><polygon points="0,0 -16,-8 -16,8" transform="translate(${cx+dx*.55} ${cy+dy*.55}) rotate(${-L.x})" fill="var(--current)"/><text x="${cx+dx*.65+36*Math.sin(a)}" y="${cy+dy*.65+36*Math.cos(a)+12}" class="mv-math" fill="var(--current)">I</text>`;
   if(L.x>0)s+=`<path d="M${cx+88} ${cy}A88 88 0 0 0 ${cx+88*Math.cos(a)} ${cy-88*Math.sin(a)}" fill="none" stroke="var(--ink2)" stroke-width="2"/>`;
   return s+`<text x="${cx+128*Math.cos(a/2)}" y="${cy-128*Math.sin(a/2)-36}" class="mv-math" fill="var(--ink)">θ</text></g>`;
  };
 }
 const helpers=Object.assign({},api,{plot(svg,options){
  if(visual){svg.setAttribute('viewBox','0 0 960 330');svg.style.height='248px';api.plot(svg,Object.assign({},options,{h:330}));return;}
  svg.setAttribute('viewBox','0 0 960 400');svg.style.height='375px';
  api.plot(svg,Object.assign({},options,{h:400}));
 }});
 return Courseware.createLabPanel({definitions:{ampere:c},helpers});
};
