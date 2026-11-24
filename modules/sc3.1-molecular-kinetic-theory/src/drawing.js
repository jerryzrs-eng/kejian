// Coordinates follow the shared lab panel's 960-unit drawing surface.
Courseware.molecularDrawing = function() {
  const ink = 'var(--ink)', muted = 'var(--ink2)', acc = 'var(--acc)', paper = 'var(--paper)', card = 'var(--card)', line = 'var(--line)';
  function label(x,y,html,size=38,anchor='middle',color=ink) {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${html}</text>`;
  }
  function stroke(x1,y1,x2,y2,color=muted,w=3) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}"/>`;
  }
  function circle(x,y,r,fill=acc) {return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;}
  function rect(x,y,w,h,fill=card,rx=12,border='none') {return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${border}" stroke-width="2"/>`;}
  function arrow(x,y,ex,ey,color=acc,width=5) {
    const dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy);
    if(len<1) return '';
    const ux=dx/len,uy=dy/len,h=Math.min(16,len*.38);
    return stroke(x,y,ex-ux*h*.8,ey-uy*h*.8,color,width)+
      `<path d="M${ex} ${ey}l${-ux*h-uy*h*.48} ${-uy*h+ux*h*.48}l${uy*h*.96} ${-ux*h*.96}Z" fill="${color}"/>`;
  }
  const sub=value=>`<tspan font-size="70%" baseline-shift="sub">${value}</tspan>`;
  const sup=value=>`<tspan font-size="70%" baseline-shift="super">${value}</tspan>`;
  const fraction=(x,y,top,bottom,width)=>label(x,y-15,top)+stroke(x-width/2,y,x+width/2,y,ink)+label(x,y+47,bottom);
  const tabs=(...entries)=>entries;
  const progress=(name='进度',max=100,unit='%',rate=10)=>({name,sep:'　',unit,min:0,max,step:1,big:1,def:0,dec:0,time:true,rate});
  const annotation=body=>`<g class="annotation">${body}</g>`;
  function image(key,x,y,w,h) {return `<image href="${Courseware.molecularImages[key]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;}
  return {ink,muted,acc,paper,card,line,label,stroke,circle,rect,arrow,sub,sup,fraction,tabs,progress,annotation,image};
};
