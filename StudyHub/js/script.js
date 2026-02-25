/* ============================================
   StudyHub — script.js
   ============================================ */

'use strict';

/* ══════════════════════════════════════
   UTILITIES
══════════════════════════════════════ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const LS = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  remove: k => localStorage.removeItem(k)
};

/* ══════════════════════════════════════
   DARK MODE
══════════════════════════════════════ */
function initDarkMode () {
  const btn = $('#darkToggle');
  const body = document.body;
  const saved = LS.get('studyhub_theme');
  const apply = isDark => {
    body.classList.toggle('light-mode', !isDark);
    if (btn) btn.textContent = isDark ? '☀️' : '🌙';
  };
  apply(saved !== 'light');
  if (btn) {
    btn.addEventListener('click', () => {
      const nowDark = body.classList.contains('light-mode');
      apply(nowDark);
      LS.set('studyhub_theme', nowDark ? 'dark' : 'light');
    });
  }
}

/* ══════════════════════════════════════
   MOBILE NAVIGATION
══════════════════════════════════════ */
function initMobileNav () {
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobileNav');
  if (!hamburger || !mobileNav) return;
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });
  // Close on link click
  $$('a', mobileNav).forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
  }));
}

/* ══════════════════════════════════════
   ACTIVE NAV LINK
══════════════════════════════════════ */
function initActiveNav () {
  const page = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

/* ══════════════════════════════════════
   SEARCH / FILTER (Home Page)
══════════════════════════════════════ */
function initSearch () {
  const searchInput = $('#courseSearch');
  const cards = $$('.course-card[data-tags]');
  if (!searchInput || !cards.length) return;
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    cards.forEach(card => {
      const tags = (card.dataset.tags || '').toLowerCase();
      const title = (card.querySelector('.course-title')?.textContent || '').toLowerCase();
      const match = !q || tags.includes(q) || title.includes(q);
      card.closest('.course-wrap')
        ? (card.closest('.course-wrap').style.display = match ? '' : 'none')
        : (card.style.display = match ? '' : 'none');
    });
    // show empty msg
    const grid = $('#coursesGrid');
    if (grid) {
      const visible = $$('.course-card', grid).filter(c => c.style.display !== 'none');
      let emptyMsg = $('#noCoursesMsg');
      if (!emptyMsg) {
        emptyMsg = document.createElement('p');
        emptyMsg.id = 'noCoursesMsg';
        emptyMsg.className = 'no-data-msg';
        emptyMsg.textContent = 'No courses match your search.';
        grid.parentElement.appendChild(emptyMsg);
      }
      emptyMsg.style.display = visible.length ? 'none' : 'block';
    }
  });
}

/* ══════════════════════════════════════
   COUNTER ANIMATION (Home Stats)
══════════════════════════════════════ */
function animateCounters () {
  const counters = $$('[data-count]');
  if (!counters.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count);
      let current = 0;
      const step = Math.ceil(target / 60);
      const tick = () => {
        current = Math.min(current + step, target);
        el.textContent = current.toLocaleString() + (el.dataset.suffix || '');
        if (current < target) requestAnimationFrame(tick);
      };
      tick();
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obs.observe(c));
}

/* ══════════════════════════════════════
   QUIZ DATA
══════════════════════════════════════ */
const QUIZ_QUESTIONS = [
  {
    q: 'Which HTML tag is used to define an internal style sheet?',
    opts: ['<css>', '<style>', '<script>', '<link>'],
    ans: 1
  },
  {
    q: 'What does CSS stand for?',
    opts: ['Computer Style Sheets', 'Creative Style Sheets', 'Cascading Style Sheets', 'Colorful Style Sheets'],
    ans: 2
  },
  {
    q: 'Which CSS property is used to change the text color?',
    opts: ['font-color', 'text-color', 'color', 'foreground-color'],
    ans: 2
  },
  {
    q: 'What is the correct JavaScript syntax to change the content of an element?',
    opts: [
      'document.getElement("p").innerHTML = "Hello"',
      'document.getElementById("p").innerHTML = "Hello"',
      '#p.innerHTML = "Hello"',
      'document.getElementByName("p").innerHTML = "Hello"'
    ],
    ans: 1
  },
  {
    q: 'Which method is used to add an element at the end of an array in JavaScript?',
    opts: ['push()', 'append()', 'addLast()', 'insert()'],
    ans: 0
  },
  {
    q: 'What does the acronym "DOM" stand for?',
    opts: ['Document Object Model', 'Data Object Manager', 'Dynamic Object Mode', 'Design Object Method'],
    ans: 0
  },
  {
    q: 'Which property is used to set a flexible box layout in CSS?',
    opts: ['display: block', 'display: inline', 'display: flex', 'display: grid-flex'],
    ans: 2
  },
  {
    q: 'What is the purpose of localStorage in browsers?',
    opts: [
      'Store data on a remote server',
      'Temporarily store session data',
      'Persistently store key-value pairs in the browser',
      'Cache JavaScript files'
    ],
    ans: 2
  },
  {
    q: 'Which keyword is used to declare a block-scoped variable in JavaScript?',
    opts: ['var', 'define', 'let', 'scope'],
    ans: 2
  },
  {
    q: 'What does the "position: sticky" CSS property do?',
    opts: [
      'Fixes element to the top of the screen always',
      'Toggles between relative and fixed depending on scroll',
      'Removes element from the page flow',
      'Makes the element invisible'
    ],
    ans: 1
  }
];

/* ══════════════════════════════════════
   QUIZ LOGIC
══════════════════════════════════════ */
let quizState = {
  current: 0,
  score: 0,
  answered: false,
  timer: null,
  timeLeft: 0,
  totalTime: 20
};

function initQuiz () {
  const container = $('#quizContainer');
  if (!container) return;

  renderQuestion();

  // Save score from modal
  const saveBtn = $('#saveScoreBtn');
  if (saveBtn) saveBtn.addEventListener('click', saveScore);

  const retryBtn = $('#retryQuizBtn');
  if (retryBtn) retryBtn.addEventListener('click', () => {
    closeModal();
    quizState = { current: 0, score: 0, answered: false, timer: null, timeLeft: 0, totalTime: 20 };
    renderQuestion();
  });
}

function renderQuestion () {
  const container = $('#quizContainer');
  if (!container) return;

  const q = QUIZ_QUESTIONS[quizState.current];
  const total = QUIZ_QUESTIONS.length;
  const progress = ((quizState.current) / total) * 100;

  // Progress
  const progressFill = $('#quizProgressFill');
  const progressLabel = $('#quizProgressLabel');
  if (progressFill) progressFill.style.width = progress + '%';
  if (progressLabel) progressLabel.textContent = `Question ${quizState.current + 1} of ${total}`;

  // Question
  const qNum = $('#questionNum');
  const qText = $('#questionText');
  if (qNum) qNum.textContent = `Question ${quizState.current + 1}`;
  if (qText) qText.textContent = q.q;

  // Options
  const optsList = $('#optionsList');
  if (optsList) {
    optsList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.id = `opt_${i}`;
      btn.innerHTML = `<span class="option-letter">${letters[i]}</span>${opt}`;
      btn.addEventListener('click', () => selectAnswer(i));
      optsList.appendChild(btn);
    });
  }

  quizState.answered = false;
  startTimer();
}

function selectAnswer (idx) {
  if (quizState.answered) return;
  quizState.answered = true;
  clearInterval(quizState.timer);

  const q = QUIZ_QUESTIONS[quizState.current];
  const buttons = $$('.option-btn');

  buttons.forEach((btn, i) => {
    if (i === q.ans) btn.classList.add('correct');
    else if (i === idx) btn.classList.add('wrong');
    btn.disabled = true;
  });

  if (idx === q.ans) quizState.score++;

  setTimeout(() => {
    quizState.current++;
    if (quizState.current < QUIZ_QUESTIONS.length) {
      renderQuestion();
    } else {
      showResult();
    }
  }, 1200);
}

function startTimer () {
  quizState.timeLeft = quizState.totalTime;
  updateTimerUI();
  clearInterval(quizState.timer);
  quizState.timer = setInterval(() => {
    quizState.timeLeft--;
    updateTimerUI();
    if (quizState.timeLeft <= 0) {
      clearInterval(quizState.timer);
      if (!quizState.answered) selectAnswer(-1);
    }
  }, 1000);
}

function updateTimerUI () {
  const timerEl = $('#quizTimer');
  if (!timerEl) return;
  const t = quizState.timeLeft;
  timerEl.textContent = `⏱ ${t}s`;
  timerEl.className = 'quiz-timer';
  if (t <= 5) timerEl.classList.add('danger');
  else if (t <= 10) timerEl.classList.add('warning');
}

function showResult () {
  clearInterval(quizState.timer);
  const total = QUIZ_QUESTIONS.length;
  const pct = Math.round((quizState.score / total) * 100);

  const modalScore = $('#modalScore');
  const modalMsg = $('#modalMsg');
  const modalIcon = $('#modalIcon');

  if (modalScore) modalScore.textContent = `${quizState.score} / ${total}`;
  if (modalMsg) {
    let msg = 'Keep practicing!';
    if (pct >= 90) msg = '🎉 Excellent work! You\'re a star!';
    else if (pct >= 70) msg = '👍 Great job! Well done!';
    else if (pct >= 50) msg = '📚 Good effort! Review and retry.';
    modalMsg.textContent = msg;
  }
  if (modalIcon) {
    modalIcon.textContent = pct >= 70 ? '🏆' : pct >= 50 ? '📝' : '💪';
  }
  const pctEl = $('#modalPct');
  if (pctEl) pctEl.textContent = `${pct}% Score`;

  openModal('resultModal');
}

function saveScore () {
  const nameInput = $('#playerName');
  const name = nameInput ? nameInput.value.trim() : '';
  if (!name) {
    if (nameInput) {
      nameInput.style.borderColor = '#ff6363';
      nameInput.focus();
    }
    return;
  }
  const total = QUIZ_QUESTIONS.length;
  const pct = Math.round((quizState.score / total) * 100);
  const entries = LS.get('studyhub_scores') || [];
  entries.push({
    name,
    score: quizState.score,
    total,
    pct,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  });
  LS.set('studyhub_scores', entries);
  alert(`Score saved! ${name}: ${quizState.score}/${total}`);
  closeModal();
  if (nameInput) { nameInput.value = ''; nameInput.style.borderColor = ''; }
}

/* ══════════════════════════════════════
   MODAL HELPERS
══════════════════════════════════════ */
function openModal (id) {
  const overlay = $(`#${id}`);
  if (overlay) { overlay.classList.add('show'); document.body.style.overflow = 'hidden'; }
}
function closeModal () {
  $$('.modal-overlay').forEach(m => m.classList.remove('show'));
  document.body.style.overflow = '';
}

function initModals () {
  // Close on overlay click
  $$('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal();
    });
  });
  // Close buttons
  $$('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });
}

/* ══════════════════════════════════════
   LEADERBOARD
══════════════════════════════════════ */
function initLeaderboard () {
  const tbody = $('#leaderboardBody');
  const clearBtn = $('#clearLeaderboard');
  if (!tbody) return;

  renderLeaderboard(tbody);

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Clear all leaderboard data?')) {
        LS.remove('studyhub_scores');
        renderLeaderboard(tbody);
      }
    });
  }
}

function renderLeaderboard (tbody) {
  const entries = (LS.get('studyhub_scores') || []).sort((a, b) => b.pct - a.pct);
  tbody.innerHTML = '';

  if (!entries.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="no-data-msg">No scores yet. Complete a quiz first!</td></tr>`;
    return;
  }

  entries.forEach((entry, i) => {
    const rank = i + 1;
    const rankClass = rank <= 3 ? `rank-${rank}` : 'rank-n';
    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;
    const tr = document.createElement('tr');
    tr.className = rankClass;
    tr.innerHTML = `
      <td><span class="rank-badge">${medal}</span></td>
      <td><span class="player-name">${escapeHtml(entry.name)}</span></td>
      <td><span class="score-pill">${entry.score} / ${entry.total}</span></td>
      <td><strong>${entry.pct}%</strong></td>
      <td>${entry.date}</td>`;
    tbody.appendChild(tr);
  });
}

/* ══════════════════════════════════════
   NOTES
══════════════════════════════════════ */
function initNotes () {
  const form = $('#noteForm');
  const notesList = $('#notesList');
  if (!form || !notesList) return;

  renderNotes(notesList);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const title = ($('#noteTitle')?.value || '').trim();
    const body = ($('#noteBody')?.value || '').trim();
    const fileInput = $('#noteFile');
    const fileName = fileInput?.files?.[0]?.name || null;

    if (!title) { highlightError('#noteTitle'); return; }
    if (!body) { highlightError('#noteBody'); return; }

    const notes = LS.get('studyhub_notes') || [];
    notes.unshift({
      id: Date.now(),
      title,
      body,
      file: fileName,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    });
    LS.set('studyhub_notes', notes);
    form.reset();
    renderNotes(notesList);
    showToast('Note saved successfully!');
  });

  // File upload label
  const fileInput = $('#noteFile');
  const fileLabel = $('#fileLabel');
  if (fileInput && fileLabel) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      fileLabel.textContent = file ? `📎 ${file.name}` : '📂 Click to upload or drag & drop';
    });
  }
}

function renderNotes (notesList) {
  const notes = LS.get('studyhub_notes') || [];
  notesList.innerHTML = '';
  if (!notes.length) {
    notesList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📒</div>
        <p>No notes yet. Start taking notes above!</p>
      </div>`;
    return;
  }
  notes.forEach(note => {
    const div = document.createElement('div');
    div.className = 'note-item';
    div.dataset.id = note.id;
    div.innerHTML = `
      <div class="note-header">
        <div class="note-title">${escapeHtml(note.title)}</div>
        <button class="btn btn-danger" onclick="deleteNote(${note.id})" aria-label="Delete note">🗑</button>
      </div>
      <div class="note-body">${escapeHtml(note.body)}</div>
      <div class="note-foot">
        <span class="note-date">📅 ${note.date}</span>
        ${note.file ? `<span class="note-attachment">📎 ${escapeHtml(note.file)}</span>` : ''}
      </div>`;
    notesList.appendChild(div);
  });
}

function deleteNote (id) {
  if (!confirm('Delete this note?')) return;
  const notes = (LS.get('studyhub_notes') || []).filter(n => n.id !== id);
  LS.set('studyhub_notes', notes);
  const notesList = $('#notesList');
  if (notesList) renderNotes(notesList);
  showToast('Note deleted.');
}

/* ══════════════════════════════════════
   TOAST
══════════════════════════════════════ */
function showToast (msg, type = 'success') {
  let container = $('#toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = `
      position:fixed; bottom:24px; right:24px; z-index:9999;
      display:flex; flex-direction:column; gap:10px; align-items:flex-end;`;
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.style.cssText = `
    padding:0.75rem 1.25rem;
    border-radius:10px;
    font-size:0.88rem;
    font-weight:600;
    color:white;
    background:${type === 'success' ? 'linear-gradient(135deg,#6c63ff,#00cec9)' : 'linear-gradient(135deg,#ff6363,#fd79a8)'};
    box-shadow:0 4px 20px rgba(0,0,0,0.3);
    animation:fadeIn 0.3s ease;
    cursor:pointer;
    max-width:280px;`;
  toast.textContent = msg;
  toast.addEventListener('click', () => toast.remove());
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.5s'; setTimeout(() => toast.remove(), 500); }, 3000);
}

/* ══════════════════════════════════════
   HELPERS
══════════════════════════════════════ */
function escapeHtml (str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightError (sel) {
  const el = $(sel);
  if (!el) return;
  el.style.borderColor = '#ff6363';
  el.focus();
  el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
}

/* ══════════════════════════════════════
   SCROLL ANIMATIONS
══════════════════════════════════════ */
function initScrollAnimations () {
  const els = $$('[data-animate]');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.animationPlayState = 'running';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => {
    el.style.animationPlayState = 'paused';
    obs.observe(el);
  });
}

/* ══════════════════════════════════════
   LECTURE VIDEO SELECTION
══════════════════════════════════════ */
function initLectureCards () {
  const cards = $$('.lecture-card[data-video]');
  const mainFrame = $('#mainVideoFrame');
  const mainTitle = $('#mainVideoTitle');
  const mainDesc = $('#mainVideoDesc');

  cards.forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('active-lecture'));
      card.classList.add('active-lecture');

      const videoId = card.dataset.video;
      const title = card.querySelector('.lecture-title')?.textContent || 'Lecture';
      const desc = card.querySelector('.lecture-meta')?.textContent || '';

      if (mainFrame) mainFrame.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
      if (mainTitle) mainTitle.textContent = title;
      if (mainDesc) mainDesc.textContent = desc;
    });
  });
}

/* ══════════════════════════════════════
   INIT — runs on every page
══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  initMobileNav();
  initActiveNav();
  initModals();
  initScrollAnimations();
  animateCounters();
  initSearch();
  initQuiz();
  initLeaderboard();
  initNotes();
  initLectureCards();
});

/* Expose for inline handlers */
window.deleteNote = deleteNote;
window.closeModal = closeModal;
window.openModal = openModal;
