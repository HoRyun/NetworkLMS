import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const version=(cmd,args)=>{const r=spawnSync(cmd,args,{encoding:'utf8'});return r.status===0?(r.stdout||r.stderr).trim().split('\n')[0]:'NOT RUN (unavailable)';};
let browser='NOT RUN (unavailable)',playwright='NOT RUN (unavailable)';
try{const {chromium}=await import('playwright');const b=await chromium.launch({headless:true});browser=b.version();await b.close();}catch{}
playwright=version('node',['-p',"require('playwright/package.json').version"]);
const report={node:process.version,python:version('python3',['--version']),browser,playwright,htmlToImage:version('node',['-p',"require('html-to-image/package.json').version"]),ajv:version('node',['-p',"require('ajv/package.json').version"]),tshark:version('tshark',['--version'])};
writeFileSync('reports/phase1-env-ci.json',JSON.stringify(report,null,2)+'\n');console.log('ENV '+JSON.stringify(report));

const expected={node:'v22.16.0',python:'Python 3.13.5',browser:'141.0.7390.37',playwright:'1.56.1',htmlToImage:'1.11.11',ajv:'8.17.1'};
const wrong=Object.keys(expected).filter(k=>report[k]!==expected[k]);
if(wrong.length){console.error('ENV_MISMATCH '+JSON.stringify(wrong));process.exitCode=1;}
