// Submission check, team merge and viva practice. All offline, no AI service.
(function (root) {
  const Report = typeof require === 'function' ? require('./report.js') : root.Report;
  const FIELDS = ['college', 'department', 'title', 'subject', 'year', 'guide', 'members',
    ...Report.SECTIONS.map(([key]) => key)];
  const text = (v) => String(v ?? '').trim();

  function checkReport(data = {}) {
    const issues = [];
    for (const key of ['college', 'title', 'subject', 'guide']) {
      if (!text(data[key])) issues.push(`Missing: ${key}`);
    }
    const members = Report.parseMembers(data.members);
    if (!members.length) issues.push('Add at least one team member');
    const rolls = new Set();
    for (const m of members) {
      if (!m.roll) issues.push(`No roll number for ${m.name}`);
      else if (rolls.has(m.roll)) issues.push(`Roll number ${m.roll} is repeated`);
      rolls.add(m.roll);
    }
    const seen = new Map();
    for (const [key, title] of Report.SECTIONS) {
      const value = text(data[key]);
      if (!value) { issues.push(`Empty section: ${title}`); continue; }
      if (value.split(/\s+/).length < 20) issues.push(`Very short (under 20 words): ${title}`);
      for (const sentence of value.toLowerCase().split(/[.!?\n]+/).map((s) => s.trim())) {
        if (sentence.split(/\s+/).length < 6) continue;
        const first = seen.get(sentence);
        if (first && first !== title) issues.push(`Same sentence in "${first}" and "${title}"`);
        else seen.set(sentence, title);
      }
    }
    return issues;
  }

  // Keeps what you already wrote; fills empty fields from a teammate's draft.
  function mergeDrafts(mine = {}, theirs = {}) {
    const merged = { ...mine };
    const conflicts = [];
    for (const key of FIELDS) {
      const other = typeof theirs?.[key] === 'string' ? theirs[key].trim() : '';
      if (!other) continue;
      if (key === 'members') {
        const lines = `${text(mine[key])}\n${other}`.split('\n').map((l) => l.trim()).filter(Boolean);
        merged[key] = [...new Set(lines)].join('\n');
      } else if (!text(mine[key])) merged[key] = other;
      else if (text(mine[key]) !== other) conflicts.push(key);
    }
    return { merged, conflicts };
  }

  function vivaQuestions(data = {}) {
    const title = text(data.title) || 'your project';
    const prompts = {
      rationale: `Why did your team choose "${title}"?`,
      aim: `What is the main aim of "${title}"?`,
      outcomes: 'Which course outcome did you achieve, and how?',
      literature: 'Which sources did you study, and what did you learn from them?',
      methodology: 'Explain your steps in order. Which part did you do?',
      resources: 'Why did you use these resources?',
      output: 'What is the final output, and what would you improve?',
      skills: 'Give one example of a skill you developed.',
      applications: `Where can "${title}" be used in real life?`,
    };
    return Report.SECTIONS.filter(([key]) => text(data[key]))
      .map(([key]) => ({ question: prompts[key], answer: text(data[key]) }));
  }

  const api = { checkReport, mergeDrafts, vivaQuestions };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Tools = api;
})(this);
