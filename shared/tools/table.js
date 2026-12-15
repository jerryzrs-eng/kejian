/* Keep tables inside the existing editable text object for formatting, copy,
   history and export. Recognize tables saved before sizing was available. */
function isTable(o){
  return o && o.dataset.name==='表格' && !!$(':scope > .txt > table',o);
}
function selectedTable(){
  return E.sel.length===1 && isTable(E.sel[0]) ? E.sel[0] : null;
}
function sizeTable(o,width,height){
  o.classList.add('editor-table');
  o.style.width=width+'px';o.style.height=height+'px';
}
function insertTable(rows,columns){
  if(E.ed) stopText(true);
  var w=Math.min(columns*200,1800),h=Math.min(rows*64,924),p=place(w,h);
  var o=mkObj('text',Math.min(p.x,1880-w),Math.max(40,Math.min(p.y,968-h)),w,h);
  o.dataset.name='表格';
  sizeTable(o,w,h);
  var table=document.createElement('table'),body=table.createTBody();
  for(var row=0;row<rows;row++){
    var line=body.insertRow();
    for(var column=0;column<columns;column++) line.insertCell().appendChild(document.createElement('br'));
  }
  txtOf(o).appendChild(table);
  addObj(o);setSel([o]);commit();
}
function tableField(label,name,value,min,max){
  return '<label>'+label+' <input type="number" name="'+name+'" value="'+value+'" min="'+min+'" max="'+max+'" required></label>';
}
function tableMenu(btn){
  var o=selectedTable(),html='';
  if(o){
    html+='<div class="pt">所选表格尺寸（像素）</div><form data-table="resize">'+
      tableField('宽度','width',o.offsetWidth,30,10000)+tableField('高度','height',o.offsetHeight,20,10000)+
      '<button type="submit">应用</button></form>';
  }
  html+='<div class="pt">插入表格（行 × 列）</div><form data-table="insert">'+
    tableField('行数','rows',3,1,100)+tableField('列数','columns',4,1,100)+
    '<button type="submit">插入</button></form>';
  html+=[2,3,4,5].map(function(rows){
    return '<div class="pr">'+[2,3,4,5].map(function(columns){
      return '<button data-p="table" data-v="'+rows+'x'+columns+'">'+rows+' × '+columns+'</button>';
    }).join('')+'</div>';
  }).join('');
  openPop(btn,html);
}
pop.addEventListener('submit',function(e){
  e.preventDefault();
  var form=e.target,fields=form.elements;
  if(form.dataset.table==='insert'){
    insertTable(fields.rows.valueAsNumber,fields.columns.valueAsNumber);
  }else{
    var o=selectedTable();if(!o) return;
    if(E.ed) stopText(true);
    sizeTable(o,fields.width.valueAsNumber,fields.height.valueAsNumber);
    commit();drawOv();
  }
  closePop();
});
