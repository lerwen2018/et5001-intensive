// ET5001 pre-class / post-class survey
(function () {
  const DATA = window.ET5001_SURVEY;
  if (!DATA) return;

  const STORAGE_KEY = 'et5001-survey-v1';
  const PROFILE_KEY = 'et5001-survey-profile-v1';
  const TOTAL_QUESTIONS = DATA.sections.reduce((n, s) => n + s.questions.length, 0);

  const els = {};
  let currentType = 'pre';
  let state = loadState();

  function blankState() {
    return {
      pre: { demo: {}, answers: {} },
      post: { demo: {}, answers: {} }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return blankState();
      const parsed = JSON.parse(raw);
      return {
        pre: { demo: parsed.pre?.demo || {}, answers: parsed.pre?.answers || {} },
        post: { demo: parsed.post?.demo || {}, answers: parsed.post?.answers || {} }
      };
    } catch (e) {
      return blankState();
    }
  }

  function loadProfile() {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function loadGoogleConfig() {
    const base = window.ET5001_CONFIG || {};
    let local = {};
    try {
      local = JSON.parse(localStorage.getItem('et5001-google-config-v1') || '{}');
    } catch (e) {
      local = {};
    }
    return {
      preForm: base.preForm || local.preForm || '',
      postForm: base.postForm || local.postForm || '',
      sheetUrl: base.sheetUrl || local.sheetUrl || ''
    };
  }

  function updateOfficial() {
    const cfg = loadGoogleConfig();
    const url = currentType === 'pre' ? cfg.preForm : cfg.postForm;
    const el = document.getElementById('surveyOfficial');
    const link = document.getElementById('surveyOfficialLink');
    const text = document.getElementById('surveyOfficialText');
    const sheet = document.getElementById('surveySheetLink');
    if (!el || !link) return;
    if (url) {
      el.hidden = false;
      link.href = url;
      text.textContent = currentType === 'pre'
        ? 'Use the pre-class Google Form for the official submission.'
        : 'Use the post-class Google Form for the official submission.';
      if (cfg.sheetUrl) {
        sheet.hidden = false;
        sheet.href = cfg.sheetUrl;
      } else {
        sheet.hidden = true;
      }
    } else {
      el.hidden = true;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (els.saved) els.saved.textContent = `Saved on this device · ${stamp}`;
    } catch (e) {
      if (els.saved) els.saved.textContent = 'Could not save on this device';
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(state[currentType].demo));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function questionList() {
    const list = [];
    DATA.sections.forEach((section) => {
      section.questions.forEach((text) => {
        list.push({ section: section.title, text, scale: section.scale, number: list.length + 1 });
      });
    });
    return list;
  }

  const QUESTIONS = questionList();
  const DEMO_FIELDS = [
    ['sName', 'Name'],
    ['sEmail', 'Email'],
    ['sProgramme', 'Programme / faculty'],
    ['sYear', 'Year of study'],
    ['sSustain', 'Previously taken a sustainability course'],
    ['sEntrepreneur', 'Previously taken an entrepreneurship course'],
    ['sCode', 'Anonymous matching code']
  ];

  function renderSections() {
    let qn = 0;
    els.sections.innerHTML = DATA.sections.map((section) => {
      const scale = DATA.scales[section.scale];
      const rows = section.questions.map((text) => {
        qn += 1;
        const name = `q${qn}`;
        const options = scale.labels.map((label, i) => {
          const value = i + 1;
          return `
            <label class="likert-option" title="${escapeHtml(label)}">
              <input type="radio" name="${name}" value="${value}" aria-label="${value} — ${escapeHtml(label)}">
              <span>${value}</span>
            </label>`;
        }).join('');
        return `
          <div class="likert-row" data-q="${name}">
            <div class="likert-question">
              <span class="q-num">${qn}</span>
              <p>${escapeHtml(text)}</p>
            </div>
            <div class="likert-options" role="radiogroup" aria-label="Question ${qn}: ${escapeHtml(text)}">
              ${options}
            </div>
          </div>`;
      }).join('');
      return `
        <fieldset class="survey-block">
          <legend>${escapeHtml(section.title)}</legend>
          <p class="likert-scale-note"><span>1 = ${escapeHtml(scale.low)}</span><span>5 = ${escapeHtml(scale.high)}</span></p>
          <div class="likert-list">${rows}</div>
        </fieldset>`;
    }).join('');
  }

  function fillSelect(select, options, placeholder) {
    if (!select) return;
    select.innerHTML = `<option value="">${placeholder}</option>` + options.map(o => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('');
  }

  function setupDemographics() {
    fillSelect(els.programme, DATA.programmes, 'Select programme / faculty');
    fillSelect(els.year, DATA.years, 'Select year');
    fillSelect(els.sustain, DATA.yesNo, 'Select');
    fillSelect(els.entrepreneur, DATA.yesNo, 'Select');
  }

  function applyState() {
    const s = state[currentType];
    // demographics: current session, then profile, then pre (for post)
    const profile = loadProfile();
    const fallback = currentType === 'post' ? { ...state.pre.demo, ...profile } : profile;
    const demo = { ...fallback, ...s.demo };

    els.name.value = demo.sName || '';
    els.email.value = demo.sEmail || '';
    els.programme.value = demo.sProgramme || '';
    els.year.value = demo.sYear || '';
    els.sustain.value = demo.sSustain || '';
    els.entrepreneur.value = demo.sEntrepreneur || '';
    els.code.value = demo.sCode || '';

    document.querySelectorAll('#surveySections input[type="radio"]').forEach((input) => {
      input.checked = Number(s.answers[input.name]) === Number(input.value);
    });

    updateProgress();
    updateTabUI();
    updateOfficial();
  }

  function readDemo() {
    return {
      sName: els.name.value.trim(),
      sEmail: els.email.value.trim(),
      sProgramme: els.programme.value,
      sYear: els.year.value,
      sSustain: els.sustain.value,
      sEntrepreneur: els.entrepreneur.value,
      sCode: els.code.value.trim()
    };
  }

  function updateProgress() {
    const answers = state[currentType].answers;
    const answered = QUESTIONS.filter(q => answers[`q${q.number}`]).length;
    const pct = Math.round((answered / TOTAL_QUESTIONS) * 100);
    if (els.progressBar) els.progressBar.style.width = `${pct}%`;
    if (els.progressLabel) {
      els.progressLabel.textContent = answered === TOTAL_QUESTIONS
        ? 'All 22 answered — ready to download'
        : `${answered} of ${TOTAL_QUESTIONS} answered`;
    }
  }

  function updateTabUI() {
    document.querySelectorAll('.survey-tab').forEach((tab) => {
      const active = tab.dataset.survey === currentType;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (els.intro) {
      els.intro.textContent = currentType === 'pre'
        ? 'Complete this before Day 1. It gives you a baseline and helps the teaching team understand the starting point of the cohort.'
        : 'Complete this after Day 5. Use the same 6-digit matching code so that your pre and post responses can be paired anonymously.';
    }
        if (els.formTitle) {
      els.formTitle.textContent = currentType === 'pre' ? 'Pre-class survey' : 'Post-class survey';
    }
  }

  function markNotice(message, kind = '') {
    if (!els.notice) return;
    els.notice.textContent = message;
    els.notice.className = `survey-notice ${kind}`.trim();
  }

  function missingItems() {
    const missing = [];
    const demo = readDemo();
    DEMO_FIELDS.forEach(([key, label]) => {
      if (!demo[key]) missing.push(label);
    });
    if (demo.sCode && !/^\d{6}$/.test(demo.sCode)) missing.push('A 6-digit matching code');
    const answers = state[currentType].answers;
    const unanswered = QUESTIONS.filter(q => !answers[`q${q.number}`]);
    return { missing, unanswered, demo };
  }

  function csvEscape(value) {
    const s = value == null ? '' : String(value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  function buildCSV() {
    const demo = readDemo();
    const headers = [
      'survey_type', 'completed_at', 'name', 'email', 'programme', 'year',
      'prior_sustainability', 'prior_entrepreneurship', 'matching_code',
      ...QUESTIONS.map(q => `Q${q.number}`)
    ];
    const row = [
      currentType, new Date().toISOString(), demo.sName, demo.sEmail, demo.sProgramme,
      demo.sYear, demo.sSustain, demo.sEntrepreneur, demo.sCode,
      ...QUESTIONS.map(q => state[currentType].answers[`q${q.number}`] || '')
    ];
    return '\ufeff' + [headers, row].map(r => r.map(csvEscape).join(',')).join('\r\n');
  }

  function downloadCSV() {
    const { missing, unanswered } = missingItems();
    if (missing.length || unanswered.length) {
      const bits = [];
      if (missing.length) bits.push(`missing: ${missing.join(', ')}`);
      if (unanswered.length) bits.push(`${unanswered.length} unanswered item${unanswered.length > 1 ? 's' : ''}`);
      markNotice(`Please complete the survey before downloading — ${bits.join('; ')}.`, 'error');
      const first = document.querySelector('.likert-row input:not(:checked)');
      if (first) first.closest('.likert-row').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const blob = new Blob([buildCSV()], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ET5001_${currentType}-class_survey_${readDemo().sCode || 'responses'}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    markNotice('CSV downloaded. Submit it to the course team through the link shared in class.', 'success');
  }

  function buildSummary() {
    const demo = readDemo();
    const lines = [];
    lines.push(`ET5001 ${currentType === 'pre' ? 'pre-class' : 'post-class'} survey`);
    lines.push(`Completed: ${new Date().toLocaleString()}`);
    lines.push(`Name: ${demo.sName || '—'}`);
    lines.push(`Email: ${demo.sEmail || '—'}`);
    lines.push(`Programme: ${demo.sProgramme || '—'}`);
    lines.push(`Year: ${demo.sYear || '—'}`);
    lines.push(`Prior sustainability course: ${demo.sSustain || '—'}`);
    lines.push(`Prior entrepreneurship course: ${demo.sEntrepreneur || '—'}`);
    lines.push(`Matching code: ${demo.sCode || '—'}`);
    lines.push('');
    DATA.sections.forEach((section) => {
      lines.push(section.title);
      section.questions.forEach((text) => {
        const q = QUESTIONS.find(item => item.text === text);
        const value = state[currentType].answers[`q${q.number}`] || '—';
        lines.push(`${q.number}. ${text} — ${value}`);
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  async function copySummary() {
    const text = buildSummary();
    try {
      await navigator.clipboard.writeText(text);
      markNotice('Summary copied to the clipboard.', 'success');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      markNotice('Summary copied to the clipboard.', 'success');
    }
  }

  function clearCurrent() {
    if (!window.confirm(`Clear all ${currentType === 'pre' ? 'pre-class' : 'post-class'} answers on this device?`)) return;
    state[currentType] = { demo: {}, answers: {} };
    saveState();
    applyState();
    markNotice('Cleared. You can start again.', '');
  }

  function generateCode() {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    els.code.value = code;
    state[currentType].demo.sCode = code;
    saveState();
    saveProfile();
    markNotice('Matching code generated. Save it — you will use the same code for the post-class survey.', 'success');
  }

  function bind() {
    els.form = document.getElementById('surveyForm');
    els.sections = document.getElementById('surveySections');
    els.intro = document.getElementById('surveyIntro');
    els.formTitle = document.getElementById('surveyFormTitle');
    els.progressBar = document.getElementById('surveyProgressBar');
    els.progressLabel = document.getElementById('surveyProgressLabel');
    els.saved = document.getElementById('surveySaved');
    els.notice = document.getElementById('surveyNotice');
    els.name = document.getElementById('sName');
    els.email = document.getElementById('sEmail');
    els.programme = document.getElementById('sProgramme');
    els.year = document.getElementById('sYear');
    els.sustain = document.getElementById('sSustain');
    els.entrepreneur = document.getElementById('sEntrepreneur');
    els.code = document.getElementById('sCode');

    if (!els.form || !els.sections) return;

    setupDemographics();
    renderSections();
    applyState();

    els.form.addEventListener('change', (event) => {
      const target = event.target;
      if (target.matches('input[type="radio"]')) {
        state[currentType].answers[target.name] = Number(target.value);
        saveState();
        updateProgress();
        markNotice('');
      }
      if (target.matches('#surveyForm input, #surveyForm select')) {
        if (target.id && target.id.startsWith('s')) {
          state[currentType].demo[target.id] = target.value;
          saveState();
          saveProfile();
        }
      }
    });

    els.form.addEventListener('input', (event) => {
      const target = event.target;
      if (target.id && target.id.startsWith('s')) {
        if (target.id === 'sCode') {
          target.value = target.value.replace(/\D/g, '').slice(0, 6);
        }
        state[currentType].demo[target.id] = target.value;
        saveState();
        saveProfile();
      }
    });

    document.querySelectorAll('.survey-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        if (tab.dataset.survey === currentType) return;
        currentType = tab.dataset.survey;
        applyState();
        markNotice('');
      });
    });

    window.addEventListener('storage', (event) => {
      if (event.key === 'et5001-google-config-v1') updateOfficial();
    });

    document.getElementById('surveyDownload')?.addEventListener('click', downloadCSV);
    document.getElementById('surveyCopy')?.addEventListener('click', copySummary);
    document.getElementById('surveyClear')?.addEventListener('click', clearCurrent);
    document.getElementById('surveyCodeGenerate')?.addEventListener('click', generateCode);
  }

  document.addEventListener('DOMContentLoaded', bind);
})();
