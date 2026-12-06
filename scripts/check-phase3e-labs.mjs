import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync,cpSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import {simulate} from './sim/model.mjs';
import {arpResolve,flowSequence} from './sim/tier-a.mjs';
import {capture,readCapture} from './sim/pcap.mjs';
import {deriveConfigLines,blastRadius} from './sim/artifacts.mjs';
import {validateSnapshot} from './sim/schema.mjs';
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const t=json('data/topology/v01.json'), b=json('data/topology/v01.artifacts.json');
const c={};runInNewContext(readFileSync('data/week-01-labs.js','utf8'),c);const d=JSON.parse(JSON.stringify(c.academyWeek01Labs));
const u={};runInNewContext(readFileSync('data/into-week-01.js','utf8'),u);
assert.deepEqual(Object.keys(d.labs).sort(),Object.keys(u.academyIntoWeek01).filter(x=>x.startsWith('w01-')).sort());
assert.deepEqual(validateSnapshot(t),[]);
assert.deepEqual(d.topology,t);
assert.deepEqual(t.configLines,deriveConfigLines(t));
const portName=p=>p.id.replace(/^Gi/,'GigabitEthernet');
const sw=t.devices.find(d=>d.id==='S1'), rt=t.devices.find(d=>d.id==='R1');
const switchLines=['enable','configure terminal',...t.vlans.flatMap(v=>['vlan '+v.id,'exit']),...sw.interfaces.flatMap(p=>['interface '+portName(p),'switchport mode access','switchport access vlan '+p.vlan,'no shutdown','exit'])];switchLines[switchLines.length-1]='end';
const mask=p=>Array.from({length:4},(_,i)=>Math.max(0,Math.min(8,p-i*8))).map(n=>n===0?0:256-2**(8-n)).join('.');
const routerLines=['enable','configure terminal','ip routing',...rt.interfaces.flatMap(p=>['interface '+portName(p),'no switchport','ip address '+p.ip+' '+mask(p.prefix),'no shutdown','exit'])];routerLines[routerLines.length-1]='end';
assert.deepEqual(d.config,{S1:switchLines,R1:routerLines});
const get=id=>b.scenarios.find(s=>s.id===id).scenario;
for(const s of b.scenarios){const o=simulate(t,s.scenario);assert.deepEqual(s.output,o);assert.deepEqual(d.scenarios[s.id],o);assert.equal(o.status,s.scenario.expectedStatus??'DELIVERED');}
for(const l of Object.values(d.labs)){assert(d.scenarios[l[1]]&&d.scenarios[l[2]]&&d.captures[l[3]]);assert.equal(d.scenarios[l[1]].status,'DELIVERED');assert.equal(d.scenarios[l[2]].status,'BLACKHOLE');}
const arp=arpResolve(t,get('normal'));
assert.deepEqual(d.arp.normal,arp);assert.deepEqual(d.arp.failure,arpResolve(t,get('middleDown')));
const echo={steps:[{icmpType:8,identifier:4097,sequence:1,result:simulate(t,get('normal'))},{icmpType:0,identifier:4097,sequence:1,result:simulate(t,get('reverse'))}]};
const cold={steps:[{result:arp.request},{result:arp.reply},...echo.steps]};
const tcp=flowSequence(t,get('tcp'));
const inputs={left:[cold,'pc-s1'],right:[echo,'r1-server'],broken:[{steps:[{icmpType:8,identifier:4097,sequence:1,result:simulate(t,get('rightDown'))}]},'pc-s1'],tcp:[tcp,'pc-s1']};
for(const [id,[seq,link]] of Object.entries(inputs)){const bytes=capture(seq,link);assert.deepEqual(bytes,capture(seq,link));assert.deepEqual(bytes,Buffer.from(d.captures[id].base64,'base64'));assert.deepEqual(readCapture(bytes),d.captures[id].rows);}
assert.deepEqual(d.spof,blastRadius(t,b.protectedScenarioIds.map(id=>({id,scenario:get(id)}))));
assert.deepEqual(json('data/topology/spof.json').versions.v01,d.spof);
assert.deepEqual(json('claims.json').claims,b.claims);
assert(b.claims.every(x=>x.status==='UNVERIFIED'));
console.log('Phase 3e author checks: 12 lab IDs, v01 schema, 8 model cases, 4 reproducible PCAPs, SPOF, pending claims. Not independent verification.');
// Package the existing page and static resources, not a separate learner UI.
// Prevent any actual Notion save in the offline preview.
if(process.argv.includes('--preview')){
 const dest=resolve('phase3e-preview');mkdirSync(dest,{recursive:true});
 for(const p of ['css','js','data','labs','visualizations','assets'])if(existsSync(p))cpSync(p,resolve(dest,p),{recursive:true});
 const original=readFileSync('index.html','utf8');
 const html=original.replace(/<meta name="academy-notion-worker"[^>]*>/,'').replace('<body>','<body><aside role="status" style="padding:8px;background:#fff4d4;color:#222;text-align:center;font-size:14px">Week 01 · Phase 3e 미리보기 — 3d/3f 독립 검증 대기 · Notion 전송 비활성화</aside>');
 writeFileSync(resolve(dest,'index.html'),html);
 for(const [id,c] of Object.entries(d.captures))writeFileSync(resolve(dest,'labs',c.filename),Buffer.from(c.base64,'base64'));
 writeFileSync(resolve(dest,'README.txt'),'Phase 3e Week 01 preview only. Extract the ZIP and open index.html. For best compatibility, run python -m http.server 8000 in this directory and open http://localhost:8000/#lesson=w01-d01&session=am. Notion save is disabled. Phase 3d/3f not approved.\n');
}
