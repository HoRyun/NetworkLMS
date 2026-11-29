import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

class Element {
  constructor(tag, textContent = '') {
    this.tag = tag;
    this.textContent = textContent;
    this.children = [];
    this.listeners = {};
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(event, handler) { this.listeners[event] = handler; }
  setAttribute() {}
  focus() {}
  click() { this.listeners.click?.(); }
}
const flatten = (node, tag) => [
  ...(node.tag === tag ? [node] : []),
  ...node.children.flatMap(child => flatten(child, tag)),
];
const window = {};
const document = {
  createElement: tag => new Element(tag),
  createTextNode: text => new Element('#text', text),
};
for (const path of ['data/evidence.js', 'js/quality.js']) {
  runInNewContext(readFileSync(new URL('../' + path, import.meta.url), 'utf8'), { window, document });
}
const evidence = window.academyEvidence;
for (const [track, types] of Object.entries(evidence.cases)) {
  assert.equal(flatten(window.academyQuality.sourceCatalog(track), 'details').length, types.length);
  for (const [id, label, references] of types) {
    assert(references.every(key => evidence.sources[key]?.[2].startsWith('https://')));
    const view = new Element('div');
    const widget = window.academyQuality.mount(view, {
      track, key: track === 'network' ? 'w01-d01' : id, title: '검증용 수업',
    });
    const select = flatten(view, 'select')[0];
    const [retry, generate, search] = flatten(view, 'button');
    assert.equal(retry.disabled, true);
    select.value = id;
    generate.click();
    const prompts = () => flatten(view, 'ol')[0].children.map(row => row.children[0].textContent);
    const answers = () => flatten(view, 'ol')[0].children.map(row => row.children[1].children[1].textContent);
    assert.equal(prompts().length, 3, label);
    assert(answers().every(Boolean));
    if (id === 'c') {
      assert.deepEqual(answers(), ['4', '3, 2', '4, 3']);
      generate.click();
      assert.deepEqual(answers(), ['4', '4, 2', '5, 4']);
    }
    if (id === 'python') {
      assert.deepEqual(answers(), ['[3,5,7]', '[3,4]', '[3,4,99]']);
    }
    if (id === 'reading') assert.deepEqual(answers(), ['4, 6', '3', '4']);
    if (id === 'sql') assert.deepEqual(answers(), ['4, 3', '3, 1', 'score IS NULL']);
    widget.setWeak(track === 'network' ? ['next-hop-mac'] : [0]);
    assert.equal(select.value, track === 'network' ? 'hop' : id);
    assert.equal(retry.disabled, false);
    retry.click();
    assert.equal(prompts().length, 3);
    flatten(view, 'input')[0].value = '미등록 개념';
    search.click();
    assert.match(flatten(view, 'textarea')[0].value, /미등록 개념.*공식 출제기준/);
  }
}
console.log('Source links, practice generation, answer fixtures, mistake mapping and fallback passed');
