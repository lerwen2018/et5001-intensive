// ET5001 site interactions

// Scroll progress
const progress = document.getElementById('progress');
function updateProgress() {
  const h = document.documentElement;
  const scrolled = h.scrollTop || document.body.scrollTop;
  const total = h.scrollHeight - h.clientHeight;
  progress.style.width = total > 0 ? `${(scrolled / total) * 100}%` : '0%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

// Mobile nav
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
if (menuToggle && mobileNav) {
  menuToggle.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open menu');
    });
  });
}

// Day tabs
const dayTabs = document.querySelectorAll('.day-tab');
const dayPanels = document.querySelectorAll('.day-panel');
dayTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const day = tab.dataset.day;
    dayTabs.forEach(t => {
      t.classList.toggle('active', t === tab);
      t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
    });
    dayPanels.forEach(p => p.classList.toggle('active', p.dataset.panel === day));
  });
});

// Peer adjustment calculator
const teamMark = document.getElementById('teamMark');
const paInput = document.getElementById('paInput');
const tmInput = document.getElementById('tmInput');
const iciOut = document.getElementById('iciOut');
const adjOut = document.getElementById('adjOut');
const calcBadge = document.getElementById('calcBadge');
const calcNote = document.getElementById('calcNote');

function calculate() {
  if (!teamMark || !paInput || !tmInput) return;
  const mark = Math.max(0, Math.min(100, parseFloat(teamMark.value) || 0));
  const pa = Math.max(0, Math.min(5, parseFloat(paInput.value) || 0));
  const tm = Math.max(0, Math.min(5, parseFloat(tmInput.value) || 0));

  if (tm <= 0) {
    iciOut.textContent = '—';
    adjOut.textContent = '—';
    calcBadge.textContent = 'Enter a team mean above 0';
    calcBadge.className = 'calc-badge review';
    calcNote.textContent = 'The team mean is the average of every member’s peer average. Without it, the ICI cannot be calculated.';
    return;
  }

  const raw = pa / tm;
  const ici = Math.min(1.15, Math.max(0.85, raw));
  const adjusted = Math.min(100, mark * ici);

  iciOut.textContent = ici.toFixed(2);
  adjOut.textContent = adjusted.toFixed(1);

  if (raw < 0.85) {
    calcBadge.textContent = 'Review triggered';
    calcBadge.className = 'calc-badge review';
    calcNote.textContent = `Raw ICI is ${raw.toFixed(2)}, below the 0.85 floor. The capped ICI is 0.85, but the evidence should be reviewed before the mark is released.`;
  } else if (raw > 1.15) {
    calcBadge.textContent = 'Capped at +15%';
    calcBadge.className = 'calc-badge capped';
    calcNote.textContent = `Raw ICI is ${raw.toFixed(2)}, above the 1.15 ceiling. The cap prevents one generous rater from inflating the grade.`;
  } else {
    calcBadge.textContent = 'Within range';
    calcBadge.className = 'calc-badge';
    calcNote.textContent = 'The team mark is multiplied by the ICI and capped at 100. The same ICI applies to pitch, evaluation and report unless the evidence shows contribution differed materially.';
  }
}

[teamMark, paInput, tmInput].forEach(el => {
  if (el) {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  }
});
calculate();

// Checklist persistence
const checkItems = document.querySelectorAll('[data-check]');
const checkProgress = document.getElementById('checkProgress');

function loadChecks() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem('et5001-checklist') || '{}');
  } catch (e) {
    saved = {};
  }
  checkItems.forEach(cb => {
    if (saved[cb.dataset.check]) cb.checked = true;
  });
  updateCheckProgress();
}

function updateCheckProgress() {
  if (!checkProgress) return;
  const total = checkItems.length;
  const done = [...checkItems].filter(cb => cb.checked).length;
  checkProgress.textContent = `${done} of ${total} complete`;
  if (done === total) checkProgress.textContent = `All ${total} complete — you are ready.`;
}

checkItems.forEach(cb => {
  cb.addEventListener('change', () => {
    const state = {};
    checkItems.forEach(item => { state[item.dataset.check] = item.checked; });
    try { localStorage.setItem('et5001-checklist', JSON.stringify(state)); } catch (e) {}
    updateCheckProgress();
  });
});
loadChecks();

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

// Close other rubric accordions when one opens (optional, keeps page tidy)
document.querySelectorAll('details.rubric').forEach(d => {
  d.addEventListener('toggle', () => {
    if (d.open) {
      document.querySelectorAll('details.rubric').forEach(other => {
        if (other !== d) other.open = false;
      });
    }
  });
});
