import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
const assetMap=html=>{
 const out=new Map();
 for(const m of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)){
  const v=m[1];if(/^(?:[a-z]+:|\/\/|#)/i.test(v))continue;
  const u=new URL(v,'https://offline.invalid/');const path=u.pathname.slice(1);
  if(!/\.(?:js|css)$/.test(path))continue;
  const version=u.searchParams.get('v')??'';
  if(out.has(path)&&out.get(path)!==version)throw Error('Conflicting asset version '+path);
  out.set(path,version);
 }return out;
};
export function compareAssets(previousHtml,currentHtml,oldRead,newRead){
 const a=assetMap(previousHtml),b=assetMap(currentHtml),out=[];
 for(const [path,currentVersion] of [...b].sort(([x],[y])=>x.localeCompare(y))){
  const before=oldRead(path),after=newRead(path);
  if(after==null)throw Error('Missing current asset '+path);
  const changed=before==null||!Buffer.from(before).equals(Buffer.from(after));
  out.push({path,changed,previousVersion:a.get(path)??'',currentVersion});
 }return out;
}
export function repositoryAssets(root,base){
 if(!/^[a-f0-9]{40}$/.test(base))throw Error('Invalid baseline');
 const oldRead=path=>{const x=spawnSync('git',['show',base+':'+path],{cwd:root,maxBuffer:20*1024*1024});return x.status===0?x.stdout:null;};
 const newRead=path=>{const f=resolve(root,path);return f.startsWith(root+sep)&&existsSync(f)?readFileSync(f):null;};
 const before=oldRead('index.html'),after=newRead('index.html');if(!before||!after)throw Error('Missing index baseline');
 return compareAssets(before.toString(),after.toString(),oldRead,newRead);
}
