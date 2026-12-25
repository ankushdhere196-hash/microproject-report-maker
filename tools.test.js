const test = require('node:test');
const assert = require('node:assert');
const { checkReport, mergeDrafts, vivaQuestions } = require('./tools.js');

test('flags repeated roll numbers and copied sentences', () => {
  const line = 'this exact sentence appears in two different sections.';
  const issues = checkReport({ members: 'A, 1\nB, 1', aim: line, skills: line });
  assert.ok(issues.includes('Roll number 1 is repeated'));
  assert.ok(issues.some((i) => i.startsWith('Same sentence')));
});

test('merge keeps my text, fills gaps and joins members', () => {
  const { merged, conflicts } = mergeDrafts(
    { aim: 'mine', members: 'A, 1' },
    { aim: 'theirs', skills: 'new', members: 'A, 1\nB, 2', extra: 'ignored' });
  assert.strictEqual(merged.aim, 'mine');
  assert.strictEqual(merged.skills, 'new');
  assert.strictEqual(merged.members, 'A, 1\nB, 2');
  assert.strictEqual(merged.extra, undefined);
  assert.deepStrictEqual(conflicts, ['aim']);
});

test('viva questions only cover filled sections', () => {
  assert.strictEqual(vivaQuestions({ aim: 'A' }).length, 1);
});
