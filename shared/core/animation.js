/* Ordered visibility events. Missing action is a legacy entrance event. */
function animationAction(event){return event.action==='exit'?'exit':'enter';}
function normalizeAnimations(list){
  if(!list.some(function(event){return event.out!=null;})) return list;
  var steps=clicks(list),events=[];
  list.forEach(function(event,index){
    var copy=Object.assign({},event);delete copy.out;
    events.push({event:copy,step:steps[index],order:index*2});
    if(event.out!=null&&Number.isFinite(+event.out)&&animationAction(event)==='enter'&&!list.some(function(other){return other.id===event.id&&animationAction(other)==='exit';})){
      events.push({event:{id:event.id,action:'exit',fx:event.fx||'fade'},step:Math.max(steps[index]+1,Math.floor(+event.out)),order:index*2+1});
    }
  });
  events.sort(function(a,b){return a.step-b.step||a.order-b.order;});
  var previous=null;
  return events.map(function(item){item.event.with=item.step===0||item.step===previous;previous=item.step;return item.event;});
}
function validAnimationOrder(list){
  var steps=clicks(list),entrances=Object.create(null),exits=Object.create(null);
  for(var i=0;i<list.length;i++){
    var event=list[i],id=event.id;
    if(animationAction(event)==='exit'){
      if(entrances[id]==null||exits[id]||steps[i]<=entrances[id]) return false;
      exits[id]=true;
    }else{
      if(entrances[id]!=null||exits[id]) return false;
      entrances[id]=steps[i];
    }
  }
  return true;
}
// Removing a group's first row must not merge its remaining rows into the prior click.
function filterAnimationEvents(list,keep){
  var steps=clicks(list),previous=null,result=[];
  list.forEach(function(event,index){if(keep(event,index)){
    result.push(Object.assign({},event,{with:steps[index]===0||steps[index]===previous}));previous=steps[index];
  }});
  return result;
}
