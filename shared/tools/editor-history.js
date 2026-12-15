/* ---------- 快照、撤销、草稿 ---------- */
function cleanHTML(node){var c=node.cloneNode(true);
  $$('.a-hide',c).forEach(function(e){e.classList.remove('a-hide');});$$('[data-fx]',c).forEach(function(e){e.removeAttribute('data-fx');});
  $$('[contenteditable="true"]',c).forEach(function(e){e.removeAttribute('contenteditable');});$$('.editing',c).forEach(function(e){e.classList.remove('editing');});
  return c.innerHTML;}
// Keep chapter-owned section attributes when duplicating, drafting and exporting.
function pageAttributes(sl){var attrs={};Array.prototype.forEach.call(sl.attributes,function(a){
  if(a.name!=='data-anim') attrs[a.name]=a.value;
});attrs['class']=sl.className.split(/\s+/).filter(function(c){return c&&c!=='active';}).join(' ');return attrs;}
function applyPageAttributes(sl,attrs){if(!attrs) return;
  Array.prototype.slice.call(sl.attributes).forEach(function(a){sl.removeAttribute(a.name);});
  Object.keys(attrs).forEach(function(k){sl.setAttribute(k,attrs[k]);});sl.classList.add('slide');
}
function snap(i){i=i==null?cur:i;var sl=slides[i];return {content:sl._contentTpl,sid:sl.dataset.sid,html:cleanHTML(layerOf(i)),anim:JSON.stringify(animOf(i)),title:sl.getAttribute('data-title')||''};}
function same(a,b){return !!a&&!!b&&a.content===b.content&&a.sid===b.sid&&a.html===b.html&&a.anim===b.anim&&a.title===b.title;}
function idxOf(sid){for(var i=0;i<slides.length;i++) if(slides[i].dataset.sid===sid) return i;return -1;}
function commit(){if(!E.on) return;clearTimeout(E.timer);var s=snap();if(same(s,E.base)) return;
  if(E.base&&E.base.sid===s.sid){E.hist.push(E.base);if(E.hist.length>80) E.hist.shift();}
  E.fut=[];E.base=s;markDirty();syncRibbon();}
function commitSoon(){clearTimeout(E.timer);E.timer=setTimeout(commit,700);}
function restoreSnap(s){var i=idxOf(s.sid);if(i<0) return false;if(i!==cur) go(i,0);
  var ids=E.sel.map(function(o){return o.dataset.id;});
  layerOf(i).innerHTML=s.html;slides[i]._anim=JSON.parse(s.anim);slides[i].setAttribute('data-title',s.title);
  replaceContent(slides[i],s.content);objs(i).forEach(renderObj);E.base=s;
  setSel(ids.map(function(id){return byId(layerOf(i),id);}).filter(Boolean),E.part&&E.part.isConnected?E.part:null);
  applyStep();renderPane();syncRibbon();markDirty();return true;}
function edUndo(){var reEdit=E.ed&&E.ed.dataset.id;if(E.ed) stopText(true);commit();
  while(E.hist.length){var s=E.hist.pop(),i=idxOf(s.sid);if(i<0) continue;if(i!==cur) go(i,0);E.fut.push(snap());restoreSnap(s);afterHistory(reEdit);return;}
  toast('没有可撤销的操作');}
function edRedo(){if(E.ed) stopText(true);commit();
  while(E.fut.length){var s=E.fut.pop(),i=idxOf(s.sid);if(i<0) continue;if(i!==cur) go(i,0);E.hist.push(snap());restoreSnap(s);return;}
  toast('没有可重做的操作');}
function afterHistory(id){if(!id) return;var o=byId(layerOf(),id);if(o&&isText(o)) startText(o,null,'end');}
function markDirty(){E.dirty=true;saveDraft();var d=$('#rDirty');if(d) d.textContent='有未保存的修改';}
function saveDraft(){try{localStorage.setItem(DKEY,JSON.stringify({rev:REV,t:Date.now(),slides:slides.map(function(sl,i){
    return {attrs:pageAttributes(sl),sid:sl.dataset.sid,title:sl.getAttribute('data-title')||'',blank:sl.classList.contains('blank')?1:0,anim:JSON.stringify(animOf(i)),html:cleanHTML(layerOf(i)),right:sl._contentTpl&&sl._contentTpl!==sl._initialTpl?sl._contentTpl.outerHTML:''};})}));}
  catch(e){if(!E.draftWarned){E.draftWarned=true;toast('浏览器暂存空间不足（可能是图片太大），请尽快点“保存”');}}}
function checkDraft(){var d=null;try{d=JSON.parse(localStorage.getItem(DKEY));}catch(e){}
  if(!d||!d.slides) return;if(d.rev!==REV){unstore(DKEY);return;}
  var t=new Date(d.t);$('#nText').textContent='发现上次未保存的编辑（'+(t.getMonth()+1)+'月'+t.getDate()+'日 '+t.getHours()+':'+('0'+t.getMinutes()).slice(-2)+'），要恢复吗？';
  $('#notice').classList.add('show');
  $('#nYes').onclick=function(){$('#notice').classList.remove('show');applyDraft(d);toast('已恢复上次的编辑，记得点“保存”');};
  $('#nNo').onclick=function(){$('#notice').classList.remove('show');unstore(DKEY);};}
function applyDraft(d){var map={},order=[];slides.forEach(function(sl){map[sl.dataset.sid]=sl;});
  d.slides.forEach(function(x){var sl=map[x.sid];if(!sl){if(x.right) sl=makeDup(x);else if(x.blank) sl=makeBlank(x.sid);else return;}
    else if(x.right){var temp=document.createElement('div');temp.innerHTML=x.right;replaceContent(sl,temp.firstElementChild);}
    delete map[x.sid];
    applyPageAttributes(sl,x.attrs);sl.setAttribute('data-title',x.title);order.push({sl:sl,x:x});});
  Object.keys(map).forEach(function(k){activities(slides.indexOf(map[k])).forEach(disposeActivity);map[k].parentNode.removeChild(map[k]);});
  order.forEach(function(p){slidesBox.insertBefore(p.sl,ov);});
  slides=$$('.slide',slidesBox);
  order.forEach(function(p){var i=slides.indexOf(p.sl);layerOf(i).innerHTML=p.x.html;p.sl._anim=expandExits(JSON.parse(p.x.anim));objs(i).forEach(renderObj);});
  slides.forEach(function(s){s.classList.remove('active');});cur=0;st=0;slides[0].classList.add('active');rememberReadingPosition();applyStep();drawInk();
  E.dirty=true;if(E.on) edEnterSlide();}
window.addEventListener('beforeunload',function(e){if(E.on) commit();if(E.dirty){e.preventDefault();e.returnValue='';}});

/* ---------- 保存为 HTML 文件 ---------- */
function buildExport(newRev){
  var d=new DOMParser().parseFromString(PRISTINE,'text/html'),h='\n';
  slides.forEach(function(sl,i){
    var section=d.createElement('section');applyPageAttributes(section,pageAttributes(sl));
    section.setAttribute('data-anim',JSON.stringify(animOf(i)));
    section.innerHTML='<div class="layer">'+cleanHTML(layerOf(i))+'</div>\n'+(sl._contentTpl?sl._contentTpl.outerHTML+'\n':'');
    h+=section.outerHTML+'\n\n';});
  d.getElementById('slides').innerHTML=h;
  writeInkExport(d);
  var m=d.querySelector('meta[name="sjbz-rev"]');if(!m){m=d.createElement('meta');m.setAttribute('name','sjbz-rev');d.head.appendChild(m);}m.setAttribute('content',String(newRev));
  return '<!DOCTYPE html>\n'+d.documentElement.outerHTML;}
function fileName(){var n=decodeURIComponent(location.pathname.split('/').pop()||'');return /\.html?$/i.test(n)?n:'课件.html';}
function saved(how,html){var unchanged=html===buildExport(REV+1);REV++;var m=REVM||document.querySelector('meta[name="sjbz-rev"]');if(!m){m=document.createElement('meta');m.setAttribute('name','sjbz-rev');document.head.appendChild(m);}m.setAttribute('content',String(REV));REVM=m;
  E.dirty=!unchanged;if(unchanged) unstore(DKEY);else saveDraft();var d=$('#rDirty');if(d) d.textContent=unchanged?'已保存':'有未保存的修改';toast(how+(unchanged?'':'；保存期间的新修改仍需再保存'));}
var saveBusy=false;
function setSaveBusy(on){saveBusy=on;$$('.save-button').forEach(function(b){
  if(on){b.setAttribute('aria-busy','true');b.setAttribute('aria-disabled','true');b.setAttribute('aria-label','正在保存');}
  else{b.removeAttribute('aria-busy');b.removeAttribute('aria-disabled');b.removeAttribute('aria-label');}
});}
async function saveFile(){
  if(saveBusy) return;setSaveBusy(true);
  try{
    if(E.ed) stopText(true);commit();
    var html=buildExport(REV+1);
    if(window.showSaveFilePicker){
      var h=E.handle||await window.showSaveFilePicker({suggestedName:fileName(),types:[{description:'HTML 课件',accept:{'text/html':['.html','.htm']}}]}),w=await h.createWritable();
      try{await w.write(html);await w.close();}catch(err){try{await w.abort();}catch(abortErr){}throw err;}
      E.handle=h;saved('已保存到 '+h.name,html);
    }else{
      var blob=new Blob([html],{type:'text/html;charset=utf-8'}),a=document.createElement('a'),u=URL.createObjectURL(blob);
      a.href=u;a.download=fileName();a.style.display='none';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},1500);
      saved('已下载到浏览器的“下载”文件夹：'+fileName()+'。用它替换原来的课件文件即可',html);
    }
  }catch(err){if(err&&err.name==='AbortError') toast('已取消保存');else{E.handle=null;toast('保存失败，请重试。修改仍保留在当前课件中');}}
  finally{setSaveBusy(false);}
}

