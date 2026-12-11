/* 정보처리기사 실기 학습 페이지 공용 스크립트.
   탭·개념 흐름·페이저·퀴즈·쇼츠·시트는 lessons/unknown-unicast-flooding (RSI 반영본)의 스크립트를 옮겼다.
   단원별 데이터는 각 페이지의 <script type="application/json" id="unitData">에 있다. */
(function () {
  'use strict';
  var DATA = JSON.parse(document.getElementById('unitData').textContent);
  var MASTERY_KEY = 'networklms:cert:jeongcheogi-practical:' + DATA.slug + ':mastery';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function button(text, cls) { var b = el('button', text, cls); b.type = 'button'; return b; }

  /* ---------- mastery (self-reported) ---------- */
  var masteryLabels = { review: '복습 필요', understood: '이해함' };
  function readMastery() { try { return localStorage.getItem(MASTERY_KEY); } catch (e) { return null; } }
  function showMastery(v) {
    $('#masteryLabel').textContent = masteryLabels[v] || '미학습';
    $all('[data-mastery]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mastery') === v ? 'true' : 'false'); });
  }
  $all('[data-mastery]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-mastery');
      if (readMastery() === v) v = null;
      try { if (v) localStorage.setItem(MASTERY_KEY, v); else localStorage.removeItem(MASTERY_KEY); } catch (e) { /* storage unavailable */ }
      showMastery(v);
    });
  });
  showMastery(readMastery());

  /* ---------- content tabs ---------- */
  var TABS = ['concept', 'viz', 'quiz', 'shorts', 'lab'];
  var current = 'quiz';
  function showTab(name, focus) {
    current = name;
    $all('[data-tab]').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on) b.classList.add('seen');
      if (on && focus) b.focus();
    });
    $all('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
    var i = TABS.indexOf(name);
    $('#tabPrev').disabled = i === 0;
    $('#tabNext').disabled = i === TABS.length - 1;
  }
  $all('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
    b.addEventListener('keydown', function (e) {
      var i = TABS.indexOf(current);
      if (e.key === 'ArrowRight' && i < TABS.length - 1) { e.preventDefault(); showTab(TABS[i + 1], true); }
      if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); showTab(TABS[i - 1], true); }
    });
  });
  function moveTab(d) {
    var i = TABS.indexOf(current) + d;
    if (i < 0 || i >= TABS.length) return;
    showTab(TABS[i]);
    $('.content-tabs').scrollIntoView({ block: 'start' });
  }
  $('#tabPrev').addEventListener('click', function () { moveTab(-1); });
  $('#tabNext').addEventListener('click', function () { moveTab(1); });
  showTab(current);

  /* ---------- subtabs (concept flow, lab) ---------- */
  function selectSub(group, name, focus) {
    var panel = group.parentNode;
    $all('[data-subtab]', group).forEach(function (x) {
      var on = x.getAttribute('data-subtab') === name;
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) x.classList.add('seen');
    });
    $all(':scope > [data-sub]', panel).forEach(function (s) { s.hidden = s.getAttribute('data-sub') !== name; });
    var head = focus && panel.querySelector(':scope > [data-sub="' + name + '"] h2');
    if (head) head.focus({ preventScroll: true });
  }
  function scrollToTabs() {
    var bar = $('.content-tabs');
    if (bar.getBoundingClientRect().top < 0 && bar.scrollIntoView) bar.scrollIntoView({ block: 'start' });
  }
  $all('[data-subtabs]').forEach(function (group) {
    $all('[data-subtab]', group).forEach(function (b) {
      b.addEventListener('click', function () { selectSub(group, b.getAttribute('data-subtab')); });
    });
    var first = group.querySelector('[aria-pressed="true"]');
    if (first) first.classList.add('seen');
    var flow = (group.getAttribute('data-flow') || '').split(' ').filter(Boolean);
    flow.forEach(function (name, i) {
      var sub = group.parentNode.querySelector(':scope > [data-sub="' + name + '"]');
      var nav = el('div', undefined, 'step-nav');
      var prev = button('← 이전');
      prev.disabled = i === 0;
      var nextLabel = i < flow.length - 1 ? group.querySelector('[data-subtab="' + flow[i + 1] + '"]').textContent.replace(/^\d/, '') : '퀴즈로 확인';
      var next = button('다음: ' + nextLabel + ' →', 'primary');
      prev.addEventListener('click', function () { selectSub(group, flow[i - 1], true); scrollToTabs(); });
      next.addEventListener('click', function () {
        if (i < flow.length - 1) selectSub(group, flow[i + 1], true); else showTab('quiz', true);
        scrollToTabs();
      });
      nav.appendChild(prev);
      nav.appendChild(next);
      sub.appendChild(nav);
    });
  });
  $all('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () {
      var target = b.getAttribute('data-goto').split(':');
      showTab(target[0], true);
      if (target[1]) selectSub($('#panel-' + target[0] + ' [data-subtabs]'), target[1]);
      scrollToTabs();
    });
  });

  /* ---------- pager: one card at a time (정리 = 뜻 가리기 카드, 심화) ---------- */
  $all('.pager').forEach(function (pager) {
    var cards = $all(':scope > .mnote', pager), at = 0;
    var bar = el('div', undefined, 'pager-bar');
    var prev = button('← 이전'), count = el('span', '', 'step-count'), next = button('다음 →', 'primary');
    count.setAttribute('aria-live', 'polite');
    if (pager.classList.contains('flash')) cards.forEach(function (c) {
      var m = $('.meaning', c), rb = button('뜻 보기', 'reveal');
      m.hidden = true;
      rb.addEventListener('click', function () { m.hidden = false; rb.hidden = true; });
      c.appendChild(rb);
    });
    function show(n) {
      at = Math.max(0, Math.min(cards.length - 1, n));
      cards.forEach(function (c, i) { c.hidden = i !== at; });
      count.textContent = (at + 1) + ' / ' + cards.length;
      prev.disabled = at === 0;
      next.disabled = at === cards.length - 1;
    }
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    bar.appendChild(prev); bar.appendChild(count); bar.appendChild(next);
    pager.appendChild(bar);
    show(0);
  });

  /* ---------- 시각화: 단계 보드 (순서를 하나씩 따라가며 떠올린다) ---------- */
  (function () {
    var host = $('#boardApp');
    if (!host || !DATA.boards || !DATA.boards.length) return;
    var pick = el('div', undefined, 'board-pick');
    pick.setAttribute('role', 'group');
    pick.setAttribute('aria-label', '볼 순서');
    var board = el('div', undefined, 'board');
    var title = el('h3', '');
    title.style.marginTop = '0';
    var chips = el('ol', undefined, 'board-chips');
    var text = el('div', undefined, 'board-text');
    text.setAttribute('aria-live', 'polite');
    var nav = el('div', undefined, 'board-nav');
    var prev = button('← 이전'), count = el('span', '', 'step-count'), next = button('다음 →', 'primary');
    nav.appendChild(prev); nav.appendChild(count); nav.appendChild(next);
    var opts = el('label', undefined, 'board-opts');
    var hide = el('input');
    hide.type = 'checkbox';
    opts.appendChild(hide);
    opts.appendChild(document.createTextNode('아직 안 본 단계 이름 가리기 (먼저 떠올려 보기)'));
    board.appendChild(title); board.appendChild(chips); board.appendChild(text); board.appendChild(nav); board.appendChild(opts);
    host.appendChild(pick); host.appendChild(board);
    var b = 0, at = 0;
    function render() {
      var bd = DATA.boards[b];
      title.textContent = bd.title;
      chips.textContent = '';
      bd.steps.forEach(function (s, i) {
        var li = el('li'), c = button(s[0]);
        if (i < at) c.classList.add('past');
        if (i === at) c.setAttribute('aria-current', 'step');
        c.addEventListener('click', function () { at = i; render(); });
        li.appendChild(c);
        chips.appendChild(li);
      });
      text.textContent = '';
      text.appendChild(el('b', (at + 1) + '. ' + bd.steps[at][0]));
      text.appendChild(el('p', bd.steps[at][1]));
      if (bd.note && at === bd.steps.length - 1) text.appendChild(el('p', bd.note, 'note'));
      count.textContent = (at + 1) + ' / ' + bd.steps.length;
      prev.disabled = at === 0;
      next.disabled = at === bd.steps.length - 1;
      $all('button', pick).forEach(function (x, i) { x.setAttribute('aria-pressed', i === b ? 'true' : 'false'); });
    }
    DATA.boards.forEach(function (bd, i) {
      var x = button(bd.name);
      x.addEventListener('click', function () { b = i; at = 0; render(); });
      pick.appendChild(x);
    });
    prev.addEventListener('click', function () { at -= 1; render(); });
    next.addEventListener('click', function () { at += 1; render(); });
    board.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowLeft' && at > 0) { e.preventDefault(); at -= 1; render(); }
      if (e.key === 'ArrowRight' && at < DATA.boards[b].steps.length - 1) { e.preventDefault(); at += 1; render(); }
    });
    hide.addEventListener('change', function () { board.classList.toggle('hide-labels', hide.checked); });
    render();
  })();

  /* ---------- quiz ---------- */
  var quizRows = $all('[data-quiz-item]');
  if (window.academyStudy) {
    var quizItems = quizRows.map(function (row, index) {
      var lead = row.querySelector('p').cloneNode(true);
      var kind = lead.querySelector('.q-kind');
      var category = kind ? kind.textContent.replace(/^\d+\s*·\s*/, '') : '퀴즈';
      if (kind) kind.remove();
      var prompt = lead.textContent.trim();
      var choices = $all('.choices label', row).map(function (label) { return label.textContent.trim(); });
      var paragraphs = $all('[data-quiz-answer] p:not(.verdict)', row);
      var explanation = paragraphs.slice(1).map(function (p) { return p.textContent.trim(); }).join(' ');
      var answer = paragraphs[0].textContent.trim().replace(/^답: [A-Z]\.\s*|^모범 답:\s*/, '');
      var question = { prompt: prompt, answer: answer, explanation: explanation };
      if (choices.length) {
        question.choices = choices;
        question.correctIndex = $all('.choices input', row).findIndex(function (input) { return input.value === row.dataset.answer; });
        question.keepOrder = true;
      } else {
        question.self = true;
      }
      return { id: 'q' + (index + 1), category: category, front: prompt, back: answer, detail: explanation, quiz: question };
    });
    window.academyStudy.mount($('#lessonQuizApp'), {
      scope: 'cert:jeongcheogi-practical:' + DATA.slug, items: quizItems, kind: 'concept',
      title: '퀴즈', accent: '카드 학습과 회상', description: '',
      compact: true, showLibrary: false, countSelfAssessment: false
    });
    $('#lessonQuizFallback').hidden = true;
  }
  var graded = 0, right = 0, guessedRight = 0;
  function updateScore() {
    $('#quizScore').textContent = '정답 ' + right + ' / ' + graded;
    $('#quizGuess').textContent = '찍어서 맞힘 ' + guessedRight;
  }
  quizRows.forEach(function (item) {
    var btn = item.querySelector(':scope > button');
    btn.addEventListener('click', function () {
      var key = item.getAttribute('data-answer');
      var answer = item.querySelector('[data-quiz-answer]');
      if (key) {
        var picked = item.querySelector('input[type=radio]:checked');
        var verdict = answer.querySelector('.verdict');
        $all('input[type=radio]', item).forEach(function (r) {
          r.disabled = true;
          if (r.value === key) r.parentNode.classList.add('right');
          else if (r.checked) r.parentNode.classList.add('wrong');
        });
        var guess = item.querySelector('[data-guess]');
        if (guess) guess.disabled = true;
        if (picked) {
          graded += 1;
          var ok = picked.value === key;
          if (ok) { right += 1; if (guess && guess.checked) guessedRight += 1; }
          verdict.textContent = ok ? (guess && guess.checked ? '맞음 · 찍어서 맞혔으니 다시 푼다' : '맞음') : '틀림 · 고른 답: ' + picked.value;
          verdict.className = 'verdict ' + (ok ? 'ok' : 'no');
        } else {
          verdict.textContent = '고르지 않고 답을 봤다 · 점수에 넣지 않음';
        }
        updateScore();
      }
      answer.hidden = false;
      btn.disabled = true;
    });
  });

  /* ---------- shorts: learner-paced cards, swipe right-to-left = next ---------- */
  var SHORTS = DATA.shorts;
  var shortIndex = 0;
  var shortCard = $('#shortCard'), shortProgress = $('#shortProgress'), shortGraphic = $('#shortGraphic');
  SHORTS.forEach(function () { shortProgress.appendChild(document.createElement('span')); });
  function showShort(index) {
    shortIndex = Math.max(0, Math.min(SHORTS.length - 1, index));
    var s = SHORTS[shortIndex];
    $('#shortLabel').textContent = s.label;
    $('#shortCount').textContent = (shortIndex + 1) + ' / ' + SHORTS.length;
    $('#shortTitle').textContent = s.title;
    $('#shortBody').textContent = s.body;
    shortGraphic.textContent = '';
    s.chips.forEach(function (c) { shortGraphic.appendChild(el('span', c)); });
    $all('span', shortProgress).forEach(function (sp, i) { sp.classList.toggle('active', i === shortIndex); });
    $('#shortPrev').disabled = shortIndex === 0;
    $('#shortNext').disabled = shortIndex === SHORTS.length - 1;
  }
  $('#shortPrev').addEventListener('click', function () { showShort(shortIndex - 1); });
  $('#shortNext').addEventListener('click', function () { showShort(shortIndex + 1); });
  shortCard.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    showShort(shortIndex + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  // Swipe: finger moves right-to-left (dx < 0) = next card; left-to-right (dx > 0) = previous card.
  var swipeStart = null;
  shortCard.addEventListener('pointerdown', function (e) {
    swipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { shortCard.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
  });
  shortCard.addEventListener('pointerup', function (e) {
    if (!swipeStart || swipeStart.id !== e.pointerId) return;
    var dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) showShort(shortIndex + (dx < 0 ? 1 : -1));
  });
  shortCard.addEventListener('pointercancel', function () { swipeStart = null; });
  shortCard.addEventListener('lostpointercapture', function () { swipeStart = null; });
  showShort(0);

  /* ---------- 실습: 답안 쓰기 연습 (먼저 쓰고, 모범 답과 비교하고, 스스로 표시) ---------- */
  $all('.recall').forEach(function (box) {
    var cards = $all(':scope > .mnote', box);
    var score = $('.recall-score', box.parentNode);
    var marks = {};
    function updateRecall() {
      var ok = 0, again = 0;
      Object.keys(marks).forEach(function (k) { if (marks[k] === 'ok') ok += 1; else again += 1; });
      if (score) score.textContent = '스스로 맞힘 ' + ok + ' · 다시 쓰기 ' + again + ' / ' + cards.length + '문항 (이 화면에서만 세고 저장하지 않음)';
    }
    cards.forEach(function (c, i) {
      var model = $('.model', c);
      model.hidden = true;
      var input = el('textarea');
      input.setAttribute('aria-label', '내 답 ' + (i + 1));
      input.placeholder = '먼저 손으로 쓰듯 적어 본다';
      var show = button('모범 답 보기', 'reveal');
      var mark = el('div', undefined, 'self-mark');
      mark.hidden = true;
      var good = button('✓ 맞게 썼다'), redo = button('↺ 다시 쓴다');
      [good, redo].forEach(function (b, j) {
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          marks[i] = j === 0 ? 'ok' : 'again';
          good.setAttribute('aria-pressed', j === 0 ? 'true' : 'false');
          redo.setAttribute('aria-pressed', j === 1 ? 'true' : 'false');
          updateRecall();
        });
      });
      mark.appendChild(good); mark.appendChild(redo);
      show.addEventListener('click', function () {
        if (!input.value.trim()) { input.focus(); input.placeholder = '한 단어라도 먼저 적는다'; return; }
        model.hidden = false; show.hidden = true; mark.hidden = false;
      });
      c.insertBefore(input, model);
      c.insertBefore(show, model);
      c.appendChild(mark);
    });
    updateRecall();
  });

  /* ---------- bottom sheets ---------- */
  function openSheet(d) { if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); }
  function closeSheet(d) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); }
  var glossarySearch = $('#glossarySearch');
  var glossaryRows = $all('#glossaryTerms > div');
  function glossaryText(value) { return value.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s+/g, ' ').trim(); }
  var glossaryIndex = glossaryRows.map(function (row) { return glossaryText(Array.from(row.querySelectorAll('dt, dd'), function (entry) { return entry.textContent; }).join(' ')); });
  function filterGlossary() {
    var tokens = glossaryText(glossarySearch.value).split(' ').filter(Boolean);
    var visible = 0;
    glossaryRows.forEach(function (row, index) {
      row.hidden = !tokens.every(function (token) { return glossaryIndex[index].includes(token); });
      if (!row.hidden) visible += 1;
    });
    $('#glossaryCount').textContent = visible ? visible + '개 용어 표시 / 전체 ' + glossaryRows.length + '개' : '검색 결과가 없습니다.';
  }
  glossarySearch.addEventListener('input', filterGlossary);
  $('#openGlossary').addEventListener('click', function () { openSheet($('#glossarySheet')); glossarySearch.focus(); filterGlossary(); });
  $('#openAsk').addEventListener('click', function () { openSheet($('#askSheet')); });
  $all('dialog.study-sheet').forEach(function (d) {
    $all('[data-close]', d).forEach(function (b) { b.addEventListener('click', function () { closeSheet(d); }); });
    d.addEventListener('click', function (e) { if (e.target === d) closeSheet(d); });
  });
  var tabNames = { concept: '개념', viz: '시각화', quiz: '퀴즈', shorts: '쇼츠', lab: '실습' };
  $('#askBuild').addEventListener('click', function () {
    var q = $('#askInput').value.trim();
    if (!q) { $('#askStatus').textContent = '궁금한 점을 먼저 적으세요.'; return; }
    $('#askOutput').value = '나는 정보처리기사 실기(필답형)를 준비하는 학습자다. 단원: ' + DATA.title + ' (' + DATA.topic + '). 지금 보는 부분: ' + tabNames[current] + '. ' +
      '시험 답안에 쓸 수 있게 핵심 용어를 한글과 영문으로 함께 알려 주고, 쉬운 한국어로 짧게 설명해 줘. 교재나 기관마다 표현이 다른 부분은 그렇다고 밝혀 줘.\n질문: ' + q;
    $('#askCopy').disabled = false;
    $('#askStatus').textContent = '질문 문장을 만들었습니다. 복사해서 쓰세요.';
  });
  $('#askCopy').addEventListener('click', function () {
    var out = $('#askOutput');
    function fallback() { out.select(); $('#askStatus').textContent = '문장을 선택했습니다. 길게 눌러 복사하세요.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out.value).then(function () { $('#askStatus').textContent = '복사했습니다.'; }, fallback);
    } else { fallback(); }
  });
})();
