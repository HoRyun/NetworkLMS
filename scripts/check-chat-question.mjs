import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert.match(html, /js\/chat-question\.js/);
assert.doesNotMatch(html, /js\/gemini-panel\.js|id="gemini-panel"/);
assert.match(html, /id="save-notion"/);
const script = readFileSync(new URL('../js/chat-question.js', import.meta.url), 'utf8');
const academy = readFileSync(new URL('../js/academy.js', import.meta.url), 'utf8');
assert.match(academy, /academyChatQuestion\?\.setLesson/);
const ids = [...script.matchAll(/el\('([^']+)'\)/g)].map(match => match[1]);
const elements = Object.fromEntries(ids.map(id => {
  assert.ok(html.includes('id="' + id + '"'), id + ' missing from HTML');
  return [id, {
    value: '', textContent: '', disabled: false, handlers: {},
    addEventListener(name, handler) { this.handlers[name] = handler; },
    focus() { this.focused = true; },
    select() { this.selected = true; },
    scrollIntoView() { this.scrolled = true; },
  }];
}));
const el = id => elements[id];
const trigger = (id, name) => el(id).handlers[name]({ preventDefault() {} });
const storage = new Map();
const clipboard = [];
let clipboardBlocked = false;
const window = {};
runInNewContext(script, {
  window, URL, document: { getElementById: el },
  localStorage: {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  },
  navigator: { clipboard: { async writeText(value) {
    if (clipboardBlocked) throw new Error('blocked');
    clipboard.push(value);
  } } },
  fetch() { throw new Error('Question panel must not fetch'); },
});
const lesson = { week: 'Week 01', id: 'w01-d01', slot: 'am', session: '출근', title: 'OSI', objective: '계층 구분' };
window.academyChatQuestion.setLesson(lesson);
assert.equal(el('chat-copy').disabled, true);
trigger('chat-question-shortcut', 'click');
assert.equal(el('chat-question-panel').open, true);
assert.equal(el('chat-question-panel').scrolled, true);
assert.equal(el('chat-question').focused, true);
el('chat-question').value = 'ARP란 무엇인가?';
trigger('chat-question', 'input');
assert.equal(el('chat-copy').disabled, false);
for (const fragment of ['Week 01', 'w01-d01', '출근', 'OSI', '계층 구분', 'ARP란 무엇인가?', '영어 풀네임']) {
  assert.ok(el('chat-prompt').value.includes(fragment), fragment);
}
await trigger('chat-question-form', 'submit');
assert.equal(clipboard[0], el('chat-prompt').value);
assert.match(el('chat-question-status').textContent, /복사 완료/);
clipboardBlocked = true;
await trigger('chat-question-form', 'submit');
assert.ok(el('chat-prompt').focused && el('chat-prompt').selected);
assert.match(el('chat-question-status').textContent, /직접 복사/);
window.academyChatQuestion.setLesson({ ...lesson, slot: 'pm', session: '퇴근' });
assert.equal(el('chat-question').value, '');
assert.equal(el('chat-prompt').value, '');
assert.equal(el('chat-copy').disabled, true);
assert.equal(el('chat-open').href, 'https://chatgpt.com/');
for (const bad of ['javascript:alert(1)', 'https://chatgpt.com.evil.test/g/g-p-123/project', 'https://chatgpt.com/c/123', 'https://x@chatgpt.com/g/g-p-123/project']) {
  el('chat-project-url').value = bad;
  trigger('chat-project-form', 'submit');
  assert.equal(el('chat-open').href, 'https://chatgpt.com/');
  assert.equal(storage.size, 0);
}
el('chat-project-url').value = 'https://chatgpt.com/g/g-p-example/project?tracking=x';
trigger('chat-project-form', 'submit');
assert.equal(el('chat-open').href, 'https://chatgpt.com/g/g-p-example/project');
assert.equal(storage.get('academy-chatgpt-project-url'), el('chat-open').href);
trigger('chat-project-reset', 'click');
assert.equal(storage.size, 0);
assert.equal(el('chat-open').href, 'https://chatgpt.com/');
console.log('ChatGPT handoff: prompt, copy, manual fallback, session reset, safe project link and reset passed');
