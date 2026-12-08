'use strict';
(() => {
  const concepts=()=>globalThis.academyIntoWeek01||{};
  const entries=track=>Object.entries(concepts()).filter(([id])=>(track==='certification')===id.startsWith('cert/'));
  const courseScope=track=>track+':concepts';
  const questionScope=track=>courseScope(track)+':questions';
  
  function words(track){
    const out=[],put=(front,back,category,full='',example='',detail='')=>{if(front&&back)out.push({id:'word:'+front.trim().toLowerCase(),front,back,category,full,example,detail});};
    if(track==='network'){
      const data=window.academyEnglish;
      for(const [term,full,meaning] of data.vocabulary.core)put(term,meaning,'약어와 풀네임',full,window.academyCommute?.terms?.[term]?.[1]||window.academyWeek?.terms?.[term]?.[1]||'');
      for(const [term,meaning] of data.vocabulary.phrases)put(term,meaning,'네트워크 표현');
      for(const [group,meanings] of data.vocabulary.general){const terms=group.split(',').map(s=>s.trim()),parts=meanings.split(' / ').map(s=>s.trim());if(terms.length===parts.length){terms.forEach((t,i)=>put(t,parts[i],'일반 영어'));}else put(group,meanings,'일반 영어');}
      for(const [term,meaning,example] of data.english.verbs)put(term,meaning,'시험 지시 동사','',example);
      for(const [term,meaning] of data.english.clues)put(term,meaning,'시험 조건 표현');
    }else for(const [term,meaning,example] of window.academyCertification.terms)put(term,meaning,'실기 용어','',example);
    for(const [,c] of entries(track))for(const [term,meaning,example] of c.terms)put(term,meaning,'회차 핵심 단어','',example);
    if(track==='network'){put('RFC','인터넷 기술 명세·운영 지침을 공개하는 문서 시리즈','약어와 풀네임','Request for Comments','Read the relevant RFC.');put('§','문서의 절을 나타내는 기호','네트워크 표현','Section sign','§1.1.3 means section 1.1.3.');}
    // Relevant Week 01 excerpts from supplied DR vocabulary; do not import unrelated DR terms or counters.
    if(track==='network')for(const row of [["ARP","주소 결정 프로토콜","약어와 풀네임","Address Resolution Protocol","Check the ARP entry for the gateway.","같은 링크에서 목적지 또는 다음 홉 IP에 대응하는 MAC 주소를 알아내는 프로토콜."],["MAC","매체 접근 제어","약어와 풀네임","Media Access Control","Check the MAC address table.","이더넷에서 인터페이스를 식별하는 MAC 주소에 사용되는 용어."],["Default Gateway","기본 게이트웨이","네트워크 표현","","Verify the NAS default gateway.","목적지가 로컬 서브넷 밖에 있을 때 패킷을 보내는 기본 L3 다음 홉."],["Next Hop","다음 홉","네트워크 표현","","The next hop points to the firewall.","패킷이 목적지로 가는 과정에서 다음으로 전달할 라우터의 주소 또는 인접 지점."],["MAC Address Table","MAC 주소 테이블","네트워크 표현","","The MAC address table shows the learned port.","스위치가 학습한 VLAN·MAC·포트의 대응 관계를 저장한 정보."],["MAC Learning","MAC 주소 학습","네트워크 표현","","The switch learns the source MAC address.","스위치가 수신 프레임의 출발지 MAC과 포트·VLAN 관계를 학습하는 동작."],["Unknown Unicast Flooding","미학습 유니캐스트 플러딩","네트워크 표현","","Unknown unicast flooding occurs within the VLAN.","목적지 MAC이 테이블에 없을 때 같은 VLAN 내 적격 출력 포트로 프레임을 보내는 동작."],["Known Unicast Forwarding","학습된 유니캐스트 전달","네트워크 표현","","The frame is forwarded to the learned port.","목적지 MAC과 연결 포트를 알 때 해당 포트로 프레임을 보내는 동작."],["Routing Table","라우팅 테이블","네트워크 표현","","Inspect the routing table.","목적지 네트워크에 대한 경로와 다음 홉 등을 담은 정보."],["Interface","인터페이스","네트워크 표현","","Verify the interface status.","장비에서 통신이 이뤄지는 물리 또는 논리 연결 지점."],["Link Up","링크 연결 정상","네트워크 표현","","The interface is up.","물리·논리 인터페이스가 연결된 상태. 상위 서비스 정상까지 보장하진 않음."],["Link Down","링크 끊김","네트워크 표현","","The uplink is down.","인터페이스 연결이 끊기거나 비활성인 상태."]])put(...row);
    // Prefer full names and preserve every useful example rather than discard duplicate terms.
    const merged=new Map();for(const item of out){const k=item.front.toLowerCase();if(!merged.has(k))merged.set(k,item);else{const prior=merged.get(k);if(!prior.full&&item.full)prior.full=item.full;if(!prior.example&&item.example)prior.example=item.example;if(item.detail&&!prior.detail.includes(item.detail))prior.detail=[prior.detail,item.detail].filter(Boolean).join('\n');if(item.back!==prior.back&&!prior.detail.includes(item.back))prior.detail=[prior.detail,item.back].filter(Boolean).join('\n');}}return [...merged.values()];
  }
  // The passage mini-quiz asks for the requested answer type, not a repeated translation.
  // Each distractor is a different, plausible reading of the displayed question.
  const oldIntents=[
    ['전달 포트를 고를 때 사용하는 필드 하나','스위치가 MAC을 학습하는 데 사용하는 필드','서버가 사용하는 TCP 목적지 포트'],
    ['관측한 TCP 연결로 입증되는 범위','웹 로그인까지 성공한 이유','TCP 연결이 실패한 원인'],
    ['입구·출구의 목적지 IPv4와 MAC 비교','라우터의 출발지 TCP 포트만 비교','NAT 적용 전후의 변환 주소 비교'],
    ['IPv4 Protocol 값이 가리키는 내부 프로토콜','EtherType이 가리키는 네트워크 계층만','ICMP Type 값으로 응답 여부 판정'],
    ['첫 프레임을 받을 수 있는 적격 포트','B를 학습한 뒤 사용할 단일 출력 포트','다른 VLAN의 브로드캐스트 전달 범위'],
    ['두 전달 유형을 구별하는 근거 두 가지','스위치가 학습할 출발지 필드 한 가지','목적지 장치의 애플리케이션 상태'],
    ['전송 계층에서 가장 먼저 확인할 연결 시험','DNS의 최종 장애 원인 확정','ICMP 응답을 다시 한 번 확인'],
    ['출발지 MAC 학습만으로 서버 수신을 입증하지 못하는 이유','목적지 MAC의 스위치 포트 학습 원리','서버가 응답했을 때 MAC 학습의 결과'],
    ['주소 방향·타입·식별자·순번의 관측 의미','새 Echo Request를 만드는 설정 방법','TCP 연결의 송수신 포트 비교'],
    ['저장된 캡처에 응답이 있는지 확인하는 절차','새 패킷 수집 필터의 설정 절차','응답이 없다는 원인을 방화벽으로 확정'],
    ['Echo Reply 증거가 아닌 항목 하나','Echo Reply의 증거인 항목 하나','Echo Request의 타입 값 하나'],
    ['다음 반환 구간과 확인할 관측 증거','서버가 요청을 수신했는지 처음부터 검증','서버의 IP 주소를 변경하는 방법']
  ];
  const newIntents={
    'w01-d01/am':['첫 TCP/IPv4 프레임의 Ethernet 목적지 주소','최종 서버의 IPv4 주소만','HTTPS 서버의 TCP 포트'],
    'w01-d01/pm':['ARP로 해석할 다음 홉 IPv4 주소','원격 패킷의 최종 목적지 IP','출발지 호스트의 MAC 주소'],
    'w01-d02/am':['Protocol 17에 대응하는 다음 헤더','EtherType 값의 의미','TCP 또는 UDP의 목적지 포트 번호'],
    'w01-d02/pm':['전달 전후 목적지 IPv4와 TTL 비교','두 링크의 출발지 MAC 비교','NAT 변환 전후의 목적지 주소 비교'],
    'w01-d03/am':['개별 목적지 주소의 전달 유형','스위치가 선택한 출력 포트 수','VLAN별 IP 멀티캐스트 가입 범위'],
    'w01-d03/pm':['미학습 유니캐스트와 브로드캐스트를 구분할 두 근거','출발지 MAC 하나로 학습 여부 확인','TCP 포트를 기준으로 서비스 종류 판별'],
    'w01-d04/am':['경로 존재만으로 방화벽 허용을 증명할 수 있는지와 이유','라우팅 테이블에 일치 경로를 설정하는 절차','서버 수신 포트의 실제 값'],
    'w01-d04/pm':['먼저 수행할 TCP 연결 시험','ICMP Echo 타입을 확인할 방법','HTTPS 인증서의 만료 원인'],
    'w01-d05/am':['응답에서 일치해야 하는 식별자와 순번','Echo Reply에서 뒤바뀌는 IP 주소 두 개','ICMP 요청과 응답의 타입 값 두 개'],
    'w01-d05/pm':['저장된 캡처에서 응답을 확인하는 방법','새 수집에서 요청만 기록하도록 설정하는 방법','방화벽 차단 여부를 확정하는 방법'],
    'w01-d06/':['합성 캡처에서 관측했다고 할 수 없는 항목','합성 캡처에서 읽을 수 있는 타입 값','실제 관측한 식별자의 의미'],
    'w01-review/':['로컬에서 원격으로 바뀔 때 ARP 대상의 변화','로컬에서 원격으로 바뀔 때 TCP 포트의 변화','기본 게이트웨이의 MAC 값 자체'],
    'cert/c':['각 반복이 끝났을 때 s의 값 전체','반복 종료 후 s의 최종값만','반복 본문에 진입하는 횟수만'],
    'cert/java':['매개변수 재대입 뒤 호출자 배열의 첫 원소','메서드 안의 새 배열 첫 원소','메서드의 반환값'],
    'cert/python':['range 결과를 정확한 리스트로 작성','range의 마지막 값 하나만 작성','반복 횟수만 작성'],
    'cert/sql':['두 COUNT 결과와 NULL 처리 차이 비교','WHERE 필터 이후의 행 목록','ORDER BY 적용 후 점수 순서'],
    'cert/reading':['화면에 출력된 값만','함수의 반환값만','호출자 변수에 저장된 값만'],
    'cert/review':['바뀐 종료값으로 사라지는 원소와 이유','원래 range의 원소 개수만','step을 바꾼 경우의 리스트']
  };
  function passages(track){
    const out=[];const put=(id,c,opts,category)=>{if(!opts||!c.question||!c.translation)return;out.push({id,front:c.question,back:c.translation,detail:'질문 의도 · '+c.intent,example:'예시 답안 · '+c.answer,category,quiz:{prompt:c.question+'\n\n이 지문이 요구하는 답의 형태는 무엇인가요?',answer:opts[0],choices:opts,correctIndex:0,explanation:c.intent+'\n해석 · '+c.translation+'\n예시 답안 · '+c.answer}});};
    if(track==='network')window.academyEnglish.english.cases.forEach((c,i)=>put('original:'+c.question,c,oldIntents[i],'기존 CCNA 지문'));
    for(const [id,c] of entries(track))put(id,c.examEnglish,newIntents[id],'회차별 실전 지문');
    return out;
  }
  const scenarios={
    'w01-d01/am':['TCP 기반 HTTPS 요청이 원격 서버 198.51.100.20으로 가며 첫 홉은 192.0.2.1이다. 주소 변환은 없다. 프레임의 목적지 MAC과 IP 패킷의 목적지 IP는?', ['게이트웨이 MAC / 198.51.100.20','서버 MAC / 198.51.100.20','게이트웨이 MAC / 192.0.2.1'],0,['첫 링크의 수신자는 게이트웨이이며 최종 IP는 서버다.','서버가 직접 연결된 다음 홉일 때 서버 MAC을 사용한다.','게이트웨이 자체에 보낼 때에만 이 IP가 최종 목적지가 된다.']],
    'w01-d01/pm':['192.0.2.10/24의 호스트가 원격 서버에 보낸다. 기본 경로는 192.0.2.1이고 게이트웨이 MAC을 이미 캐시에 알고 있다. 무엇이 필요한가?', ['원격 서버 MAC을 ARP로 요청한다','게이트웨이 MAC으로 프레임을 만든다','게이트웨이에 새 ARP 요청을 반드시 보낸다'],1,['ARP는 원격 서버의 MAC을 직접 찾지 않는다.','유효한 다음 홉 캐시를 재사용한다.','유효한 캐시가 없을 때 새 해석이 필요하다.']],
    'w01-d02/am':['EtherType 0x0800, IPv4 Protocol 17인 패킷을 해석한다. 다음에 확인할 헤더와 필드는?', ['TCP 헤더의 목적지 포트','ICMP 헤더의 Type','UDP 헤더의 목적지 포트'],2,['Protocol 6이면 TCP를 해석한다.','Protocol 1이면 ICMP를 해석한다.','17은 UDP를 식별하며 UDP에는 포트 필드가 있다.']],
    'w01-d02/pm':['주소 변환 없는 Ethernet 라우터의 입구에서 TTL 42, 목적지 IP 198.51.100.20을 관측했다. TTL을 1 줄여 정상 전달한다면 출구에서 무엇이 보이는가?', ['TTL 41, 목적지 IP 유지, 새 링크 MAC','TTL 42, 목적지 IP 유지, 새 링크 MAC','TTL 41, 목적지 IP는 게이트웨이로 변경'],0,['라우터는 TTL을 줄이고 출력 링크 헤더를 새로 만든다.','일반 L2 스위치의 전달은 TTL을 줄이지 않는다.','일반 라우팅에서는 최종 IP를 게이트웨이 주소로 바꾸지 않는다.']],
    'w01-d03/am':['같은 VLAN의 B와 C 포트에서 A가 보낸 프레임이 보인다. 목적지 MAC은 B의 개별 주소이고 테이블에는 B가 없다. 설명은?', ['Ethernet 브로드캐스트 주소를 사용했다','미학습 유니캐스트가 적격 포트로 복제됐다','멀티캐스트 그룹 가입 때문에 전달됐다'],1,['브로드캐스트는 브로드캐스트 주소를 사용한다.','주소는 유니캐스트이고 조회 실패로 복제된다.','멀티캐스트에는 그룹 목적지 주소가 필요하다.']],
    'w01-d03/pm':['스위치가 A의 프레임을 포트 1에서, 이후 B의 응답을 포트 2에서 받았다. VLAN이 동일하고 동적 항목이 유효하다. 다음 A→B 프레임은?', ['수신 포트 1로만 보낸다','적격 포트 전체로 복제한다','B가 학습된 포트 2로 보낸다'],2,['포트 1은 A의 학습 위치다.','B의 항목이 없을 때 일반적으로 복제한다.','목적지 B에 대응하는 포트 2를 선택한다.']],
    'w01-d04/am':['스위치의 MAC 테이블과 라우터의 경로는 정상이다. 상태 기반 방화벽을 지나 서버 TCP 연결이 실패한다. 다음 직접 검증은?', ['방화벽 정책·연결 상태와 서버 수신 확인','MAC 학습 성공만으로 서비스 정상 판정','서버 주소가 있다는 이유로 방화벽 허용 판정'],0,['경로와 보안 정책은 별개 판단이다.','MAC 학습은 링크 수신만 입증한다.','경로 존재는 정책 허용을 입증하지 못한다.']],
    'w01-d04/pm':['동일 클라이언트에서 서버 IP ping은 성공하지만 TCP 443 연결은 실패한다. 전송 계층 관측으로 타당한 다음 단계는?', ['ICMP 응답이 있으므로 HTTPS 정상 판정','TCP SYN과 SYN-ACK 및 정책 로그 확인','웹 로그인 성공 여부만 확인'],1,['ICMP 교환 성공은 TCP 연결 성립을 보장하지 않는다.','TCP 연결 수립의 방향과 정책을 비교한다.','로그인은 응용 계층에 속하며 TCP 실패를 먼저 좁힌다.']],
    'w01-d05/am':['같은 주소 쌍에서 요청 두 개가 id 50/seq 9와 id 60/seq 9이다. 응답은 type 0, id 60/seq 9이며 방향은 반대다. 대응 요청은?', ['id 50/seq 9','둘 다 대응한다','id 60/seq 9'],2,['순번은 같지만 식별자가 다르다.','순번만으로는 하나의 응답을 두 요청에 연결할 수 없다.','타입과 방향 및 두 식별 필드가 일치한다.']],
    'w01-d05/pm':['저장된 파일에서 icmp.type == 8만 표시 중이고 응답이 안 보인다. 원본에 응답이 있는지 확인할 첫 방법은?', ['필터를 제거하거나 icmp.type == 0으로 변경','같은 필터에서 캡처를 새로 시작','방화벽 차단으로 확정'],0,['표시 조건만 바꿔 원본 패킷을 확인한다.','새 수집은 기존 파일의 응답 여부를 증명하지 않는다.','표시 필터가 응답을 숨기는 경우를 배제하지 않았다.']],
    'w01-d06/':['격리 실습에서 서버 쪽 요청 수신과 응답 송신은 확인했다. 클라이언트 쪽에서는 응답이 없다. 어떤 관측이 다음 가설을 가장 좁히는가?', ['서버의 요청 수신만 반복 확인','클라이언트 수집 조건과 반환 구간의 동일 응답 비교','캡처 없이 합성 예시를 실제 결과로 기록'],1,['요청 도착은 이미 확인했다.','반환 경로 및 수집 조건을 분리할 수 있다.','합성 결과와 실제 관측은 구분해야 한다.']],
    'w01-review/':['A는 192.0.2.10/24이고 기본 게이트웨이는 .1이다. 목적지를 .20에서 원격 198.51.100.20으로 바꾼다. 각각 첫 ARP 대상은?', ['게이트웨이 .1 / 게이트웨이 .1','목적지 .20 / 원격 서버','목적지 .20 / 게이트웨이 .1'],2,['직접 연결 목적지는 자체가 다음 홉이다.','원격 서버의 MAC을 로컬 ARP로 직접 해석하지 않는다.','경로 선택에 따라 로컬 목적지 또는 게이트웨이가 다음 홉이다.']],
    'cert/c':['C에서 int s=0; for(int i=0;i<6;i+=2){s+=i+1;} 실행 후 s는?', ['9','12','6'],0,['i=0,2,4에서 1,3,5를 더한다.','i가 6일 때 조건이 거짓이라 본문을 실행하지 않는다.','i 자체의 합은 6이지만 본문은 i+1을 더한다.']],
    'cert/java':['Java에서 int[] a={2}; f(a); 를 호출한다. f는 z[0]=7; z=new int[]{9}; z[0]=10;을 순서대로 실행한다. 호출 뒤 a[0]은?', ['2','7','10'],1,['첫 번째 원소 변경은 공유 배열에 반영된다.','재대입 전 공유 배열의 값이 7로 바뀐다.','10은 재대입 후 새 배열의 값이다.']],
    'cert/python':['Python에서 a=[[1],[2]]; b=a[:]; b[0].append(9) 뒤 a는?', ['[[1],[2]]','[[1],[2,9]]','[[1,9],[2]]'],2,['슬라이스는 바깥 리스트만 복사한다.','b[0]은 첫 번째 내부 리스트다.','내부 리스트를 공유하므로 첫 번째 리스트가 바뀐다.']],
    'cert/sql':['score 열이 NULL, 0, 50, 80인 네 행이다. WHERE score >= 0을 거친 COUNT(*)와 COUNT(score)는?', ['3, 3','4, 3','3, 2'],0,['NULL은 UNKNOWN으로 제외되고 0,50,80이 통과한다.','WHERE 조건을 적용하지 않았을 때의 집계다.','0도 NULL이 아닌 값이므로 COUNT(score)에 포함된다.']],
    'cert/reading':['Python에서 def f(x): print(x+1); return x*2 를 정의했다. r=f(3)을 실행한다. 지문이 “Write the exact output”이면 답은?', ['6','4','4와 6'],1,['6은 반환값과 r의 값이다.','print(x+1)에 해당하는 화면 출력은 4다.','반환값은 별도 출력문 없이는 화면에 나타나지 않는다.']],
    'cert/review':['Python에서 list(range(9,2,-3)) 결과는?','[9, 6, 3]|[9, 6, 3, 0]|[9, 6]'.split('|'),0,['9,6,3은 모두 stop 2보다 크다.','0은 종료 경계를 넘어가므로 제외된다.','3은 아직 2보다 크므로 포함된다.']]
  };
  function questions(track,id,slot=''){
    const k=track==='network'?id+'/'+slot:'cert/'+id,c=concepts()[k],items=[];
    const bank=track==='network'?globalThis.academyWeek01Assessment:null, unit=bank?.units[k];
    const extra=q=>q?{explanationKey:q.explanationKey,distractorReasons:q.distractorReasons,misconceptions:q.misconceptions,bloom:q.bloom,kind:q.kind,competency:q.competency,source:q.source,feedback:q.feedback}:{};
    if(track==='network'){const q=window.academyNetworkQuiz.lesson(id,slot,window.academyWeek.lessons,window.academyCommute)?.questions||[];for(const [qid,skill,prompt,options,expected,why] of q)items.push({id:qid,front:prompt,back:options[expected],detail:why,category:'핵심 회상',quiz:{prompt,answer:options[expected],choices:options,correctIndex:expected,explanation:why,...extra(unit?bank.meta[qid]:null)},required:true});}
    else{const unit=window.academyCertification.sessions.find(x=>x.id===id);for(const [i,[raw,answer,why]] of (unit?.questions||[]).entries()){const prompt=id==='sql'?'점수표 (id, score): (1,80), (2,NULL), (3,60), (4,40).\n'+raw:id==='reading'&&i<2?'def f(n):\n    print(n+1)\n    return n*2\nx=f(3)\n\n'+raw:raw;items.push({id:'CERT-W01-'+id.toUpperCase()+'-Q'+(i+1),front:prompt,back:answer,detail:why,category:'핵심 회상',quiz:{prompt,answer,explanation:why},required:true});}}
    const revised=unit?bank.meta[unit.apply]:null;
    const s=revised?[revised.prompt,revised.choices,revised.correctIndex,revised.feedback]:scenarios[k];if(s){const [prompt,choices,correctIndex,feedback]=s;items.push({id:'APPLY-W01-'+k,front:prompt,back:choices[correctIndex],detail:feedback[correctIndex],category:'상황 판단',quiz:{prompt,answer:choices[correctIndex],choices,correctIndex,feedback,explanation:revised?.explanation||feedback[correctIndex],...extra(revised)}});}
    for(const q of window.academyQuality?.reviewItems(track,id,slot)||[]){if(items.some(item=>item.front===q.prompt))continue;items.push({id:k+':'+q.id,front:q.prompt,back:q.answer,detail:q.why,category:'조건 변경 · 적용',quiz:{prompt:q.prompt,answer:q.answer,explanation:q.why,self:true}});}
    if(unit){const [prompt,answer,rubric]=unit.explain;items.push({id:'EXPLAIN-W01-'+k,front:prompt,back:answer,detail:rubric,category:'내 말로 설명',quiz:{prompt,answer,explanation:rubric,self:true}});}
    else if(c)items.push({id:'EXPLAIN-W01-'+k,front:c.title+'의 핵심 동작과 흔한 오해를 예시 하나로 설명하세요.',back:c.summary,detail:c.misconception,example:c.example,category:'내 말로 설명',quiz:{prompt:c.title+'의 핵심 동작과 흔한 오해를 예시 하나로 설명하세요.',answer:c.summary,explanation:c.misconception+'\n'+c.example,self:true}});
    return items;
  }
  function overviewItems(track){return entries(track).map(([key,c])=>{const [id,slot]=key.split('/'),q=track==='network'?questions(track,id,slot):questions(track,slot);return {id:key,front:c.title,href:track==='network'?'#lesson='+encodeURIComponent(id)+(slot?'&session='+encodeURIComponent(slot):''):'#view=topics&track=certification&unit='+encodeURIComponent(slot),questionIds:q.map(x=>x.id),questions:q};});}
  // Reference lesson taxonomy; presentation order only, not the dated curriculum or session IDs.
  const networkGroups=[
    ['01 · 데이터가 출발하는 순간',['w01-d01/am','w01-d02/am','w01-d03/am','w01-d03/pm','w01-d01/pm']],
    ['02 · L2 구간을 설계하는 원리',[]],
    ['03 · 장비 자체의 장애에 대비',[]],
    ['04 · 상위 네트워크로 확장',['w01-d02/pm']],
    ['05 · 보안 경계를 통과',['w01-d04/am']],
    ['06 · 장애에 대비하는 구조',[]],
    ['07 · DR 전체 경로를 한 번에 추적',['w01-d04/pm','w01-d05/am','w01-d05/pm','w01-d06/','w01-review/']]
  ];
  function navigationItems(track){
    const items=overviewItems(track);if(track!=='network')return items;
    const byId=new Map(items.map(t=>[t.id,t])),out=[];
    for(const [group,keys] of networkGroups)for(const key of keys){const t=byId.get(key);if(t){out.push({...t,group});byId.delete(key);}}
    return [...out,...byId.values()];
  }
  window.academyStudyContent={words,passages,questions,overviewItems,navigationItems,courseScope,questionScope};
})();
