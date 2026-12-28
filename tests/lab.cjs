const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
const source = read('tool.js');
const routes = ['', 'pt/', 'es/', 'fr/', 'de/'];
const responseContracts={
  "en": {
    "note": "For a fictional 5-minute first-response target and 3 tickets, the first responses are 0, 5 and 10 minutes: early, on time and late. Enter each row’s target and response manually in the separate SLA monitor and compare only its first-response result. The monitor’s resolution fields (240 and 270 minutes by default) are a different example; this CSV contains no resolution times. Do not infer resolution compliance or a real SLA finding. No rows are transferred automatically. The file contains fictional examples for practice only.",
    "href": "https://ziontechgroup.com/agent-sla-monitor/#sla-check",
    "label": "Check service targets",
    "lang": "en"
  },
  "pt": {
    "note": "Com prazo fictício de 5 minutos para a primeira resposta e 3 chamados, os tempos são 0, 5 e 10 minutos: antecipado, no limite e atrasado. Digite manualmente o prazo e a resposta de cada linha no monitor de SLA separado e compare somente o resultado da primeira resposta. Os campos de resolução do monitor (240 e 270 minutos por padrão) são outro exemplo; este CSV não contém tempos de resolução. Não presuma conformidade de resolução nem constatação real de SLA. Nenhuma linha é transferida automaticamente. O arquivo contém apenas exemplos fictícios para treino.",
    "href": "https://ziontechgroup.com/agent-sla-monitor/pt/#sla-check",
    "label": "Conferir prazos de SLA",
    "lang": "pt-BR"
  },
  "es": {
    "note": "Con un plazo ficticio de primera respuesta de 5 minutos y 3 tickets, las respuestas son de 0, 5 y 10 minutos: anticipada, en el límite y tardía. Introduzca manualmente el plazo y la respuesta de cada fila en el monitor de SLA independiente y compare solo el resultado de primera respuesta. Los campos de resolución del monitor (240 y 270 minutos por defecto) son otro ejemplo; este CSV no contiene tiempos de resolución. No deduzca cumplimiento de resolución ni una constatación real de SLA. No se transfieren filas automáticamente. El archivo solo contiene ejemplos ficticios para practicar.",
    "href": "https://ziontechgroup.com/agent-sla-monitor/es/#sla-check",
    "label": "Comprobar plazos del SLA",
    "lang": "es"
  },
  "fr": {
    "note": "Pour un délai fictif de première réponse de 5 minutes et 3 tickets, les réponses arrivent à 0, 5 et 10 minutes : en avance, à temps et en retard. Saisissez manuellement le délai et la réponse de chaque ligne dans le suivi SLA distinct et comparez uniquement le résultat de première réponse. Les champs de résolution du suivi (240 et 270 minutes par défaut) constituent un autre exemple ; ce CSV ne contient aucun délai de résolution. N’en déduisez ni conformité de résolution ni constat SLA réel. Aucune ligne n’est transférée automatiquement. Le fichier contient uniquement des exemples fictifs.",
    "href": "https://ziontechgroup.com/agent-sla-monitor/fr/#sla-check",
    "label": "Vérifier les délais du SLA",
    "lang": "fr"
  },
  "de": {
    "note": "Bei einem fiktiven Erstreaktionsziel von 5 Minuten und 3 Tickets liegen die Antwortzeiten bei 0, 5 und 10 Minuten: früher, genau zur Frist und zu spät. Tragen Sie Ziel und Antwortzeit jeder Zeile manuell in den separaten SLA-Monitor ein und vergleichen Sie ausschließlich das Ergebnis der ersten Antwort. Die Lösungsfelder des Monitors (standardmäßig 240 und 270 Minuten) sind ein anderes Beispiel; diese CSV enthält keine Lösungszeiten. Leiten Sie daraus weder die Einhaltung der Lösungsfrist noch eine tatsächliche SLA-Feststellung ab. Zeilen werden nicht automatisch übertragen. Die Datei enthält ausschließlich fiktive Übungsbeispiele.",
    "href": "https://ziontechgroup.com/agent-sla-monitor/de/#sla-check",
    "label": "SLA-Fristen prüfen",
    "lang": "de"
  }
};
function responseScope(html,v){
 const link='<a id="response-check-link" href="'+v.href+'" lang="'+v.lang+'" hreflang="'+v.lang+'" aria-describedby="response-scope-note">'+v.label+'</a>';
 assert.ok(html.includes('<p id="response-scope-note">'+v.note+'</p>'+link));
 assert.equal((html.match(/(?:^|\s)id="response-check-link"/g)||[]).length,1);
 assert.equal((html.match(/<a /g)||[]).length,26);
 assert.ok(read('README.md').includes(v.href));
 assert.equal(new URL(v.href).search,'');
}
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
    const v=responseContracts[lang.replace('/','')||'en'];
    responseScope(html,v);
    assert.equal(labels[13],v.note);
    assert.throws(()=>responseScope(html.replace(v.href,'https://ziontechgroup.com/agent-sla-monitor/'),v));
    assert.throws(()=>responseScope(html.replace('id="response-check-link"','data-id="response-check-link"'),v));
    assert.throws(()=>responseScope(html.replace(v.note,'Resolution compliance established.'),v));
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
    for (const [n, goal] of [[6, 30], [1, 5], [3, 5], [100, 1440]]) {
      els.count.valueAsNumber = n;
      els.target.valueAsNumber = goal;
      els.tickets.submit();
      const rows = els.rows.items.map(tr => tr.items.map(td => td.textContent));
      assert.equal(rows.length, n);
      assert.ok(rows.every(row=>row.length===4));
      if(n===3&&goal===5)assert.deepEqual(rows.map(row=>row.slice(1,3)),[[5,0],[5,5],[5,10]]);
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
