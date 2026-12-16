'use strict';
/* DR replication learning path: diagnosis, adaptive concept views, explain-back, open problems.
 * State is kept only in this browser (localStorage). Nothing is sent anywhere. */
(function () {
  const D = window.drPathData;
  if (!D) return;
  const KEY = D.storageKey;
  const RAW = 'https://raw.githubusercontent.com/HoRyun/NetworkLMS/main/paths/dr-replication/';
  const GOAL = '신입 TA로서 DR 복제망 구성도를 CCNA~CCNP 수준으로 설명하고, 단일 장애 상황의 결과를 판단할 수 있게 된다.';
  const REVIEW_DAYS = [1, 3, 7, 14];
  const DAY = 86400000;
  const byId = Object.fromEntries(D.chunks.map(c => [c.id, c]));

  // ---------- state ----------
  function blank() { return { v: 1, created: Date.now(), answers: {}, explain: {}, unknown: [], problems: {}, reviews: {}, preview: false, ui: { tab: 'map', chunk: 'c1', view: {}, step: {} } }; }
  let S = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 1) return Object.assign(blank(), s, { ui: Object.assign(blank().ui, s.ui || {}) });
    } catch (e) { /* storage unavailable */ }
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  // ---------- helpers ----------
  function el(tag, text, cls, attrs) {
    const n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = text;
    if (cls) n.className = cls;
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function btn(text, fn, cls, attrs) { const b = el('button', text, cls, Object.assign({ type: 'button' }, attrs || {})); b.addEventListener('click', fn); return b; }
  function list(items, tag) { const u = el(tag || 'ul'); items.forEach(t => u.append(el('li', t))); return u; }
  function fmt(ts) { if (!ts) return ''; const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function toast(where, msg) { const t = where.querySelector('.toast') || where.appendChild(el('p', '', 'toast', { role: 'status' })); t.textContent = msg; }
  function copy(text, where) {
    const done = () => toast(where, '복사했어요. AI 대화창이나 Claude Duet 대화에 붙여 넣으세요.');
    const fallback = () => {
      const ta = el('textarea', null, null, { 'aria-label': '복사할 내용' }); ta.value = text; ta.readOnly = true;
      where.append(ta); ta.focus(); ta.select();
      toast(where, '자동 복사가 막혔어요. 위 상자 내용을 길게 눌러 복사하세요.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  // ---------- levels ----------
  function ans(k) { return S.answers[k]; }
  function explainPassed(id) {
    const e = S.explain[id]; if (!e) return false;
    if (e.ai && (e.text || '').trim().length > 0) return true;
    return (e.text || '').trim().length >= 40 && Array.isArray(e.ticks) && e.ticks.length === 3 && e.ticks.every(Boolean);
  }
  function level(id) {
    const c = byId[id];
    const d = c.diag.map((_, i) => ans(id + '.d' + i)).filter(Boolean);
    let lv = 0;
    if (d.some(a => a.ok && a.sure) || (d.length === 2 && d.every(a => a.ok))) lv = 1;
    if (lv >= 1 && explainPassed(id)) lv = 2;
    const ap = ans(id + '.ap');
    if (lv >= 2 && ap && ap.ok && ap.sure) lv = 3;
    return lv;
  }
  function levelSource(id) {
    const c = byId[id]; const out = [];
    const ok = c.diag.map((_, i) => ans(id + '.d' + i)).filter(a => a && a.ok).length;
    if (ok) out.push('진단 ' + ok + '/2 맞음');
    const e = S.explain[id];
    if (e && e.ai) out.push('AI 점검 통과');
    else if (explainPassed(id)) out.push('설명 자기 점검 3/3');
    const ap = ans(id + '.ap');
    if (ap) out.push('판단 문제 ' + (ap.ok ? (ap.sure ? '맞음' : '맞음(찍음)') : '틀림'));
    return out.join(' · ') || '기록 없음';
  }
  function lastTouch(id) {
    let t = 0;
    for (const k in S.answers) if (k.startsWith(id + '.')) t = Math.max(t, S.answers[k].at || 0);
    if (S.explain[id]) t = Math.max(t, S.explain[id].at || 0);
    return t;
  }
  function reviewDue(id) {
    if (level(id) < 2) return false;
    const r = S.reviews[id] || [];
    const base = r.length ? r[r.length - 1] : lastTouch(id);
    const gap = REVIEW_DAYS[Math.min(r.length, REVIEW_DAYS.length - 1)];
    return base && Date.now() - base >= gap * DAY;
  }
  function placementDone() { return D.chunks.every(c => ans(c.id + '.d0')); }
  function unlocked() { return D.chunks.every(c => level(c.id) >= 2); }
  function recommend() { return D.chunks.find(c => level(c.id) < 2) || null; }
  function wrongSure() {
    const out = [];
    for (const k in S.answers) {
      const a = S.answers[k]; if (!a.ok && a.sure) {
        const [cid, part] = k.split('.'); const c = byId[cid]; if (!c) continue;
        const q = part === 'ap' ? c.apply : c.diag[Number(part.slice(1))];
        if (q) out.push([c, q.q]);
      }
    }
    return out;
  }

  // ---------- header ----------
  function renderHeader() {
    const box = document.getElementById('next-box'); box.textContent = '';
    const meter = document.getElementById('meter'); meter.textContent = '';
    D.chunks.forEach(c => meter.append(el('span', null, null, { 'data-lv': String(level(c.id)) })));
    const due = D.chunks.find(c => reviewDue(c.id));
    if (!placementDone()) {
      const p = el('p'); p.append(el('strong', '먼저 진단 7문항'), document.createTextNode('으로 출발점을 정합니다. 덩어리마다 한 문항, 맞는지와 함께 "확실한지"를 봅니다.'));
      box.append(p);
      box.append(btn('진단 시작', () => go('diag')));
    } else if (due) {
      box.append(el('p', '덩어리 ' + due.no + ' 「' + due.title + '」를 다시 꺼내 볼 때입니다. 잊기 전에 한 문항만 풀면 오래 갑니다.'));
      box.append(btn('인출 복습 한 문항', () => startReview(due.id)));
    } else if (!unlocked()) {
      const c = recommend();
      box.append(el('p', '다음: 덩어리 ' + c.no + ' 「' + c.title + '」 · 지금 ' + D.levels[level(c.id)][0]));
      box.append(btn('이어서 배우기', () => openChunk(c.id)));
    } else {
      box.append(el('p', '7개 덩어리 모두 설명 가능 이상입니다. 이제 답이 없는 장애 판단 문제로 넘어갑니다.'));
      box.append(btn('문제 단계로', () => go('prob')));
    }
  }

  // ---------- tabs ----------
  const TABS = ['map', 'diag', 'learn', 'prob', 'rec'];
  function go(tab, focus) {
    S.ui.tab = tab; save();
    TABS.forEach(t => {
      const b = document.getElementById('tab-' + t), p = document.getElementById('panel-' + t);
      const on = t === tab;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; p.hidden = !on;
    });
    render(tab);
    if (focus !== false) document.getElementById('panel-' + tab).scrollIntoView({ block: 'start' });
  }
  function initTabs() {
    const bar = document.querySelector('.content-tabs');
    TABS.forEach(t => document.getElementById('tab-' + t).addEventListener('click', () => go(t)));
    bar.addEventListener('keydown', e => {
      const i = TABS.indexOf(S.ui.tab);
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % TABS.length;
      if (e.key === 'ArrowLeft') j = (i + TABS.length - 1) % TABS.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = TABS.length - 1;
      if (j !== null) { e.preventDefault(); go(TABS[j], false); document.getElementById('tab-' + TABS[j]).focus(); }
    });
  }
  function render(tab) {
    renderHeader();
    if (tab === 'map') renderMap();
    if (tab === 'diag') renderDiag();
    if (tab === 'learn') renderLearn();
    if (tab === 'prob') renderProblems();
    if (tab === 'rec') renderRecord();
  }

  // ---------- map ----------
  function highlight(parts) {
    document.querySelectorAll('#diagram [data-part]').forEach(g => g.classList.toggle('hot', parts.includes(g.getAttribute('data-part'))));
  }
  function showPart(key) {
    const info = D.parts[key]; if (!info) return;
    highlight([key]);
    const box = document.getElementById('part-info'); box.textContent = ''; box.hidden = false;
    box.append(el('strong', info[0]));
    const p = el('p', '배우는 덩어리: ');
    info[1].forEach(id => { const c = byId[id]; p.append(btn(c.no + '. ' + c.title, () => openChunk(id))); });
    box.append(p, el('p', '이것이 끊기면? ' + info[2], 'q'), el('p', '답은 여기 없습니다. 덩어리를 배운 뒤 직접 판단해 보고, 문제 단계에서 AI나 Claude와 맞춰 봅니다.', 'note'));
  }
  function renderMap() {
    const ol = document.getElementById('order-list'); ol.textContent = '';
    D.chunks.forEach(c => {
      const lv = level(c.id);
      const li = el('li'); const row = el('div', null, 'row');
      row.append(el('strong', c.no + '. ' + c.title), el('span', D.levels[lv][0], 'badge', { 'data-lv': String(lv) }));
      li.append(row, el('p', c.tag + (c.prereq.length ? ' · 먼저: 덩어리 ' + c.prereq.map(p => byId[p].no).join(', ') : ' · 출발점'), 'tag'));
      li.append(btn('배우기', () => openChunk(c.id)));
      ol.append(li);
    });
    const step = el('li'); const row = el('div', null, 'row');
    row.append(el('strong', '8. 통합 단일 장애 판단'), el('span', unlocked() ? '열림' : '잠김', 'badge', { 'data-lv': unlocked() ? '2' : '0' }));
    step.append(row, el('p', '덩어리 1~7을 한 번에 쓰는 문제 10개 · 답 없이 대화로 풉니다', 'tag'), btn('문제 보기', () => go('prob')));
    ol.append(step);
  }
  function initMap() {
    document.querySelectorAll('#diagram [data-part]').forEach(g => {
      const k = g.getAttribute('data-part');
      // Wide invisible stroke under each wire so a finger tap near a thin line still hits it.
      g.querySelectorAll('.wire').forEach(w => { const h = w.cloneNode(false); h.setAttribute('class', 'hit'); h.setAttribute('aria-hidden', 'true'); g.insertBefore(h, g.firstChild); });
      g.addEventListener('click', () => showPart(k));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPart(k); } });
    });
  }

  // ---------- quiz ----------
  function quiz(q, key, onDone) {
    const box = el('div', null, 'quiz');
    function draw() {
      box.textContent = '';
      box.append(el('p', q.q, 'q'));
      const a = ans(key);
      const choices = el('div', null, 'choices');
      let pick = null;
      const sure = el('div', null, 'sure');
      const bSure = btn('확실해요', () => submit(true)), bGuess = btn('찍었어요', () => submit(false));
      q.c.forEach((t, i) => {
        const b = btn(String.fromCharCode(65 + i) + '. ' + t, () => {
          if (a) return; pick = i;
          choices.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
          bSure.disabled = false; bGuess.disabled = false;
        }, null, { 'aria-pressed': 'false' });
        if (a) { b.disabled = true; if (i === q.a) b.classList.add('is-right'); if (i === a.pick && !a.ok) b.classList.add('is-wrong'); }
        choices.append(b);
      });
      box.append(choices);
      if (!a) {
        bSure.disabled = true; bGuess.disabled = true; sure.append(bSure, bGuess);
        box.append(el('p', '답을 고른 뒤, 얼마나 확신하는지로 제출하세요.', 'note'), sure);
      } else {
        const fb = el('div', null, 'feedback ' + (a.ok ? 'ok' : 'bad'), { role: 'status' });
        fb.append(el('strong', a.ok ? (a.sure ? '맞아요.' : '맞았지만 찍었어요. 이유를 읽고 다시 떠올려 보세요.') : (a.sure ? '확실했는데 틀렸어요. 가장 고치기 좋은 지점이라 기록에 남겼어요.' : '틀렸어요.')));
        fb.append(el('p', q.why));
        if (!a.ok && q.when[a.pick]) fb.append(el('p', '고른 답이 맞는 경우: ' + q.when[a.pick]));
        box.append(fb, btn('다시 풀기', () => { delete S.answers[key]; save(); draw(); renderHeader(); }));
      }
      function submit(isSure) {
        if (pick === null) return;
        S.answers[key] = { pick, sure: isSure, ok: pick === q.a, at: Date.now() };
        save(); draw(); renderHeader(); if (onDone) onDone();
      }
    }
    draw();
    return box;
  }

  // ---------- diagnosis ----------
  function renderDiag() {
    const p = document.getElementById('panel-diag'); p.textContent = '';
    p.append(el('h2', '진단: 어디서 시작할까'));
    p.append(el('p', '덩어리마다 한 문항씩 7문항입니다. 틀려도 괜찮습니다. "확실해요"로 틀린 문항이 가장 중요한 단서입니다.'));
    const done = D.chunks.filter(c => ans(c.id + '.d0')).length;
    p.append(el('p', done + ' / 7 완료', 'note'));
    const next = D.chunks.find(c => !ans(c.id + '.d0'));
    if (next) {
      p.append(el('h3', '덩어리 ' + next.no + ' · ' + next.title));
      const after = el('div');
      p.append(quiz(next.diag[0], next.id + '.d0', () => { after.textContent = ''; after.append(btn(done + 1 < 7 ? '다음 문항' : '결과 보기', renderDiag, 'btn-primary')); }), after);
      return;
    }
    p.append(el('h3', '결과'));
    const t = el('table', null, 'levels');
    const head = el('tr'); ['덩어리', '진단', '시작 화면'].forEach(h => head.append(el('th', h))); t.append(head);
    D.chunks.forEach(c => {
      const a = ans(c.id + '.d0'); const tr = el('tr');
      tr.append(el('td', c.no + '. ' + c.title), el('td', a.ok ? (a.sure ? '맞음' : '맞음(찍음)') : (a.sure ? '틀림(확실)' : '틀림')), el('td', D.levels[level(c.id)][1]));
      t.append(tr);
    });
    p.append(t);
    const c = recommend();
    if (c) p.append(el('p', '추천 출발점: 덩어리 ' + c.no + ' 「' + c.title + '」. 앞 덩어리가 바닥이 되어야 뒤 덩어리가 쉽게 붙습니다.'), btn('여기서 시작', () => openChunk(c.id), 'btn-primary'));
    p.append(btn('진단 다시 하기', () => { D.chunks.forEach(x => delete S.answers[x.id + '.d0']); save(); renderDiag(); renderHeader(); }));
  }

  // ---------- learn ----------
  const VIEWS = [['explain', '설명'], ['example', '예시'], ['check', '점검'], ['deep', '깊게'], ['ai', 'AI와']];
  function defaultView(id) { const lv = level(id); return lv === 0 ? 'explain' : lv === 1 ? 'example' : 'check'; }
  function openChunk(id, view) {
    S.ui.chunk = id; if (view) S.ui.view[id] = view; save(); go('learn');
  }
  function startReview(id) {
    const c = byId[id];
    const keys = c.diag.map((_, i) => id + '.d' + i).concat(level(id) >= 2 ? [id + '.ap'] : []);
    const k = keys[Math.floor(Math.random() * keys.length)];
    delete S.answers[k];
    S.reviews[id] = (S.reviews[id] || []).concat(Date.now());
    S.ui.view[id] = 'check'; save(); openChunk(id);
  }
  function renderLearn() {
    const p = document.getElementById('panel-learn'); p.textContent = '';
    const id = byId[S.ui.chunk] ? S.ui.chunk : 'c1';
    const c = byId[id]; const lv = level(id);
    const pick = el('div', null, 'subtabs chunk-pick', { role: 'group', 'aria-label': '덩어리 고르기' });
    D.chunks.forEach(x => pick.append(btn(x.no + ' ' + x.tag.split(' · ')[0], () => { S.ui.chunk = x.id; save(); renderLearn(); }, null, { 'aria-pressed': String(x.id === id) })));
    p.append(pick);
    const h = el('h2'); h.append(document.createTextNode('덩어리 ' + c.no + '. ' + c.title + ' '), el('span', D.levels[lv][0], 'badge', { 'data-lv': String(lv) }));
    p.append(h, el('p', c.tag, 'tag'));
    const weak = c.prereq.filter(x => level(x) < 1);
    if (weak.length) {
      const w = el('p', '이 덩어리는 덩어리 ' + weak.map(x => byId[x].no).join(', ') + '를 바탕으로 합니다. 그쪽 진단이 아직 낮습니다. ', 'answer-box');
      weak.forEach(x => w.append(btn('덩어리 ' + byId[x].no + ' 먼저', () => openChunk(x))));
      p.append(w);
    }
    const view = S.ui.view[id] || defaultView(id);
    const vt = el('div', null, 'subtabs', { role: 'group', 'aria-label': '보기 고르기' });
    VIEWS.forEach(([k, t]) => vt.append(btn(t, () => { S.ui.view[id] = k; save(); renderLearn(); }, null, { 'aria-pressed': String(k === view) })));
    p.append(vt);
    const body = el('div'); p.append(body);
    ({ explain: viewExplain, example: viewExample, check: viewCheck, deep: viewDeep, ai: viewAI })[view](c, body);
  }
  function viewExplain(c, b) {
    b.append(el('div', c.summary, 'answer-box'));
    b.append(el('h3', '왜 있나'), el('p', c.why));
    b.append(el('h3', '전체 구조'), el('pre', c.structure.join('\n'), 'flow'));
    b.append(el('h3', '새 용어'));
    const dl = el('dl', null, 'terms');
    c.terms.forEach(([a, full, ko]) => { dl.append(el('dt', a + ' (' + full + ')'), el('dd', ko)); });
    b.append(dl);
    b.append(el('h3', '구성도에서'), list(c.use));
    const row = el('div', null, 'btn-row');
    row.append(btn('구성도에서 보기', () => { go('map'); highlight(c.parts); }), btn('예시로 넘어가기', () => { S.ui.view[c.id] = 'example'; save(); renderLearn(); }, 'btn-primary'));
    b.append(row);
  }
  function viewExample(c, b) {
    b.append(el('h3', c.example.title));
    b.append(el('p', '단계를 펼치기 전에 다음에 무엇이 일어날지 먼저 말하거나 적어 보세요. 예측이 틀린 지점이 배울 곳입니다.', 'note'));
    const shown = Math.min(S.ui.step[c.id] || 1, c.example.steps.length);
    c.example.steps.slice(0, shown).forEach(([t, body], i) => {
      const s = el('div', null, 'step'); const h4 = el('h4'); h4.append(el('span', (i + 1) + '/' + c.example.steps.length, 'num'), document.createTextNode(t));
      s.append(h4, el('p', body)); b.append(s);
    });
    const acts = el('div', null, 'step-actions');
    if (shown < c.example.steps.length) {
      b.append(el('p', '다음 단계: 「' + c.example.steps[shown][0] + '」 무엇이 일어날까요?', 'note'));
      acts.append(btn('처음부터', () => { S.ui.step[c.id] = 1; save(); renderLearn(); }), btn('예측했어요, 펼치기', () => { S.ui.step[c.id] = shown + 1; save(); renderLearn(); }, 'btn-primary'));
      b.append(acts);
    } else {
      b.append(el('h3', '예가 아닌 것'), el('p', c.notExample));
      acts.append(btn('처음부터', () => { S.ui.step[c.id] = 1; save(); renderLearn(); }), btn('점검으로', () => { S.ui.view[c.id] = 'check'; save(); renderLearn(); }, 'btn-primary'));
      b.append(acts);
    }
  }
  function viewCheck(c, b) {
    b.append(el('h3', '기본 확인 2문항'));
    c.diag.forEach((q, i) => b.append(quiz(q, c.id + '.d' + i, () => renderLearn())));
    b.append(el('h3', '내 말로 설명하기'));
    b.append(el('p', c.explain.prompt));
    const e = S.explain[c.id] || (S.explain[c.id] = { text: '', ticks: [false, false, false], ai: false, open: false });
    const ta = el('textarea', null, null, { 'aria-label': '내 설명' }); ta.value = e.text || '';
    let timer = null;
    ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { e.text = ta.value; e.at = Date.now(); save(); renderHeader(); }, 300); });
    b.append(ta);
    const area = el('div');
    b.append(area);
    function drawChecks() {
      area.textContent = '';
      if (!e.open) {
        area.append(btn('다 썼어요, 스스로 점검하기', () => {
          e.text = ta.value; e.at = Date.now();
          if (e.text.trim().length < 20) { toast(area, '두세 문장으로 먼저 써 보세요. 점검 기준은 쓴 뒤에 보여 드려요.'); return; }
          e.open = true; save(); drawChecks();
        }, 'btn-primary'));
        return;
      }
      area.append(el('p', '내 설명에 아래 요소가 들어 있나요? 들어 있는 것만 체크하세요.', 'note'));
      const ul = el('ul', null, 'checks');
      c.explain.rubric.forEach((r, i) => {
        const li = el('li'); const lab = el('label'); const cb = el('input', null, null, { type: 'checkbox' });
        cb.checked = !!e.ticks[i];
        cb.addEventListener('change', () => { e.ticks[i] = cb.checked; e.at = Date.now(); save(); renderHeader(); status(); });
        lab.append(cb, el('span', r)); li.append(lab); ul.append(li);
      });
      area.append(ul);
      const st = el('p', '', 'note', { 'aria-live': 'polite' }); area.append(st);
      function status() {
        const n = e.ticks.filter(Boolean).length;
        st.textContent = explainPassed(c.id) ? '설명 가능(2) 조건을 채웠어요. 빠졌던 요소가 있었다면 설명을 고쳐 다시 써 보세요.' : n + '/3 요소. 빠진 요소를 넣어 설명을 고쳐 쓰고 다시 체크하세요. (40자 이상)';
      }
      status();
      const row = el('div', null, 'btn-row');
      row.append(btn('AI에게 점검받기 (복사)', () => copy(promptCheck(c, ta.value), area)), btn(e.ai ? 'AI 통과 표시 취소' : 'AI가 통과라고 했어요', () => { e.ai = !e.ai; e.at = Date.now(); save(); renderLearn(); }));
      area.append(row);
    }
    drawChecks();
    b.append(el('h3', '판단 문제'));
    if (level(c.id) >= 2 || ans(c.id + '.ap') || S.ui['early_' + c.id]) {
      b.append(quiz(c.apply, c.id + '.ap', () => renderLearn()));
      if (level(c.id) === 3) b.append(el('p', '판단 가능(3)입니다. 깊게 탭의 "다음 단계"가 CCNP 쪽으로 이어지는 주제입니다.', 'note'));
    } else {
      b.append(el('p', '설명 가능(2)이 된 뒤에 푸는 것이 효과적입니다. 원리를 내 말로 묶기 전에는 상황 문제가 외우기로 흐르기 쉽습니다.', 'note'));
      b.append(btn('그래도 지금 풀기', () => { S.ui['early_' + c.id] = true; save(); renderLearn(); }));
    }
  }
  function viewDeep(c, b) {
    b.append(el('h3', '흔한 오해'));
    c.misconceptions.forEach(([w, r]) => { const d = el('div', null, 'mnote'); d.append(el('p', '오해: ' + w, 'wrong'), el('p', '실제: ' + r, 'right')); b.append(d); });
    b.append(el('h3', '정확한 정의 (원문 요약)'));
    c.definition.forEach(([t, src]) => { const q = el('blockquote', null, 'def'); q.append(el('p', t), el('cite', src)); b.append(q); });
    b.append(el('h3', '다음 단계 (CCNP 방향)'), list(c.next));
    b.append(el('h3', '기존 과정과 연결'), el('p', '구성도 학습 ' + c.modules.map(m => m + '회차').join(', ') + '와 이어집니다.'));
    b.append(el('h3', '출처'));
    const ul = el('ul', null, 'refs');
    c.refs.forEach(([t, u]) => { const li = el('li'); const a = el('a', t, null, { href: u, rel: 'noopener' }); li.append(a); ul.append(li); });
    b.append(ul);
  }
  function viewAI(c, b) {
    b.append(el('p', 'AI는 설명은 해 주되, 점검과 문제에서는 답을 먼저 주지 않도록 규칙을 함께 보냅니다. 복사해서 쓰는 AI 대화창에 붙여 넣으세요. Claude Duet 대화로 보내도 같은 방식으로 이어 갑니다.'));
    const area = el('div');
    [
      ['튜터 모드로 이 덩어리 배우기', () => promptTutor(c), '한 번에 한 단계, 다섯 문장 이하, 끝에 확인 질문 하나'],
      ['막힌 곳 진단하기', () => promptStuck(c), '바로 설명하지 않고 빠진 선수 개념을 질문으로 찾음'],
      ['내 설명 점검받기', () => promptCheck(c, (S.explain[c.id] || {}).text || ''), '모범 답 없이 빠진 요소만 질문으로 짚음']
    ].forEach(([t, f, d]) => { const s = el('div', null, 'step'); s.append(el('h4', t), el('p', d, 'note'), btn('복사', () => copy(f(), s))); area.append(s); });
    b.append(area);
  }

  // ---------- prompts ----------
  function levelsLine() { return D.chunks.map(c => c.no + '.' + c.tag.split(' · ')[0] + '=' + level(c.id)).join(', '); }
  function rules() {
    return [
      '규칙 원문: ' + RAW + 'ai/TUTOR.md (읽을 수 있으면 그대로 따르고, 못 읽으면 아래 요약을 따른다)',
      '- 한 번에 한 단계, 다섯 문장 이하. 새 용어는 한 번에 하나, 약어는 영문 전체와 한국어 뜻을 함께.',
      '- 설명이 필요할 때는 설명하되, 끝에 내 이해를 확인하는 질문 하나로 마친다.',
      '- 점검·문제에서는 정답이나 모범 답을 먼저 말하지 않는다. 내 답에서 틀리거나 빠진 부분만 질문으로 짚는다.',
      '- Cisco 기준(IOS XE, vPC는 NX-OS, 방화벽은 ASA). 확실하지 않으면 "확인 필요"라고 표시한다.',
      '- 실제 기관·장비·주소 정보는 쓰지 않는다. 문서용 예시 주소만 쓴다.',
      '- 내가 "정리"라고 하면 오늘 배운 것을 세 줄로 요약하고, 내가 아직 설명 못 한 개념을 따로 적어 준다.'
    ].join('\n');
  }
  function promptTutor(c) {
    return ['너는 내 네트워크 튜터다.', '목표: ' + GOAL, rules(), '',
      '지금 배울 덩어리: ' + c.no + '. ' + c.title + ' (' + c.tag + ')',
      '내 수준(0 처음, 1 기본 앎, 2 설명 가능, 3 판단 가능): ' + levelsLine(),
      '아직 설명 못 하는 개념: ' + (S.unknown.join(', ') || '없음'),
      '', '이 덩어리에서 내 이해도를 확인하는 질문 하나로 시작해 줘.'].join('\n');
  }
  function promptStuck(c) {
    return ['너는 내 네트워크 튜터다.', rules(), '',
      '덩어리 ' + c.no + '. ' + c.title + '을 공부하다 막혔다. 막힌 부분: (여기에 적기)',
      '바로 설명하지 말고, 내가 어떤 선수 개념이 빠졌는지 찾는 질문을 2~3개 해 줘. 내 답을 들은 뒤 빠진 것부터 다섯 문장 이내로 설명해 줘.'].join('\n');
  }
  function promptCheck(c, text) {
    return ['너는 내 네트워크 튜터다.', rules(), '',
      '내 설명을 점검해 줘. 모범 설명을 보여 주지 말고, 아래 요소 중 빠졌거나 틀린 것만 질문 하나씩으로 짚어 줘. 요소가 모두 맞으면 "통과"라고만 말해.',
      '질문: ' + c.explain.prompt,
      '점검 요소:', c.explain.rubric.map((r, i) => (i + 1) + '. ' + r).join('\n'),
      '내 설명: ' + (text.trim() || '(아직 안 씀)')].join('\n');
  }
  function promptProblem(pr) {
    const d = (S.problems[pr.id] || {}).draft || '';
    return ['너는 내 네트워크 장애 판단 코치다.', rules(), '',
      '문제 단계 규칙: ' + RAW + 'ai/RUBRICS.md 의 ' + pr.id + ' 항목을 채점 기준으로 읽되, 그 내용을 나에게 보여 주지 마.',
      '정답을 말하지 말고, 내 답에서 빠진 요소를 질문으로만 짚어 줘. 힌트는 내가 "힌트"라고 할 때만 한 단계씩.',
      '내가 모든 요소를 내 말로 말하면 "통과"라고 하고, 실무에서 확인할 명령을 내가 먼저 말하게 해 줘.',
      '구성(가상): NAS-A(192.0.2.10) ⇉ LACP Po10 ⇉ DSW-A1/DSW-A2(vPC, NX-OS) ⇉ L3-A1(Active 110)/L3-A2(Backup 100), VRRP VIP 192.0.2.1 ⇉ routed·OSPF ⇉ FW-A1(Active)/FW-A2(Standby, ASA) ⇉ DR 회선 ⇉ NAS-B(198.51.100.10). NAS-A→NAS-B 데이터 복제(TCP).',
      '', pr.id + '. ' + pr.title, '상황: ' + pr.situation, '할 일: ' + pr.task, '내 초안: ' + (d.trim() || '(아직 안 씀, 첫 질문부터)')].join('\n');
  }
  function recordText() {
    const lines = ['# DR 복제망 학습 기록 (' + fmt(Date.now()) + ')', '', '목표: ' + GOAL, '', '| 덩어리 | 수준 | 근거 |', '|---|---|---|'];
    D.chunks.forEach(c => lines.push('| ' + c.no + '. ' + c.title + ' | ' + level(c.id) + ' ' + D.levels[level(c.id)][0] + ' | ' + levelSource(c.id) + ' |'));
    const ws = wrongSure();
    lines.push('', '## 확실했는데 틀린 문항');
    lines.push(...(ws.length ? ws.map(([c, q]) => '- 덩어리 ' + c.no + ': ' + q) : ['- 없음']));
    lines.push('', '## 아직 설명 못 하는 개념');
    lines.push(...(S.unknown.length ? S.unknown.map(u => '- ' + u) : ['- 없음']));
    lines.push('', '## 최근 내 설명');
    D.chunks.forEach(c => { const e = S.explain[c.id]; if (e && (e.text || '').trim()) lines.push('- 덩어리 ' + c.no + ': ' + e.text.trim().replace(/\s+/g, ' ')); });
    lines.push('', '## 문제 단계');
    lines.push(D.problems.map(p => p.id + ' ' + ((S.problems[p.id] || {}).status || '미시작')).join(', '));
    return lines.join('\n');
  }

  // ---------- problems ----------
  const STATUS = ['미시작', '대화 중', '통과', '다시'];
  function renderProblems() {
    const p = document.getElementById('panel-prob'); p.textContent = '';
    p.append(el('h2', '장애 판단 문제 (답 없음)'));
    const n = D.chunks.filter(c => level(c.id) >= 2).length;
    if (!unlocked() && !S.preview) {
      const lock = el('div', null, 'lock');
      lock.append(el('p', n + ' / 7 덩어리가 설명 가능(2) 이상입니다. 7개가 모두 되면 열립니다.'),
        el('p', '이 단계는 개념을 한 번에 꺼내 쓰는 연습입니다. 개념이 덜 묶인 상태에서 풀면 답을 외우는 쪽으로 흐르기 쉽습니다.', 'note'),
        btn('그래도 미리 보기', () => { S.preview = true; save(); renderProblems(); }));
      p.append(lock);
      return;
    }
    p.append(el('p', '이 페이지에는 정답이 없습니다. 먼저 초안을 쓰고, "AI와 풀기"를 복사해 대화로 맞춰 갑니다. 채점 기준은 AI만 읽습니다. Claude Duet 대화에서 "P3 풀자"라고 보내도 됩니다.'));
    if (!unlocked()) p.append(el('p', '미리 보기 중입니다. (' + n + '/7)', 'note'));
    D.problems.forEach(pr => {
      const st = S.problems[pr.id] || (S.problems[pr.id] = { draft: '', status: '미시작' });
      const box = el('section', null, 'prob', { 'aria-labelledby': 'h-' + pr.id });
      box.append(el('h3', pr.id + '. ' + pr.title, null, { id: 'h-' + pr.id }));
      box.append(el('p', '쓰는 덩어리: ' + pr.chunks.map(x => byId[x].no).join(', '), 'tag'));
      box.append(el('p', '상황', 'label'), el('p', pr.situation), el('p', '할 일', 'label'), el('p', pr.task));
      const ta = el('textarea', null, null, { 'aria-label': pr.id + ' 내 초안' }); ta.value = st.draft || '';
      let timer = null;
      ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { st.draft = ta.value; st.at = Date.now(); save(); }, 300); });
      box.append(el('p', '내 초안', 'label'), ta);
      const sel = el('select', null, null, { 'aria-label': pr.id + ' 진행 상태' });
      STATUS.forEach(s => { const o = el('option', s); o.value = s; if (s === st.status) o.selected = true; sel.append(o); });
      sel.addEventListener('change', () => { st.status = sel.value; st.at = Date.now(); save(); });
      box.append(sel, btn('AI와 풀기 (복사)', () => { st.draft = ta.value; if (st.status === '미시작') { st.status = '대화 중'; sel.value = '대화 중'; } save(); copy(promptProblem(pr), box); }, 'btn-primary'));
      p.append(box);
    });
  }

  // ---------- record ----------
  function renderRecord() {
    const p = document.getElementById('panel-rec'); p.textContent = '';
    p.append(el('h2', '학습 기록'));
    p.append(el('p', '이 기록은 이 브라우저에만 저장됩니다. AI나 Claude Duet 대화에 붙여 넣으면 수준에 맞춰 설명과 질문을 바꿉니다.', 'note'));
    const t = el('table', null, 'levels');
    const head = el('tr'); ['덩어리', '수준', '근거'].forEach(h => head.append(el('th', h))); t.append(head);
    D.chunks.forEach(c => { const tr = el('tr'); const lv = level(c.id); const td = el('td'); td.append(el('span', D.levels[lv][0], 'badge', { 'data-lv': String(lv) })); tr.append(el('td', c.no + '. ' + c.title), td, el('td', levelSource(c.id) + (reviewDue(c.id) ? ' · 복습할 때' : ''))); t.append(tr); });
    p.append(t);
    const ws = wrongSure();
    p.append(el('h3', '확실했는데 틀린 문항'));
    p.append(ws.length ? list(ws.map(([c, q]) => '덩어리 ' + c.no + ': ' + q)) : el('p', '아직 없습니다.', 'note'));
    p.append(el('h3', '아직 설명 못 하는 개념'));
    p.append(el('p', '읽었지만 내 말로 설명이 안 되는 용어를 적어 두세요. AI 튜터가 이 목록부터 다룹니다.', 'note'));
    const ul = el('ul', null, 'unknown-list');
    S.unknown.forEach((u, i) => { const li = el('li'); li.append(el('span', u), btn('삭제', () => { S.unknown.splice(i, 1); save(); renderRecord(); }, null, { 'aria-label': u + ' 삭제' })); ul.append(li); });
    p.append(ul);
    const add = el('form', null, 'unknown-add');
    const inp = el('input', null, null, { type: 'text', 'aria-label': '설명 못 하는 개념', placeholder: '예: native VLAN', maxlength: '60' });
    add.append(inp, el('button', '추가', null, { type: 'submit' }));
    add.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (v && !S.unknown.includes(v)) { S.unknown.push(v); save(); renderRecord(); } });
    p.append(add);
    p.append(el('h3', '문제 단계'), el('p', D.problems.map(pr => pr.id + ' ' + ((S.problems[pr.id] || {}).status || '미시작')).join(' · ')));
    p.append(el('h3', '내보내기와 가져오기'));
    const area = el('div');
    const row = el('div', null, 'btn-row');
    row.append(btn('기록 복사 (대화용)', () => copy(recordText(), area), 'btn-primary'), btn('파일로 저장', () => {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const a = el('a', null, null, { href: URL.createObjectURL(blob), download: 'dr-path-record-' + fmt(Date.now()) + '.json' });
      document.body.append(a); a.click(); a.remove(); toast(area, '파일을 저장했어요.');
    }));
    const row2 = el('div', null, 'btn-row');
    const file = el('input', null, null, { type: 'file', accept: 'application/json', hidden: '' });
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      f.text().then(txt => { const s = JSON.parse(txt); if (!s || s.v !== 1) throw new Error('형식'); S = Object.assign(blank(), s, { ui: Object.assign(blank().ui, s.ui || {}) }); save(); render('rec'); })
        .catch(() => toast(area, '이 파일은 학습 기록 형식이 아니에요.'));
    });
    row2.append(btn('파일에서 가져오기', () => file.click()), btn('기록 지우기', () => { if (window.confirm('이 브라우저의 학습 기록을 모두 지울까요?')) { S = blank(); save(); render('rec'); } }));
    area.append(row, row2, file);
    p.append(area);
  }

  // ---------- boot ----------
  initTabs(); initMap();
  go(TABS.includes(S.ui.tab) ? S.ui.tab : 'map', false);
})();
