// Serve only the registered lesson HTML. A video object may also request
// metadata from its declared relative MP4, even on an inactive slide.
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const documents=new Map();
const protocol=process.env.COURSEWARE_PROTOCOL||'file';
const base='http://courseware.invalid/';

function lessonURL(file){
  if(protocol==='file') return pathToFileURL(file).href;
  const url=base+encodeURIComponent(file);
  documents.set(url,file);
  return url;
}
async function routeDocuments(context,unexpected){
  await context.setOffline(true);
  const media=new Set();
  context.on('request',r=>{
    const url=r.url();
    if(!/^https?:/.test(url)||documents.has(url))return;
    if(r.resourceType()==='media'&&media.has(url))return;
    unexpected.push(url);
  });
  if(protocol!=='http')return;
  await context.route(base+'**',route=>{
    const file=documents.get(route.request().url());
    if(!file)return route.abort();
    const html=fs.readFileSync(file,'utf8');
    for(const [,src] of html.matchAll(/\bdata-path="(\.\/[^"?#]+\.mp4)"/gi)){
      const url=new URL(src,base);
      if(url.origin===new URL(base).origin)media.add(url.href);
    }
    return route.fulfill({contentType:'text/html;charset=utf-8',body:html});
  });
}
module.exports={lessonURL,routeDocuments};
