import test from 'node:test';
import assert from 'node:assert/strict';
import {cpSync,mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {auditSkills,verifySkillRecord} from './skill-integrity.mjs';
test('actual pinned upstream blobs match all 25 files; altered file is detected',()=>{
 const root=process.cwd(),a=auditSkills(root);assert.deepEqual(a.into.errors,[]);assert.deepEqual(a.visualize.errors,[]);assert.equal(a.into.verifiedFiles,17);assert.equal(a.visualize.verifiedFiles,8);
 const t=mkdtempSync(join(tmpdir(),'skill-integrity-'));try{cpSync('.agents/skills',join(t,'.agents/skills'),{recursive:true});writeFileSync(join(t,'.agents/skills/visualize/SKILL.md'),'altered');assert(auditSkills(t).visualize.errors.includes('SKILL_BLOB_MISMATCH:SKILL.md'));}finally{rmSync(t,{recursive:true,force:true});}
});
test('record with correct-looking commit but fabricated file hash fails',()=>{
 const root=process.cwd(),u=JSON.parse(readFileSync('.agents/skills/visualize/UPSTREAM.json','utf8')),files=['SKILL.md','references/skeleton.md'];
 const hashes=Object.fromEntries(files.map(f=>[f,u.files[f]]));assert.deepEqual(verifySkillRecord(root,'visualize',{commit:u.commit,files,hashes}),[]);
 hashes['SKILL.md']='0'.repeat(40);assert(verifySkillRecord(root,'visualize',{commit:u.commit,files,hashes}).includes('SKILL_RECORD_HASH_MISMATCH:SKILL.md'));
});
