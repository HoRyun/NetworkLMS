// Presence and Git blob identity, not proof that an author actually read/applied the source.
import {readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
const spec={
 into:{repository:'jha0313/skills_repo',commit:'1ca1b0dc8405d5e0b458c72ad91582b143cd67fc',required:['SKILL.md','formats/concept.md','outputs/quiz.md','outputs/shorts.md']},
 visualize:{repository:'careerhackeralex/visualize',commit:'301077038e988088f720e8f6452c8c8e8cbea6f1',required:['SKILL.md','references/skeleton.md']}
};
export function blobHash(bytes){return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');}
export function auditSkills(root){
 const result={};
 for(const [name,s] of Object.entries(spec)){
  const dir=resolve(root,'.agents/skills',name),errors=[];let count=0;
  try{
   const u=JSON.parse(readFileSync(resolve(dir,'UPSTREAM.json'),'utf8'));
   if(u.repository!==s.repository||u.commit!==s.commit)errors.push('SKILL_PIN_MISMATCH');
   if(!u.files||typeof u.files!=='object'||Array.isArray(u.files))throw Error('Invalid file ledger');
   if(s.required.some(p=>!Object.hasOwn(u.files,p)))errors.push('SKILL_REQUIRED_MISSING');
   for(const [path,sha] of Object.entries(u.files).sort(([a],[b])=>a.localeCompare(b))){
    const full=resolve(dir,path);
    if(!full.startsWith(dir+sep)||!/^[a-f0-9]{40}$/.test(sha)){errors.push('SKILL_PATH_OR_HASH_INVALID:'+path);continue;}
    try{if(blobHash(readFileSync(full))!==sha)errors.push('SKILL_BLOB_MISMATCH:'+path);else count++;}catch{errors.push('SKILL_FILE_MISSING:'+path);}
   }
  }catch{errors.push('SKILL_LEDGER_INVALID');}
  result[name]={commit:s.commit,verifiedFiles:count,errors};
 }
 return result;
}
export function verifySkillRecord(root,name,record){
 const s=spec[name];if(!s)return ['SKILL_UNKNOWN'];
 const a=auditSkills(root)[name],errors=[...a.errors];
 if(record?.commit!==s.commit||!Array.isArray(record.files)||!s.required.every(p=>record.files.includes(p)))return [...errors,'SKILL_RECORD_MISSING'];
 const u=JSON.parse(readFileSync(resolve(root,'.agents/skills',name,'UPSTREAM.json'),'utf8'));
 for(const p of record.files)if(!Object.hasOwn(u.files,p)||record.hashes?.[p]!==u.files[p])errors.push('SKILL_RECORD_HASH_MISMATCH:'+p);
 return [...new Set(errors)];
}
