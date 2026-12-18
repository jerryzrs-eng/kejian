// 3.1, p. 65. The basin and the magnified side view sample the same water surface.
;(() => {
  'use strict';
  const scenes=window.BasicScenes ||= {};
  let serial=0;
  const source=270, paper=540, surface=205, profile=480;
  const speed=720, interval=.25, dip=.065, rebound=.125;
  const bump=s=>Math.abs(s)<1 ? .5+.5*Math.cos(Math.PI*s) : 0;

  scenes.waterTap=function(host){
    const prefix='water-'+(++serial)+'-';
    const gradient=(id,colors,vertical=false)=>
      `<linearGradient id="@${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>
        `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const steel=['#45677d','#a9c4d3','#f6fcff','#9bb9c9','#425e74'];
    host.innerHTML=`<svg viewBox="0 0 862 550" class="motion-plot" role="img" aria-label="笔尖轻点水面，圆形水波向外传播。下方从侧面放大观察橙色纸屑的起伏。">
      <defs>
        ${gradient('steel',steel)}
        ${gradient('barrel',['#124852','#009e91','#75e2d0','#068678','#03534f','#0c3b43'])}
        ${gradient('bowl',['#234e63','#6096a6','#95c3cc','#4a8698','#30667d','#163d56'])}
        ${gradient('rim',['#fff','#a9c5cf','#d7e8ec'],true)}
        ${gradient('pool',['#71c5d3','#c3f3f3','#8ddae5'],true)}
        ${gradient('section',['#6dcfdd','#d4f5f7'],true)}
        ${gradient('orange',['#ffcf77','#ff9138','#ef6626'],true)}
        <radialGradient id="@shadow"><stop stop-color="#1a3947" stop-opacity=".3"/><stop offset="1" stop-color="#1a3947" stop-opacity="0"/></radialGradient>
        <clipPath id="@water"><ellipse cx="431" cy="205" rx="370" ry="105"/></clipPath>
      </defs>
      <ellipse cx="431" cy="358" rx="371" ry="35" fill="url(#@shadow)"/>
      <path d="M39 197L71 270A360 106 0 0 0 791 270L823 197Z" fill="url(#@bowl)" stroke="#204c62" stroke-width="3"/>
      <ellipse cx="431" cy="197" rx="395" ry="126" fill="#315e71"/>
      <ellipse cx="431" cy="192" rx="395" ry="126" fill="url(#@rim)" stroke="#80a4b3" stroke-width="2"/>
      <ellipse cx="431" cy="192" rx="376" ry="116" fill="url(#@bowl)" stroke="#fff" stroke-width="3"/>
      <ellipse cx="431" cy="205" rx="370" ry="105" fill="url(#@pool)" stroke="#3795a7" stroke-width="2"/>
      <g clip-path="url(#@water)">
        <path d="M55 210Q174 60 526 108L206 303L126 287L389 114L97 260Z" opacity=".14" fill="white"/>
        <path d="M93 221Q118 260 258 281M497 296Q619 292 718 254M746 241l9 -7" fill="none" stroke="white" stroke-linecap="round" stroke-width="5" opacity=".7"/>
        <g transform="translate(270 205) scale(1 .284)" fill="none">
          ${Array.from({length:4},()=>`<g data-ripple>
            <circle stroke="#187a97" stroke-width="14" opacity=".24"/>
            <circle stroke="#196d8c" stroke-width="5"/>
            <circle stroke="#f9ffff" stroke-width="15" opacity=".55"/>
            <circle stroke="#fff" stroke-width="6"/>
          </g>`).join('')}
        </g>
      </g>
      <ellipse cx="270" cy="208" rx="20" ry="5" fill="#125367" opacity=".2"/>
      <g data-pen stroke="#164053" stroke-width="2" stroke-linejoin="round">
        <path d="M-5 -18L0 0L5 -18Z" fill="#17364c"/>
        <path d="M-15 -53L-4 -10Q0 -8 4 -10L15 -53Z" fill="url(#@steel)"/>
        <rect x="-16" y="-209" width="32" height="160" rx="6" fill="url(#@barrel)"/>
        <rect x="-16" y="-58" width="32" height="8" rx="2" fill="url(#@steel)"/>
        <rect x="-16" y="-122" width="32" height="6" rx="2" fill="url(#@steel)"/>
        <rect x="-16" y="-212" width="32" height="10" rx="5" fill="url(#@steel)"/>
        <path d="M11 -203Q23 -204 23 -192V-143Q19 -135 16 -143V-191L11 -193Z" fill="url(#@steel)"/>
      </g>
      <g data-float>
        <ellipse cy="6" rx="46" ry="12" fill="#286576" opacity=".36"/>
        <path d="M-43 3L-4 -18L40 -5L43 2L7 17Z" fill="url(#@orange)" stroke="#ad4416" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-42 2L-4 -18L23 -10" fill="none" stroke="#fff0b8" stroke-width="3"/>
        <path d="M22 -1L39 -12L43 2Z" fill="#fff1c7" stroke="#bd491c" stroke-width="2"/>
      </g>
      <g text-anchor="middle" font-size="31" font-weight="600" fill="#17364c">
        <text x="313" y="43" fill="#047669">笔尖</text>
        <path data-pointer stroke="#047669" stroke-width="2.5" fill="none"/>
        <text x="646" y="43" fill="#bd491c">小纸片</text>
        <path data-leader stroke="#bd491c" stroke-width="2.5" fill="none"/>
        <text x="110" y="431">从侧面看</text>
        <text x="270" y="431" fill="#047669">轻点处</text>
        <text x="540" y="431" fill="#bd491c">小纸片</text>
      </g>
      <path data-fill fill="url(#@section)"/>
      <path d="M61 480H801" fill="none" stroke="#476677" stroke-dasharray="8 7" stroke-width="2"/>
      <path data-line fill="none" stroke="#157c99" stroke-width="5" stroke-linejoin="round"/>
      <path d="M270 439V530" stroke="#047669" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="M540 439V530" stroke="#bd491c" stroke-width="2" stroke-dasharray="5 5"/>
      <circle data-dot cx="270" r="7" fill="#047669" stroke="white" stroke-width="2"/>
      <path data-side fill="url(#@orange)" stroke="#ae4015" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`.replaceAll('@',prefix);

    const get=name=>host.querySelector('[data-'+name+']');
    const ripples=Array.from(host.querySelectorAll('[data-ripple]'));
    const pen=get('pen'), pointer=get('pointer'), leader=get('leader');
    const dot=get('dot'), float=get('float'), side=get('side'), line=get('line'), fill=get('fill');
    return function paint(u,mode){
      // A brief depression followed by a crest propagates radially. Ignore reflections.
      const age=mode==='repeat'? u%interval : u;
      const tip=surface-43+53*bump((age-dip)/dip);
      pen.setAttribute('transform',`translate(${source} ${tip}) rotate(-46) scale(.92)`);
      pointer.setAttribute('d',`M313 52V${tip-55}L${source+7} ${tip-7}`);
      const pulses=[];
      ripples.forEach((g,i)=>{
        const elapsed=u-i*interval;
        const low=(elapsed-dip)*speed, high=(elapsed-rebound)*speed;
        const visible=(mode==='repeat'||i===0)&&low>-36&&high<580;
        g.setAttribute('visibility',visible?'visible':'hidden');
        if(!visible)return;
        const strength=1/Math.sqrt(1+Math.max(0,low)/400);
        pulses.push({low,high,strength});
        g.setAttribute('opacity',strength);
        [low,low,high,high].forEach((r,k)=>g.children[k].setAttribute('r',Math.max(0,r)));
      });
      function height(x){
        const r=Math.abs(x-source);
        let wave=0;
        for(const {low,high,strength} of pulses)wave+=strength*(bump((r-high)/42)-bump((r-low)/42));
        return 32*wave;
      }
      const lift=height(paper), tilt=(height(paper-15)-height(paper+15))*.36;
      float.setAttribute('transform',`translate(${paper} ${surface-lift*.65}) rotate(${tilt*.6})`);
      leader.setAttribute('d',`M646 52L570 131L${paper+7} ${surface-lift*.65-23}`);
      // A small wet scrap follows the local curve; shorten its projection on steep slopes.
      const slope=(height(paper-10)-height(paper+10))/20;
      const halfWidth=22/Math.hypot(1,slope);
      let top='', bottom='';
      for(let i=-5;i<=5;i++){
        const x=paper+i*halfWidth/5, y=profile-height(x);
        top+=(top?'L':'M')+x+' '+(y-8-i*i*.1);
        bottom='L'+x+' '+y+bottom;
      }
      side.setAttribute('d',top+bottom+'Z');
      dot.setAttribute('cy',profile-height(source));
      let path='';
      for(let x=61;x<=801;x+=4)path+=(path?'L':'M')+x+' '+(profile-height(x)).toFixed(2);
      line.setAttribute('d',path);
      fill.setAttribute('d',path+'V530H61Z');
    };
  };
})();
