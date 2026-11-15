#!/usr/bin/env node
'use strict';
// Archive newly built single-file lessons without overwriting historical releases.
const fs=require('node:fs');
const path=require('node:path');
const {ROOT,selected,build}=require('./build.cjs');
function nextRelease(directory,id){
 const versions=fs.readdirSync(directory).flatMap(name=>{
  const match=/^(.*)_v(\d+)\.(\d+)(?:\.(\d+))?(?:_Codex)?\.html$/.exec(name);
  return match?[{prefix:match[1],version:match.slice(2,5).map(n=>Number(n||0))}]:[];
 }).sort((a,b)=>b.version[0]-a.version[0]||b.version[1]-a.version[1]||b.version[2]-a.version[2]);
 if(!versions.length)return id+'_v1.0.html';
 const {prefix,version}=versions[0];version[2]++;
 return prefix+'_v'+version.join('.')+'.html';
}
function release(requested='all'){
 const modules=selected(requested);build(requested);
 return modules.map(manifest=>{
  const directory=path.join(ROOT,'modules',manifest.id);
  const filename=nextRelease(directory,manifest.id),version=/_v([^_]+)\.html$/.exec(filename)[1];
  let html=fs.readFileSync(path.join(ROOT,'dist',manifest.id+'.html'),'utf8');
  html=html.replace(/<head>/i,'<head>\n<meta name="courseware-release" content="v'+version+'">')
   .replace(/(<title>[^<]*?)v\d+\.\d+(?:\.\d+)?(?: Codex)?/i,'$1v'+version);
  const target=path.join(directory,filename);fs.writeFileSync(target,html,{encoding:'utf8',flag:'wx'});
  console.log('RELEASE '+path.relative(ROOT,target));return target;
 });
}
if(require.main===module){try{
 if(process.argv.length>3)throw new Error('Usage: node scripts/release.cjs [module-id|all]');
 release(process.argv[2]||'all');
}catch(error){console.error(error.message);process.exitCode=1;}}
module.exports={release,nextRelease};
