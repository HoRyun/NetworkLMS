'use strict';
// Existing mastery tab extension. No real device execution, automatic grading, storage, or network calls.
(function(){
 const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 const button=(label,fn)=>{const e=make('button',label);e.type='button';e.onclick=fn;return e;};
 const macMeaning='MAC (Media Access Control, 매체 접근 제어)';
 const ipMeaning='IPv4 (Internet Protocol version 4, 인터넷 프로토콜 버전 4)';
 const note=(title,text)=>{const e=make('div');e.className='mastery-note';e.append(make('h4',title),make('p',text));return e;};
 const safeTable=(headers,rows)=>{const table=make('table');const head=make('thead'),tr=make('tr');headers.forEach(h=>{const th=make('th',h);th.scope='col';tr.append(th)});head.append(tr);const body=make('tbody');rows.forEach(row=>{const tr=make('tr');row.forEach(v=>tr.append(make('td',v==null?'—':String(v))));body.append(tr)});table.append(head,body);return table;};
 const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 function packetDetails(c){
   const bytes=from64(c.base64),v=new DataView(bytes.buffer);let pos=24;
   return c.rows.map(row=>{const n=v.getUint32(pos+8,true),off=pos+16+(row.vlanTag===null?14:18);const item={...row};
     if(row.protocol==='ICMP'){const tr=off+(bytes[off]&15)*4;item.code=bytes[tr+1];item.identifier=v.getUint16(tr+4);item.sequence=v.getUint16(tr+6);}
     pos+=16+n;return item;});
 }
 function mount(root,key,concept){
   const data=globalThis.academyWeek01Labs,lab=data?.labs[key];if(!lab)return false;
   const [title,normal,fault,preferred,task,answer,command,sourceNote]=lab;
   root.replaceChildren();root.classList.add('phase3e-lab');
   root.append(make('h4',title),make('p','v01 · 미검증 미리보기 · 합성 데이터 / 실습용 예상값. 실제 장비 출력이나 학습 점수가 아닙니다.'));
   const tabs=make('div');tabs.className='mastery-subtabs';const area=make('div');const names=['실습 목표','정상 / 장애','패킷 캡처','설정 / 확인','결과 정리'];
   let selected=normal,cap=preferred;const controls=names.map((n,i)=>button(n,()=>show(i)));
   function show(i){
     area.replaceChildren();controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     if(i===0){area.append(note('목표',task),note('가상 구성','PC 192.0.2.10/24 → S1 (L2, 데이터 링크 계층) → R1 (L3, 네트워크 계층) → SERVER 198.51.100.20/24. 두 링크의 게이트웨이는 R1의 192.0.2.1 및 198.51.100.1.'),note('조건','주소 변환 없음. 기본 모델은 다음 홉 주소를 알고 있다고 가정합니다. ARP (Address Resolution Protocol, 주소 결정 프로토콜) 교환은 별도 합성 캡처입니다.'),note('실습 순서','먼저 답을 예상 → 정상/장애 모델 비교 → 패킷 필드 확인 → 격리 환경에서 명령 실행 → 결과 정리.'));}
     if(i===1){
       const selector=make('div');selector.className='mastery-subtabs';
       const values=[[normal,'정상'],[fault,'장애'],['local','게이트웨이 자체'],['reverse','반환 방향']].filter((x,j,a)=>a.findIndex(y=>y[0]===x[0])===j);
       const detail=make('div');detail.setAttribute('aria-live','polite');
       const bs=values.map(([id,label])=>button(label,()=>draw(id)));
       function draw(id){selected=id;detail.replaceChildren();bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(values[j][0]===id)));const result=data.scenarios[id];
         const faultText={leftDown:'PC–S1 링크 단절',middleDown:'S1–R1 링크 단절',rightDown:'R1–SERVER 링크 단절',ttl1:'TTL=1 (Time To Live, 패킷 생존 한도)'}[id]||'링크 정상';
         detail.append(note('주입 조건',faultText),note('모델 결과',result.status==='DELIVERED'?'DELIVERED · 목적지 도달':'BLACKHOLE · 모델에서 목적지 미도달'),note('도달 경로',result.deliveries.map(d=>d.hops.join(' → ')).join(' / ')||'도달 경로 없음'));
         if(result.events.length){detail.append(make('h4','링크별 관측 필드'),safeTable(['관측 링크','주소 / TTL'],result.events.map(e=>[e.link,ipMeaning+' '+e.srcIP+' → '+e.dstIP+'\n'+macMeaning+' '+e.srcMAC+' → '+e.dstMAC+'\nTTL '+e.ttl])));}
         if(result.drops.length)detail.append(note('모델 중단 지점',result.drops.map(d=>d.reason+' · '+d.hops.join(' → ')).join(' / ')));
         if(key==='w01-d03/pm')detail.append(make('h4','모델 MAC 학습 표'),safeTable(['VLAN (가상 근거리 통신망)','MAC','포트'],result.macTable.map(m=>[m.vlan,m.mac,m.port])));
         if(key==='w01-d01/pm')detail.append(note('별도 ARP 교환',id==='middleDown'?'S1–R1 링크 단절로 요청이 대상에 도달하지 않음 · '+data.arp.failure.status:id===normal?'다음 홉 '+data.arp.normal.targetIP+' → '+data.arp.normal.mac+' · '+data.arp.normal.status:'이 조건의 ARP 교환은 별도 생성하지 않았습니다.'));
       }
       selector.append(...bs);area.append(selector,detail);draw(values.some(x=>x[0]===selected)?selected:normal);
     }
     if(i===2){
       const choose=make('div');choose.className='mastery-subtabs';const body=make('div');const keys=[['left','왼쪽 ARP + Echo'],['right','오른쪽 Echo'],['broken','장애 요청'],['tcp','TCP 연결']];const bs=keys.map(([id,label])=>button(label,()=>drawCap(id)));
       function drawCap(id){cap=id;const c=data.captures[id];body.replaceChildren();bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(keys[j][0]===id)));body.append(note('관측 링크',c.link+' · '+c.rows.length+'개 합성 프레임. 시간은 합성값이며 실제 지연시간이 아닙니다.'));
         const link=make('button','PCAP 다운로드');link.type='button';link.onclick=()=>{const url=URL.createObjectURL(new Blob([from64(c.base64)],{type:'application/vnd.tcpdump.pcap'}));const a=make('a');a.href=url;a.download=c.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};body.append(link);
         const rows=packetDetails(c), filters=make('div');filters.className='mastery-subtabs';const list=make('div');const f=[['전체',()=>true],['icmp',r=>r.protocol==='ICMP'],['icmp.type == 8',r=>r.protocol==='ICMP'&&r.icmpType===8]];
         const fs=f.map(([name,test],j)=>button(name,()=>drawFilter(j,test)));
         function drawFilter(j,test){fs.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));list.replaceChildren();const visible=rows.map((r,k)=>({...r,num:k+1})).filter(test);list.append(make('p',visible.length+' / '+rows.length+'개 표시 · 필터는 원본을 변경하지 않습니다.'),safeTable(['번호 / 유형','필드'],visible.map(r=>[r.num+' · '+r.protocol,r.protocol==='ARP'?'EtherType 0x0806 · opcode '+r.opcode+'\n대상 IPv4 '+r.dstIP:'EtherType 0x0800 · Protocol '+({ICMP:1,TCP:6,UDP:17}[r.protocol])+'\n'+r.srcIP+' → '+r.dstIP+'\nTTL '+r.ttl+(r.protocol==='ICMP'?' · Type '+r.icmpType+' · Code '+r.code+' · ID '+r.identifier+' · Seq '+r.sequence:' · flags '+({2:'SYN',18:'SYN-ACK',16:'ACK'}[r.flags]||r.flags)+' · '+r.srcPort+' → '+r.dstPort)+'\nMAC '+r.srcMAC+' → '+r.dstMAC])));}
         filters.append(...fs);body.append(make('p','PCAP (Packet Capture, 패킷 캡처 파일). ICMP (Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜), TCP (Transmission Control Protocol, 전송 제어 프로토콜). 표시 필터 모의 체험:'),filters,list);drawFilter(0,f[0][1]);
       }
       choose.append(...bs);area.append(choose,body);drawCap(cap);
     }
     if(i===3){
       area.append(note('Cisco IOS XE 17.12.x · Catalyst 9300','격리 실습 전용 구성 예시입니다. IOS (Internetwork Operating System, 시스코 네트워크 운영체제). 운영 장비에 적용하지 마세요. 실제 인터페이스 이름과 기능 지원은 장비에서 확인해야 합니다.'),note('검증 명령',command),note('호스트 설정','PC 192.0.2.10/24 · 기본 게이트웨이 192.0.2.1 / SERVER 198.51.100.20/24 · 기본 게이트웨이 198.51.100.1'));
       const steps=make('div');steps.className='mastery-subtabs';const cfg=make('div');const bs=['S1','R1'].map(id=>button(id+' 설정 예시',()=>draw(id)));
       function draw(id){bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(['S1','R1'][j]===id)));cfg.replaceChildren();const pre=make('pre',data.config[id].join('\n'));pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';cfg.append(pre);}
       steps.append(...bs);area.append(steps,cfg);draw('R1');
       const refs=make('details');refs.className='mastery-references';refs.append(make('summary','공식 출처 · 기술 독립 검증 대기'),make('p',sourceNote));const ul=make('ul');const links=new Set([...(concept?.sources||[]),'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/vlan/b_1712_vlan_9300_cg/configuring_vlans.html','https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html']);for(const url of links){const l=make('a',url.includes('cisco.com')?'Cisco · '+url.split('/').at(-1).replace('.html','').replaceAll('_',' '):url.includes('wireshark')?'Wireshark · '+url.split('/').at(-1):url.split('/').at(-1).toUpperCase());l.href=url;l.target='_blank';l.rel='noopener noreferrer';const li=make('li');li.append(l);ul.append(li)}refs.append(ul);area.append(refs);
     }
     if(i===4){area.append(note('직접 판단',task));const label=make('label','내 실습 기록 (이 화면에서만 사용, 저장·전송 안 됨)');const input=make('textarea');input.rows=4;input.style.width='100%';input.style.boxSizing='border-box';input.placeholder='관측 위치 / 예상값 / 실제값 / 원인 가설 / 복구 후 재확인';label.append(input);const reveal=button('모범 답안 확인',()=>{solution.hidden=!solution.hidden;reveal.setAttribute('aria-expanded',String(!solution.hidden));});reveal.setAttribute('aria-expanded','false');const solution=note('모범 답안 · 자체 확인용',answer);solution.hidden=true;area.append(label,reveal,solution,note('실무 기록','실제 장비에서 확인한 값만 실제값으로 기록하고 모델 출력은 예상값으로 표시하세요. 이 탭은 기존 퀴즈 점수나 Notion 저장과 연결되지 않습니다.'));}
   }
   tabs.append(...controls);root.append(tabs,area);show(0);return true;
 }
 globalThis.academyLabUI={mount,packetDetails};
})();
