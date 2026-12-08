import {simulate,prefixMatch} from './model.mjs';
// Pure algorithms, no packet-exchange engine, sockets or simulated timers.
const interfaces=t=>t.devices.flatMap(d=>d.interfaces.flatMap(p=>p.subinterfaces?[...p.subinterfaces.map(q=>({...q,key:d.id+'/'+q.id}))]:[{...p,key:d.id+'/'+p.id}]));
export function arpResolve(t,s){
 const ports=interfaces(t),src=ports.find(p=>p.key===s.source);
 if(!src?.ip)throw Error('Missing source IP');
 const targetIP=prefixMatch(s.dstIP,src.ip+'/'+src.prefix)?s.dstIP:src.gateway;
 if(!targetIP||!prefixMatch(targetIP,src.ip+'/'+src.prefix))return {status:'UNRESOLVED',targetIP:targetIP??null,request:null,reply:null,mac:null};
 const common={downLinks:s.downLinks??[],downDevices:s.downDevices??[],arpOnly:true};
 const request=simulate(t,{...common,source:s.source,dstIP:targetIP,dstMAC:'ff:ff:ff:ff:ff:ff'});
 const target=ports.find(p=>p.ip===targetIP);
 if(!target||request.status!=='DELIVERED')return {status:'UNRESOLVED',targetIP,request,reply:null,mac:null};
 const reply=simulate(t,{...common,source:target.key,dstIP:src.ip,dstMAC:src.mac,macTable:request.macTable});
 return {status:reply.status==='DELIVERED'?'RESOLVED':'UNRESOLVED',targetIP,request,reply,mac:reply.status==='DELIVERED'?target.mac:null};
}
export function flowSequence(t,s){
 const dst=interfaces(t).find(p=>p.ip===s.dstIP),src=interfaces(t).find(p=>p.key===s.source);
 if(!dst||!src?.ip)throw Error('Unknown flow endpoints');
 const first={...s};
 const reverse={...s,source:dst.key,dstIP:src.ip,srcPort:s.dstPort,dstPort:s.srcPort};delete reverse.dstMAC;
 if(s.protocol==='TCP'){
  const sequence=[['SYN',first,1000,0],['SYN-ACK',reverse,2000,1001],['ACK',first,1001,2001]],steps=[];let table=s.macTable??[];
  for(const [flag,flow,seq,ack] of sequence){const result=simulate(t,{...flow,macTable:table});steps.push({flag,seq,ack,result});table=result.macTable;if(result.status!=='DELIVERED')break;}
  return {status:steps.length===3&&steps.every(x=>x.result.status==='DELIVERED')?'ESTABLISHED':'FAILED',steps};
 }
 if(s.protocol==='UDP')return {status:'DATAGRAM',steps:[{flag:null,seq:null,ack:null,result:simulate(t,first)}]};
 throw Error('Unsupported flow sequence');
}
