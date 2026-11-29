'use strict';

(() => {
  const evidence = window.academyEvidence;
  const bank = {
    hop: n => [
      ['호스트 192.0.2.' + n + '/24가 198.51.100.20으로 보냅니다. 기본 게이트웨이는 192.0.2.1이며 별도 경로와 NAT(주소 변환)는 없습니다. 첫 프레임의 목적지 MAC은 누구 것인가요?', '192.0.2.1 게이트웨이 인터페이스', '다음 홉은 기본 게이트웨이입니다. 목적지 IPv4 주소는 198.51.100.20으로 유지됩니다.'],
      ['같은 VLAN(가상 근거리 통신망)에 있는 192.0.2.' + n + '/24에서 192.0.2.70/24로 보냅니다. ARP 요청으로 알아낼 주소는?', '192.0.2.70의 MAC 주소', '직접 연결된 서브넷에서 목적지 자체가 다음 홉입니다.'],
      ['기본 게이트웨이를 통해 203.0.113.' + n + '으로 보냅니다. 송신 호스트는 프레임을 만들기 전 ARP로 어느 IP의 MAC을 확인하나요?', '기본 게이트웨이 인터페이스의 IP', 'ARP는 로컬 링크에 존재하는 다음 홉의 IPv4 주소를 링크 계층 주소와 연결합니다.'],
    ],
    layers: n => [
      ['IPv4의 Protocol 필드가 1이고 ICMP Type이 ' + (n % 2 ? 0 : 8) + '입니다. Ethernet → IPv4 → 다음에 해석하는 헤더는 무엇인가요?', 'ICMP', 'IPv4 Protocol 값 1은 ICMP를 뜻합니다. Type은 ICMP 헤더에 있습니다.'],
      ['기본 라우팅만 하는 Ethernet 연결에서 라우터 입구와 출구의 송신 MAC과 최종 목적지 IPv4 주소를 비교하세요.', '송신 MAC은 출구 인터페이스 기준으로 바뀌고 목적지 IPv4 주소는 유지됩니다.', '출구 링크용 프레임을 다시 만들고 IPv4 패킷을 전달합니다. 여기서는 주소 변환이 없습니다.'],
      ['캡처에 IPv4 TTL이 ' + (n + 31) + '로 표시됩니다. TTL은 Ethernet, IPv4, ICMP 중 어느 헤더 필드인가요?', 'IPv4', 'TTL(Time to Live, 생존 시간)은 IPv4 헤더 필드입니다.'],
    ],
    ttl: n => [
      ['IPv4 TTL이 ' + (n + 3) + '인 패킷이 장비 2대를 지납니다. 각 장비가 TTL을 정확히 1씩 줄이면 TTL은?', String(n + 1), '각 전달에서 1씩 감소하므로 2를 뺍니다.'],
      ['라우터가 TTL 1인 일반 IPv4 유니캐스트 데이터그램을 전달하려 합니다. 데이터그램을 그대로 다음 홉으로 보내나요?', '폐기합니다.', 'TTL 감소 결과가 0이므로 데이터그램을 폐기합니다. 일반적으로 ICMP Time Exceeded를 발송합니다.'],
      ['패킷이 Ethernet 스위치를 지나 라우터로 갑니다. 일반 L2 스위치 전달만으로 TTL이 ' + (n + 12) + '에서 감소하나요?', '감소하지 않습니다.', 'TTL 감소는 이 예의 IPv4 라우터에서 일어납니다. L2(Layer 2)는 데이터 링크 계층입니다.'],
    ],
    delivery: n => [
      ['송신자가 239.1.1.' + n + ' 그룹으로 IPv4 패킷을 보냅니다. 전달 유형은?', '멀티캐스트', '239로 시작하는 이 주소는 IPv4 멀티캐스트 주소 범위에 속합니다.'],
      ['한 장치가 255.255.255.255를 목적지로 IPv4 패킷을 보냅니다. 유형과 전달 범위를 말해보세요.', '제한 브로드캐스트 · 로컬 링크', '라우터가 이 목적지의 패킷을 다른 네트워크로 전달하지 않습니다.'],
      ['스위치가 아직 목적지 MAC을 학습하지 못해 동일한 프레임을 여러 출력 포트로 전달했습니다. 목적지 MAC이 개별 주소이면 원래 전달 유형은?', '유니캐스트', '목적지 주소 유형과 스위치가 어떤 포트로 전달했는지는 서로 다른 관찰입니다.'],
    ],
    device: n => [
      ['192.0.2.' + n + '에서 게이트웨이까지 요청은 보입니다. 라우터가 다음에 어떤 인터페이스로 전달할지 확인하려면 무엇부터 보나요?', '목적지 IPv4에 대한 라우팅 테이블 조회', '라우터는 패킷의 목적지 주소를 사용해 다음 홉과 출구를 결정합니다.'],
      ['클라이언트에서 요청은 잡혔는데 응답이 없습니다. 이 캡처 한 곳으로 방화벽 차단을 확정할 수 있나요?', '근거가 부족합니다.', '방화벽 전후 또는 상대 호스트에서 같은 흐름을 보고 차단 기록과 대조합니다.'],
      ['일반 L2 스위치와 라우터를 비교하세요. Ethernet 프레임을 스위칭할 때와 IPv4를 라우팅할 때 쓰는 목적지 정보는?', '스위치: 목적지 MAC / 라우터: 목적지 IPv4', '스위치의 데이터 링크 계층 전달과 라우터의 IP 전달을 나누어 추적합니다.'],
    ],
    ping: n => [
      ['Wireshark에서 IPv4 ping 요청만 남기려 합니다. ICMP Type의 표시 필터는?', 'icmp.type == 8', 'ICMPv4 Echo Request는 Type 8입니다. Echo Reply는 Type 0입니다.'],
      ['Echo Request의 식별자가 42이고 순번이 ' + n + '입니다. 같은 왕복의 Echo Reply에서 IP 방향 외에 확인할 값 두 개는?', '식별자 42와 순번 ' + n, 'Echo Reply는 받은 식별자와 순번을 그대로 되돌립니다.'],
      ['icmp.type == 0 표시 필터를 적용했더니 아무 것도 보이지 않습니다. 요청도 캡처에 없다고 결론 내릴 수 있나요?', '결론 내릴 수 없습니다.', '이 필터는 응답만 표시합니다. 필터를 해제하거나 요청 Type 8을 조회합니다.'],
    ],
    c: n => [
      ['int s=0; for(int i=1; i<=' + n + '; i++) { if(i%2==0) continue; s+=i; } 에서 s는?', String(Math.ceil(n / 2) ** 2), '1부터 마지막 홀수까지 누적합니다. 홀수가 k개일 때 합은 k×k입니다.'],
      ['C에서 양의 정수 ' + (3 * n + 2) + '를 3으로 나눕니다. 정수 몫과 나머지는?', n + ', 2', '소수 부분을 버린 몫과 나머지를 구합니다.'],
      ['int x=' + n + '; int y=x++; 뒤 x와 y를 순서대로 적으세요.', (n + 1) + ', ' + n, '후위 ++는 증가 전 값을 식의 결과로 내놓습니다.'],
    ],
    java: n => [
      ['int[] a={1,' + n + '}; int[] b=a; b[1]+=2; 뒤 a[1]은?', String(n + 2), '참조가 같은 배열을 가리켜 변경한 원소를 함께 봅니다.'],
      ['int x=' + n + '; f(x); 에서 f(int v)는 v=99;만 수행합니다. 호출 후 x는?', String(n), '메서드는 기본형 인수의 복사본에 대입합니다.'],
      ['int[] a={' + n + ',2}; 호출된 메서드가 매개변수 z에 new int[]{7,8}을 대입합니다. 후속 a[0]은?', String(n), '지역 매개변수의 참조만 바뀌며 호출 쪽 배열은 그대로입니다.'],
    ],
    python: n => [
      ['list(range(' + n + ', ' + (n + 6) + ', 2))의 결과는?', JSON.stringify([n, n + 2, n + 4]), 'range의 끝은 포함하지 않고 2씩 증가합니다.'],
      ['a=[' + n + ', 4]; b=a[:]; b[0]=99 실행 후 a는?', JSON.stringify([n, 4]), '슬라이스로 새 바깥 리스트를 만들었습니다.'],
      ['a=[' + n + ', 4]; b=a; b.append(99) 실행 후 a는?', JSON.stringify([n, 4, 99]), '대입은 같은 리스트를 참조하며 append가 그 리스트를 고칩니다.'],
    ],
    sql: n => [
      ['점수 열이 [' + n + ', NULL, 60, 70]입니다. COUNT(*)와 COUNT(score)는 차례로?', '4, 3', 'COUNT(*)는 모든 행, COUNT(score)는 점수가 NULL이 아닌 행을 셉니다.'],
      ['(id, score)가 (1,60),(2,NULL),(3,70),(4,50)입니다. WHERE score >= 60 ORDER BY score DESC의 id 순서는?', '3, 1', '조건을 만족한 70점·60점 두 행을 내림차순으로 읽습니다.'],
      ['(id, score)가 (1,60),(2,NULL),(3,70)입니다. 이름 붙인 열 score가 NULL인 행만 고르려면 WHERE 조건은?', 'score IS NULL', 'NULL은 IS NULL로 검사합니다. score = NULL은 UNKNOWN이 됩니다.'],
    ],
    reading: n => [
      ['Python에서 def f(x): print(x+1); return x*2 를 정의하고 r=f(' + n + ')을 실행합니다. 출력과 r을 차례로 적으세요.', (n + 1) + ', ' + (n * 2), 'print는 화면에 쓰고 return은 값을 호출 위치에 돌려줍니다.'],
      ['문제가 at least ' + n + '이라고 했습니다. 허용 가능한 가장 작은 정수는?', String(n), 'at least는 이상입니다. 경계값을 포함합니다.'],
      ['문제가 more than ' + n + '이라고 했습니다. 허용 가능한 가장 작은 정수는?', String(n + 1), 'more than은 초과입니다. 경계값을 제외합니다.'],
    ],
  };
  const skills = {
    'next-hop-mac':'hop','layer-model':'layers','layer-pdu':'layers','encapsulation':'layers',
    'ttl':'ttl','delivery-scope':'delivery','device-role':'device','layer-evidence':'device',
    'capture-evidence':'ping','capture-filter':'ping','icmp-fields':'ping',
  };
  const networkDefaults = {'w01-d01':'hop','w01-d02':'layers','w01-d03':'delivery','w01-d04':'device','w01-d05':'ping','w01-d06':'ping','w01-review':'hop'};
  const certReviewSkills = ['c','java','python','sql','reading','reading'];

  function make(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function sourceList(keys) {
    const list = make('ul');
    for (const key of [...new Set(keys)]) {
      const [title, scope, url] = evidence.sources[key];
      const row = make('li');
      const link = make('a', title);
      link.href = url;
      row.append(link, document.createTextNode(' · ' + scope));
      list.append(row);
    }
    return list;
  }

  function sources(track, lesson, ownId) {
    const details = make('details');
    if (ownId) details.id = ownId;
    const ids = evidence.lessonSources[track][lesson] || [];
    details.append(make('summary', '출처와 검증 범위'),
      make('p', '출처 대조일 · ' + evidence.checkedOn + ' · 아래 문서의 적용 범위와 연결한 주제입니다. 개별 문항의 별도 실행 결과는 표시된 경우에만 참고하세요.'),
      sourceList([...evidence.exam[track], ...ids]));
    return details;
  }

  function sourceCatalog(track) {
    const panel = make('section');
    panel.className = 'dashboard-card';
    const network = track === 'network';
    panel.append(make('h2', '시험 기준과 검증'),
      make('p', network ? 'CCNA 200-301 · Cisco 공지 기준 2027.02.03부터 v2.0. 응시 날짜에 맞는 버전의 세부 항목을 확인합니다.' :
        '정보처리기사 실기 · 2027–2029 출제기준을 적용합니다. 회차·응시 정보는 해당 공고와 수험표를 확인합니다.'),
      sourceList(evidence.exam[track]),
      make('h3', 'Week 01 주제별 근거'));
    for (const [, title, ids] of evidence.cases[track]) {
      const details = make('details');
      details.append(make('summary', title), sourceList(ids));
      panel.append(details);
    }
    panel.append(make('h3', '학습 효과 확인'),
      make('p', '첫 풀이 점수, 봤던 문제를 다시 푼 점수, 3–7일 뒤 처음 보는 변형 문제 점수를 구분해서 기록합니다. 같은 분야를 두 번 놓치면 해당 개념을 우선 복습합니다.'),
      make('p', network ? '개념 판단은 다른 토폴로지에 적용하고, 실습에서는 예상한 결과와 실제 관측 필드를 비교합니다.' :
        '기존 퀴즈와 별개로 150분 모의고사 두 회에 서로 다른 문제를 사용합니다. 점수와 시간, 미응답, 반복 오답을 따로 봅니다. 이 연습 지표는 실제 시험 결과와 비교하기 위한 자료입니다.'));
    return panel;
  }

  function button(label) {
    const item = make('button', label);
    item.type = 'button';
    return item;
  }

  function mount(container, { track, key, title }) {
    const rows = evidence.cases[track];
    const network = track === 'network';
    const defaultId = network ? networkDefaults[key] : (key === 'review' ? 'c' : key);
    const weak = new Set();
    const step = new Map();
    const card = make('section');
    card.append(make('h3', '추가 연습과 오답 복습'));
    const labels = make('label');
    labels.append(make('span', '연습할 개념 · '));
    const select = make('select');
    for (const [id, name] of rows) {
      const option = make('option', name);
      option.value = id;
      select.append(option);
    }
    select.value = defaultId;
    labels.append(select);
    const note = make('p', '채점하면 오답 주제를 추천합니다. 직접 개념을 골라 추가 문제를 만들 수도 있습니다.');
    note.setAttribute('role', 'status');
    const controls = make('div');
    controls.className = 'choices';
    const retry = button('오답 복습 문제 만들기');
    const extra = button('추가 개념 문제 만들기');
    retry.disabled = true;
    controls.append(retry, extra);
    const result = make('div');
    result.setAttribute('aria-live', 'polite');
    function generate(id) {
      const [, name, references] = rows.find(row => row[0] === id);
      const n = step.get(id) ?? 3;
      step.set(id, n === 39 ? 3 : n + 1);
      const list = make('ol');
      for (const [prompt, answer, why] of bank[id](n)) {
        const row = make('li');
        const details = make('details');
        details.append(make('summary', '정답과 근거'), make('p', answer), make('p', why));
        row.append(make('p', prompt), details);
        list.append(row);
      }
      result.replaceChildren(make('h4', name + ' · 변형 3문항'), list, sourceList(references));
    }
    retry.addEventListener('click', () => {
      if (!weak.has(select.value)) select.value = [...weak][0];
      generate(select.value);
    });
    extra.addEventListener('click', () => generate(select.value));
    const custom = make('details');
    custom.append(make('summary', '목록에 없는 개념 연습하기'));
    const customLabel = make('label');
    customLabel.append(make('span', '어떤 개념이 헷갈렸나요? '));
    const query = make('input');
    query.type = 'text';
    query.maxLength = 100;
    customLabel.append(query);
    const search = button('개념 찾아 문제 만들기');
    const promptLabel = make('label');
    promptLabel.append(make('span', 'Academy 채팅에 붙여 넣을 요청문'));
    const prompt = make('textarea');
    prompt.readOnly = true;
    prompt.rows = 5;
    promptLabel.append(prompt);
    const copy = button('요청문 복사');
    const status = make('p');
    status.setAttribute('role', 'status');
    const draft = make('div');
    draft.hidden = true;
    draft.append(promptLabel, copy, status);
    search.addEventListener('click', () => {
      const term = query.value.trim();
      if (!term) return query.focus();
      const match = rows.find(([, name, , aliases]) => [name, ...aliases].some(alias => alias.toLocaleLowerCase() === term.toLocaleLowerCase()));
      if (match) {
        draft.hidden = true;
        select.value = match[0];
        generate(match[0]);
        return;
      }
      prompt.value = 'NetworkLMS 수업 "' + title + '"에서 "' + term + '"을 복습하고 싶어. 먼저 공식 출제기준과 기술 원문에서 이 개념을 확인하고, 어떤 부분이 헷갈렸는지 확인할 수 있는 새로운 문제 3개를 만들어줘. 문제와 해설은 분리하고 각 답의 근거가 되는 문서·절과 적용 버전을 적어줘. 코드·SQL 예제는 가능하면 실행해 기대 결과를 대조하고, 실행하지 못한 경우 표시해줘. 실제·유출 시험문제나 기관 정보는 쓰지 마.';
      draft.hidden = false;
      status.textContent = '이 요청문은 현재 화면에서 작성됐습니다. 복사해 Academy 채팅에 붙여 넣으면 생성 요청으로 이어집니다.';
    });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(prompt.value);
        status.textContent = '요청문을 복사했습니다. Academy 채팅에 붙여 넣으세요.';
      } catch {
        prompt.focus();
        prompt.select();
        status.textContent = '선택한 요청문을 복사해 Academy 채팅에 붙여 넣으세요.';
      }
    });
    custom.append(customLabel, search, draft);
    card.append(labels, note, controls, result, custom);
    container.replaceChildren(sources(track, key), card);
    return {
      setWeak(errors) {
        weak.clear();
        for (const error of errors) {
          const id = network ? skills[error] : (key === 'review' ? certReviewSkills[error] : key);
          if (id) weak.add(id);
        }
        retry.disabled = !weak.size;
        if (weak.size) {
          select.value = [...weak][0];
          note.textContent = '오답에서 확인한 주제 · ' + rows.filter(([id]) => weak.has(id)).map(([, name]) => name).join(' / ');
        } else {
          note.textContent = '추가로 연습할 개념을 직접 고를 수 있습니다.';
        }
      },
    };
  }

  window.academyQuality = { mount, sourceCatalog };
})();
