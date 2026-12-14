'use strict';
const byId = id => document.getElementById(id);
const words = JSON.parse(byId('words').textContent);
const lab = byId('tickets');
const dataset = byId('dataset');
let csv;
function resetRows() {
  byId('output').hidden = true;
  byId('rows').replaceChildren();
  if (csv) {
    URL.revokeObjectURL(csv);
    csv = undefined;
  }
  byId('download').removeAttribute('href');
}
lab.addEventListener('input', resetRows);
lab.addEventListener('submit', event => {
  event.preventDefault();
  resetRows();
  if (!lab.reportValidity()) { return; }
  const count = byId('count').valueAsNumber;
  const target = byId('target').valueAsNumber;
  const table = [words.slice(5, 9)];
  for (let i = 0; i < count; i++) {
    const delta = i % 3 - 1;
    const values = ['TEST-' + String(i + 1).padStart(3, '0'), target, target + delta * 5, words[10 + delta]];
    const row = document.createElement('tr');
    for (const value of values) {
      const td = document.createElement('td');
      td.textContent = value;
      row.append(td);
    }
    byId('rows').append(row);
    table.push(values);
  }
  const text = table.map(line => line.map(x => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n');
  csv = URL.createObjectURL(new Blob(['\ufeff', text], {type: 'text/csv;charset=utf-8'}));
  byId('download').href = csv;
  byId('summary').textContent = words[23] + ' · ' + count;
  byId('output').hidden = false;
  byId('summary').focus();
});
dataset.addEventListener('input', () => byId('o').replaceChildren());
dataset.addEventListener('submit', event => {
  event.preventDefault();
  if (!dataset.reportValidity()) { return; }
  const description = byId('p').value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const suggestions = [];
  if (/patient|paciente|health|hipaa|saude|salud|sante|gesundheit/.test(description)) { suggestions.push(words[18]); }
  if (/train|model|\bml\b|trein|entren|entrain|modell/.test(description)) { suggestions.push(words[19]); }
  if (/shar|partner|vendor|compart|parceir|socio|partag|partenaire|teilen|fornecedor|proveedor|fournisseur|lieferant/.test(description)) { suggestions.push(words[20]); }
  suggestions.push(words[21]);
  const heading = document.createElement('h3');
  heading.textContent = words[24];
  const list = document.createElement('ul');
  for (const tip of suggestions) {
    const li = document.createElement('li');
    li.textContent = tip;
    list.append(li);
  }
  byId('o').replaceChildren(heading, list);
  byId('o').focus();
});
