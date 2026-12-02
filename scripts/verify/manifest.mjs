import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root='scripts/verify', manifest=JSON.parse(readFileSync(root+'/.manifest.json','utf8'));
function walk(p){return readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):e.isFile()?[p+'/'+e.name]:[p+'/'+e.name]);}
const paths=[...walk(root).filter(x=>x!==root+'/.manifest.json'),...walk('scripts/sim'),...walk('reports/baseline'),'.github/workflows/strict-grading.yml','docs/VERIFIER.md','.github/CODEOWNERS'].sort();
const actual={};
for(const p of paths){const b=readFileSync(p);actual[p]=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
const missing=Object.keys(manifest.files).filter(p=>!(p in actual)),changed=paths.filter(p=>manifest.files[p]!==actual[p]);
if(missing.length||changed.length){console.error(JSON.stringify({missing,changed}));process.exitCode=1;}else console.log('Manifest verified: '+paths.length+' git-blob SHA-1 hashes');
