// 3.1. Ask about one stretch of the sound path at a time.
;(() => {
  'use strict';
  const teal='#057364', orange='#ba451d', ink='#17364c';
  const arcs=(x,y)=>`<g transform="translate(${x} ${y})" fill="none" stroke="#0e9883" stroke-width="7">
    ${[0,1,2,3,4].map(i=>{
      const r=35+13*i;
      return `<path d="M${i*58} -${r}q${r*.87} ${r} 0 ${2*r}" opacity="${1-i*.12}"/>`;
    }).join('')}</g>`;

  function bell(){
    return `
      <g transform="translate(193 219)" stroke="#284960" stroke-width="4">
        <rect x="-73" y="-45" width="146" height="166" rx="16" fill="#57748a"/>
        <rect x="-57" y="44" width="114" height="62" rx="6" fill="#e6eef1"/>
        <path d="M-29 78H29M-29 92H29" stroke="#8ca2b1" stroke-width="6"/>
        <path d="M-69 99L-102 47" stroke-width="12"/>
        <circle cx="-106" cy="42" r="15" fill="#b1c2cb"/>
        <circle cy="-21" r="96" fill="#ba411c" stroke="#963919"/>
        <circle cy="-26" r="89" fill="#ed6736" stroke="#ff9a6e"/>
        <circle cy="-23" r="69" fill="#dc5027" stroke="#c8441f"/>
        <path d="M-64 -77Q-42 -107 -4 -109" stroke="#ffbe92" stroke-width="9" fill="none"/>
        <circle cy="-23" r="19" fill="#8c351c" stroke="none"/>
        <circle cy="-27" r="13" fill="#e6eef1"/>
        <path d="M-6 -27H6"/>
        <path d="M-126 -61Q-139 -28 -129 1M-109 -55Q-120 -27 -112 -1" fill="none" stroke="${orange}" stroke-width="6"/>
      </g>
      ${arcs(329,216)}
      <g transform="translate(696 218)" fill="#ffd2aa" stroke="#9f5634" stroke-width="5">
        <path d="M-51 28C-40 5 -73 -7 -67 -53C-57 -128 59 -128 71 -55C83 8 27 19 19 70C10 125 -51 117 -42 69Q-37 50 -51 28Z"/>
        <path d="M-39 -34C-45 -91 36 -100 45 -49C54 -5 7 13 5 49Q-14 92 -25 61L-23 42C19 28 8 -24 -27 -22Z" fill="#eaa174" stroke="none"/>
        <path d="M-40 -34C-46 -93 38 -99 45 -48C52 -4 11 5 4 46M-12 -58Q18 -42 -4 -18M-29 -21C6 -29 16 32 -25 40" fill="none"/>
        <path d="M-27 -5C-5 -13 0 20 -22 22" fill="#b85e36" stroke="none"/>
      </g>`;
  }

  function cups(){
    const cup=(x,flip,body,rim)=>`<g transform="translate(${x} 222) scale(${flip} 1)" stroke-width="4" stroke="${rim}">
      <path d="M0 -101L187 -68Q205 0 187 68L0 101Z" fill="${body}"/>
      <path d="M0 46L194 32L187 68L0 101Z" fill="${rim}" opacity=".5" stroke="none"/>
      <path d="M22 -64L177 -44M25 -52L178 -34" stroke="white" opacity=".7"/>
      <path d="M177 -68Q194 0 177 68" fill="none"/>
      <ellipse rx="26" ry="105" fill="white"/>
      <ellipse rx="19" ry="95" fill="#e7ecec" stroke="#afbdc2"/>
      <circle cx="195" r="7" stroke="none" fill="${ink}"/>
    </g>`;
    return `
      <path d="M253 222H609" stroke="${ink}" stroke-width="6"/>
      <path d="M253 220H609" stroke="#87b4bf" stroke-width="2"/>
      ${cup(78,1,'#ee8b4f','#b44c22')}
      ${cup(784,-1,'#29b4a4','#086d65')}
      <path d="M341 173H513" stroke="${teal}" stroke-width="6"/><path d="M511 160L540 173L511 186Z" fill="${teal}"/>
      <text x="431" y="280" font-size="30" fill="#4c6979">棉线拉紧</text>`;
  }

  function stones(){
    return `
      <path d="M34 127q40 -16 80 0${'t80 0'.repeat(9)}V336Q834 350 820 350H48Q34 350 34 336Z" fill="#ddf2f6"/>
      <path d="M34 127q40 -16 80 0${'t80 0'.repeat(9)}" stroke="#79bfce" stroke-width="4" fill="none"/>
      <g transform="translate(187 237)">
        <path d="M-11 -21Q-56 -82 -109 -23Q-145 30 -69 53Q-23 63 -6 21Z" fill="#638294" stroke="#405e75" stroke-width="4"/>
        <path d="M-109 -15Q-65 -69 -23 -19L-46 -16L-62 -24Z" fill="#b7cfd8"/>
        <path d="M-6 19Q11 78 62 63Q124 52 80 -12Q41 -56 -11 -20Z" fill="#8a6653" stroke="#684b39" stroke-width="4"/>
        <path d="M0 -19Q43 -46 78 -4L45 -15L27 -8Z" fill="#d9b695"/>
        <path d="M-30 -75L-15 -47M4 -76L-2 -49M29 -66L15 -46" stroke="#d86728" stroke-width="7"/>
      </g>
      ${arcs(314,236)}
      <g transform="translate(695 238)" stroke="#b85827" stroke-width="4">
        <path d="M50 0Q81 -36 108 -42Q98 0 108 42Q75 37 50 0ZM-39 -27Q0 -77 45 -50L31 -23M-10 30L22 54Q33 55 32 26" fill="#f08739"/>
        <path d="M-91 0Q-33 -87 65 0Q-33 87 -91 0Z" fill="#ffa452"/>
        <path d="M-33 -34Q-6 0 -33 34M-82 9Q-72 13 -66 8" fill="none"/>
        <path d="M-5 1Q31 -9 23 19Z" fill="#f48135"/>
        <circle cx="-53" cy="-8" r="8" fill="${ink}" stroke="white" stroke-width="3"/>
      </g>`;
  }

  const examples=[
    {mode:'bell',name:'上课铃',draw:bell,question:'上课铃响了，铃声怎样传到耳朵？',source:'振动的金属铃罩',medium:'空气'},
    {mode:'cups',name:'纸杯电话',draw:cups,question:'对着左杯说话，振动怎样传到右杯？',source:'振动的左杯杯底',medium:'拉紧的棉线'},
    {mode:'stones',name:'水下敲石',draw:stones,question:'水下两块石头相碰，声音怎样传到鱼身边？',source:'碰撞后振动的石头',medium:'水'}
  ];

  window.BasicScenes.waveSummary=function(host){
    const panel=host.closest('.experiment');
    const controls=document.createElement('div');
    controls.className='movie motion-controls';
    controls.innerHTML=examples.map(({mode,name})=>
      `<button type="button" style="flex:1" data-mode="${mode}">${name}</button>`).join('')+
      '<button type="button" style="flex:1" class="play reveal"></button>';
    panel.append(controls);
    const modes=controls.querySelectorAll('[data-mode]'), reveal=controls.querySelector('.reveal');
    let selected=0, open=false, manual=false;
    function render(){
      const {question,draw,source,medium}=examples[selected];
      const pair=open?[source,medium]:['谁在振动？','靠什么传过去？'];
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
      reveal.setAttribute('aria-expanded',String(open));
      reveal.textContent=open?'收起答案':'看答案';
      host.setAttribute('aria-label',question+' 波源，'+pair[0]+' 介质，'+pair[1]);
      host.innerHTML=`<svg class="motion-plot" viewBox="0 0 862 550" text-anchor="middle" stroke-linecap="round" stroke-linejoin="round">
        <text x="431" y="62" font-size="36">${question}</text>
        ${draw()}
        <path d="M36 382H826M431 409V514" stroke="#d1e0e4" stroke-width="2"/>
        <text x="222" y="437" font-size="30" fill="#496574">波源</text>
        <text x="640" y="437" font-size="30" fill="#496574">介质</text>
        <g class="${open?'answer':'prompt'}" font-size="38">
          <text x="222" y="501" fill="${open?orange:ink}">${pair[0]}</text>
          <text x="640" y="501" fill="${open?teal:ink}">${pair[1]}</text>
        </g>
      </svg>`;
    }
    modes.forEach((b,i)=>b.onclick=()=>{
      selected=i; open=false; manual=true; render();
    });
    reveal.onclick=()=>{open=!open;manual=true;render();};
    render();
    return {
      onStep({editing,step}){
        if(editing||manual||panel.classList.contains('a-hide'))return;
        if(open!==(step>0)){open=step>0;render();}
      },
      stop(){manual=false;}
    };
  };
})();
