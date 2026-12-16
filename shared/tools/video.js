// Only the host's relative path and optional codec tag belong to object history.
// The shadow player and the dialog's temporary URL never enter a DOM snapshot.
function validVideoPath(path){
  return !!path && path===path.trim() && !/^[a-z][a-z0-9+.-]*:|^\/|[\\?#\x00-\x1f]/i.test(path) && /\.mp4$/i.test(path);
}
function videoMessage(player,codec){
  if(codec==='hvc1'||codec==='hev1'){
    if(!player.canPlayType('video/mp4; codecs="'+codec+'"')) return '此浏览器未报告 H.265 解码支持。可换用支持 HEVC 的浏览器或 H.264 文件。';
  }
  return '';
}
function bindVideoStatus(player,status,codec){
  var compatibility=videoMessage(player,codec);
  function update(){
    status.textContent=player.error
      ? (compatibility?compatibility+' ':'')+'视频播放失败。请检查相对路径和文件，确认系统支持视频编码（H.265 需要 HEVC 解码支持）。'
      : compatibility;
  }
  player.onerror=update;
  player.onplaying=function(){compatibility='';update();};
  update();
}
function renderVideo(o){
  o.dataset.courseKeyboard='local';
  var shadow=o.shadowRoot||o.attachShadow({mode:'open'});
  shadow.innerHTML='<style>video{width:100%;height:100%;display:block;background:#181818}span:not(:empty){position:absolute;inset:0 0 auto;background:#202020de;color:white;padding:8px 12px;font:22px/1.4 system-ui;pointer-events:none}</style><video playsinline preload="metadata"></video><span role="status"></span>';
  var player=shadow.querySelector('video'),status=shadow.querySelector('span');
  player.controls=!E.on;player.inert=E.on;
  if(!validVideoPath(o.dataset.path)){status.textContent='请输入有效的 MP4 相对路径';return;}
  bindVideoStatus(player,status,o.dataset.codec);
  player.src=o.dataset.path;
}
function pauseSlideVideos(){
  $$('.obj[data-kind="video"]',slides[cur]).forEach(function(o){
    if(!o.shadowRoot) return;
    var player=o.shadowRoot.querySelector('video');
    player.pause();
    // The document sees the shadow host. Exit only the video's fullscreen layer.
    var full=fullElement();
    if(full===o||full===player) toggleFull();
  });
}
window.addEventListener('pagehide',pauseSlideVideos);
function syncVideoControls(){
  if(E.on) pauseSlideVideos();
  $$('.obj[data-kind="video"]',slidesBox).forEach(function(o){
    if(!o.shadowRoot) return;
    var player=o.shadowRoot.querySelector('video');player.controls=!E.on;player.inert=E.on;
  });
}
// Read MP4 box headers only, skipping media payloads even for large recordings.
async function videoCodec(file){
  var containers=['moov','trak','mdia','minf','stbl','stsd'];
  var remaining=4096;
  async function scan(start,end,level){
    for(var pos=start;pos+8<=end&&remaining>0;){
      remaining--;
      var bytes=new Uint8Array(await file.slice(pos,pos+16).arrayBuffer());
      var view=new DataView(bytes.buffer),size=view.getUint32(0),header=8;
      var type=String.fromCharCode.apply(null,bytes.subarray(4,8));
      if(size===1){if(bytes.length<16) break;size=Number(view.getBigUint64(8));header=16;}
      if(!size) size=end-pos;
      if(size<header||size>end-pos) break;
      if(level===containers.length && /^(hvc1|hev1|avc1|avc3)$/.test(type)) return type;
      if(type===containers[level]){
        var found=await scan(pos+header+(type==='stsd'?8:0),pos+size,level+1);
        if(found) return found;
      }
      pos+=size;
    }
    return '';
  }
  return scan(0,file.size,0);
}
function openVideoDialog(target){
  if(E.ed) stopText(true);
  var dialog=document.createElement('dialog');
  dialog.id='videoDialog';dialog.setAttribute('aria-label',target?'编辑视频':'插入视频');
  dialog.innerHTML='<form><label>本地 MP4 文件<input type="file" accept=".mp4,video/mp4"></label><video controls playsinline preload="metadata" hidden></video><label>相对于最终 HTML 的视频路径<input name="path" required placeholder="./videos/demo.mp4"></label><p>保存或移动课件时，请保持 HTML 与视频文件的相对目录关系。</p><p role="status"></p><footer><button type="button">取消</button><button type="submit">确定</button></footer></form>';
  document.body.appendChild(dialog);
  var form=dialog.querySelector('form'),field=form.elements.path,picker=form.querySelector('[type=file]');
  var preview=form.querySelector('video'),status=form.querySelector('[role=status]'),submit=form.querySelector('[type=submit]');
  var url='',codec=target?target.dataset.codec||'':'';
  field.value=target?target.dataset.path:'';
  picker.onchange=async function(){
    var file=picker.files[0];if(!file) return;
    if(!/\.mp4$/i.test(file.name)){
      picker.setCustomValidity('请选择 MP4 文件');picker.reportValidity();submit.disabled=false;return;
    }
    picker.setCustomValidity('');
    submit.disabled=true;
    if(url) URL.revokeObjectURL(url);
    url=URL.createObjectURL(file);preview.hidden=false;preview.src=url;
    field.value='./videos/'+encodeURIComponent(file.name);field.setCustomValidity('');
    var tag='';
    try{tag=await videoCodec(file);}catch(e){/* Browser playback still checks unknown containers. */}
    if(!dialog.open||picker.files[0]!==file) return;
    codec=tag;bindVideoStatus(preview,status,codec);submit.disabled=false;
  };
  field.oninput=function(){field.setCustomValidity('');if(!url) codec='';};
  form.onsubmit=function(e){
    e.preventDefault();
    if(!validVideoPath(field.value)){field.setCustomValidity('请输入 MP4 相对路径，例如 ./videos/demo.mp4');field.reportValidity();return;}
    var o=target;
    if(!o){
      var ratio=preview.videoWidth/preview.videoHeight||16/9,w=Math.min(640,480*ratio),h=w/ratio,p=place(w,h);
      o=mkObj('video',p.x,p.y,w,h);
    }
    o.dataset.path=field.value;
    if(codec) o.dataset.codec=codec;else delete o.dataset.codec;
    if(target) renderVideo(o);else addObj(o);
    setSel([o]);commit();dialog.close();
  };
  form.querySelector('[type=button]').onclick=function(){dialog.close();};
  dialog.onclose=function(){preview.pause();preview.removeAttribute('src');preview.load();if(url) URL.revokeObjectURL(url);dialog.remove();};
  dialog.showModal();
}
// The deck listens on window in the capture phase. Keep dialog input local.
window.addEventListener('keydown',function(e){
  if(!e.target.closest || !e.target.closest('#videoDialog') || e.key==='F11') return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s') e.preventDefault();
  e.stopImmediatePropagation();
},true);
