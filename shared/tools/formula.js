/* ================= 公式：轻量解析器 ================= */
var FX_SHORT=[['<=>','⇔'],['===','≡'],['=>','⇒'],['->','→'],['<-','←'],['>=','≥'],['<=','≤'],['!=','≠'],['~=','≈'],['+-','±'],['*','×'],['-','−']];
var FX_OPS='=+−×·±<>≠≥≤≡≈⇒⇔→←↔∝',FX_PUN=',，、;；:：',FX_PH=false;
function fxEsc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function fxNorm(s){var out='',i=0,k,hit;
  while(i<s.length){
    if(s.charAt(i)==='"'){var j=s.indexOf('"',i+1);if(j<0) j=s.length-1;out+=s.slice(i,j+1);i=j+1;continue;}
    hit=false;for(k=0;k<FX_SHORT.length;k++){var a=FX_SHORT[k][0];if(s.substr(i,a.length)===a){out+=FX_SHORT[k][1];i+=a.length;hit=true;break;}}
    if(!hit){out+=s.charAt(i);i++;}
  }return out;}
function fxParse(src){
  var s=Array.from(fxNorm(src)),p=0;
  function seq(close){var list=[];
    while(p<s.length){var c=s[p];
      if(close&&c===close){p++;return list;}
      if(c==='}'||c===')'||c===']'){p++;list.push({t:'x',v:c,k:'sym'});continue;}
      if(c==='_'||c==='^'){p++;var arg=script(),last=list[list.length-1];
        if(!last||last.t==='sp'||last.t==='op'||last.t==='pun'||last.t==='slash'){last={t:'x',v:'',k:'sym'};list.push(last);}
        if(c==='_') last.sub=arg; else last.sup=arg; continue;}
      if(c==='/'){p++;list.push({t:'slash'});continue;}
      if(c===' '||c==='\t'||c==='　'){p++;if(list.length&&list[list.length-1].t!=='sp') list.push({t:'sp'});continue;}
      list.push(atom());}
    return list;}
  function num(){var v='';while(p<s.length&&/[0-9.]/.test(s[p])) v+=s[p++];return {t:'x',v:v,k:'num'};}
  function atom(){var c=s[p];
    if(c==='{'){p++;return {t:'g',kids:seq('}'),br:''};}
    if(c==='('){p++;return {t:'g',kids:seq(')'),br:'()'};}
    if(c==='['){p++;return {t:'g',kids:seq(']'),br:'[]'};}
    if(c==='"'){var j=s.indexOf('"',p+1);if(j<0) j=s.length;var v=s.slice(p+1,j).join('');p=j+1;return {t:'x',v:v,k:'rm'};}
    if(c==='√'){p++;return {t:'sq',kid:p<s.length?atom():{t:'g',kids:[],br:''}};}
    if(/[0-9.]/.test(c)) return num();
    p++;
    if(/[A-Za-zα-ω]/.test(c)) return {t:'x',v:c,k:'var'};
    if(FX_OPS.indexOf(c)>=0) return {t:'op',v:c};
    if(FX_PUN.indexOf(c)>=0) return {t:'pun',v:c};
    if(/[\u4e00-\u9fff]/.test(c)) return {t:'x',v:c,k:'cj'};
    return {t:'x',v:c,k:'sym'};}
  function script(){if(p>=s.length) return {t:'g',kids:[],br:''};return /[0-9]/.test(s[p])?num():atom();}
  return seq(null);
}
function fxOpd(a){return a.t==='x'||a.t==='g'||a.t==='sq'||a.t==='fr';}
function fxFrac(list){var out=[],i,j;
  for(i=0;i<list.length;i++){var a=list[i];
    if(a.t!=='slash'){out.push(a);continue;}
    while(out.length&&out[out.length-1].t==='sp') out.pop();
    var nu=[];while(out.length&&fxOpd(out[out.length-1])) nu.unshift(out.pop());
    j=i+1;while(j<list.length&&list[j].t==='sp') j++;
    var de=[];while(j<list.length&&fxOpd(list[j])) de.push(list[j++]);
    i=j-1;out.push({t:'fr',nu:nu,de:de});}
  return out.filter(function(a,k){if(a.t!=='sp') return true;var b=out[k-1],c=out[k+1];
    return b&&c&&b.t!=='op'&&b.t!=='pun'&&c.t!=='op'&&c.t!=='pun';});}
function fxBare(list){return (list.length===1&&list[0].t==='g'&&!list[0].sub&&!list[0].sup)?list[0].kids:list;}
function fxList(list){return fxFrac(list).map(fxNode).join('');}
function fxArg(a){return a.t==='g'?fxList(a.kids):fxNode(a);}
function fxNode(a){var h,v;
  switch(a.t){
    case 'sp': return '\u2009';
    case 'op': return '<span class="mo">'+fxEsc(a.v)+'</span>';
    case 'pun': return '<span class="mp">'+fxEsc(a.v)+'</span>';
    case 'slash': return '/';
    case 'g': h=a.kids.length?(a.br?a.br.charAt(0):'')+fxList(a.kids)+(a.br?a.br.charAt(1):''):(FX_PH?'<span class="ph">□</span>':''); break;
    case 'fr': var nu=fxList(fxBare(a.nu)),de=fxList(fxBare(a.de));
      if(FX_PH){if(!nu) nu='<span class="ph">□</span>';if(!de) de='<span class="ph">□</span>';}
      h='<span class="fr"><span>'+nu+'</span><span>'+de+'</span></span>'; break;
    case 'sq': var inner=fxList(fxBare([a.kid]));if(!inner&&FX_PH) inner='<span class="ph">□</span>';
      h='<span class="sq'+(inner.indexOf('class="fr"')>=0?' tall':'')+'"><span class="sqs">√</span><span class="sqb">'+inner+'</span></span>'; break;
    default: v=fxEsc(a.v);
      if(a.k==='var') h='<i>'+v+'</i>';
      else if(a.k==='cj'||(a.k==='rm'&&/[\u4e00-\u9fff]/.test(a.v))) h='<span class="cj">'+v+'</span>';
      else h=v;
  }
  if(a.sub) h+='<sub>'+(fxArg(a.sub)||(FX_PH?'<span class="ph">□</span>':''))+'</sub>';
  if(a.sup) h+='<sup>'+(fxArg(a.sup)||(FX_PH?'<span class="ph">□</span>':''))+'</sup>';
  return h;}
function fxHTML(src,ph){FX_PH=!!ph;var h;try{h=fxList(fxParse(src));}catch(err){h=fxEsc(src);}FX_PH=false;return h.replace(/<\/i><i>/g,'');}
