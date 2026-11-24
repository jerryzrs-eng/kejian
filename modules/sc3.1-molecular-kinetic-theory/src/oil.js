Courseware.molecularOil = function(g) {
  const {ink,muted,acc,paper,card,line,label,stroke,circle,rect,arrow,sup,fraction,tabs,annotation}=g;
  const outline = Courseware.oilFilm;
  const measure = (text,unit,power) => text+' '+unit+(power?sup(power):'');
  const {filmVolume}=Courseware.molecularPhysics;
  const rowCounts=outline.rows.map(row=>[...row].filter(c=>c==='1').length);
  const filmArea=rowCounts.reduce((sum,n)=>sum+n,0);
  function monolayer(lab){
    const top=lab.tab==='top';
    let s='';
    if(top){
      for(let row=0;row<6;row++)for(let col=0;col<10;col++){
        const x=155+col*68+(row%2)*34,y=150+row*34*Math.sqrt(3);
        s+=sphere(x,y,34);
      }
    }else{
      s+=rect(77,363,804,96,'var(--acc-bg)',0)+stroke(77,363,881,363,muted);
      for(let i=0;i<9;i++)s+=sphere(139+i*77,324.5,38.5);
      s+=stroke(810,286,856,286)+stroke(810,363,856,363)+arrow(842,250,842,284,ink,3)+arrow(842,399,842,365,ink,3)+label(878,339,'d',40);
    }
    return s+label(480,568,top?'从上方看单分子层':'从侧面看，膜厚相当于一个分子直径');
  }
  function sphere(x,y,r){
    return circle(x,y,r,acc)+circle(x-r*.27,y-r*.31,r*.48,'rgba(255,255,255,.15)')+circle(x-r*.4,y-r*.43,r*.18,'rgba(255,255,255,.35)');
  }
  function dose(lab){
    let s='';
    if(lab.tab==='mix'){
      s+=label(480,111,'油酸在溶液中的体积分数')+fraction(480,318,'1 mL','1 000 mL',220);
      return s+label(480,510,'配好后，总体积为 1 000 mL');
    }
    if(lab.tab==='drops'){
      s+=label(480,111,'一滴溶液的平均体积')+fraction(480,318,'1 mL','58',184);
      return s+label(480,510,'把许多滴合起来量，再取平均');
    }
    return label(480,111,'一滴溶液中纯油酸的体积')+label(110,352,'V ＝')+fraction(304,337,'1 mL','58',152)+label(438,352,'×')+fraction(584,337,'1','1 000',143)+
      label(480,521,'≈ '+measure('1.72 × 10'+sup('−5'),'mL'));
  }
  // The textbook outline and grid share one coordinate system measured in 1 cm squares.
  function grid(lab){
    const size=26,x0=222,y0=35,rowLimit=Math.round(lab.x);
    let s='';
    for(let i=0;i<rowLimit;i++)for(let j=0;j<20;j++)if(outline.rows[i][j]==='1')s+=rect(x0+j*size,y0+i*size,size,size,'var(--acc-bg)',0);
    for(let i=0;i<=20;i++)s+=stroke(x0+i*size,y0,x0+i*size,y0+22*size,line,1.5);
    for(let i=0;i<=22;i++)s+=stroke(x0,y0+i*size,x0+20*size,y0+i*size,line,1.5);
    s+=`<polygon points="${outline.outline}" transform="translate(${x0} ${y0}) scale(${size})" stroke="${acc}" stroke-width="2.7" vector-effect="non-scaling-stroke" fill="var(--acc-bg)"/>`;
    const cell=lab.st.zoomCell;
    const span=6*size;
    const left=cell?Math.min(x0+20*size-span,Math.max(x0,x0+(cell.col-2.5)*size)):x0;
    const top=cell?Math.min(y0+22*size-span,Math.max(y0,y0+(cell.row-2.5)*size)):y0;
    const view=cell?[left,top,span,span]:[x0,y0,20*size,22*size];
    if(cell)s+=rect(x0+cell.col*size,y0+cell.row*size,size,size,'none',0,acc);
    const sheet=`<svg data-film-grid x="${x0}" y="${y0}" width="520" height="${cell?520:572}" viewBox="${view.join(' ')}" style="cursor:zoom-${cell?'out':'in'}"> <rect x="${x0}" y="${y0}" width="520" height="572" fill="transparent"/>${s}</svg>`;
    return sheet+label(480,cell?606:645,cell?'点击还原全图':'点击方格放大',28)+label(480,698,'已计入　'+rowCounts.slice(0,rowLimit).reduce((a,b)=>a+b,0)+' 格');
  }
  function spread(lab){
    const mode=lab.tab,x0=300,y0=124,k=18;
    let s=rect(67,58,826,523,card,90,muted);
    // Powder remains outside the film after the drop spreads.
    for(let i=0;i<450;i++){
      const x=105+(i*337%740),y=98+(i*151%434);
      const j=Math.floor((x-x0)/k),row=Math.floor((y-y0)/k);
      if(mode!=='powder' && row>=0&&row<22&&j>=0&&j<20&&outline.rows[row][j]==='1')continue;
      s+=circle(x,y,1.8,muted);
    }
    if(mode!=='powder')s+=`<polygon points="${outline.outline}" transform="translate(${x0} ${y0}) scale(${k})" fill="${paper}" stroke="${mode==='trace'?acc:line}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
    if(mode==='trace'){
      for(let x=x0;x<=x0+360;x+=k)s+=stroke(x,y0,x,y0+396,line,1);
      for(let y=y0;y<=y0+396;y+=k)s+=stroke(x0,y,x0+360,y,line,1);
    }
    return s+label(480,657,{powder:'把爽身粉均匀撒在水面上',drop:'滴入一滴溶液，等待油膜展开',trace:'隔着方格玻璃板描下油膜边界'}[mode]);
  }
  function diameter(lab){
    const m=lab.tab==='metre', v=m?filmVolume/1e6:filmVolume, a=m?filmArea/1e4:filmArea;
    const value=(v/a).toExponential(1).split('e');
    return label(480,126,'油膜厚度')+label(185,340,'d ＝')+
      fraction(481,322, m?'1.72 × 10'+sup('−11')+' m'+sup('3'):'1.72 × 10'+sup('−5')+' cm'+sup('3'),m?'2.57 × 10'+sup('−2')+' m'+sup('2'):filmArea+' cm'+sup('2'),425)+
      label(480,527,'≈ '+value[0]+' × 10'+sup(String(Number(value[1])).replace('-','−'))+(m?' m':' cm'));
  }
  function error(lab){
    const scenarios={
      dilute:['酒精加多了','按原浓度计算，所用的 V 偏大。','估测直径偏大'],
      nozzle:['滴膜时换了更粗的注射器','仍按原滴量计算，所用的 V 偏小。','估测直径偏小'],
      area:['把半格左右的区域都算一格','所用的 S 偏大。','估测直径偏小']};
    const [title,reason,answer]=scenarios[lab.tab];
    return label(480,154,title)+label(480,295,'d ＝')+fraction(606,282,'V','S',70)+
      annotation(label(480,458,reason)+label(480,562,answer,44,'middle',acc));
  }
  return {
    film:{h:660,tabs:tabs(['side','侧视'],['top','俯视']),svg:monolayer},
    drop:{h:660,tabs:tabs(['mix','配制溶液'],['drops','数滴'],['pure','求纯油酸体积']),svg:dose},
    spread:{h:705,tabs:tabs(['powder','撒粉'],['drop','滴液'],['trace','描膜']),svg:spread},
    area:{h:710,x:{name:'已核对',sep:'　',unit:'行',min:0,max:22,def:0,step:1,big:1,dec:0,time:true,rate:1.5},svg:grid},
    diameter:{h:660,tabs:tabs(['cm','厘米'],['metre','米']),svg:diameter},
    error:{h:660,tabs:tabs(['dilute','甲'],['nozzle','乙'],['area','丙']),tag:'揭晓',resetTagsOnTab:true,svg:error}
  };
};
