// Pure functions: turn form data into report HTML. Used by the app and the tests.
(function (root) {
  const SECTIONS = [
    ['rationale', 'Rationale'],
    ['aim', 'Aim / Benefits of the Micro Project'],
    ['outcomes', 'Course Outcomes Achieved'],
    ['literature', 'Literature Review'],
    ['methodology', 'Actual Methodology Followed'],
    ['resources', 'Actual Resources Used'],
    ['output', 'Outputs of the Micro Project'],
    ['skills', 'Skills Developed'],
    ['applications', 'Applications'],
  ];

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  }

  // One team member per line: "Name, Roll No"
  function parseMembers(text) {
    return String(text ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, ...rest] = line.split(',');
        return { name: name.trim(), roll: rest.join(',').trim() };
      });
  }

  function buildReport(data = {}) {
    const e = escapeHtml;
    const members = parseMembers(data.members);
    const rows = members
      .map((m, i) => `<tr><td>${i + 1}</td><td>${e(m.name)}</td><td>${e(m.roll)}</td></tr>`)
      .join('');
    const filled = SECTIONS.filter(([key]) => String(data[key] ?? '').trim());
    const body = filled
      .map(([key, title], i) =>
        `<section><h2>${i + 1}. ${title}</h2><p>${e(data[key].trim()).replace(/\n/g, '<br>')}</p></section>`)
      .join('');

    return `<div class="cover">
<h3>${e(data.college)}</h3>
<p>${e(data.department)}</p>
<p>Micro Project Report</p>
<h1>${e(data.title)}</h1>
<p>Subject: ${e(data.subject)}</p>
<p>Academic Year: ${e(data.year)}</p>
<table><thead><tr><th>Sr.</th><th>Name</th><th>Roll No.</th></tr></thead><tbody>${rows}</tbody></table>
<p>Guided by: ${e(data.guide)}</p>
</div>${body}`;
  }

  const api = { SECTIONS, escapeHtml, parseMembers, buildReport };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Report = api;
})(this);
