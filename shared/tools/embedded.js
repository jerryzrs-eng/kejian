/* Use template objects and stable animated parts. A mounted simulation
   and its generated controls form one object. Never persist the live DOM. */
function contentParts(root){
  return $$(':scope > *, [data-id]',root);
}
function partOf(node){
  var part=node.closest('[data-course-embedded] > *, [data-course-embedded] [data-id]');
  return part && part._partIndex!=null ? part : null;
}
function mountContent(sl){
  var root=$('[data-course-embedded]',sl);
  if(root) contentParts(root).forEach(function(node,index){node._partIndex=index;});
  sl._activities=(chapter.mount&&chapter.mount(sl))||[];
  // Some chapters construct named animation targets during mount.
  if(root){
    var removed=(root.dataset.removedParts||'').split(' ');
    $$('[data-id]',root).forEach(function(node){
      if(node._partIndex!=null) return;
      if(removed.includes(node.dataset.id)) node.remove();
      else node._partIndex=-1;
    });
  }
}
function replaceContent(sl,tpl){
  if(sl._contentTpl===tpl) return;
  (sl._activities||[]).forEach(disposeActivity);
  var root=$('[data-course-embedded]',sl);
  if(root) root.replaceWith(tpl.cloneNode(true));
  else sl.appendChild(tpl.cloneNode(true));
  sl._contentTpl=tpl;
  mountContent(sl);
}
function selectPart(part){
  if(E.ed) stopText(true);
  if(inField(document.activeElement)) document.activeElement.blur();
  setSel([],part);
}
function ensurePartId(part){
  if(part.dataset.id) return part.dataset.id;
  // Only unnamed template children need IDs. Keep earlier snapshots immutable
  // and leave the running experiment mounted while assigning its animation.
  var sl=slides[cur],tpl=sl._contentTpl.cloneNode(true),id=newId();
  contentParts(tpl)[part._partIndex].dataset.id=id;
  sl._contentTpl=tpl;
  part.dataset.id=id;
  return id;
}
function deletePart(){
  var sl=slides[cur],tpl=sl._contentTpl.cloneNode(true);
  var part=E.part,ids=new Set([part].concat($$('[data-id]',part)).map(function(el){return el.dataset.id;}));
  if(part._partIndex===-1){
    tpl.dataset.removedParts=((tpl.dataset.removedParts||'')+' '+part.dataset.id).trim();
  }else{
    contentParts(tpl)[part._partIndex].remove();
  }
  replaceContent(sl,tpl);
  if(!activities(cur).some(function(a){return a.reveal;})) ids.add('@tags');
  sl._anim=removeAnimations(animOf(cur),function(a){return ids.has(a.id);});
  setSel([]);commit();applyStep();renderPane();
}
// Intercept before chapter handlers so selection cannot change experiment state.
slidesBox.addEventListener('pointerdown',function(e){
  if(!E.on||!e.target.closest('[data-course-embedded]')) return;
  e.preventDefault();e.stopPropagation();closePop();hideMenu();
  selectPart(partOf(e.target));
},true);
['click','dblclick','keydown'].forEach(function(type){
  slidesBox.addEventListener(type,function(e){
    if(!E.on||!e.target.closest('[data-course-embedded]')||e.key==='Tab') return;
    e.preventDefault();e.stopPropagation();
  },true);
});
