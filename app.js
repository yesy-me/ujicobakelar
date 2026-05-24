// ============================================================
// KELAR — Main App Controller
// ============================================================

import * as State from './state.js';
import * as AI from './ai.js';
import * as Audio from './audio.js';

// ── DOM refs ──────────────────────────────────────────────
const $ = id => document.getElementById(id);

// ── Init ──────────────────────────────────────────────────
State.loadState();

window.addEventListener('DOMContentLoaded', () => {
  const s = State.getState();
  if (s.player.onboardingComplete) {
    startMainApp();
  } else {
    showOnboarding();
  }
});

// ============================================================
// ONBOARDING
// ============================================================

let currentOBScreen = 0;
let selectedMascot = 'dosen';

function showOnboarding() {
  $('onboarding').style.display = 'flex';
  $('main-app').style.display = 'none';
  showOBScreen(0);
}

function showOBScreen(n) {
  document.querySelectorAll('.ob-screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.ob-screen')[n]?.classList.add('active');
  currentOBScreen = n;
}

// Screen 0 — Splash
$('btn-start').addEventListener('click', () => {
  Audio.playClick();
  showOBScreen(1);
});

// Screen 1 — Mascot select
document.querySelectorAll('.char-card').forEach(card => {
  card.addEventListener('click', () => {
    Audio.playSelect();
    document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedMascot = card.dataset.mascot;
    updateMascotPreview(selectedMascot);
  });
});

function updateMascotPreview(mascot) {
  const previews = {
    dosen: '"Hmm. Jadi kamu yang akan saya bantu. Jangan harap ini mudah — tapi saya pastikan skripsimu kelar."',
    teman: '"Heyy selamat datang bro!! Kita ngerjain skripsi bareng yuk, gaskeun sama-sama wkwk 💪"',
    skripsi: '"Hii... aku skripsimu. Aku udah lama nunggu kamu. Tolong jangan tinggalin aku ya... 🥺📄"',
  };
  $('mascot-preview-text').textContent = previews[mascot] || '';
}

$('btn-mascot-next').addEventListener('click', () => {
  Audio.playClick();
  showOBScreen(2);
});

// Screen 2 — Profile setup
$('btn-profile-next').addEventListener('click', () => {
  const name = $('input-name').value.trim();
  const major = $('input-major').value.trim();
  const faculty = $('input-faculty').value.trim();
  const uni = $('input-uni').value.trim();
  const month = $('input-month').value;
  const year = $('input-year').value;
  const pages = parseInt($('input-pages').value) || 100;

  if (!name || !uni) {
    Audio.playError();
    showToast('Nama dan universitas wajib diisi!', 'red');
    return;
  }

  Audio.playClick();
  State.updatePlayer({ name, major, faculty, university: uni, targetMonth: month, targetYear: year, totalPagesTarget: pages, mascot: selectedMascot });
  showOBScreen(3);
  setupIntroScreen();
});

// Screen 3 — Mascot intro
async function setupIntroScreen() {
  const mascotEmojis = { dosen: '👨‍🏫', teman: '👫', skripsi: '📄' };
  $('intro-mascot-emoji').textContent = mascotEmojis[selectedMascot];

  const s = State.getState();
  $('intro-dialog').textContent = '...';

  const speech = await AI.generateMascotSpeech(
    selectedMascot, 'morning',
    { name: s.player.name, xp: 0, streak: 0 },
    s.player.geminiApiKey
  );
  $('intro-dialog').textContent = speech;
}

$('btn-intro-done').addEventListener('click', () => {
  Audio.playCoin();
  State.updatePlayer({ onboardingComplete: true });
  State.checkAndUpdateStreak();
  startMainApp();
});

// ============================================================
// MAIN APP
// ============================================================

function startMainApp() {
  $('onboarding').style.display = 'none';
  $('main-app').style.display = 'flex';
  $('main-app').classList.add('visible');

  renderLeftPanel();
  checkRelapse();
  navigateTo('home');
}

// ── Navigation ────────────────────────────────────────────
function navigateTo(screen) {
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

  const tab = document.querySelector(`.nav-tab[data-screen="${screen}"]`);
  const scr = $(`screen-${screen}`);
  if (tab) tab.classList.add('active');
  if (scr) scr.classList.add('active');

  Audio.playClick();
  renderScreen(screen);
}

document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => navigateTo(tab.dataset.screen));
});

function renderScreen(screen) {
  switch (screen) {
    case 'home': renderHome(); break;
    case 'quest': renderQuests(); break;
    case 'badge': renderBadges(); break;
    case 'settings': renderSettings(); break;
  }
}

// ============================================================
// LEFT PANEL
// ============================================================

async function renderLeftPanel() {
  const s = State.getState();
  const p = s.player;
  const mascotEmojis = { dosen: '👨‍🏫', teman: '👫', skripsi: '📄' };

  $('panel-mascot').textContent = mascotEmojis[p.mascot] || '🎓';
  $('panel-player-name').textContent = p.name || 'PLAYER';
  $('panel-player-major').textContent = p.major || '';
  $('panel-player-faculty').textContent = p.faculty || '';
  $('panel-player-uni').textContent = p.university || '';
  $('panel-level').textContent = `LVL ${p.level || 1}`;
  $('panel-xp-label').textContent = `${p.xp} / ${p.level * 200} XP`;

  const xpPct = Math.min(100, ((p.xp % 200) / 200) * 100);
  $('panel-xp-fill').style.width = xpPct + '%';

  $('panel-streak').textContent = `${p.streakDays || 0} DAYS`;
  $('panel-pages').textContent = `${p.currentPagesWritten || 0}/${p.totalPagesTarget || 100}`;
  $('panel-quests').textContent = s.quests.filter(q => q.completed).length;

  // Generate dialog
  $('panel-dialog').innerHTML = '<span class="dialog-loading">...</span>';
  const today = new Date().toISOString().split('T')[0];
  const context = {
    name: p.name,
    xp: p.xp,
    streak: p.streakDays,
    pages: p.currentPagesWritten,
    totalPages: p.totalPagesTarget,
    level: p.level,
  };
  const type = p.currentPagesWritten / p.totalPagesTarget > 0.6 ? 'progress_high' : 'idle';
  const speech = await AI.generateMascotSpeech(p.mascot, type, context, p.geminiApiKey);
  $('panel-dialog').textContent = speech;
}

// ============================================================
// HOME SCREEN
// ============================================================

function renderHome() {
  const s = State.getState();
  const p = s.player;

  // Date
  const now = new Date();
  $('home-date').textContent = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();

  // Progress
  const pct = p.totalPagesTarget > 0 ? Math.min(100, Math.round((p.currentPagesWritten / p.totalPagesTarget) * 100)) : 0;
  $('home-progress-fill').style.width = pct + '%';
  $('home-progress-pct').textContent = pct + '%';
  $('home-pages-label').textContent = `${p.currentPagesWritten} / ${p.totalPagesTarget} halaman`;
  $('input-pages-home').value = p.currentPagesWritten;

  // Today's quests
  const today = new Date().toISOString().split('T')[0];
  const todayQuests = s.quests.filter(q => q.createdAt === today || !q.completed);
  const container = $('home-quests');
  container.innerHTML = '';

  if (todayQuests.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">Belum ada quest hari ini.<br>Yuk tambah quest pertamamu!</div>
      </div>`;
  } else {
    todayQuests.slice(0, 4).forEach(q => {
      container.appendChild(createQuestCard(q, true));
    });
  }

  // Target date
  if (p.targetMonth && p.targetYear) {
    $('home-target').textContent = `TARGET: ${getMonthName(p.targetMonth)} ${p.targetYear}`;
  }
}

// Update pages from home
$('btn-update-pages').addEventListener('click', async () => {
  const val = parseInt($('input-pages-home').value);
  if (isNaN(val) || val < 0) return;

  Audio.playCoin();
  State.updatePages(val);
  renderHome();
  renderLeftPanel();

  const s = State.getState();
  const p = s.player;
  const pct = val / p.totalPagesTarget;
  const type = pct > 0.6 ? 'progress_high' : pct > 0.2 ? 'idle' : 'progress_low';

  const speech = await AI.generateMascotSpeech(p.mascot, type, {
    name: p.name, pages: val, totalPages: p.totalPagesTarget
  }, p.geminiApiKey);

  showModalSimple('📄', 'PROGRESS UPDATE!', speech, 'var(--green)');
});

// ============================================================
// QUEST SCREEN
// ============================================================

function renderQuests() {
  const s = State.getState();
  const main = s.quests.filter(q => q.type === 'main' && !q.completed);
  const side = s.quests.filter(q => q.type === 'side' && !q.completed);
  const done = s.quests.filter(q => q.completed);

  const mainCol = $('quest-main-col');
  const sideCol = $('quest-side-col');
  const doneCol = $('quest-done-col');

  mainCol.innerHTML = '';
  sideCol.innerHTML = '';
  doneCol.innerHTML = '';

  if (main.length === 0) {
    mainCol.innerHTML = '<div class="empty-state"><div class="empty-text">Tidak ada main quest.</div></div>';
  } else {
    main.forEach(q => mainCol.appendChild(createQuestCard(q)));
  }

  if (side.length === 0) {
    sideCol.innerHTML = '<div class="empty-state"><div class="empty-text">Tidak ada side quest.</div></div>';
  } else {
    side.forEach(q => sideCol.appendChild(createQuestCard(q)));
  }

  if (done.length === 0) {
    doneCol.innerHTML = '<div class="empty-state"><div class="empty-text">Belum ada quest selesai.</div></div>';
  } else {
    done.forEach(q => doneCol.appendChild(createQuestCard(q)));
  }
}

function createQuestCard(quest, compact = false) {
  const div = document.createElement('div');
  div.className = `quest-card ${quest.type === 'main' ? 'main-quest' : ''} ${quest.completed ? 'completed' : ''}`;
  div.dataset.id = quest.id;

  div.innerHTML = `
    <div class="quest-check ${quest.completed ? 'checked' : ''}" data-id="${quest.id}">
      ${quest.completed ? '✓' : ''}
    </div>
    <div class="quest-info">
      <div class="quest-desc">${quest.description}</div>
      <div class="quest-meta">${quest.type === 'main' ? '⚔ MAIN' : '◆ SIDE'} · ${quest.estimateMinutes} MIN · +${quest.type === 'main' ? 50 : 30} XP</div>
    </div>
    ${!quest.completed ? `<div class="quest-delete" data-id="${quest.id}" title="Hapus">✕</div>` : ''}
  `;

  // Check handler
  const checkEl = div.querySelector('.quest-check');
  if (checkEl && !quest.completed) {
    checkEl.addEventListener('click', () => handleQuestComplete(quest.id));
  }

  // Delete handler
  const delEl = div.querySelector('.quest-delete');
  if (delEl) {
    delEl.addEventListener('click', (e) => {
      e.stopPropagation();
      Audio.playClick();
      State.deleteQuest(quest.id);
      renderQuests();
      renderHome();
    });
  }

  return div;
}

async function handleQuestComplete(id) {
  const result = State.completeQuest(id);
  if (!result) return;

  Audio.playClear();

  const s = State.getState();
  const p = s.player;
  const speech = await AI.generateMascotSpeech(p.mascot, 'quest_complete', {
    name: p.name, questName: result.quest.description, xp: p.xp
  }, p.geminiApiKey);

  showQuestClearModal(result, speech);

  // Check new badges
  if (result.newBadges.length > 0) {
    setTimeout(() => {
      result.newBadges.forEach(bid => showBadgeUnlockModal(bid));
    }, 2500);
  }

  renderLeftPanel();
}

// Add quest form
$('btn-show-add-quest').addEventListener('click', () => {
  Audio.playClick();
  $('add-quest-form').classList.toggle('hidden');
});

$('btn-add-quest').addEventListener('click', () => {
  const desc = $('quest-desc-input').value.trim();
  const mins = parseInt($('quest-mins-input').value) || 30;
  const type = $('quest-type-input').value;

  if (!desc) {
    Audio.playError();
    showToast('Deskripsi quest tidak boleh kosong!', 'red');
    return;
  }

  Audio.playCoin();
  State.addQuest({ description: desc, type, estimateMinutes: mins });

  $('quest-desc-input').value = '';
  $('quest-mins-input').value = '30';
  $('add-quest-form').classList.add('hidden');

  renderQuests();
  renderHome();
  showToast('Quest ditambahkan! ⚔', 'green');
});

// Time stepper
$('btn-mins-down').addEventListener('click', () => {
  const el = $('quest-mins-input');
  el.value = Math.max(15, (parseInt(el.value) || 30) - 15);
});

$('btn-mins-up').addEventListener('click', () => {
  const el = $('quest-mins-input');
  el.value = Math.min(240, (parseInt(el.value) || 30) + 15);
});

// ============================================================
// BADGE SCREEN
// ============================================================

function renderBadges() {
  const s = State.getState();
  const grid = $('badge-grid');
  grid.innerHTML = '';

  State.BADGES.forEach(badge => {
    const unlocked = s.unlockedBadges.includes(badge.id);
    const card = document.createElement('div');
    card.className = `badge-card ${unlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div class="${unlocked ? 'badge-icon' : 'badge-icon-locked'}">${badge.icon}</div>
      <div class="badge-name">${badge.name}</div>
    `;
    if (unlocked) {
      card.addEventListener('click', () => {
        Audio.playSelect();
        showBadgeDetailModal(badge);
      });
    }
    grid.appendChild(card);
  });

  // Manual badge buttons
  const manualBadges = ['bab_1', 'bab_2', 'bab_3', 'sempro', 'bab_4', 'bab_5', 'sidang'];
  const manualContainer = $('manual-badges');
  manualContainer.innerHTML = '';
  manualBadges.forEach(id => {
    const badge = State.BADGES.find(b => b.id === id);
    if (!badge) return;
    const unlocked = s.unlockedBadges.includes(id);
    if (!unlocked) {
      const btn = document.createElement('button');
      btn.className = 'btn btn-sm';
      btn.textContent = `✓ ${badge.name}`;
      btn.addEventListener('click', () => {
        const isNew = State.unlockBadge(id);
        if (isNew) {
          Audio.playUnlock();
          showBadgeUnlockModal(id);
          renderBadges();
        }
      });
      manualContainer.appendChild(btn);
    }
  });
}

// ============================================================
// SETTINGS SCREEN
// ============================================================

function renderSettings() {
  const s = State.getState();
  const p = s.player;

  $('settings-name').value = p.name || '';
  $('settings-uni').value = p.university || '';
  
}

$('btn-save-settings').addEventListener('click', () => {
  const name = $('settings-name').value.trim();
  const uni = $('settings-uni').value.trim();

  if (!name) { showToast('Nama tidak boleh kosong!', 'red'); return; }

  State.updatePlayer({ name, university: uni });
  Audio.playCoin();
  showToast('Pengaturan disimpan! ✓', 'green');
  renderLeftPanel();
});

$('btn-reset').addEventListener('click', () => {
  if (confirm('Reset semua data KELAR? Ini tidak bisa dibatalkan!')) {
    State.resetState();
    Audio.playWarning();
    location.reload();
  }
});

// ============================================================
// MODALS
// ============================================================

// Quest Clear modal
function showQuestClearModal(result, speech) {
  const modal = $('modal-quest-clear');
  $('qc-xp').textContent = `+${result.xpGain} XP`;
  $('qc-dialog').textContent = speech;
  $('qc-total-xp').textContent = `TOTAL: ${State.getState().player.xp} XP`;

  if (result.leveled) {
    $('qc-level-up').style.display = 'block';
    $('qc-level-up').textContent = `LEVEL UP! → LVL ${result.newLevel}`;
    Audio.playLevelUp();
  } else {
    $('qc-level-up').style.display = 'none';
  }

  modal.classList.remove('hidden');
}

$('btn-close-qc').addEventListener('click', () => {
  $('modal-quest-clear').classList.add('hidden');
  renderQuests();
  renderHome();
});

// Badge unlock modal
function showBadgeUnlockModal(badgeId) {
  const badge = State.BADGES.find(b => b.id === badgeId);
  if (!badge) return;

  const s = State.getState();
  const modal = $('modal-badge-unlock');
  $('bu-icon').textContent = badge.icon;
  $('bu-name').textContent = badge.name;
  $('bu-desc').textContent = badge.desc;

  AI.generateMascotSpeech(s.player.mascot, 'quest_complete', {
    name: s.player.name, questName: badge.name
  }, s.player.geminiApiKey).then(speech => {
    $('bu-dialog').textContent = speech;
  });

  Audio.playUnlock();
  modal.classList.remove('hidden');
}

$('btn-close-bu').addEventListener('click', () => {
  $('modal-badge-unlock').classList.add('hidden');
  renderBadges();
});

// Badge detail modal
function showBadgeDetailModal(badge) {
  $('bd-icon').textContent = badge.icon;
  $('bd-name').textContent = badge.name;
  $('bd-desc').textContent = badge.desc;
  $('modal-badge-detail').classList.remove('hidden');
}

$('btn-close-bd').addEventListener('click', () => {
  $('modal-badge-detail').classList.add('hidden');
});

// Relapse modal
async function checkRelapse() {
  const days = State.checkRelapse();
  if (days >= 3) {
    const s = State.getState();
    const speech = await AI.generateMascotSpeech(s.player.mascot, 'relapse', {
      name: s.player.name, daysAbsent: days
    }, s.player.geminiApiKey);

    $('relapse-days').textContent = `${days} HARI TANPA AKTIVITAS`;
    $('relapse-dialog').textContent = speech;
    $('modal-relapse').classList.remove('hidden');
    Audio.playWarning();
  }
  State.checkAndUpdateStreak();
}

$('btn-close-relapse').addEventListener('click', () => {
  $('modal-relapse').classList.add('hidden');
  navigateTo('quest');
});

// Simple modal
function showModalSimple(emoji, title, text, color = 'var(--green)') {
  $('simple-emoji').textContent = emoji;
  $('simple-title').textContent = title;
  $('simple-title').style.color = color;
  $('simple-text').textContent = text;
  $('modal-simple').classList.remove('hidden');
}

$('btn-close-simple').addEventListener('click', () => {
  $('modal-simple').classList.add('hidden');
});

// ============================================================
// UTILS
// ============================================================

function showToast(msg, type = 'green') {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 24px; right: 24px; z-index: 9000;
    background: var(--bg2); border: 2px solid var(--${type});
    padding: 10px 16px; font-family: var(--font-vt); font-size: 1.1rem;
    color: var(--${type}); box-shadow: 0 0 16px rgba(0,255,136,0.3);
    animation: slideIn 0.3s ease;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function getMonthName(month) {
  const months = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  return months[parseInt(month)] || month;
}
