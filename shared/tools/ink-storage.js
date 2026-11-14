// Private part of the runtime: versioned, document-isolated ink snapshots.
var INK_KEY='ink_'+DOC,INK_VERSION=1;
function validInk(value){
  if(!value||value.version!==INK_VERSION||typeof value.pages!=='object'||!Array.isArray(value.board)) return null;
  function strokesOK(list){return Array.isArray(list)&&list.every(function(s){return s&&['red','blue','ink'].indexOf(s.c)>=0&&Number.isFinite(s.w)&&s.w>0&&s.w<=100&&Array.isArray(s.pts)&&s.pts.every(function(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);});});}
  if(!Object.keys(value.pages).every(function(k){return /^s/.test(k)&&strokesOK(value.pages[k]);})||!strokesOK(value.board)) return null;
  return value;
}
function inkSnapshot(){return {version:INK_VERSION,rev:REV,pages:strokes,board:presentation.boardInk};}
function persistInk(){store(INK_KEY,JSON.stringify(inkSnapshot()));}
function restoreInk(){
  var value=null,embedded=null,n=$('#courseware-ink-state');
  try{if(n) embedded=validInk(JSON.parse(n.textContent));}catch(e){}
  try{value=validInk(JSON.parse(load(INK_KEY)));}catch(e){}
  // An exported copy at a newer revision wins over an older local snapshot.
  if(embedded&&(!value||value.rev<embedded.rev)) value=embedded;
  if(value){strokes=value.pages;presentation.boardInk=value.board;}
}
function writeInkExport(d){
  var n=d.getElementById('courseware-ink-state');if(!n){n=d.createElement('script');n.id='courseware-ink-state';n.type='application/json';d.head.appendChild(n);}
  var state=inkSnapshot();state.rev=REV+1;n.textContent=JSON.stringify(state).replace(/</g,'\\u003c');
}
window.addEventListener('pagehide',persistInk);
