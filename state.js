// ============================================================
// KELAR — State Manager
// ============================================================

const DEFAULT_STATE = {
  player: {
    name: '',
    major: '',
    faculty: '',
    university: '',
    mascot: 'dosen',
    targetMonth: '',
    targetYear: '',
    xp: 0,
    level: 1,
    lastActiveDate: null,
    totalPagesTarget: 100,
    currentPagesWritten: 0,
    streakDays: 0,
    geminiApiKey: '',
    onboardingComplete: false,
  },
  quests: [],
  unlockedBadges: [],
  questsCompletedToday: 0,
  lastQuestDate: null,
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));

export function loadState() {
  try {
    const saved = localStorage.getItem('kelar_state');
    if (saved) {
      state = { ...DEFAULT_STATE, ...JSON.parse(saved) };
      state.player = { ...DEFAULT_STATE.player, ...state.player };
    }
  } catch (e) {
    console.warn('Failed to load state:', e);
  }
}

export function saveState() {
  try {
    localStorage.setItem('kelar_state', JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

export function getState() {
  return state;
}

export function updatePlayer(data) {
  state.player = { ...state.player, ...data };
  saveState();
}

export function addXp(amount) {
  state.player.xp += amount;
  const newLevel = Math.floor(state.player.xp / 200) + 1;
  const leveled = newLevel > state.player.level;
  state.player.level = newLevel;
  saveState();
  return { leveled, newLevel };
}

export function addQuest(quest) {
  const newQuest = {
    id: 'q_' + Date.now(),
    description: quest.description,
    type: quest.type,
    estimateMinutes: quest.estimateMinutes,
    completed: false,
    createdAt: new Date().toISOString().split('T')[0],
  };
  state.quests.push(newQuest);
  saveState();
  return newQuest;
}

export function completeQuest(id) {
  const quest = state.quests.find(q => q.id === id);
  if (!quest || quest.completed) return null;
  quest.completed = true;

  const today = new Date().toISOString().split('T')[0];
  if (state.lastQuestDate !== today) {
    state.questsCompletedToday = 0;
    state.lastQuestDate = today;
  }
  state.questsCompletedToday++;

  const xpGain = quest.type === 'main' ? 50 : 30;
  const { leveled, newLevel } = addXp(xpGain);

  // Update streak
  checkAndUpdateStreak();

  // Check badges
  const newBadges = checkBadges();

  saveState();
  return { xpGain, leveled, newLevel, newBadges, quest };
}

export function deleteQuest(id) {
  state.quests = state.quests.filter(q => q.id !== id);
  saveState();
}

export function updatePages(pages) {
  state.player.currentPagesWritten = pages;
  state.player.pagesUpdatedAt = new Date().toISOString().split('T')[0];
  saveState();
}

export function checkAndUpdateStreak() {
  const today = new Date().toISOString().split('T')[0];
  const last = state.player.lastActiveDate;
  if (!last) {
    state.player.streakDays = 1;
  } else {
    const diff = Math.floor((new Date(today) - new Date(last)) / 86400000);
    if (diff === 1) state.player.streakDays++;
    else if (diff > 1) state.player.streakDays = 1;
  }
  state.player.lastActiveDate = today;
  saveState();
}

export function checkRelapse() {
  const today = new Date().toISOString().split('T')[0];
  const last = state.player.lastActiveDate;
  if (!last) return 0;
  const diff = Math.floor((new Date(today) - new Date(last)) / 86400000);
  return diff;
}

export function checkBadges() {
  const newBadges = [];
  const { unlockedBadges, quests, questsCompletedToday, player } = state;

  const unlock = (id) => {
    if (!unlockedBadges.includes(id)) {
      unlockedBadges.push(id);
      newBadges.push(id);
    }
  };

  const completed = quests.filter(q => q.completed);

  if (completed.length >= 1) unlock('first_blood');
  if (questsCompletedToday >= 3) unlock('ghost_writer');
  if (player.streakDays >= 3) unlock('streak_3');
  if (player.streakDays >= 7) unlock('streak_7');
  if (player.xp >= 500) unlock('xp_500');
  if (player.currentPagesWritten >= 50) unlock('pages_50');

  saveState();
  return newBadges;
}

export function unlockBadge(id) {
  if (!state.unlockedBadges.includes(id)) {
    state.unlockedBadges.push(id);
    saveState();
    return true;
  }
  return false;
}

export function resetState() {
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  localStorage.removeItem('kelar_state');
}

export const BADGES = [
  { id: 'first_blood', icon: '⚔️', name: 'FIRST BLOOD', desc: 'Selesaikan quest pertamamu' },
  { id: 'ghost_writer', icon: '👻', name: 'GHOST WRITER', desc: 'Selesaikan 3 quest dalam sehari' },
  { id: 'streak_3', icon: '🔥', name: '3 DAY STREAK', desc: 'Buka app 3 hari berturut-turut' },
  { id: 'streak_7', icon: '⚡', name: '7 DAY STREAK', desc: 'Buka app 7 hari berturut-turut' },
  { id: 'xp_500', icon: '💎', name: 'XP HUNTER', desc: 'Kumpulkan 500 XP total' },
  { id: 'pages_50', icon: '📖', name: 'HALF WAY', desc: 'Tulis 50 halaman skripsi' },
  { id: 'bab_1', icon: '📗', name: 'BAB 1 CLEAR', desc: 'Selesaikan Bab 1 (manual)' },
  { id: 'bab_2', icon: '📘', name: 'BAB 2 CLEAR', desc: 'Selesaikan Bab 2 (manual)' },
  { id: 'bab_3', icon: '📙', name: 'BAB 3 CLEAR', desc: 'Selesaikan Bab 3 (manual)' },
  { id: 'sempro', icon: '🎤', name: 'SEMPRO CLEAR', desc: 'Berhasil melewati seminar proposal!' },
  { id: 'bab_4', icon: '📕', name: 'BAB 4 CLEAR', desc: 'Selesaikan Bab 4 (manual)' },
  { id: 'bab_5', icon: '📒', name: 'BAB 5 CLEAR', desc: 'Selesaikan Bab 5 (manual)' },
  { id: 'sidang', icon: '🎓', name: 'SIDANG READY', desc: 'Skripsi 100% selesai!' },
];
