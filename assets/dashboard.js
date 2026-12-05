// ET5001 facilitator dashboard — local-only
(function () {
  const DATA = window.ET5001_SURVEY;
  const TEAM_KEY = 'et5001-teams-v1';
  const GOOGLE_KEY = 'et5001-google-config-v1';
  const SECTION_NAMES = [
    'Views on the environment',
    'Business & sustainability',
    'Confidence',
    'Future plans',
    'Approach to challenges',
    'Entrepreneurial mindset'
  ];
  const MILESTONES = [
    'Day 1 · problem + team charter',
    'Day 2 · validation evidence pack',
    'Day 3 · landscape canvas',
    'Day 4 · BMC + financials + pitch v1',
    'Day 5 · final deck + report'
  ];

  let records = [];
  let teams = loadTeams();

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function mean(arr) {
    const vals = arr.filter(v => Number.isFinite(v));
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }
  function fmt(v, digits = 2) {
    return v == null || Number.isNaN(v) ? '—' : v.toFixed(digits);
  }

  // ---------- CSV ----------
  function parseCSV(text) {
    const rows = [];
    let row = [], cur = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"') {
          if (text[i + 1] === '"') { cur += '"'; i++; }
          else quoted = false;
        } else cur += c;
      } else {
        if (c === '"') quoted = true;
        else if (c === ',') { row.push(cur); cur = ''; }
        else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else if (c !== '\r') cur += c;
      }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(cell => String(cell).trim() !== ''));
  }

  function normaliseHeader(h) {
    return String(h || '').replace(/^\ufeff/, '').trim().toLowerCase().replace(/\s+/g, '_');
  }

  function toRecord(row, headerMap, inferredType = '') {
    const headerKeys = Object.keys(headerMap);
    const qIndex = {};
    headerKeys.forEach(h => {
      const m = h.match(/^q(\d+)(?![0-9])/);
      if (m) qIndex[Number(m[1])] = headerMap[h];
    });
    const get = (keys) => {
      for (const key of keys) {
        const idx = headerMap[key];
        if (idx != null && row[idx] != null) return String(row[idx]).trim();
      }
      for (const key of headerKeys) {
        if (keys.some(k => key.startsWith(k))) {
          const idx = headerMap[key];
          if (idx != null && row[idx] != null) return String(row[idx]).trim();
        }
      }
      return '';
    };
    const typeRaw = get(['survey_type', 'surveytype', 'type']).toLowerCase();
    const type = typeRaw.includes('post') ? 'post' : (typeRaw.includes('pre') ? 'pre' : inferredType);
    const code = get(['matching_code', 'matchingcode', 'code', 'anonymous_matching_code', 'anonymous_code']).replace(/\D/g, '').slice(0, 6);
    if (!type || !code) return null;

    const answers = {};
    for (let i = 1; i <= 22; i++) {
      let raw = get([`q${i}`, `question_${i}`, `question${i}`]);
      if (raw === '' && qIndex[i] != null) raw = String(row[qIndex[i]] ?? '').trim();
      const v = Number(raw);
      answers[`q${i}`] = Number.isFinite(v) && v >= 1 && v <= 5 ? v : null;
    }
    const s = sectionScores(answers);
    return {
      type, code,
      name: get(['name', 'full_name']),
      email: get(['email', 'email_address']),
      programme: get(['programme', 'programme_', 'program', 'faculty', 'school']),
      year: get(['year', 'year_of_study']),
      completed_at: get(['completed_at', 'timestamp', 'date']),
      answers,
      sections: s.sections,
      total: s.total,
      missing: Object.values(answers).filter(v => v == null).length
    };
  }

  function sectionScores(a) {
    const rev = (v) => (v == null ? null : 6 - v);
    const sections = [
      mean([a.q1, a.q2, a.q3, rev(a.q4)]),
      mean([a.q5, a.q6, a.q7]),
      mean([a.q8, a.q9, a.q10, a.q11]),
      mean([a.q12, a.q13, a.q14]),
      mean([a.q15, a.q16, a.q17]),
      mean([a.q18, a.q19, a.q20, a.q21, a.q22])
    ];
    const all = [];
    for (let i = 1; i <= 22; i++) {
      const v = i === 4 ? rev(a[`q${i}`]) : a[`q${i}`];
      if (v != null) all.push(v);
    }
    return { sections, total: mean(all) };
  }

  function downloadCSV(filename, headers, rows) {
    const csv = '\ufeff' + [headers, ...rows]
      .map(r => r.map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function downloadText(filename, text, mime = 'text/javascript') {
    const blob = new Blob([text], { type: `${mime};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function notice(id, message, kind = '') {
    const el = $(id);
    if (!el) return;
    el.textContent = message;
    el.className = `notice ${kind}`.trim();
  }

  // ---------- Survey ----------
  function addRecords(newRecords) {
    newRecords.forEach(nr => {
      records = records.filter(r => !(r.type === nr.type && r.code === nr.code));
      records.push(nr);
    });
    renderSurvey();
  }

  function byType(type) {
    return records.filter(r => r.type === type);
  }

  function uniqueCodes() {
    return [...new Set(records.map(r => r.code))].sort();
  }

  function matchedPairs() {
    return uniqueCodes().map(code => ({
      code,
      pre: records.find(r => r.code === code && r.type === 'pre') || null,
      post: records.find(r => r.code === code && r.type === 'post') || null
    })).filter(p => p.pre && p.post);
  }

  function sectionAverage(type, idx) {
    const vals = byType(type).map(r => r.sections[idx]).filter(v => v != null);
    return mean(vals);
  }

  function renderSurvey() {
    const pre = byType('pre');
    const post = byType('post');
    const pairs = matchedPairs();
    const changes = pairs.map(p => (p.post.total != null && p.pre.total != null ? p.post.total - p.pre.total : null)).filter(v => v != null);

    $('statPre').textContent = pre.length;
    $('statPost').textContent = post.length;
    $('statMatched').textContent = pairs.length;
    $('statChange').textContent = changes.length ? `${changes.reduce((a, b) => a + b, 0) / changes.length > 0 ? '+' : ''}${(changes.reduce((a, b) => a + b, 0) / changes.length).toFixed(2)}` : '—';

    // chart
    const chart = $('sectionChart');
    chart.innerHTML = SECTION_NAMES.map((name, i) => {
      const a = sectionAverage('pre', i);
      const b = sectionAverage('post', i);
      return `<div class="chart-row">
        <div class="chart-label">${esc(name)}</div>
        <div class="chart-bars">
          <div class="bar-track" title="Pre: ${fmt(a)}"><div class="bar bar-pre" style="width:${a == null ? 0 : (a / 5) * 100}%"></div></div>
          <div class="bar-track" title="Post: ${fmt(b)}"><div class="bar bar-post" style="width:${b == null ? 0 : (b / 5) * 100}%"></div></div>
        </div>
        <div class="chart-value">${fmt(a, 1)} / ${fmt(b, 1)}</div>
      </div>`;
    }).join('');

    // table
    const body = $('matchedBody');
    if (!pairs.length) {
      body.innerHTML = '<tr><td colspan="8" class="muted">No matched pairs yet. Import at least one pre and one post CSV with the same 6-digit code.</td></tr>';
    } else {
      body.innerHTML = pairs.map(p => {
        const change = (p.post.total != null && p.pre.total != null) ? p.post.total - p.pre.total : null;
        return `<tr>
          <td>${esc(p.code)}</td>
          <td>${esc(p.pre.name || p.post.name || '—')}</td>
          <td>${esc(p.pre.programme || p.post.programme || '—')}</td>
          <td class="num">${fmt(p.pre.total)}</td>
          <td class="num">${fmt(p.post.total)}</td>
          <td class="num ${change > 0 ? 'pos' : change < 0 ? 'neg' : ''}">${change == null ? '—' : `${change > 0 ? '+' : ''}${change.toFixed(2)}`}</td>
          <td class="muted">${p.pre.sections.map(v => fmt(v, 1)).join(' · ')}</td>
          <td class="muted">${p.post.sections.map(v => fmt(v, 1)).join(' · ')}</td>
        </tr>`;
      }).join('');
    }

    // quality
    const preCodes = new Set(pre.map(r => r.code));
    const postCodes = new Set(post.map(r => r.code));
    const unmatchedPre = [...preCodes].filter(c => !postCodes.has(c));
    const unmatchedPost = [...postCodes].filter(c => !preCodes.has(c));
    const missing = records.filter(r => r.missing > 0).length;
    $('qualityBox').innerHTML = `
      <strong>${records.length}</strong> records imported · <strong>${uniqueCodes().length}</strong> unique codes · <strong>${pairs.length}</strong> matched pairs.<br>
      Unmatched pre: ${unmatchedPre.length ? unmatchedPre.map(esc).join(', ') : 'none'} · Unmatched post: ${unmatchedPost.length ? unmatchedPost.map(esc).join(', ') : 'none'}.<br>
      ${missing ? `${missing} record(s) have missing Likert items; section averages use the items available.` : 'All imported records have all 22 Likert items.'}<br>
      <span class="muted">Section 1 is scored with Q4 reversed. Section scores are on a 1–5 scale.</span>`;
  }

  function summaryRows() {
    return uniqueCodes().map(code => {
      const pre = records.find(r => r.code === code && r.type === 'pre') || null;
      const post = records.find(r => r.code === code && r.type === 'post') || null;
      const change = (pre && post && pre.total != null && post.total != null) ? post.total - pre.total : '';
      return [
        code,
        (pre && pre.name) || (post && post.name) || '',
        (pre && pre.programme) || (post && post.programme) || '',
        pre ? pre.completed_at : '',
        post ? post.completed_at : '',
        pre ? fmt(pre.total) : '',
        post ? fmt(post.total) : '',
        change === '' ? '' : change.toFixed(2),
        ...(pre ? pre.sections.map(v => fmt(v)) : ['', '', '', '', '', '']),
        ...(post ? post.sections.map(v => fmt(v)) : ['', '', '', '', '', ''])
      ];
    });
  }

  function downloadSummary() {
    if (!records.length) { notice('surveyNotice', 'Import CSV files first.', 'err'); return; }
    downloadCSV(
      'ET5001_survey_summary.csv',
      ['matching_code', 'name', 'programme', 'pre_completed', 'post_completed', 'pre_total', 'post_total', 'change', 'pre_s1', 'pre_s2', 'pre_s3', 'pre_s4', 'pre_s5', 'pre_s6', 'post_s1', 'post_s2', 'post_s3', 'post_s4', 'post_s5', 'post_s6'],
      summaryRows()
    );
    notice('surveyNotice', 'Summary CSV downloaded. In Google Sheets: File → Import → Upload.', 'ok');
  }

  function demoRecords() {
    const out = [];
    const programmes = ['CE', 'EEE', 'CBE', 'CSC', 'BUS', 'PSY', 'BIE', 'ADM'];
    for (let i = 1; i <= 12; i++) {
      const code = String(900000 + i);
      const programme = programmes[(i - 1) % programmes.length];
      const base = 2.6 + (i % 4) * 0.3;
      const preAnswers = {}, postAnswers = {};
      for (let q = 1; q <= 22; q++) {
        preAnswers[`q${q}`] = Math.max(1, Math.min(5, Math.round(base + (Math.random() - 0.5))));
        postAnswers[`q${q}`] = Math.max(1, Math.min(5, Math.round(base + 0.7 + (Math.random() - 0.5))));
      }
      const preS = sectionScores(preAnswers);
      const postS = sectionScores(postAnswers);
      out.push({
        type: 'pre', code, name: `Demo Student ${i}`, email: `demo${i}@e.ntu.edu.sg`,
        programme, year: `Year ${1 + (i % 4)}`, completed_at: '2026-12-07T09:00:00',
        answers: preAnswers, sections: preS.sections, total: preS.total, missing: 0
      });
      out.push({
        type: 'post', code, name: `Demo Student ${i}`, email: `demo${i}@e.ntu.edu.sg`,
        programme, year: `Year ${1 + (i % 4)}`, completed_at: '2026-12-11T17:00:00',
        answers: postAnswers, sections: postS.sections, total: postS.total, missing: 0
      });
    }
    return out;
  }

  async function handleFiles(files) {
    const parsed = [];
    let skipped = 0;
    for (const file of files) {
      const text = await file.text();
      const rows = parseCSV(text);
      if (!rows.length) { skipped++; continue; }
      const headers = rows[0].map(normaliseHeader);
      const headerMap = {};
      headers.forEach((h, i) => headerMap[h] = i);
      const dataRows = rows.slice(1);
      dataRows.forEach(row => {
        const rec = toRecord(row, headerMap, /post/i.test(file.name) ? 'post' : (/pre/i.test(file.name) ? 'pre' : ''));
        if (rec) parsed.push(rec);
        else skipped++;
      });
    }
    if (!parsed.length) {
      notice('surveyNotice', 'No valid survey rows found. Check that the CSV has survey_type (or a filename containing pre/post), matching_code and Q1–Q22.', 'err');
      return;
    }
    addRecords(parsed);
    notice('surveyNotice', `Imported ${parsed.length} survey record(s)${skipped ? `; skipped ${skipped} row(s)` : ''}.`, 'ok');
  }

  // ---------- Teams ----------
  function defaultTeams() {
    return Array.from({ length: 8 }, (_, i) => ({
      name: `Team ${i + 1}`, members: '', milestones: [false, false, false, false, false], notes: ''
    }));
  }
  function loadTeams() {
    try {
      const raw = localStorage.getItem(TEAM_KEY);
      if (!raw) return defaultTeams();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length === 8 ? parsed : defaultTeams();
    } catch (e) { return defaultTeams(); }
  }
  function saveTeams() {
    try { localStorage.setItem(TEAM_KEY, JSON.stringify(teams)); } catch (e) {}
  }
  function teamStatus(team) {
    const done = team.milestones.filter(Boolean).length;
    if (done === 0) return { label: 'Not started', cls: '' };
    if (done === 5) return { label: 'Complete', cls: 'done' };
    return { label: `${done}/5 in progress`, cls: 'progress' };
  }
  function renderTeams() {
    const grid = $('teamGrid');
    grid.innerHTML = teams.map((team, i) => {
      const st = teamStatus(team);
      return `<div class="team-card" data-index="${i}">
        <div class="team-card-top">
          <input class="team-name" data-field="name" value="${esc(team.name)}" aria-label="Team name">
          <span class="status ${st.cls}">${st.label}</span>
        </div>
        <input class="team-members" data-field="members" value="${esc(team.members)}" placeholder="Members (comma-separated)" aria-label="Team members">
        <div class="milestones">
          ${MILESTONES.map((m, j) => `<label class="milestone"><input type="checkbox" data-milestone="${j}" ${team.milestones[j] ? 'checked' : ''}><span>${m}</span></label>`).join('')}
        </div>
        <textarea class="team-notes" data-field="notes" placeholder="Notes, blockers, mentor follow-up...">${esc(team.notes)}</textarea>
      </div>`;
    }).join('');
  }
  function updateTeam(index, field, value) {
    teams[index][field] = value;
    saveTeams();
  }
  function updateTeamStatus(index) {
    const card = document.querySelector(`.team-card[data-index="${index}"]`);
    if (!card) return;
    const st = teamStatus(teams[index]);
    const el = card.querySelector('.status');
    el.textContent = st.label;
    el.className = `status ${st.cls}`.trim();
  }
  function exportTeams() {
    downloadCSV('ET5001_team_progress.csv',
      ['team', 'members', 'day1_problem_charter', 'day2_validation', 'day3_landscape', 'day4_bmc_pitch', 'day5_final', 'status', 'notes'],
      teams.map(t => [t.name, t.members, ...t.milestones.map(v => v ? 'yes' : 'no'), teamStatus(t).label, t.notes]));
    notice('teamNotice', 'Team progress CSV downloaded.', 'ok');
  }

  // ---------- Google ----------
  function loadGoogle() {
    try { return JSON.parse(localStorage.getItem(GOOGLE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function fillGoogle() {
    const g = loadGoogle();
    $('preForm').value = g.preForm || '';
    $('postForm').value = g.postForm || '';
    $('sheetUrl').value = g.sheetUrl || '';
  }
  function saveGoogle() {
    const g = { preForm: $('preForm').value.trim(), postForm: $('postForm').value.trim(), sheetUrl: $('sheetUrl').value.trim() };
    try { localStorage.setItem(GOOGLE_KEY, JSON.stringify(g)); } catch (e) {}
    notice('googleNotice', 'Links saved. The course site will show the official form link on the matching survey tab.', 'ok');
  }
  function downloadConfig() {
    const g = {
      preForm: $('preForm').value.trim(),
      postForm: $('postForm').value.trim(),
      sheetUrl: $('sheetUrl').value.trim()
    };
    const content = `// ET5001 official collection links\nwindow.ET5001_CONFIG = ${JSON.stringify(g, null, 2)};\n`;
    downloadText('config.js', content);
    notice('googleNotice', 'config.js downloaded. Replace assets/config.js with this file and redeploy to show the official links to students.', 'ok');
  }

  function downloadBlueprint() {
    if (!DATA) { notice('googleNotice', 'Survey data not loaded.', 'err'); return; }
    const rows = [];
    DATA.sections.forEach(sec => {
      sec.questions.forEach((q, i) => {
        const scale = DATA.scales[sec.scale];
        rows.push([sec.title, i + 1, q, scale.low, scale.high]);
      });
    });
    downloadCSV('ET5001_survey_question_blueprint.csv',
      ['section', 'item_in_section', 'question', 'scale_low', 'scale_high'], rows);
    notice('googleNotice', 'Question blueprint downloaded. Use it to copy the items into Google Forms.', 'ok');
  }

  // ---------- Init ----------
  function init() {
    document.querySelectorAll('.dash-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.dash-tab').forEach(t => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tab.dataset.panel}`));
      });
    });
    $('printDashboard').addEventListener('click', () => window.print());
    $('demoBtn').addEventListener('click', () => { records = []; addRecords(demoRecords()); notice('surveyNotice', 'Demo data loaded: 12 synthetic pre/post pairs.', 'ok'); });
    $('clearSurvey').addEventListener('click', () => {
      if (!records.length) return;
      if (window.confirm('Clear all imported survey records from this session?')) {
        records = []; renderSurvey(); notice('surveyNotice', 'Survey data cleared.', '');
      }
    });
    $('csvInput').addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length) handleFiles([...e.target.files]);
      e.target.value = '';
    });
    $('downloadSummary').addEventListener('click', downloadSummary);
    $('downloadSummary2').addEventListener('click', downloadSummary);

    $('teamGrid').addEventListener('input', (e) => {
      const card = e.target.closest('.team-card');
      if (!card) return;
      const i = Number(card.dataset.index);
      const field = e.target.dataset.field;
      if (field) updateTeam(i, field, e.target.value);
    });
    $('teamGrid').addEventListener('change', (e) => {
      const card = e.target.closest('.team-card');
      if (!card) return;
      const i = Number(card.dataset.index);
      if (e.target.dataset.milestone != null) {
        teams[i].milestones[Number(e.target.dataset.milestone)] = e.target.checked;
        saveTeams();
        updateTeamStatus(i);
      }
    });
    $('downloadTeams').addEventListener('click', exportTeams);
    $('resetTeams').addEventListener('click', () => {
      if (window.confirm('Reset all team names, members, milestones and notes?')) {
        teams = defaultTeams(); saveTeams(); renderTeams(); notice('teamNotice', 'Teams reset.', '');
      }
    });

    $('saveGoogle').addEventListener('click', saveGoogle);
    $('downloadConfig').addEventListener('click', downloadConfig);
    $('downloadBlueprint').addEventListener('click', downloadBlueprint);
    $('openSheet').addEventListener('click', () => {
      const url = $('sheetUrl').value.trim();
      if (!url) { notice('googleNotice', 'Add a Google Sheet URL first.', 'err'); return; }
      window.open(url, '_blank', 'noopener');
    });

    fillGoogle();
    renderTeams();
    renderSurvey();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
