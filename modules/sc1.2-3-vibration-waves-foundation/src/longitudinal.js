// 3.1 • 纵波和声波。时间与粒子位置均由进度决定，拖回起点时全部复位。
;(()=>{
  'use strict';
  const ink='#17364c',teal='#047669',blue='#235ba2',orange='#c64c19';
  let serial=0;
  const text=(x,y,s,fill=ink,size=31)=>
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}">${s}</text>`;
  const gradient=(id,colors,vertical=false)=>
    `<linearGradient id="@${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>
      `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const shift=(element,x)=>element.setAttribute('transform',`translate(${x} 0)`);
  const arrow=(x,y,w,color)=>
    `<g transform="translate(${x} ${y})" fill="${color}">
      <path d="M${-w+15} 0H${w-15}" stroke="${color}" stroke-width="4"/>
      <path d="M${-w} 0l21 -10v20Z M${w} 0l-21 -10v20Z"/>
    </g>`;

  // d is the equilibrium distance from the source. A parcel waits d/c before
  // copying the source motion. 2π A < λ keeps neighboring parcels in order.
  function diagram(host,desc,{origin,lambda,amplitude,start,end,interval=1},body){
    const uid='longitudinal-'+(++serial)+'-';
    // Follow alternating pairs of compressions and rarefactions, leaving room
    // for the advancing labels to enter and exit at the edges of the apparatus.
    const marks=Array.from({length:5},(_,i)=>i).filter(i=>i%interval===0).flatMap(i=>[i,i+.5]);
    host.innerHTML=`<svg viewBox="0 0 862 550" role="img" aria-label="${desc}" font-weight="600" text-anchor="middle">
      <defs>
        ${gradient('metal',['#48687c','#a7c0d0','#f9fdff','#99b6ca','#3d596f'])}
        ${gradient('grip',['#004c48','#088e82','#51c6b3','#0a9282','#02524b'],true)}
        <radialGradient id="@orange" cx=".35" cy=".25" r=".8">
          <stop stop-color="#fff4b7"/><stop offset=".45" stop-color="#ff923c"/><stop offset="1" stop-color="#b33c0c"/>
        </radialGradient>
      </defs>
      ${text(339,55,'传播方向',blue)}
      <path d="M425 44H576" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>
      <path d="M570 33l30 11 -30 11Z" fill="${blue}"/>
      ${marks.map(phase=>`<g data-density opacity="0">
        ${text(0,122,phase%1?'疏部':'密部',teal)}
        <path d="M0 134v19" stroke="${teal}" stroke-width="3.5"/>
        <path d="M-9 148H9L0 165Z" fill="${teal}"/>
      </g>`).join('')}
      ${body}
      <text data-note x="431" y="516" font-size="31" fill="${ink}"></text>
    </svg>`.replaceAll('@',uid);
    const get=s=>host.querySelector(s),note=get('[data-note]');
    const labels=Array.from(host.querySelectorAll('[data-density]'));
    function at(u){
      const front=5*u*lambda;
      labels.forEach((label,i)=>{
        // The first compression only has a trailing half at the wavefront.
        const x=origin+front-(i===0?12:marks[i]*lambda);
        shift(label,x);
        label.setAttribute('opacity',Math.max(0,Math.min(1,(x-start)/35,(end-x)/35)));
      });
      return d=>amplitude*Math.sin(2*Math.PI*Math.max(0,front-d)/lambda);
    }
    return {at,get,say(message){if(note.textContent!==message)note.textContent=message}};
  }

  window.BasicScenes.springWave=function(host){
    const origin=104,lambda=280,amplitude=28,pitch=16,count=44,focus=20;
    const point=(focus+1)*pitch,center=origin+point;
    const {at,get,say}=diagram(host,'推拉左端，弹簧圈的密部和疏部向右传播。橙色弹簧圈只在原位置附近左右振动。',
      {origin,lambda,amplitude,start:184,end:784,interval:2},`
      <defs>
        ${gradient('table',['#f1f6fa','#acbfcd'],true)}
        ${gradient('rim',['#3c6179','#203f55','#142f42'],true)}
        ${gradient('wire',['#24445e','#6389a3','#90b0c3','#375d77','#193d56'],true)}
        ${gradient('hot',['#b03c0e','#ff8c37','#ffb65c','#ef681a','#b0380b'],true)}
        <radialGradient id="@shade"><stop stop-color="#254057" stop-opacity=".32"/><stop offset="1" stop-color="#254057" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="431" cy="446" rx="426" ry="24" fill="url(#@shade)"/>
      <rect x="55" y="428" width="74" height="20" rx="5" fill="#142f42"/>
      <rect x="733" y="428" width="74" height="20" rx="5" fill="#142f42"/>
      <path d="M10 382L45 328H817L852 382Z" fill="url(#@table)" stroke="#a5bbca" stroke-width="2"/>
      <path d="M10 382H852V427Q852 435 844 435H18Q10 435 10 427Z" fill="url(#@rim)"/>
      <path d="M11 382H851" stroke="white" stroke-width="3"/>
      <path d="M21 428H841" stroke="#4e7187" stroke-width="1.5"/>
      <ellipse cx="433" cy="353" rx="415" ry="22" fill="url(#@shade)"/>
      ${text(101,122,'推拉',teal)}
      ${arrow(101,150,55,teal)}
      <g data-driver>
        <rect x="-62" y="248" width="54" height="34" rx="7" fill="url(#@grip)" stroke="#035551" stroke-width="2"/>
        <rect x="-67" y="242" width="12" height="46" rx="5" fill="url(#@metal)" stroke="#386077" stroke-width="2"/>
        <rect x="-29" y="178" width="31" height="174" rx="13" fill="url(#@metal)" stroke="#345367" stroke-width="2"/>
        <ellipse cy="265" rx="13" ry="86" fill="#087c71" stroke="#025852" stroke-width="3"/>
        <ellipse cy="265" rx="9" ry="78" fill="#38ad9d"/>
      </g>
      <g fill="none" stroke-linecap="round">
        <path data-back stroke="#9cb5c5" stroke-width="5.2"/>
        <path data-back-focus stroke="#e57930" stroke-width="7"/>
        <g stroke="url(#@wire)" stroke-width="6"><path data-front id="@front"/></g>
        <use href="#@front" transform="translate(-1 0)" stroke="#eefaff" opacity=".48" stroke-width="1.1"/>
        <path data-focus stroke="#ac350d" stroke-width="11"/>
        <path data-shine stroke="url(#@hot)" stroke-width="8"/>
      </g>
      ${text(104,418,'波源','#fff',29)}
      ${arrow(center,406,75,'#ffcd93')}
      <path data-guide stroke="#cf5c20" stroke-width="3" stroke-dasharray="6 4"/>
      <circle data-spot cy="406" r="10" stroke="white" stroke-width="2" fill="url(#@orange)"/>
      ${text(center+160,417,'振动方向','#ffcd93',29)}
    `);
    const driver=get('[data-driver]'),back=get('[data-back]'),front=get('[data-front]');
    const hotBack=get('[data-back-focus]'),hot=get('[data-focus]'),shine=get('[data-shine]');
    const spot=get('[data-spot]'),guide=get('[data-guide]');
    return function paint(u){
      const move=at(u),x=d=>origin+d+move(d);
      shift(driver,x(0));
      // The rear and front halves of one continuous helix have different
      // lighting. The same winding remains highlighted throughout.
      let rear='',near='';
      for(let i=0;i<count;i++){
        const a=x(i*pitch),b=x((i+.5)*pitch),c=x((i+1)*pitch);
        const left=`M${a} 350C${a-25} 350 ${b-25} 180 ${b} 180`;
        const right=`M${b} 180C${b+25} 180 ${c+25} 350 ${c} 350`;
        if(i===focus){
          hotBack.setAttribute('d',left);
          hot.setAttribute('d',right);
          shine.setAttribute('d',right);
        }else{rear+=left;near+=right}
      }
      back.setAttribute('d',rear);front.setAttribute('d',near);
      guide.setAttribute('d',`M${x(point)} 355V394`);
      spot.setAttribute('cx',x(point));
      say(u===0?'盯住橙色圈，它会跟着密部向右走吗？':
        u<focus*pitch/(5*lambda)?'左端已经开始推拉，橙色圈还没动。':
        u<.4?'振动传到这里，橙色圈也开始左右振动。':
        '疏密变化向右传，橙色圈只在原处附近振动。');
    };
  };

  window.BasicScenes.soundWave=function(host){
    const origin=158,lambda=270,amplitude=23,membrane=793-origin;
    // Alternate rows are offset by half a pitch. Each column is a group of
    // parcels at the same distance, not a dot that advances with the wave.
    // Only the centre row continues into the ear canal. Leave clearance
    // for the flexing prong and drum at both extremes of the oscillation.
    const columns=Array.from({length:52},(_,i)=>(i+3)*11).filter(d=>d<=462 || d%22===0);
    const point=22*11,center=origin+point;
    const {at,get,say}=diagram(host,'音叉振动，空气中形成疏密相间的声波。橙色空气质点左右振动，声波传到人耳后鼓膜才开始振动。',
      {origin,lambda,amplitude,start:207,end:626},`
      <defs>
        ${gradient('fork',['#2f526b','#93b0c3','#eef7fc','#bfd3df','#466a84'])}
        ${gradient('skin',['#fff2db','#ffdbb7','#eaa479'])}
        ${gradient('ear',['#efb791','#ffe7ca','#ffc89f'],true)}
        ${gradient('canal',['#87442b','#c57c54','#8c462d'],true)}
        <radialGradient id="@air" cx=".3" cy=".25" r=".85">
          <stop stop-color="#e6fff8"/><stop offset=".45" stop-color="#49a69f"/><stop offset="1" stop-color="#126c6b"/>
        </radialGradient>
      </defs>
      ${arrow(104,119,52,teal)}
      <g stroke="#31546d" stroke-width="2">
        <rect x="92" y="353" width="24" height="55" rx="8" fill="url(#@metal)"/>
        <rect x="89" y="394" width="30" height="17" rx="8" fill="url(#@metal)"/>
        <path d="M50 303V320a54 54 0 0 0 108 0V303h-24V320a30 30 0 0 1-60 0V303Z" fill="url(#@fork)"/>
        <path d="M61 315V320a43 43 0 0 0 86 0V315" stroke="#f2f9fe" stroke-width="4" opacity=".78" fill="none"/>
        <g fill="url(#@metal)"><path data-prong/><path data-prong/></g>
      </g>
      ${text(104,454,'音叉')}
      <g stroke="#a05a37" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M676 235C659 212 652 173 675 146C697 118 744 117 773 130C813 148 826 184 822 218C819 252 801 293 792 325C784 350 782 380 756 390C724 402 699 383 700 350C701 329 683 320 680 305L674 284Z" fill="url(#@skin)"/>
        <path d="M676 226C666 199 661 170 687 151C708 135 745 137 768 153C804 176 806 211 791 245L767 308C756 339 760 360 737 367C716 372 723 334 716 321C700 297 690 307 683 283Z" stroke="#ce8961" fill="url(#@ear)"/>
        <path d="M707 233C716 201 750 186 743 163M705 206Q714 175 694 168M754 222C772 215 781 190 763 177M703 309Q721 297 738 315Q746 330 730 340" fill="none" stroke="#cf8e65" stroke-width="9"/>
        <path d="M704 231Q714 199 733 194M718 202Q731 185 725 164M745 224Q769 216 766 193M704 302Q729 295 739 319" fill="none" stroke="#ffe8c7" stroke-width="8"/>
        <path d="M677 238Q695 211 720 229Q735 241 757 239L810 238L814 296Q769 298 742 291Q718 285 707 301Q692 316 675 300Q664 284 666 266Z" fill="url(#@canal)" stroke="#b7633e"/>
        <path d="M665 249C700 242 700 261 738 255L789 249L800 284Q773 286 751 279C707 267 692 298 666 285Z" stroke="none" fill="#633e33"/>
        <path d="M678 246Q661 232 666 213M677 291Q664 303 677 318" fill="none" stroke="#f5c49c" stroke-width="11"/>
        <path d="M782 247L822 239V291L799 287Z" fill="#f8dfc8" stroke="#cc8357"/>
        <path data-drum stroke="#fff4d2" stroke-width="10" fill="none"/>
        <path data-drum-center stroke="#f26d27" stroke-width="6" fill="none"/>
      </g>
      <path d="M803 296L823 355V390L771 416" fill="none" stroke="#496777" stroke-width="2.5"/>
      ${text(751,454,'鼓膜')}
      <path data-guide stroke="${orange}" stroke-width="2.5" stroke-dasharray="6 6"/>
      <g fill="url(#@air)">
        ${columns.map(d=>`<g data-air>${(d>462?[0]:d%22?[-3,-1,1,3]:[-2,0,2])
          .filter(j=>d!==point||j!==0)
          .map(j=>`<circle cy="${267+j*23}" r="${d>462?4.7:5.2}" ${d>462?'fill="#44b6ab"':''}/>`).join('')}</g>`).join('')}
      </g>
      ${arrow(center,395,70,orange)}
      <circle data-parcel cy="267" r="9.5" fill="url(#@orange)" stroke="#fff" stroke-width="2"/>
      <circle data-spot cy="395" r="9.5" fill="url(#@orange)" stroke="#fff" stroke-width="2"/>
      ${text(center,454,'空气质点',orange)}
    `);
    const prongs=host.querySelectorAll('[data-prong]'),air=host.querySelectorAll('[data-air]');
    const drum=get('[data-drum]'),membraneLine=get('[data-drum-center]');
    const parcel=get('[data-parcel]'),spot=get('[data-spot]'),guide=get('[data-guide]');
    return function paint(u){
      const move=at(u),tip=move(0);
      // Equal and opposite flexure. The stem and the curved base stay still.
      prongs.forEach((p,i)=>{
        const x=i?134:50,dx=i?tip:-tip;
        p.setAttribute('d',`M${x} 318C${x} 273 ${x+dx} 229 ${x+dx} 160q0 -6 6 -6h12q6 0 6 6C${x+dx+24} 229 ${x+24} 273 ${x+24} 318`);
      });
      air.forEach((g,i)=>{
        const d=columns[i];
        const reached=origin+d+move(d);
        shift(g,reached);
        if(d>462)g.firstElementChild.setAttribute('fill',reached>665?'#b4f9ee':'#258780');
      });
      const x=center+move(point);
      parcel.setAttribute('cx',x);spot.setAttribute('cx',x);
      guide.setAttribute('d',`M${x} 281V383`);
      const curve=`M783 247Q${793+move(membrane)} 267 803 287`;
      drum.setAttribute('d',curve);membraneLine.setAttribute('d',curve);
      say(u===0?'音叉开始振动时，鼓膜会立刻振动吗？':
        u<.21?'右边的叉股一推一退，空气时密时疏。':
        u<membrane/(5*lambda)?'空气的疏密变化正向右传，鼓膜还没动。':
        '声波传到耳中，鼓膜也跟着振动起来。');
    };
  };
})();
