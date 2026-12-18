// 教材第 63 页，团体操。一个周期内人浪向右传播八个站位，橙衣同学在正中。
;(() => {
  'use strict';
  const scenes=window.BasicScenes ||= {};
  const ink='#17364c', blue='#235ba2', orange='#c64c19', teal='#047669';
  const shoulderY=244, drop=82;
  const students=Array.from({length:9},(_,i)=>({
    x:71+90*i, hair:[0,1,2,3,1,0,3,2,1][i],
    kit:i===4?'orange':'teal', trim:i===4?'#a33c12':'#005c58',
    skin:['#f4b887','#ffcca2','#f8bb8e','#ffd1a7'][i%4]
  }));
  const gradient=(id,colors)=>`<linearGradient id="@kit-${id}" x2="0.85" y2="1">${colors.map((color,i)=>
    `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  const sides=fn=>[-1,1].map(fn).join('');
  let serial=0;

  function face({skin,hair}){
    const fringe=[
      'M-24 3Q-36 -31 -7 -32L-12 -37Q4 -38 13 -31Q32 -27 24 4L17 -12Q7 -8 -3 -11L-2 -15Q-10 -10 -19 -11Z',
      'M-24 6C-37 -48 36 -49 24 4Q19 -9 8 -16Q3 -8 -14 -5L-10 -10Q-21 -6 -24 6Z',
      'M-24 5Q-31 -16 -22 -23L-26 -27Q-20 -26 -13 -30Q-3 -38 13 -34L9 -31Q34 -31 24 4L18 -13Q10 -6 -8 -8L-6 -12L-20 -8Z',
      'M-24 7C-36 -49 36 -48 24 7L19 -8H3L-1 -15L-2 -8H-19Z'
    ];
    return `<g class="student-head" fill="#243948">
      ${hair===1?'<circle cx="15" cy="-28" r="11"/><path d="M5 -31l14 7" stroke="#56beba" stroke-width="4"/>':''}
      ${hair===3?'<path d="M-26 -10Q-27 13 -32 19Q-18 28 0 22Q18 28 32 19Q27 13 26 -10Z"/>':''}
      <g fill="${skin}"><circle cx="-23" cy="5" r="6"/><circle cx="23" cy="5" r="6"/>
        <rect x="-24" y="-26" width="48" height="53" rx="22"/></g>
      <path d="${fringe[hair]}"/>
      <path d="M-17 -20Q-7 -29 4 -27" stroke="#4e6370" fill="none" stroke-width="3"/>
      ${sides(s=>`<ellipse cx="${s*10}" cy="3" rx="2.3" ry="3.6"/>
        <ellipse cx="${s*16}" cy="11" rx="4.8" ry="2.6" fill="#ea886c" opacity=".7"/>`)}
      <path d="M-6 13Q0 19 6 13" stroke="#904329" stroke-width="2.2" fill="none"/>
    </g>`;
  }

  function student(p,i){
    return `<g transform="translate(${p.x} 0)">
      <ellipse cy="428" rx="40" ry="7" fill="#163e53" opacity=".16"/>
      ${sides(s=>`<g transform="scale(${s} 1)">
        <g class="student-leg" fill="none">
          <path stroke="#243f55" stroke-width="18"/>
          <path stroke="#558094" stroke-width="3" transform="translate(5 0)"/>
          <path stroke="#345a71" stroke-width="23"/>
          <path stroke="#aed0d9" stroke-width="3" transform="translate(6 0)"/>
        </g>
        <path d="M12 412L31 412L31 416Q43 419 39 427H12Z" fill="white" stroke="#304f62" stroke-width="2"/>
        <path d="M13 424H39L38 428H12ZM17 415L26 421L32 417L26 418Z" fill="${p.trim}"/>
      </g>`)}
      <g class="student-shirt">
        <path d="M-22 58H22L24 77Q0 89 -24 77Z" fill="#345a71"/>
        <path d="M-24 18Q-26 4 -12 -3H12Q26 4 24 18L22 46L25 66Q0 71 -25 66L-22 46Z"
          fill="url(#@kit-${p.kit})"/>
        <path d="M-23 11Q-17 47 -23 62L-13 66H-24ZM23 11Q17 47 23 62L13 66H24Z" fill="${p.trim}" opacity=".6"/>
        <path d="M-13 -3L0 13L13 -3M-24 61Q0 65 24 61" fill="none" stroke="white" stroke-width="3"/>
        <path d="M-9 -18H9V-2L0 8L-9 -2Z" fill="#db9265"/>
        <text y="46" fill="white" font-size="29" font-family="Arial,sans-serif" font-weight="bold">${i+1}</text>
      </g>
      ${face(p)}
    </g>`;
  }

  function arms(p){
    return sides(()=>`<g class="student-arm" fill="none">
      <path stroke="${p.skin}" stroke-width="13"/>
      <path stroke="${p.trim}" stroke-width="18"/>
      <path stroke="white" stroke-width="18"/>
      <path stroke="url(#@kit-${p.kit})" stroke-width="19"/>
      <circle r="8" fill="${p.skin}"/>
    </g>`);
  }

  // Each pair shares a hand position. Bend the elbows to reach it as their heights change.
  function poseArm(group,p,side,shoulder,neighbor){
    const [arm,cuff,stripe,sleeve,hand]=group.children;
    const x=p.x+side*17, y=shoulder+8;
    const reach=neighbor===undefined?55:38+(neighbor-shoulder)/2;
    const crouch=((neighbor??shoulder)+shoulder-2*shoulderY)/(2*drop);
    const dx=side*(neighbor===undefined?24:28), dy=reach-11*crouch;
    // The elbow bends toward the viewer, shortening its projection in the drawing.
    const ex=side*(15+2*crouch), ey=dy*.36+9;
    arm.setAttribute('d',`M${x} ${y}l${ex} ${ey}L${x+dx} ${y+dy}`);
    [cuff,stripe,sleeve].forEach((el,i)=>{
      const f=.74-.13*i;
      el.setAttribute('d',`M${x} ${y}l${f*ex} ${f*ey}`);
    });
    hand.setAttribute('cx',x+dx);
    hand.setAttribute('cy',y+dy);
  }

  scenes.stadiumWave=function(host){
    const prefix='stadium-'+(++serial)+'-';
    host.innerHTML=`<svg viewBox="0 0 862 550" role="img" text-anchor="middle" font-size="30" font-weight="bold"
      aria-label="九位同学手拉手，依次在原地蹲下、站起。人浪向右传播，橙衣同学始终在第五个位置。"
      stroke-linecap="round" stroke-linejoin="round">
      <defs>
        ${gradient('teal',['#31bba6','#098578','#05695f'])}
        ${gradient('orange',['#ffb561','#ef7029','#be431a'])}
      </defs>
      <text x="335" y="58" fill="${blue}">人浪的传播方向</text>
      <path d="M464 47H605" stroke="${blue}" stroke-width="5"/>
      <path d="M600 36L630 47L600 58Z" fill="${blue}"/>
      <path class="student-wave" fill="none" stroke="${teal}" stroke-width="4" stroke-dasharray="8 10"/>
      ${students.map((p,i)=>`<circle class="student-point" cx="${p.x}" r="${i===4?10:7}" fill="${i===4?orange:teal}" stroke="white" stroke-width="2"/>`).join('')}
      <path d="M42 396H820L850 454H12Z" fill="#e8f3f4"/>
      <path d="M37 408H825M20 443H842" stroke="#b9d5dc" stroke-width="2"/>
      <path d="M390 401H472L475 446H387Z" fill="#ffe1c5" stroke="${orange}" stroke-width="3"/>
      ${students.map(arms).join('')}
      ${students.map(student).join('')}
      <text x="431" y="514" fill="${ink}"><tspan fill="${orange}">橙衣同学</tspan>的双脚离开原位了吗？</text>
    </svg>`.replaceAll('@kit-',prefix);
    const all=name=>host.querySelectorAll('.student-'+name);
    const heads=all('head'), shirts=all('shirt'), legs=all('leg'), hands=all('arm'), points=all('point');
    const wave=all('wave')[0];

    return function paint(u){
      // Each student waits 1/8 cycle after their left neighbor, starting upright.
      const squat=i=>Math.sin(Math.PI*Math.max(0,2*u-i/8))**2;
      const depths=students.map((_,i)=>squat(i));
      const shoulders=depths.map(d=>shoulderY+drop*d);
      students.forEach((p,i)=>{
        const depth=depths[i], shoulder=shoulders[i];
        heads[i].setAttribute('transform',`translate(0 ${shoulder-33+depth*6})`);
        shirts[i].setAttribute('transform',`translate(0 ${shoulder}) scale(1 ${1-.24*depth})`);
        points[i].setAttribute('cy',144+88*depth);
        // In a front view, bent thighs foreshorten and knees separate. Shoes stay planted.
        const kneeX=17+10*depth, kneeY=364+8*depth;
        [-1,1].forEach((side,j)=>{
          const k=2*i+j;
          const [shin,highlight,thigh,stripe]=legs[k].children;
          const knee=`M${kneeX} ${kneeY}`;
          for(const el of [shin,highlight]) el.setAttribute('d',knee+'L21 413');
          for(const el of [thigh,stripe]) el.setAttribute('d',knee+`L12 ${315+65*depth}`);
          poseArm(hands[k],p,side,shoulder,shoulders[i+side]);
        });
      });
      wave.setAttribute('d',Array.from({length:97},(_,i)=>
        (i?'L':'M')+(71+7.5*i)+' '+(144+88*squat(i/12)).toFixed(2)).join(''));
    };
  };
})();
