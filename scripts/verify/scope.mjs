import {spawnSync} from 'node:child_process';
const [base,head]=process.argv.slice(2);
if(!/^[a-f0-9]{40}$/.test(base||'')||!/^[a-f0-9]{40}$/.test(head||''))throw Error('Missing immutable base/head');
const r=spawnSync('git',['diff','--name-only','--no-renames','-z',base,head],{encoding:'utf8'});if(r.status!==0)throw Error('git diff failed');
const files=r.stdout.split('\0').filter(Boolean);
const harness=files.filter(x=>/^(scripts\/(?:verify|sim)\/|reports\/baseline\/|\.github\/workflows\/strict-grading\.yml$|\.github\/CODEOWNERS$|docs\/VERIFIER\.md$)/.test(x));
// Fail closed for changes outside the harness/report/documentation boundary.
const content=files.filter(x=>!harness.includes(x)&&!(/^(reports\/phase1-[^/]+\.(?:md|json)$|PROGRESS\.md$|docs\/(?:AUDIT|OPERATIONS)\.md$)/.test(x)));
console.log(JSON.stringify({harness:harness.length,content:content.length}));
if(harness.length&&content.length)throw Error('Mixed harness and content PR prohibited');
