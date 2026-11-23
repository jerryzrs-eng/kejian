/* Responsive ribbon: keep original controls and selection/disabled state intact. */
var ribbonRows=[],ribbonMore=null;
var ribbonMenu=document.createElement('div');
ribbonMenu.id='rOverflow';ribbonMenu.setAttribute('aria-label','更多编辑操作');
ribbon.appendChild(ribbonMenu);
$$('.rrow',ribbon).forEach(function(row,index){
  var entries=$$('button',row).map(function(button){
    var home=document.createComment('ribbon-control');button.before(home);
    var command=button.dataset.c;
    var priority=['front','back','dup','del','sup','sub','clear','alL','alC','alR','pane','play','video','tableMenu'].indexOf(command);
    return {button:button,home:home,priority:priority<0?100:priority,hidden:false};
  });
  var more=document.createElement('button');more.className='r-more';more.textContent='更多 ⋯';
  more.id='rMore'+index;more.setAttribute('aria-label',(index?'格式':'页面')+'更多操作');
  more.setAttribute('aria-expanded','false');more.setAttribute('aria-controls','rOverflow');
  row.appendChild(more);ribbonRows.push({row:row,more:more,entries:entries});
});
function closeRibbonMore(focus){
  if(!ribbonMore) return;
  var current=ribbonMore;ribbonMore=null;
  current.entries.forEach(function(item){item.home.after(item.button);item.button.classList.toggle('r-overflowed',item.hidden);});
  ribbonMenu.classList.remove('open');current.more.setAttribute('aria-expanded','false');
  if(focus) current.more.focus({preventScroll:true});
}
function layoutRibbon(){
  if(!E.on) return;
  closeRibbonMore(false);
  ribbonRows.forEach(function(state){
    var row=state.row;
    state.entries.forEach(function(item){item.hidden=false;item.button.classList.remove('r-overflowed');});
    $$('.rg',row).forEach(function(group){group.classList.remove('r-empty');});
    state.more.hidden=true;
    if(row.scrollWidth<=row.clientWidth+1) return;
    state.more.hidden=false;
    // Secondary actions collapse first; save and exit remain directly available.
    var candidates=state.entries.filter(function(item){return !/^(save|exit|color|pageNav)$/.test(item.button.dataset.c);})
      .sort(function(a,b){return a.priority-b.priority;});
    for(var i=0;i<candidates.length&&row.scrollWidth>row.clientWidth+1;i++){
      var item=candidates[i];item.hidden=true;item.button.classList.add('r-overflowed');
      var group=item.home.parentNode;
      if(!group.querySelector('button:not(.r-overflowed),input')) group.classList.add('r-empty');
    }
  });
}
function openRibbonMore(state,keyboard){
  if(ribbonMore===state){closeRibbonMore(keyboard);return;}
  closePop();closeRibbonMore(false);ribbonMore=state;
  state.entries.filter(function(item){return item.hidden;}).forEach(function(item){
    item.button.classList.remove('r-overflowed');ribbonMenu.appendChild(item.button);
  });
  state.more.setAttribute('aria-expanded','true');ribbonMenu.classList.add('open');
  var rect=state.more.getBoundingClientRect(),bounds=stage.getBoundingClientRect();
  ribbonMenu.style.left=Math.max(10,Math.min((rect.right-bounds.left)/S-ribbonMenu.offsetWidth,1920-ribbonMenu.offsetWidth-10))+'px';
  ribbonMenu.style.top=Math.max(6,Math.min((rect.bottom-bounds.top)/S+6,1080-ribbonMenu.offsetHeight-10))+'px';
  if(keyboard){var first=ribbonMenu.querySelector('button:not(:disabled)');if(first) first.focus({preventScroll:true});}
}
ribbon.addEventListener('click',function(event){
  var button=event.target.closest('button');
  var state=ribbonRows.find(function(row){return row.more===button;});
  if(state){event.stopImmediatePropagation();openRibbonMore(state,event.detail===0);return;}
  if(button&&ribbonMenu.contains(button)){
    event.stopImmediatePropagation();if(button.disabled) return;
    var anchor=ribbonMore.more,command=button.dataset.c,value=button.dataset.v;
    closeRibbonMore(false);run(command,value,anchor);
  }
},true);
ribbonMenu.addEventListener('keydown',function(event){
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeRibbonMore(true);return;}
  if(event.key!=='ArrowDown'&&event.key!=='ArrowUp') return;
  event.preventDefault();event.stopPropagation();
  var buttons=$$('button:not(:disabled)',ribbonMenu),index=buttons.indexOf(document.activeElement);
  if(buttons.length) buttons[(index+(event.key==='ArrowDown'?1:buttons.length-1))%buttons.length].focus();
});
window.addEventListener('keydown',function(event){
  if(event.key==='Escape'&&ribbonMore){event.preventDefault();event.stopImmediatePropagation();closeRibbonMore(true);}
},true);
document.addEventListener('pointerdown',function(event){
  if(ribbonMore&&!ribbonMenu.contains(event.target)&&!ribbonMore.more.contains(event.target)) closeRibbonMore(false);
},true);
var ribbonObserver=new ResizeObserver(function(){layoutRibbon();});
ribbonObserver.observe(ribbon);
$$('.rrow > .rg',ribbon).forEach(function(group){ribbonObserver.observe(group);});
if(document.fonts) document.fonts.ready.then(layoutRibbon);
window.addEventListener('resize',layoutRibbon);
