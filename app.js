const KEY = 'report-draft';
const form = document.getElementById('form');
const preview = document.getElementById('preview');

for (const [key, title] of Report.SECTIONS) {
  const label = document.createElement('label');
  label.textContent = title;
  const area = document.createElement('textarea');
  area.name = key;
  area.rows = 4;
  label.append(area);
  document.getElementById('sections').append(label);
}

const read = () => Object.fromEntries(new FormData(form));

function render() {
  const data = read();
  preview.innerHTML = Report.buildReport(data);
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  for (const [name, value] of Object.entries(saved)) {
    if (form.elements[name]) form.elements[name].value = value;
  }
} catch {}

form.addEventListener('input', render);
form.addEventListener('submit', (event) => event.preventDefault());
document.getElementById('print').addEventListener('click', () => window.print());
document.getElementById('word').addEventListener('click', () => {
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:'Times New Roman';font-size:12pt}.cover{text-align:center;page-break-after:always}table{margin:auto;border-collapse:collapse}td,th{border:1px solid #000;padding:6px}</style></head><body>${preview.innerHTML}</body></html>`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html], { type: 'application/msword' }));
  link.download = 'micro-project-report.doc';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
document.getElementById('clear').addEventListener('click', () => {
  if (!confirm('Clear the whole draft?')) return;
  form.reset();
  render();
});

const result = document.getElementById('result');
const file = document.getElementById('file');

function add(tag, content, parent = result) {
  const node = document.createElement(tag);
  node.textContent = content;
  parent.append(node);
  return node;
}

function download(name, content, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

document.getElementById('check').addEventListener('click', () => {
  const issues = Tools.checkReport(read());
  result.replaceChildren();
  add('h3', issues.length ? `${issues.length} things to fix` : 'No problems found');
  for (const issue of issues) add('p', issue);
});

document.getElementById('viva').addEventListener('click', () => {
  const cards = Tools.vivaQuestions(read());
  result.replaceChildren();
  add('h3', cards.length ? 'Answer aloud, then tap to see your notes' : 'Fill some sections first');
  for (const card of cards) {
    const details = add('details', '');
    add('summary', card.question, details);
    add('p', card.answer, details);
  }
});

document.getElementById('share').addEventListener('click', () => {
  download('team-draft.json', JSON.stringify(read(), null, 2), 'application/json');
});
document.getElementById('merge').addEventListener('click', () => file.click());
file.addEventListener('change', async () => {
  if (!file.files[0]) return;
  result.replaceChildren();
  try {
    const { merged, conflicts } = Tools.mergeDrafts(read(), JSON.parse(await file.files[0].text()));
    for (const [name, value] of Object.entries(merged)) {
      if (form.elements[name]) form.elements[name].value = value;
    }
    render();
    add('h3', 'Teammate file added');
    if (conflicts.length) add('p', `Kept your text where both wrote: ${conflicts.join(', ')}`);
  } catch {
    add('p', 'That file could not be read. Choose a team-draft.json file.');
  }
  file.value = '';
});

render();
