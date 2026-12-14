const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
const source = read('tool.js');
const routes = ['', 'pt/', 'es/', 'fr/', 'de/'];
function element() {
  return {
    items: [], hidden: true,
    append(...children) { this.items.push(...children); },
    replaceChildren(...children) { this.items = children; },
    addEventListener(name, fn) { this[name] = () => fn({preventDefault() {}}); },
    removeAttribute(key) { delete this[key]; },
    focus() {}, reportValidity() { return true; }
  };
}
for (const lang of routes) {
  const html = read(lang + 'index.html');
  const words = html.match(/<script id="words" type="application\/json">([^<]+)<\/script>/)[1];
  const labels = JSON.parse(words);
  test((lang || 'en') + ' links and labels', () => {
    assert.equal(labels.length, 25);
    for (const path of routes) {
      assert.ok(html.includes('href="https://ziontechgroup.com/synthetic-data-lab/' + path + '" hreflang='));
    }
    assert.ok(html.includes('/agent-sla-monitor/' + lang + '"'));
    assert.ok(html.includes('/discovery/#dq'));
    assert.doesNotMatch(html, /\$99/);
  });
  test((lang || 'en') + ' boundaries, matching CSV and reset', async () => {
    const els = Object.fromEntries(Array.from(html.matchAll(/ id="([^"]+)"/g), m => [m[1], element()]));
    els.words.textContent = words;
    let file;
    const URL = {createObjectURL(blob) { file = blob; return 'sample'; }, revokeObjectURL() { file = null; }};
    const document = {getElementById: key => els[key], createElement: element};
    vm.runInNewContext(source, {document, URL, Blob});
    els.p.value = 'model health partner UNPUBLISHED';
    els.dataset.submit();
    assert.equal(els.o.items[1].items.length, 4);
    for (const [n, goal] of [[6, 30], [1, 5], [100, 1440]]) {
      els.count.valueAsNumber = n;
      els.target.valueAsNumber = goal;
      els.tickets.submit();
      const rows = els.rows.items.map(tr => tr.items.map(td => td.textContent));
      assert.equal(rows.length, n);
      for (const [i, row] of rows.entries()) {
        assert.deepEqual(row.slice(1), [goal, goal + [-5, 0, 5][i % 3], labels[9 + i % 3]]);
      }
      const text = await file.text();
      assert.doesNotMatch(text, /UNPUBLISHED/);
      assert.deepEqual(text.split('\r\n').slice(1), rows.map(row => '"' + row.join('","') + '"'));
      els.tickets.input();
      assert.equal(file, null);
      assert.equal(els.download.href, undefined);
      assert.equal(els.output.hidden, true);
    }
  });
}
