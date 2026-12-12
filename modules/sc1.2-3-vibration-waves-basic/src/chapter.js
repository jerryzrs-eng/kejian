window.BasicScenes = Object.create(null);
Courseware.chapters['sc1.2-3-vibration-waves-basic'] = function(api) {
  'use strict';
  const evenly = n => Array.from({length:n+1}, (_,i)=>i/n);
  // Key frames use the same unit interval as continuous playback.
  const films = {
    sample:[22, [0,...Array.from({length:9}, (_,i)=>(1.6+i*2)/22),1], '下一点'],
    count:[12, [0,.23,.46,.69,1], '下次过点'],
    travel:[14, evenly(7), '下一刻'],
    compare:[12, evenly(6), '前进 0.5 s'],
    doppler:[12, evenly(3), '下一段']
  };
  function player(container, paint, [duration, stops, label]) {
    container.classList.add('motion','lab');
    const bar=document.createElement('div');
    bar.className='movie';
    bar.innerHTML='<button type="button" class="play"></button><input type="range" min="0" max="10000" step="1" value="0" aria-label="动画进度"><button type="button" class="increment"></button><button type="button" class="rewind">复位</button>';
    container.appendChild(bar);
    const [play,increment,rewind]=bar.querySelectorAll('button');
    const track=bar.querySelector('input');
    let u=0, running=false, target=1;
    function labels(){
      const status=running?'暂停':u>=1?'重播':u>0?'继续':'播放';
      if(play.textContent!==status)play.textContent=status;
      increment.disabled=u>=1;
      const nextLabel=label==='下一点' && u>=stops[stops.length-2]-.00001?'连线':label;
      if(increment.textContent!==nextLabel)increment.textContent=nextLabel;
      rewind.disabled=u===0 && !running;
    }
    function frame(v){
      u=Math.min(1,Math.max(0,v));
      paint(u);
      track.value=Math.round(u*10000);
      if(u>=target) running=false;
      labels();
    }
    function stop(){running=false;labels()}
    play.onclick=()=>{
      target=1;
      if(u===1) frame(0);
      running=!running;
      labels();
    };
    rewind.onclick=()=>{running=false;frame(0)};
    increment.onclick=()=>{
      target=stops.find(k=>k>u+.00006)??1;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        running=false;
        frame(target);
      } else {
        running=true;
        labels();
      }
    };
    track.oninput=()=>{running=false;frame(+track.value/10000)};
    track.onpointerup=()=>track.blur();
    frame(0);
    return {
      stop,
      tick(dt){if(running && !document.hidden && !document.querySelector('#black.show,#thumbs.open,#toc.open'))frame(Math.min(target,u+dt/duration))},
      onStep({editing,step}){
        if(editing) stop();
        // A presenter remote can reveal the result without operating the player.
        if(!editing && step>0 && !running && u===0){
          frame(({compare:1/6, travel:5/7})[container.dataset.scene]??1);
        }
      }
    };
  }
  return {mount(slide){
    const container=slide.querySelector('.right[data-scene]');
    if(!container) return [];
    const id=container.dataset.scene;
    const host=container.querySelector('.figure');
    const draw=window.BasicScenes[id](host);
    // In axis labels, only the quantity symbol is italic. The unit stays upright.
    for(const label of host.querySelectorAll('svg text')){
      if(label.childElementCount) continue;
      const m=label.textContent.match(/^(?:([xyt])( \/ (?:cm|s|m))|(一个周期  |一个波长  )?([ATλ]))$/);
      if(!m) continue;
      const name=document.createElementNS('http://www.w3.org/2000/svg','tspan');
      name.setAttribute('font-family','Times New Roman, Georgia, serif');
      name.setAttribute('font-style','italic');
      name.textContent=m[1]||m[4];
      label.replaceChildren(m[3]||'',name,m[2]||'');
    }
    if(id==='cover'){
      container.querySelectorAll('button[data-target]').forEach(b=>{
        b.onclick=()=>api.go(api.indexOf(b.dataset.target),0);
      });
    }
    return films[id]?[player(container,draw,films[id])]:[];
  }};
};
