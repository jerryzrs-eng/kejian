Courseware.chapters['sc3.1-molecular-kinetic-theory'] = function (api) {
  'use strict';
  const photos = Courseware.molecularImages;
  const ink = 'var(--ink)', accent = 'var(--acc)';
  const text = (x, y, value, anchor = 'middle') =>
    `<text class="scene-label" x="${x}" y="${y}" text-anchor="${anchor}">${value}</text>`;
  const dot = (x, y, r, color) =>
    `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="${color}"/>`;
  const photo = (key, x, y, w, h) =>
    `<image href="${photos[key]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  function scaleDiagram(lab) {
    const micro = lab.tab === 'micro';
    // Individual viewing windows show each object separately, as in the textbook analogy.
    const pair = micro
      ? `<circle cx="238" cy="282" r="117" style="fill:url(#${lab.st.shade})"/>
         <circle cx="722" cy="282" r="35" style="fill:url(#${lab.st.shade})"/>
         <path class="scene-line" d="M121 420v20m0 -10h234m0 -10v20"/>`
      : '<svg x="84" y="132" width="308" height="308" viewBox="0 0 308 308" style="border-radius:50%;clip-path:circle(47.6%)">' + photo('earth',0,0,308,308) + '</svg>' +
        `<g transform="translate(722 280)"><path d="M-2 -28q-8 -20 14 -32" class="scene-line"/>
         <path d="M0 -26C-25 -38 -47 -25 -43 4S-25 52 -9 45Q0 42 10 45C30 51 46 17 45 -4S22 -38 0 -26Z" fill="var(--acc)"/>
         <path d="M-29 -9q2 -12 12 -14" stroke="var(--paper)" stroke-opacity=".6" fill="none" stroke-width="4" stroke-linecap="round"/></g>`;
    return `<defs><radialGradient id="${lab.st.shade}" cx="32%" cy="26%" r="76%"><stop stop-color="var(--paper)"/><stop offset=".45" stop-color="var(--acc)" stop-opacity=".65"/><stop offset="1" stop-color="var(--acc)"/></radialGradient></defs>
      <rect x="24" y="76" width="430" height="475" rx="16" fill="var(--card)"/>
      <rect x="506" y="76" width="430" height="475" rx="16" fill="var(--card)"/>` +
      pair + text(238, 505, micro ? '直径 1 cm 的小球' : '地球') + text(722, 505, micro ? '分子' : '苹果');
  }
  function graphiteDiagram(lab) {
    const diagram = lab.tab === 'diagram';
    const size = diagram ? 540 : 460;
    const left = 480 - size/2, top = 322 - size/2;
    // Keep the measured image as evidence; label the enlarged teaching illustration separately.
    const x = left + size * (diagram ? .50 : 82/185);
    const y = top + size * (diagram ? .484 : 79/179);
    return photo(diagram ? 'graphiteMap' : 'graphite',left,top,size,size) +
      `<circle class="annotation" cx="${x}" cy="${y}" r="20" fill="none" stroke="var(--acc)" stroke-width="4"/>` +
      text(480, 698, diagram ? '石墨表面亮斑的排列示意' : '扫描隧道显微镜下的石墨表面');
  }

  // Store reproducible random walks so dragging backward restores exactly the earlier frame.
  function randomSource(seed) {
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed + .5) / 4294967296;
    };
  }
  function reflect(x, low, high) {
    if (x < low) return 2 * low - x;
    if (x > high) return 2 * high - x;
    return x;
  }
  function randomWalk(random, start, bounds, steps, jump) {
    let [x, y] = start;
    const path = [[x, y]];
    for (let i = 0; i < steps; i++) {
      const angle = random() * 2 * Math.PI;
      const length = jump * Math.sqrt(-2 * Math.log(random()));
      x = reflect(x + Math.cos(angle) * length, bounds[0], bounds[1]);
      y = reflect(y + Math.sin(angle) * length, bounds[2], bounds[3]);
      path.push([x, y]);
    }
    return path;
  }
  function position(path, progress) {
    const u = Math.max(0, Math.min(path.length - 1, progress));
    const i = Math.floor(u), f = u - i;
    const a = path[i], b = path[Math.min(i + 1, path.length - 1)];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  const random = randomSource(9231);
  const diffusionPaths = Array.from({length: 220}, (_, i) => randomWalk(random,
    [78 + (i % 2 + random()) * 402, 112 + random() * 354], [78, 882, 112, 466], 320, 13));
  function diffusionDiagram(lab) {
    if (lab.tab === 'photo') return photo('egg', 93, 16, 774, 516) + text(480, 582, '酱油浸过的鸡蛋剖面');
    return `<rect x="64" y="98" width="832" height="382" rx="12" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>` +
      diffusionPaths.map((path, i) => dot(...position(path, lab.x * 3.2), 6, i % 2 ? 'var(--ink2)' : accent)).join('') +
      dot(262, 558, 9, accent) + text(285, 572, '甲种粒子', 'start') +
      dot(545, 558, 9, 'var(--ink2)') + text(568, 572, '乙种粒子', 'start');
  }

  const duration = 180, framesPerSecond = 4;
  const temperatures = {};
  for (const [mode, jump, seed] of [['cool', 2.8, 450], ['warm', 5.3, 922], ['large', 2.1, 621], ['small', 4.8, 621]]) {
    const source = randomSource(seed);
    temperatures[mode] = [[475, 300], [273, 212], [717, 253], [335, 438], [639, 466]].map(start =>
      randomWalk(source, start, [105, 855, 95, 510], duration * framesPerSecond, jump));
  }
  function microscopeDiagram(lab) {
    const paths = temperatures[lab.tab], f = lab.x * framesPerSecond;
    const points = [];
    for (let seconds = 0; seconds <= lab.x; seconds += 30) points.push(paths[0][seconds * framesPerSecond]);
    const trace = `<g class="annotation"><polyline points="${points.map(p=>p.join(',')).join(' ')}"
      fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="6 5"/>` +
      points.map(p=>dot(...p, 4.5, accent)).join('') + '</g>';
    let image = '<rect x="70" y="62" width="820" height="484" rx="18" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>';
    paths.forEach((path, i) => {
      const [x, y] = position(path, f);
      image += dot(x, y, lab.key === 'thermal' ? (lab.tab === 'large' ? 11 : 5) : (i ? 6 : 7), ink);
      if (!i) image += `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;
    });
    return image + trace + text(480, 622, lab.key === 'thermal' ? '相同水温下的悬浮炭粒' : '显微镜视野中的悬浮炭粒');
  }
  const reset = [{k:'reset', label:'复位', act:true}];
  function rewind(lab) {
    panels.stop(lab);
    panels.setX(lab, 0);
  }
  const graphics = Courseware.molecularDrawing();
  let instance = 0;
  const definitions = {
    ...Courseware.molecularMatter(graphics),
    ...Courseware.molecularOil(graphics),
    ...Courseware.molecularStatistics(graphics),
    thermal: {h:680, tabs:[['large','较大炭粒'],['small','较小炭粒']],
      x:{name:'时间',sep:'　',unit:'s',min:0,max:duration,step:1,big:1,def:0,dec:0,time:true,rate:8},
      tag:'位置记录',svg:microscopeDiagram},
    scale: {h:640, tabs:[['macro','地球与苹果'],['micro','小球与分子']],
      init(lab) { lab.st.shade = 'molecular-sphere-' + (++instance); }, svg:scaleDiagram},
    graphite: {h:760, tabs:[['full','实测图'],['diagram','排列示意']], tag:'标出碳原子', svg:graphiteDiagram},
    diffusion: {h:640, tabs:[['photo','鸡蛋剖面'],['particles','微观过程']],
      x:{name:'进度', sep:'　', unit:'%', min:0, max:100, step:1, big:1, def:0, dec:0, time:true, rate:4},
      btns:reset, act:rewind, svg:diffusionDiagram},
    brownian: {h:680, tabs:[['cool','较低温度'],['warm','较高温度']],
      x:{name:'时间', sep:'　', unit:'s', min:0, max:duration, step:1, big:1, def:0, dec:0, time:true, rate:8},
      tag:'位置记录', btns:reset, act:rewind, svg:microscopeDiagram}
  };
  for (const definition of Object.values(definitions)) {
    if (!definition.x || definition.btns === reset) continue;
    definition.btns = definition.btns || reset;
    definition.act = (lab, key) => {
      panels.stop(lab);
      if (lab.key === 'area') lab.st.zoomCell=null;
      if (key === 'retry') definition.restart(lab);
      panels.setX(lab,definition.x.def);
    };
  }
  const panels = Courseware.createLabPanel({definitions, helpers:api});
  return {mount(slide) {
    const menu = api.$('.secMap',slide);
    if (menu) {
      menu.addEventListener('click', event => {
        const button = event.target.closest('[data-target]');
        if (button) api.go(api.indexOf(button.dataset.target));
      });
      return [];
    }
    const host = api.$('.labhost', slide);
    if (!host) return [];
    const lab = panels.mount(host, host.dataset.lab), activity = panels.activity(lab);
    lab.svg.setAttribute('role','img');
    lab.svg.setAttribute('aria-label',slide.dataset.title);
    if (lab.range) {
      lab.range.setAttribute('aria-label',lab.c.x.name);
      for (const button of api.$$('.sbtn',lab.root)) {
        button.setAttribute('aria-label',(button.dataset.d === '1' ? '增加' : '减少') + lab.c.x.name);
      }
    }
    if (lab.key === 'area') {
      lab.svg.addEventListener('click', event => {
        const grid=event.target.closest('[data-film-grid]');
        if (!grid) return;
        const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(grid.getScreenCTM().inverse());
        panels.stop(lab);
        lab.st.zoomCell=lab.st.zoomCell ? null : {
          col:Math.min(19,Math.max(0,Math.floor((point.x-222)/26))),
          row:Math.min(21,Math.max(0,Math.floor((point.y-35)/26)))
        };
        panels.update(lab,'zoom');
      });
    }
    function showControls() {
      if (lab.key !== 'diffusion') return;
      const photoMode = lab.tab === 'photo';
      for (const el of api.$$('.srow,.bSweep,.bX', lab.root)) el.style.visibility = photoMode ? 'hidden' : '';
      if (photoMode) panels.stop(lab);
    }
    showControls();
    for (const button of api.$$('.tb', lab.root)) button.addEventListener('click', () => {
      if (['brownian','thermal','galton','beans','pressure','internal'].includes(lab.key)) rewind(lab);
      showControls();
    });
    activity.onStep = ({step,editing}) => {
      if (editing || step === lab.st.lastStep) return;
      lab.st.lastStep = step;
      if (lab.key === 'scale') panels.setTab(lab, step ? 'micro' : 'macro');
      if (lab.key === 'graphite') panels.setTags(lab, step >= 1);
      if (lab.key === 'diffusion') {
        panels.setTab(lab, step >= 2 ? 'particles' : 'photo');
        showControls();
      }
    };
    return [activity];
  }};
};
