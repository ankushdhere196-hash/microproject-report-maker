const test = require('node:test');
const assert = require('node:assert');
const { buildReport, parseMembers, escapeHtml } = require('./report.js');

test('parses members and skips blank lines', () => {
  assert.deepStrictEqual(parseMembers('Asha, 12\n\n Ravi '), [
    { name: 'Asha', roll: '12' },
    { name: 'Ravi', roll: '' },
  ]);
});

test('escapes HTML typed by the user', () => {
  assert.strictEqual(escapeHtml('<img src=x>'), '&lt;img src=x&gt;');
  assert.ok(!buildReport({ title: '<script>' }).includes('<script>'));
});

test('numbers only the filled sections', () => {
  const html = buildReport({ aim: 'A', skills: 'B', rationale: '  ' });
  assert.ok(html.includes('1. Aim'));
  assert.ok(html.includes('2. Skills'));
  assert.ok(!html.includes('Rationale'));
});
