import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,dirname,relative,sep} from 'node:path';
import {C17} from './check-contract.mjs';
const site='https://horyun.github.io/NetworkLMS/';
export function collect(root,resolveHash){
 const failures=[],external=new Set(),pages=['index.html',...['labs','visualizations'].flatMap(d=>readdirSync(resolve(root,d)).filter(n=>n.endsWith('.html')).map(n=>d+'/'+n))];
 for(const page of pages.sort()){
  const html=readFileSync(resolve(root,page),'utf8');
  const links=[...html.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1].replace(/&amp;/g,'&')).filter(x=>!x.includes("' +")&&!x.includes("'+" ));
  const internal=[];
  for(const l of links){
   if(/^(?:https?:)?\/\//i.test(l)&&!l.startsWith(site)){external.add(l);continue;}
   if(/^(?:mailto:|tel:|data:|javascript:)/i.test(l))continue;
   internal.push(l.startsWith(site)?'/'+l.slice(site.length):l);
  }
  const resolveLink=l=>{
   try{
    const url=new URL(l,'https://offline.test/'+page),file=resolve(root,'.'+decodeURIComponent(url.pathname));
    if(file!==root&&!file.startsWith(root+sep))return false;
    let target=file;if(existsSync(target)&&statSync(target).isDirectory())target=resolve(target,'index.html');
    if(!existsSync(target))return false;
    if(!url.hash)return true;
    if(target===resolve(root,'index.html')&&/^(#lesson=|#view=)/.test(url.hash))return url.hash.startsWith('#view=')?['home','topics','words','passages','review','architecture','english','concepts','mistakes'].includes(new URLSearchParams(url.hash.slice(1)).get('view')):resolveHash(url.hash);
    if(!target.endsWith('.html'))return false;
    const fragment=decodeURIComponent(url.hash.slice(1));
    return [...readFileSync(target,'utf8').matchAll(/\b(?:id|name)\s*=\s*["']([^"']+)["']/gi)].some(m=>m[1]===fragment);
   }catch{return false;}
  };
  for(const issue of C17({links:internal,resolveLink}))failures.push({page,...issue});
 }
 return {failures,external:[...external].sort()};
}
