window.ArchLang = window.ArchLang || {};

window.ArchLang.Store = (function () {
  const STORAGE_KEY = "archilingo_state_v1";

  const defaultState = {
    theme: "light",
    speed: 0.85,
    toneColors: true,
    streak: 1,
    lastActiveDate: null,
    xp: 0,
    completedTasks: {},     // roadmap taskId -> true
    dailyDone: {},          // "YYYY-MM-DD" -> { daily_listen: true, ... }
    masteredVocab: {},      // vocabId -> "mastered" | "learning"
    completedDialogues: {}, // dialogueId -> true
    typingScore: { total: 0, correct: 0 },
    speakingScore: { total: 0, bestAvg: 0 },
    introProfile: {
      name: "Minh",
      roleId: "arch",
      years: 3,
      cityIndex: 0,
      software: ["AutoCAD", "Revit", "SketchUp"]
    }
  };

  let state = load();

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return initStreak(JSON.parse(JSON.stringify(defaultState)));
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed);
      merged.introProfile = Object.assign({}, defaultState.introProfile, parsed.introProfile || {});
      return initStreak(merged);
    } catch (e) {
      return initStreak(JSON.parse(JSON.stringify(defaultState)));
    }
  }

  function initStreak(st) {
    const today = todayStr();
    if (!st.lastActiveDate) {
      st.lastActiveDate = today;
      st.streak = 1;
    } else if (st.lastActiveDate !== today) {
      const prev = new Date(st.lastActiveDate + "T00:00:00");
      const curr = new Date(today + "T00:00:00");
      const diffDays = Math.round((curr - prev) / 86400000);
      if (diffDays === 1) {
        st.streak = (st.streak || 0) + 1;
      } else if (diffDays > 1) {
        st.streak = 1;
      }
      st.lastActiveDate = today;
    }
    return st;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Storage save failed:", e);
    }
    document.dispatchEvent(new CustomEvent("archlang:statechange", { detail: state }));
  }

  function get() {
    return state;
  }

  function addXP(amount) {
    state.xp = (state.xp || 0) + amount;
    save();
  }

  function toggleTask(taskId) {
    if (state.completedTasks[taskId]) {
      delete state.completedTasks[taskId];
    } else {
      state.completedTasks[taskId] = true;
      state.xp += 15;
    }
    save();
  }

  function toggleDaily(dailyId) {
    const today = todayStr();
    if (!state.dailyDone[today]) state.dailyDone[today] = {};
    if (state.dailyDone[today][dailyId]) {
      delete state.dailyDone[today][dailyId];
    } else {
      state.dailyDone[today][dailyId] = true;
      state.xp += 20;
    }
    save();
  }

  function isDailyDone(dailyId) {
    const today = todayStr();
    return Boolean(state.dailyDone[today] && state.dailyDone[today][dailyId]);
  }

  function setVocabStatus(vocabId, status) {
    if (!status) {
      delete state.masteredVocab[vocabId];
    } else {
      if (status === "mastered" && state.masteredVocab[vocabId] !== "mastered") {
        state.xp += 10;
      }
      state.masteredVocab[vocabId] = status;
    }
    save();
  }

  function markDialogueComplete(dialogueId) {
    if (!state.completedDialogues[dialogueId]) {
      state.completedDialogues[dialogueId] = true;
      state.xp += 50;
      save();
    }
  }

  function recordTyping(isCorrect) {
    state.typingScore.total += 1;
    if (isCorrect) {
      state.typingScore.correct += 1;
      state.xp += 10;
    }
    save();
  }

  function recordSpeaking(score) {
    const prevTotal = state.speakingScore.total || 0;
    const prevAvg = state.speakingScore.bestAvg || 0;
    state.speakingScore.total = prevTotal + 1;
    state.speakingScore.bestAvg = Math.round(((prevAvg * prevTotal) + score) / (prevTotal + 1));
    if (score >= 70) state.xp += 15;
    save();
  }

  function setSpeed(val) {
    state.speed = val;
    save();
  }

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    save();
  }

  function setToneColors(enabled) {
    state.toneColors = enabled;
    save();
  }

  function updateIntroProfile(patch) {
    state.introProfile = Object.assign({}, state.introProfile, patch);
    save();
  }

  function exportCode() {
    const json = JSON.stringify(state);
    return btoa(unescape(encodeURIComponent(json)));
  }

  function importCode(code) {
    const json = decodeURIComponent(escape(atob(code.trim())));
    const parsed = JSON.parse(json);
    if (typeof parsed !== "object" || parsed === null) throw new Error("Invalid data");
    state = Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed);
    state.introProfile = Object.assign({}, defaultState.introProfile, parsed.introProfile || {});
    document.documentElement.setAttribute("data-theme", state.theme || "light");
    save();
    return true;
  }

  function resetAll() {
    state = initStreak(JSON.parse(JSON.stringify(defaultState)));
    document.documentElement.setAttribute("data-theme", state.theme);
    save();
  }

  // Tone-colored Pinyin formatter
  function formatPinyinHTML(pinyinStr) {
    if (!pinyinStr) return "";
    if (!state.toneColors) return escapeHTML(pinyinStr);

    const t1 = /[āēīōūǖĀĒĪŌŪǕ]/;
    const t2 = /[áéíóúǘÁÉÍÓÚǗ]/;
    const t3 = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
    const t4 = /[àèìòùǜÀÈÌÒÙǛ]/;

    // Split keeping spaces and punctuation
    return pinyinStr.split(/(\s+|[,.!?;:'"()\-–—]+)/).map(token => {
      if (!token || /^\s+$/.test(token) || /^[,.!?;:'"()\-–—]+$/.test(token)) {
        return escapeHTML(token);
      }
      let cls = "tone-5";
      if (t1.test(token)) cls = "tone-1";
      else if (t2.test(token)) cls = "tone-2";
      else if (t3.test(token)) cls = "tone-3";
      else if (t4.test(token)) cls = "tone-4";
      return `<span class="${cls}">${escapeHTML(token)}</span>`;
    }).join("");
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getStats() {
    const vocabTotal = (window.ArchLang.VOCAB || []).length;
    const masteredCount = Object.values(state.masteredVocab).filter(v => v === "mastered").length;
    let totalTasks = 0;
    let doneTasks = 0;
    (window.ArchLang.ROADMAP || []).forEach(p => {
      p.weeks.forEach(w => {
        w.tasks.forEach(t => {
          totalTasks++;
          if (state.completedTasks[t.id]) doneTasks++;
        });
      });
    });
    const roadmapPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    return {
      vocabTotal,
      masteredCount,
      vocabPct: vocabTotal ? Math.round((masteredCount / vocabTotal) * 100) : 0,
      totalTasks,
      doneTasks,
      roadmapPct,
      streak: state.streak || 1,
      xp: state.xp || 0
    };
  }

  return {
    get, save, addXP, toggleTask, toggleDaily, isDailyDone,
    setVocabStatus, markDialogueComplete, recordTyping, recordSpeaking,
    setSpeed, setTheme, setToneColors, updateIntroProfile,
    exportCode, importCode, resetAll, formatPinyinHTML, escapeHTML, getStats
  };
})();
