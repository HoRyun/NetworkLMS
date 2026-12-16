import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {validateData} from './data-schema-runtime.mjs';
const modules=['week-01','week-01-commute','into-week-01','week-01-english','certification','evidence','architecture'];
const fresh=()=>{const w={};for(const name of modules)runInNewContext(readFileSync(new URL('../../data/'+name+'.js',import.meta.url),'utf8'),{window:w,globalThis:w});return w;};
test('seven real modules: deep shape and semantic cross-reference contracts',()=>assert.deepEqual(validateData(fresh()),[]));
test('reject nested question key, unknown concept field, English case type and missing evidence reference',()=>{
 const a=fresh();a.academyWeek.lessons[0][8][0][4]=99;assert(validateData(a).some(x=>x.includes('/key')));
 const b=fresh();b.academyIntoWeek01['w01-d01/am'].typo='x';assert(validateData(b).some(x=>x.includes('additionalProperties typo')));
 const c=fresh();c.academyEnglish.english.cases[0].answer=7;assert(validateData(c).some(x=>x.includes('/answer')));
 const d=fresh();d.academyEvidence.lessonSources.network['w01-d01'][0]='unknown-source';assert(validateData(d).some(x=>x.includes('/source/unknown-source')));
});
test('reject nested wrong notes, duplicate IDs, missing certification questions, architecture tuple',()=>{
 const a=fresh();a.academyCommute.sessions['w01-d01'].am.notes[0]=['one'];assert(validateData(a).some(x=>x.includes('/notes/0')));
 const b=fresh();b.academyWeek.lessons[1][0]=b.academyWeek.lessons[0][0];assert(validateData(b).includes('academyWeek/duplicate lesson'));
 const c=fresh();delete c.academyCertification.sessions[0].questions;assert(validateData(c).some(x=>x.includes('required questions')));
 const d=fresh();d.academyArchitectureData.modules[0][2]='40';assert(validateData(d).some(x=>x.includes('/modules/0/2')));
});
