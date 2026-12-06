import test from 'node:test';
import assert from 'node:assert/strict';
import {compareAssets} from './assets.mjs';
import {C15} from './check-contract.mjs';
const old='<script src="js/a.js?v=1"></script>',read=()=>Buffer.from('old'),changed=()=>Buffer.from('new');
const shortSource='← 이전 다음 → keydown ArrowLeft ArrowRight';
test('changed asset with unchanged version fails; bump passes; unchanged asset allowed',()=>{
 const a=compareAssets(old,old,read,changed);assert(C15({shortSource,assets:a}).some(x=>x.code==='ASSET_VERSION'));
 const b=compareAssets(old,old.replace('v=1','v=2'),read,changed);assert.deepEqual(C15({shortSource,assets:b}),[]);
 assert.deepEqual(C15({shortSource,assets:compareAssets(old,old,read,read)}),[]);
});
