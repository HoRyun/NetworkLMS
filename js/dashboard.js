'use strict';

(() => {
  if (!window.academyWeek || !window.academyEnglish) return;

  const tracks = {
    network: { title: '네트워크 엔지니어 (CCNA)', detail: '데이터센터 네트워크·보안' },
    certification: { title: '정보처리기사', detail: '실기 준비 · Week 17–20' },
  };
  const categories = [
    ['topics', '개념 공부', '주제별 개념과 적용 실습'],
    ['vocabulary', '용어 공부', '약어, 풀네임과 문맥에서의 뜻'],
    ['english', '영어 공부', '영어 지문이 요구하는 답의 형식 읽기'],
    ['review', '오답·복습', '주간 복습, 개인 오답과 학습 기록'],
  ];
  const weekTopics = [
    ['계층과 첫 홉', 'OSI, TCP/IP, 목적지 IP와 다음 홉 MAC'],
    ['캡슐화와 데이터 단위', '프레임·패킷·세그먼트, 라우터 입구·출구'],
    ['전달 방식', '유니캐스트·브로드캐스트·멀티캐스트'],
    ['장비 역할과 장애 분석', '스위치·라우터·방화벽과 관측 지점'],
    ['Wireshark 읽기', 'IPv4 ping 요청·응답과 표시 필터'],
  ];
  const certificationSections = {
    topics: ['실기 집중 학습', ['Week 17 · 시험 범위 점검, C·Java·Python 코드 읽기, SQL과 이론', 'Week 18 · 코드 실행 결과, SQL, 정규화, 설계·네트워크·보안', 'Week 19 · 시간 제한 모의고사, 반복 오답과 취약 이론', 'Week 20 · 기출·프로그래밍·SQL 최종 복습']],
    vocabulary: ['용어 학습 범위', ['프로그래밍 · 배열, 반복문, 참조, 반환과 실행 결과', '데이터베이스 · 기본 키, 정규화, 트랜잭션과 SQL', '이론 · 소프트웨어 설계, 네트워크와 보안']],
    english: ['영문 표기 읽기', ['SQL(Structured Query Language, 구조화 질의 언어) 구문과 조건 읽기', '코드의 변수, 조건과 반환값이 뜻하는 실행 결과 설명']],
    review: ['복습 계획', ['코드 실행 결과, SQL, 이론별로 틀린 이유 기록', 'Week 19 시간 제한 모의고사와 Week 20의 재풀이에 연결']],
  };

  function node(tag, text, className) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function link(text, href, current = false) {
    const item = node('a', text);
    item.href = href;
    if (current) item.setAttribute('aria-current', 'page');
    return item;
  }

  function route(view, track) {
    return '#view=' + view + '&track=' + track;
  }

  function lesson(id, slot) {
    return '#lesson=' + id + (slot ? '&session=' + slot : '');
  }

  function currentLesson() {
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
    if (date < '2026-11-30' || date > '2026-12-06') return ['Week 01 수업', lesson('w01-d01', 'am')];
    const day = (Date.parse(date) - Date.parse('2026-11-30')) / 86_400_000;
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(new Date());
    const id = window.academyWeek.lessons[day][0];
    return ['오늘의 학습', lesson(id, day < 5 ? (time >= '17:50' ? 'pm' : 'am') : undefined)];
  }

  function bullet(items) {
    const list = node('ul');
    list.append(...items.map(text => node('li', text)));
    return list;
  }

  function card(title, ...content) {
    const item = node('section', undefined, 'dashboard-card');
    item.append(node('h2', title), ...content);
    return item;
  }

  function disclosure(label, ...content) {
    const item = node('details');
    item.append(node('summary', label), ...content);
    return item;
  }

  function lead(track) {
    const heading = node('section', undefined, 'dashboard-lead');
    const copy = node('div');
    if (track === 'network') {
      copy.append(node('h1', '네트워크 엔지니어 (CCNA)'),
        node('p', 'Cisco Certified Network Associate · Week 01 네트워크 계층과 데이터 전달'));
      heading.append(copy, link(...currentLesson()));
    } else {
      copy.append(node('h1', '정보처리기사'), node('p', '실기 집중 · Week 17–20 · 2027.03.22–04.18'));
      heading.append(copy);
    }
    return heading;
  }

  function categoryMenu(track, view) {
    const nav = node('nav', undefined, 'category-menu');
    nav.setAttribute('aria-label', '학습 방식');
    nav.append(...categories.map(([id, name]) => link(name, route(id, track), id === view)));
    return nav;
  }

  function overview(track) {
    const grid = node('div', undefined, 'learning-grid');
    for (const [id, name, description] of categories) {
      const tile = link('', route(id, track));
      tile.className = 'learning-tile';
      tile.append(node('h2', name), node('p', description), node('span', '열기'));
      grid.append(tile);
    }
    return grid;
  }

  function concepts() {
    const list = card('Week 01 · 주제별 수업');
    weekTopics.forEach(([title, context], index) => {
      const date = window.academyWeek.lessons[index][1];
      const id = window.academyWeek.lessons[index][0];
      const row = node('div', undefined, 'topic-row');
      const info = node('div');
      info.append(node('h3', title), node('p', date + ' · ' + context));
      const actions = node('div', undefined, 'topic-links');
      actions.append(link('출근 40분', lesson(id, 'am')), link('퇴근 40분', lesson(id, 'pm')));
      for (const item of actions.children) item.setAttribute('aria-label', title + ' ' + item.textContent);
      row.append(info, actions);
      list.append(row);
    });
    const lab = node('div', undefined, 'review-links');
    lab.append(link('토요일 Wireshark 실습', lesson('w01-d06')), link('일요일 주간 복습', lesson('w01-review')));
    return [list, card('주말 실습과 복습', lab),
      card('다음 개념', bullet(['Ethernet과 주소 결정 프로토콜', 'IPv4와 서브넷', '스위치의 프레임 전달', '라우팅과 방화벽']))];
  }

  function vocabulary() {
    const { core, phrases, general } = window.academyEnglish.vocabulary;
    const label = node('label', '단어 또는 뜻 검색');
    label.htmlFor = 'vocab-search';
    const search = node('input', undefined, 'vocab-search');
    search.id = 'vocab-search';
    search.type = 'search';
    search.placeholder = '예: ARP, 다음 홉';
    const status = node('p');
    status.setAttribute('role', 'status');
    const root = node('div');
    const heading = card('Week 01 · 영어 단어장', label, search, status, root);
    function filter() {
      const query = search.value.trim().toLocaleLowerCase();
      root.replaceChildren();
      let total = 0;
      for (const [title, rows] of [['약어와 풀네임', core], ['네트워크 표현', phrases], ['예문의 일반 단어', general]]) {
        const relevant = rows.filter(row => row.join(' ').toLocaleLowerCase().includes(query));
        if (!relevant.length) continue;
        total += relevant.length;
        const section = node('section');
        section.append(node('h3', title), ...relevant.map(([word, ...meaning]) =>
          disclosure(word, ...meaning.map(item => node('p', item)))));
        root.append(section);
      }
      status.textContent = total ? total + '개 항목 · 항목을 열어 뜻을 확인하세요.' : '검색 결과가 없습니다.';
    }
    search.addEventListener('input', filter);
    filter();
    return [heading];
  }

  function english() {
    const data = window.academyEnglish.english;
    const verbs = card('지시 동사와 조건',
      node('p', '영어 지문을 읽고 요구 동작·대상·조건·답의 형식을 메모한 뒤 해석을 확인하세요.'),
      ...data.verbs.map(([word, meaning, output]) => disclosure(word, node('p', meaning), node('p', output))),
      ...data.clues.map(([word, meaning]) => disclosure(word, node('p', meaning))));
    const exercises = card('Week 01 · CCNA 문제 의도 해석',
      node('p', '가상 네트워크 사례로 만든 자체 연습 문제 12개입니다.'));
    data.cases.forEach((item, index) => {
      const question = node('blockquote', item.question);
      question.lang = 'en';
      exercises.append(node('h3', (index + 1) + '. ' + item.title), question,
        disclosure('해석·질문 의도·답안 펼치기', node('p', '해석 · ' + item.translation),
          node('p', '의도 · ' + item.intent), node('p', '예시 답안 · ' + item.answer)));
    });
    return [exercises, verbs];
  }

  function notionAddress(raw) {
    if (!raw) return '';
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' &&
        ['app.notion.com', 'notion.so', 'www.notion.so'].includes(url.hostname) &&
        !url.port && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function review(params) {
    const fields = [['mistakes', '개인 오답노트'], ['weekly', '개인 주간 복습']];
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('academy-review-links') || '{}') || {}; } catch {}
    const links = node('div', undefined, 'review-links');
    const form = node('form', undefined, 'review-form');
    const inputs = new Map();
    for (const [key, label] of fields) {
      const caption = node('label', label + ' 주소');
      caption.htmlFor = 'review-' + key;
      const input = node('input');
      input.id = caption.htmlFor;
      input.type = 'url';
      input.placeholder = 'https://app.notion.com/…';
      input.value = notionAddress(params.get(key)) || notionAddress(saved[key]);
      inputs.set(key, input);
      form.append(caption, input);
    }
    function updateLinks() {
      const available = fields.flatMap(([key, label]) => {
        const url = notionAddress(inputs.get(key).value);
        return url ? [link(label, url)] : [];
      });
      links.replaceChildren(link('Week 01 복습 문제', lesson('w01-review')), ...available);
    }
    updateLinks();
    const status = node('p');
    status.setAttribute('role', 'status');
    const save = node('button', '이 브라우저에 링크 저장');
    save.type = 'submit';
    form.append(save, status);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries([...inputs].map(([key, input]) => [key, notionAddress(input.value.trim())]));
      if ([...inputs].some(([key, input]) => input.value.trim() && !values[key])) {
        status.textContent = 'HTTPS Notion 페이지 주소를 입력하세요.';
        return;
      }
      updateLinks();
      try {
        localStorage.setItem('academy-review-links', JSON.stringify(values));
        status.textContent = '현재 브라우저에 링크를 저장했습니다.';
      } catch {
        status.textContent = '링크를 갱신했습니다. 이 브라우저의 저장 설정에 따라 새로 열 때 다시 입력할 수 있습니다.';
      }
    });
    const intro = node('p', 'Notion에 로그인하면 개인 기록을 열 수 있습니다.');
    return [card('Week 01 복습과 오답노트', intro, links,
      disclosure('개인 Notion 링크 연결', form))];
  }

  const Dashboard = document.getElementById('academy-dashboard');
  const Lesson = document.getElementById('lesson-screen');
  const target = document.getElementById('dashboard-content');
  const trackLinks = document.getElementById('track-links');

  function render() {
    if (location.hash === '#main') return;
    const url = new URL(location.href);
    const params = new URLSearchParams(url.hash.slice(1));
    const launchLesson = params.has('lesson') || (!params.has('view') && url.searchParams.has('lesson'));
    Lesson.hidden = launchLesson === false;
    Dashboard.hidden = launchLesson;
    document.getElementById('home-link').toggleAttribute('aria-current', !launchLesson);
    document.getElementById('week-link').toggleAttribute('aria-current', launchLesson);
    const activeLink = document.getElementById(launchLesson ? 'week-link' : 'home-link');
    activeLink.setAttribute('aria-current', 'page');
    if (launchLesson) return;

    const track = params.get('track') === 'certification' ? 'certification' : 'network';
    const candidate = params.get('view');
    const view = categories.some(([id]) => candidate === id) ? candidate : 'home';
    trackLinks.replaceChildren(...Object.entries(tracks).map(([key, { title, detail }]) => {
      const item = link(title, route(view, key), key === track);
      item.append(node('span', detail));
      return item;
    }));
    target.replaceChildren(lead(track), categoryMenu(track, view));
    if (view === 'home') {
      target.append(overview(track));
    } else if (track === 'certification') {
      const [title, outline] = certificationSections[view];
      target.append(card(title, node('p', '커리큘럼에서 예정된 학습 항목입니다.'), bullet(outline)));
    } else {
      const section = { topics: concepts, vocabulary, english, review: () => review(params) }[view];
      target.append(...section());
    }
  }

  window.addEventListener('hashchange', render);
  render();
})();
