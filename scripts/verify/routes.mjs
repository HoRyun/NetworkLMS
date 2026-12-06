// Route contract for the frozen learner UI. No fallback-to-home credit for unknown IDs.
// An omitted weekday session is an intentional AM alias in academy.js.
// dashboard.js explicitly supports the evidence view and vocabulary alias.
export function routeInventory(base,other){
 return {lessons:base.tracks.network.lessons.map(x=>x.id),certification:base.tracks.certification.lessons.map(x=>x.id.split('/').at(-1)),architecture:other.architecture.map(x=>x.id)};
}
export function resolveRoute(hash,inventory){
 const p=new URLSearchParams(hash.startsWith('#')?hash.slice(1):hash);
 const duplicate=[...p.keys()].some(k=>p.getAll(k).length!==1);
 if(duplicate||p.has('lesson')&&p.has('view'))return null;
 if(p.has('lesson')){
  const id=p.get('lesson'),slot=p.get('session');
  if(!id||slot!==null&&!['am','pm'].includes(slot))return null;
  if(slot!==null)return inventory.lessons.includes(id+'/'+slot)?{kind:'lesson',id:id+'/'+slot}:null;
  if(inventory.lessons.includes(id+'/am'))return {kind:'lesson',id:id+'/am'};
  return inventory.lessons.includes(id+'/')||inventory.lessons.includes(id)?{kind:'lesson',id:id+'/'}:null;
 }
 if(!p.has('view'))return null;
 const raw=p.get('view'),view=raw==='vocabulary'?'english':raw,track=p.get('track')??'network',unit=p.get('unit');
 if(!['home','topics','english','review','evidence'].includes(view)||!['network','certification','architecture'].includes(track))return null;
 if(unit!==null&&(view!=='topics'||track==='network'||!inventory[track].includes(unit)))return null;
 const part=p.get('part');if(part!==null&&(view!=='english'||!['words','passages'].includes(part)))return null;
 return {kind:'view',view,track,unit};
}
