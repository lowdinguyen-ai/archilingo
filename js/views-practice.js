window.ArchLang = window.ArchLang || {};
window.ArchLang.Views = window.ArchLang.Views || {};

// ============================================================================
// 6. SHADOWING & SPEAKING PRACTICE LAB
// ============================================================================
window.ArchLang.Views.renderShadowing = function (container) {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;
  const sentencesAll = window.ArchLang.SENTENCES;

  const cats = [
    { id: "all", label: "Tất cả (30 câu)" },
    { id: "intro", label: "Tự giới thiệu" },
    { id: "chat", label: "Tin nhắn nhanh" },
    { id: "drawings", label: "Bản vẽ & Tỉ lệ" },
    { id: "feedback", label: "Review & Chỉnh sửa" },
    { id: "schedule", label: "Họp & Gửi file" }
  ];

  let activeCat = "all";
  let idx = 0;
  let hidePinyin = false;
  let isLooping = false;
  let isListening = false;
  let lastEval = null;
  let selfRecordState = null;

  function getList() {
    return activeCat === "all" ? sentencesAll : sentencesAll.filter(s => s.cat === activeCat);
  }

  function render() {
    const list = getList();
    idx = ((idx % list.length) + list.length) % list.length;
    const item = list[idx];

    container.innerHTML = `
      <div class="tabs-bar">
        ${cats.map(c => `<button class="tab-chip ${activeCat === c.id ? "active" : ""}" data-cat="${c.id}">${c.label}</button>`).join("")}
      </div>

      <div class="focus-stage">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <span class="badge badge-blueprint">Câu ${idx + 1} / ${list.length}</span>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.83rem;cursor:pointer;">
            <input type="checkbox" id="hidePyCheck" ${hidePinyin ? "checked" : ""} />
            <span>Ẩn Pinyin (Thử thách nhìn mặt chữ)</span>
          </label>
        </div>

        <div class="stage-zh">${item.zh}</div>
        <div class="stage-py ${hidePinyin ? "hidden" : ""}">${Store.formatPinyinHTML(item.py)}</div>

        <div class="stage-translations">
          <div><strong>🇬🇧 EN:</strong> ${item.en}</div>
          <div><strong>🇻🇳 VI:</strong> ${item.vi}</div>
        </div>

        <div class="stage-controls">
          <button class="btn-outline" id="shPrevBtn">← Trước</button>
          <button class="btn-secondary" id="shPlayZh">🔊 Nghe tiếng Trung</button>
          <button class="btn-outline" id="shPlaySlow">🐢 Siêu chậm 0.65x</button>
          <button class="btn-outline" id="shLoopBtn">${isLooping ? "⏹ Dừng lặp" : "🔁 Lặp 3 lần (Shadowing)"}</button>
          <button class="btn-outline" id="shPlayEn">🔊 Nghe EN</button>
          <button class="btn-outline" id="shNextBtn">Tiếp →</button>
        </div>

        <div style="margin-top:22px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="mic-btn ${isListening ? "listening" : ""}" id="shMicBtn">
            ${isListening ? "🎙️ Đang nghe... (Bấm để dừng)" : "🎙️ Bấm & Đọc theo (Chấm điểm AI)"}
          </button>
          <button class="btn-outline" id="shSelfRecBtn">
            ${selfRecordState && selfRecordState.status === "recording" ? "⏹ Dừng thu âm" : "⏺ Tự thu âm nghe lại"}
          </button>
        </div>

        <div id="shFeedbackWrap">
          ${renderFeedbackHTML()}
        </div>
      </div>

      <div class="section-heading">
        <h2>📋 Danh sách nhanh (${list.length} câu)</h2>
      </div>
      <div class="card" style="padding:10px;">
        ${list.map((s, i) => `
          <div class="task-item" style="margin-bottom:6px;cursor:pointer;${i === idx ? "border-color:var(--accent);background:var(--accent-soft);" : ""}" data-jump="${i}">
            <span class="mono muted-sm" style="min-width:26px;">${String(i + 1).padStart(2, "0")}</span>
            <div style="flex:1;">
              <div class="zh" style="font-weight:600;">${s.zh}</div>
              <div class="muted-sm">${s.en} · ${s.vi}</div>
            </div>
            <button class="audio-btn btn-xs quick-say-btn" data-txt="${s.zh}">🔊</button>
          </div>
        `).join("")}
      </div>
    `;

    container.querySelectorAll("[data-cat]").forEach(b => {
      b.onclick = () => { Speech.stop(); activeCat = b.dataset.cat; idx = 0; lastEval = null; render(); };
    });

    container.querySelector("#hidePyCheck").onchange = (e) => {
      hidePinyin = e.target.checked;
      render();
    };

    container.querySelector("#shPrevBtn").onclick = () => { Speech.stop(); idx--; lastEval = null; isLooping = false; render(); };
    container.querySelector("#shNextBtn").onclick = () => { Speech.stop(); idx++; lastEval = null; isLooping = false; render(); };
    container.querySelector("#shPlayZh").onclick = () => Speech.speak(item.zh, "zh-CN");
    container.querySelector("#shPlaySlow").onclick = () => Speech.speak(item.zh, "zh-CN", 0.65);
    container.querySelector("#shPlayEn").onclick = () => Speech.speak(item.en, "en-US");

    container.querySelector("#shLoopBtn").onclick = () => {
      if (isLooping) {
        Speech.stop();
        isLooping = false;
        render();
      } else {
        isLooping = true;
        render();
        Speech.speakLoop(item.zh, 3, "zh-CN",
          (cur, tot) => {
            const btn = container.querySelector("#shLoopBtn");
            if (btn) btn.textContent = `⏹ Đang lặp (${cur}/${tot})`;
          },
          () => {
            isLooping = false;
            render();
          }
        );
      }
    };

    container.querySelector("#shMicBtn").onclick = () => {
      if (isListening) {
        Speech.stopListening();
        isListening = false;
        render();
        return;
      }
      Speech.startListening(item.zh, {
        onStart: () => {
          isListening = true;
          lastEval = { status: "listening", interim: "" };
          render();
        },
        onInterim: (txt) => {
          lastEval = { status: "listening", interim: txt };
          const wrap = container.querySelector("#shFeedbackWrap");
          if (wrap) wrap.innerHTML = renderFeedbackHTML();
        },
        onResult: (spoken, ev) => {
          isListening = false;
          Store.recordSpeaking(ev.score);
          lastEval = { status: "done", spoken, ev };
          render();
        },
        onError: (err) => {
          isListening = false;
          lastEval = { status: "error", message: `Lỗi micro (${err}). Hãy dùng Chrome/Edge/Safari và cho phép truy cập Micro.` };
          render();
        },
        onUnsupported: () => {
          isListening = false;
          lastEval = { status: "error", message: "Trình duyệt chưa hỗ trợ chấm điểm giọng nói tự động. Bạn có thể dùng nút 'Tự thu âm nghe lại' bên cạnh để đối chiếu giọng mình với giọng mẫu!" };
          render();
        }
      });
    };

    container.querySelector("#shSelfRecBtn").onclick = () => {
      Speech.toggleSelfRecord((st) => {
        selfRecordState = st;
        render();
      });
    };

    container.querySelectorAll("[data-jump]").forEach(row => {
      row.onclick = (e) => {
        if (e.target.closest(".quick-say-btn")) return;
        idx = parseInt(row.dataset.jump, 10);
        lastEval = null;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });

    container.querySelectorAll(".quick-say-btn").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        Speech.speak(btn.dataset.txt, "zh-CN");
      };
    });
  }

  function renderFeedbackHTML() {
    let html = "";
    if (lastEval) {
      if (lastEval.status === "listening") {
        html += `<div class="speech-feedback-box"><strong>🎙️ Đang nghe bạn đọc...</strong><div class="zh" style="margin-top:6px;font-size:1.15rem;">${Store.escapeHTML(lastEval.interim || "Hãy nói to và rõ từng thanh điệu...")}</div></div>`;
      } else if (lastEval.status === "error") {
        html += `<div class="speech-feedback-box" style="border-color:var(--amber);">⚠️ ${Store.escapeHTML(lastEval.message)}</div>`;
      } else if (lastEval.status === "done") {
        const ev = lastEval.ev;
        const badgeCls = ev.score >= 80 ? "badge-jade" : ev.score >= 50 ? "badge-amber" : "badge-accent";
        html += `
          <div class="speech-feedback-box">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <strong>Kết quả nhận dạng giọng nói</strong>
              <span class="badge ${badgeCls}" style="font-size:0.88rem;">Độ khớp: ${ev.score}% (${ev.hits}/${ev.total} chữ)</span>
            </div>
            <div class="muted-sm" style="margin-top:6px;">Hệ thống nghe thấy: <strong class="zh">${Store.escapeHTML(lastEval.spoken || "(Không rõ âm thanh)")}</strong></div>
            <div class="char-diff-row">
              ${(ev.diff || []).map(d => `<span class="diff-char ${d.ok ? "ok" : "miss"}">${d.char}</span>`).join("")}
            </div>
          </div>
        `;
      }
    }
    if (selfRecordState) {
      if (selfRecordState.status === "recording") {
        html += `<div class="speech-feedback-box">🔴 Đang ghi âm giọng của bạn... Đọc xong bấm "Dừng thu âm" để nghe lại.</div>`;
      } else if (selfRecordState.status === "recorded") {
        html += `<div class="speech-feedback-box"><strong>🎧 Bản ghi âm của bạn:</strong><audio controls src="${selfRecordState.url}" style="width:100%;margin-top:8px;"></audio></div>`;
      } else if (selfRecordState.status === "error") {
        html += `<div class="speech-feedback-box">⚠️ ${Store.escapeHTML(selfRecordState.message)}</div>`;
      }
    }
    return html;
  }

  render();
};

// ============================================================================
// 7. PINYIN TYPING & CHARACTER RECOGNITION TRAINER
// ============================================================================
window.ArchLang.Views.renderTyping = function (container) {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;
  const IME = window.ArchLang.IME;

  let practiceMode = "word";    // word | sentence | dictation
  let keyboardMode = "builtin"; // builtin | native
  let currentItem = null;
  let showHint = false;
  let checkResult = null;
  let imeController = null;

  function pickItem() {
    if (practiceMode === "word") {
      const list = window.ArchLang.VOCAB;
      const v = list[Math.floor(Math.random() * list.length)];
      currentItem = { zh: v.zh, py: v.py, en: v.en, vi: v.vi, hv: v.hv };
    } else {
      const list = window.ArchLang.SENTENCES;
      const s = list[Math.floor(Math.random() * list.length)];
      currentItem = { zh: s.zh, py: s.py, en: s.en, vi: s.vi, hv: "" };
    }
    showHint = false;
    checkResult = null;
  }

  function evaluateAnswer(userInput) {
    const cleanTarget = Speech.normalizeChinese(currentItem.zh);
    const cleanUser = Speech.normalizeChinese(userInput);
    const targetChars = Array.from(cleanTarget);
    const userChars = Array.from(cleanUser);

    let exact = cleanTarget === cleanUser;
    let hits = 0;
    const diff = targetChars.map((ch, i) => {
      const ok = userChars[i] === ch;
      if (ok) hits++;
      return { char: ch, ok };
    });

    const pct = targetChars.length ? Math.round((hits / targetChars.length) * 100) : 0;
    Store.recordTyping(exact);
    if (exact) Speech.speak(currentItem.zh, "zh-CN");
    checkResult = { exact, pct, diff, userInput };
    renderFeedback();
  }

  function renderFeedback() {
    const fb = container.querySelector("#typingFeedback");
    if (!fb || !checkResult) return;
    fb.innerHTML = `
      <div class="speech-feedback-box" style="border-color:${checkResult.exact ? "var(--jade)" : "var(--accent)"};">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <strong style="color:${checkResult.exact ? "var(--jade)" : "var(--accent)"};">
            ${checkResult.exact ? "🎉 Chính xác 100%! (+10 XP)" : `Chưa khớp hoàn toàn (${checkResult.pct}%) — hãy kiểm tra mặt chữ bên dưới`}
          </strong>
          <button class="btn-primary btn-sm" id="tpNextAfterCheck">Câu tiếp theo →</button>
        </div>
        <div style="margin-top:8px;">
          Đáp án chuẩn: <strong class="zh" style="font-size:1.25rem;">${currentItem.zh}</strong>
          <span class="mono" style="margin-left:6px;">(${Store.formatPinyinHTML(currentItem.py)})</span>
        </div>
        <div class="char-diff-row">
          ${checkResult.diff.map(d => `<span class="diff-char ${d.ok ? "ok" : "miss"}">${d.char}</span>`).join("")}
        </div>
      </div>
    `;
    fb.querySelector("#tpNextAfterCheck").onclick = () => { pickItem(); render(); };
  }

  function render() {
    if (!currentItem) pickItem();

    container.innerHTML = `
      <div class="toolbar" style="justify-content:space-between;">
        <div class="tabs-bar" style="margin:0;">
          <button class="tab-chip ${practiceMode === "word" ? "active" : ""}" data-pm="word">1. Gõ Từ vựng</button>
          <button class="tab-chip ${practiceMode === "sentence" ? "active" : ""}" data-pm="sentence">2. Gõ Câu công việc</button>
          <button class="tab-chip ${practiceMode === "dictation" ? "active" : ""}" data-pm="dictation">3. Nghe chép chính tả</button>
        </div>
        <div class="tabs-bar" style="margin:0;">
          <button class="tab-chip ${keyboardMode === "builtin" ? "active" : ""}" data-km="builtin">⌨️ Bộ gõ Pinyin tích hợp</button>
          <button class="tab-chip ${keyboardMode === "native" ? "active" : ""}" data-km="native">🌐 Bàn phím Trung thật</button>
        </div>
      </div>

      <div class="focus-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <span class="badge badge-accent">
            ${practiceMode === "word" ? "Gõ từ vựng Kiến trúc" : practiceMode === "sentence" ? "Gõ câu giao tiếp công việc" : "Nghe âm thanh & gõ lại đúng mặt chữ"}
          </span>
          <div style="display:flex;gap:6px;">
            <button class="audio-btn" id="tpPlayBtn">🔊 Nghe âm thanh</button>
            <button class="audio-btn" id="tpSlowBtn">🐢 Chậm</button>
            <button class="btn-outline btn-xs" id="tpHintBtn">${showHint ? "Ẩn gợi ý" : "💡 Gợi ý Pinyin"}</button>
          </div>
        </div>

        ${practiceMode === "dictation" ? `
          <div style="margin:14px 0;">
            <div style="font-size:1.1rem;font-weight:700;">🎧 Hãy bấm Nghe và gõ lại câu bạn nghe được</div>
            <div class="muted-sm" style="margin-top:4px;">Gợi ý nghĩa: ${currentItem.vi} (${currentItem.en})</div>
          </div>
        ` : `
          <div style="font-size:1.45rem;font-weight:700;margin:8px 0 4px;">${currentItem.vi}</div>
          <div class="muted-text">${currentItem.en}${currentItem.hv ? ` · Hán–Việt: <strong>${currentItem.hv}</strong>` : ""}</div>
        `}

        <div id="tpHintArea" class="${showHint ? "" : "hidden"}" style="margin:12px auto;padding:10px 14px;background:var(--amber-soft);border-radius:10px;max-width:560px;">
          <div class="mono" style="font-size:1rem;">${Store.formatPinyinHTML(currentItem.py)}</div>
          <div class="zh muted-sm" style="margin-top:4px;">Mặt chữ: <strong style="color:var(--ink);font-size:1.1rem;">${currentItem.zh}</strong></div>
        </div>

        <div class="ime-box" style="max-width:680px;margin:18px auto 0;">
          ${keyboardMode === "builtin" ? `
            <div class="muted-sm" style="margin-bottom:8px;">
              <strong>Cách gõ:</strong> Nhập Pinyin không dấu vào ô viền đỏ (VD: <code>jianzhu</code> hoặc từng âm <code>jian</code>) → nhấn số <strong>1–7</strong> hoặc <strong>chạm</strong> vào đúng mặt chữ Hán!
            </div>
            <input type="text" id="tpOutput" class="ime-output" placeholder="Chữ Hán bạn ghép sẽ hiện ở đây..." />
            <div class="ime-pinyin-row">
              <input type="text" id="tpPinyinInput" class="ime-pinyin-input" placeholder="Gõ Pinyin không dấu ở đây (vd: shoudao)..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
              <button type="button" class="btn-outline btn-sm" id="tpClearBtn">Xóa</button>
            </div>
            <div class="ime-candidates" id="tpCandidateBar"></div>
          ` : `
            <div class="muted-sm" style="margin-bottom:8px;">
              Bật bộ gõ <strong>Chinese (Simplified)</strong> trên Windows/Mac/Điện thoại rồi gõ trực tiếp câu tiếng Trung vào ô dưới đây (không cần lo dấu câu).
            </div>
            <input type="text" id="tpNativeInput" class="ime-output" placeholder="Gõ trực tiếp chữ Hán bằng bàn phím thiết bị..." />
          `}

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:8px;">
            <button class="btn-outline btn-sm" id="tpSkipBtn">Đổi câu khác ↻</button>
            <button class="btn-primary" id="tpCheckBtn">✓ Kiểm tra đáp án</button>
          </div>
        </div>

        <div id="typingFeedback"></div>
      </div>
    `;

    container.querySelectorAll("[data-pm]").forEach(btn => {
      btn.onclick = () => { practiceMode = btn.dataset.pm; pickItem(); render(); };
    });
    container.querySelectorAll("[data-km]").forEach(btn => {
      btn.onclick = () => { keyboardMode = btn.dataset.km; render(); };
    });

    container.querySelector("#tpPlayBtn").onclick = () => Speech.speak(currentItem.zh, "zh-CN");
    container.querySelector("#tpSlowBtn").onclick = () => Speech.speak(currentItem.zh, "zh-CN", 0.65);
    container.querySelector("#tpHintBtn").onclick = () => {
      showHint = !showHint;
      container.querySelector("#tpHintArea").classList.toggle("hidden", !showHint);
      container.querySelector("#tpHintBtn").textContent = showHint ? "Ẩn gợi ý" : "💡 Gợi ý Pinyin";
    };
    container.querySelector("#tpSkipBtn").onclick = () => { pickItem(); render(); };

    if (keyboardMode === "builtin") {
      imeController = IME.attach({
        outputEl: container.querySelector("#tpOutput"),
        pinyinInputEl: container.querySelector("#tpPinyinInput"),
        candidateBarEl: container.querySelector("#tpCandidateBar"),
        getTargetHint: () => currentItem.zh,
        onSubmit: (val) => evaluateAnswer(val)
      });
      container.querySelector("#tpClearBtn").onclick = () => imeController.clear();
      container.querySelector("#tpCheckBtn").onclick = () => evaluateAnswer(imeController.getValue());
      setTimeout(() => imeController.focus(), 50);
    } else {
      const nativeEl = container.querySelector("#tpNativeInput");
      nativeEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); evaluateAnswer(nativeEl.value); }
      });
      container.querySelector("#tpCheckBtn").onclick = () => evaluateAnswer(nativeEl.value);
      setTimeout(() => nativeEl.focus(), 50);
    }

    if (practiceMode === "dictation") {
      setTimeout(() => Speech.speak(currentItem.zh, "zh-CN"), 200);
    }
  }

  render();
};

// ============================================================================
// 8. WORK CHAT SIMULATOR (WECHAT / ZALO ARCHITECTURE SCENARIOS)
// ============================================================================
window.ArchLang.Views.renderChat = function (container) {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;
  const IME = window.ArchLang.IME;
  const dialogues = window.ArchLang.DIALOGUES;

  let activeId = dialogues[0].id;
  let turnIdx = 0;
  let history = [];
  let replyMode = "blocks"; // blocks | ime | native
  let showSubtitles = true;
  let chosenBlocks = [];
  let shuffledBlocks = [];
  let chatIme = null;
  let feedbackMsg = "";

  function getScenario() {
    return dialogues.find(d => d.id === activeId) || dialogues[0];
  }

  function startScenario(id) {
    activeId = id;
    turnIdx = 0;
    feedbackMsg = "";
    const sc = getScenario();
    history = [{ side: "incoming", data: sc.turns[0].incoming }];
    prepTurnBlocks();
    render();
    setTimeout(() => Speech.speak(sc.turns[0].incoming.zh, "zh-CN"), 180);
  }

  function prepTurnBlocks() {
    const sc = getScenario();
    const turn = sc.turns[turnIdx];
    chosenBlocks = [];
    if (!turn) { shuffledBlocks = []; return; }
    shuffledBlocks = turn.blocks.map((text, idx) => ({ id: idx, text })).sort(() => Math.random() - 0.5);
  }

  function submitReply(replyText) {
    const sc = getScenario();
    const turn = sc.turns[turnIdx];
    if (!turn) return;
    const cleanReply = Speech.normalizeChinese(replyText);
    if (!cleanReply) {
      feedbackMsg = "⚠️ Bạn chưa nhập hoặc ghép câu trả lời.";
      render();
      return;
    }

    // Check keyword coverage or exact match
    const hits = turn.keywords.filter(kw => cleanReply.includes(Speech.normalizeChinese(kw)));
    const passed = cleanReply === Speech.normalizeChinese(turn.expectedZh) || hits.length >= Math.ceil(turn.keywords.length * 0.65);

    if (!passed) {
      feedbackMsg = `💡 Gần đúng rồi! Hãy chắc chắn có đủ từ khóa: <strong>${turn.keywords.join(" · ")}</strong> (Mẫu chuẩn: <span class="zh">${turn.expectedZh}</span>)`;
      render();
      return;
    }

    feedbackMsg = "";
    history.push({
      side: "outgoing",
      data: { zh: replyText, py: turn.expectedPy, en: turn.goalEn, vi: turn.goalVi }
    });
    Store.addXP(15);

    turnIdx++;
    if (turnIdx < sc.turns.length) {
      const nextIncoming = sc.turns[turnIdx].incoming;
      history.push({ side: "incoming", data: nextIncoming });
      prepTurnBlocks();
      render();
      setTimeout(() => Speech.speak(nextIncoming.zh, "zh-CN"), 250);
    } else {
      Store.markDialogueComplete(sc.id);
      render();
    }
  }

  function render() {
    const sc = getScenario();
    const st = Store.get();
    const isFinished = turnIdx >= sc.turns.length;
    const curTurn = sc.turns[turnIdx];

    container.innerHTML = `
      <div class="chat-layout">
        <div>
          <div style="font-weight:700;margin-bottom:10px;">📂 Chọn tình huống công việc</div>
          ${dialogues.map(d => {
            const done = Boolean(st.completedDialogues[d.id]);
            return `
              <button class="scenario-item ${d.id === activeId ? "active" : ""}" data-sc="${d.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                  <span class="badge ${done ? "badge-jade" : "badge-blueprint"}">${done ? "✓ Đã xong" : d.level}</span>
                </div>
                <div style="font-weight:700;font-size:0.9rem;">${d.title}</div>
                <div class="muted-sm" style="margin-top:3px;">${d.partnerName}</div>
              </button>
            `;
          }).join("")}
        </div>

        <div class="chat-window">
          <div class="chat-header">
            <div class="partner-info">
              <div class="partner-avatar">${sc.partnerAvatar}</div>
              <div>
                <strong>${sc.partnerName}</strong>
                <div class="muted-sm">${sc.partnerRole}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="btn-outline btn-xs" id="toggleSubBtn">${showSubtitles ? "👁 Ẩn dịch/Pinyin" : "👁 Hiện dịch/Pinyin"}</button>
              <button class="btn-outline btn-xs" id="restartChatBtn">↻ Lại</button>
            </div>
          </div>

          <div class="chat-messages" id="chatScrollBox">
            ${history.map((m, i) => `
              <div class="msg-row ${m.side}">
                <div class="msg-bubble">
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
                    <div class="msg-zh">${Store.escapeHTML(m.data.zh)}</div>
                    <button class="audio-btn btn-xs chat-say-btn" data-txt="${Store.escapeHTML(m.data.zh)}" style="flex-shrink:0;">🔊</button>
                  </div>
                  ${showSubtitles ? `
                    <div class="msg-sub">
                      <div class="mono" style="font-size:0.78rem;">${m.side === "incoming" ? Store.formatPinyinHTML(m.data.py) : m.data.py}</div>
                      <div>${m.data.en}</div>
                      <div>${m.data.vi}</div>
                    </div>
                  ` : ""}
                </div>
              </div>
            `).join("")}
          </div>

          <div class="chat-composer">
            ${isFinished ? `
              <div style="text-align:center;padding:12px 6px;">
                <div style="font-size:1.9rem;">🎉</div>
                <h3 style="margin:6px 0;">Hoàn thành xuất sắc tình huống! (+50 XP)</h3>
                <p class="muted-sm">Mẹo: Hãy thử chơi lại bằng chế độ <strong>Gõ Pinyin tích hợp</strong> để luyện phản xạ tự gõ trả lời không cần ghép chữ!</p>
                <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">
                  <button class="btn-outline" id="replayChatBtn">↻ Chơi lại kịch bản này</button>
                  <button class="btn-primary" id="nextScenarioBtn">Kịch bản tiếp theo →</button>
                </div>
              </div>
            ` : `
              <div class="mission-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>🎯 Nhiệm vụ trả lời (Lượt ${turnIdx + 1}/${sc.turns.length}):</strong>
                  <button class="audio-btn btn-xs" id="chatPlaySampleBtn">🔊 Nghe câu mẫu</button>
                </div>
                <div style="margin-top:4px;">${curTurn.goalVi}</div>
                <div class="muted-sm">EN: ${curTurn.goalEn}</div>
              </div>

              <div class="tabs-bar" style="margin-bottom:10px;">
                <button class="tab-chip ${replyMode === "blocks" ? "active" : ""}" data-rm="blocks">🧩 Mức 1: Ghép cụm chữ</button>
                <button class="tab-chip ${replyMode === "ime" ? "active" : ""}" data-rm="ime">⌨️ Mức 2: Gõ Pinyin tích hợp</button>
                <button class="tab-chip ${replyMode === "native" ? "active" : ""}" data-rm="native">🌐 Mức 3: Gõ bàn phím thật</button>
              </div>

              ${feedbackMsg ? `<div style="margin-bottom:10px;padding:8px 12px;border-radius:8px;background:var(--accent-soft);font-size:0.85rem;">${feedbackMsg}</div>` : ""}

              ${replyMode === "blocks" ? `
                <div class="block-answer" id="blockAnswerArea">
                  ${chosenBlocks.length
                    ? chosenBlocks.map((b, i) => `<button type="button" class="block-chip remove-blk" data-pos="${i}">${b.text}</button>`).join("")
                    : `<span class="ime-placeholder">Bấm vào các mảnh chữ bên dưới theo đúng thứ tự để ghép câu trả lời...</span>`
                  }
                </div>
                <div class="block-tray">
                  ${shuffledBlocks.map(b => {
                    const isUsed = chosenBlocks.some(c => c.id === b.id);
                    return `<button type="button" class="block-chip add-blk ${isUsed ? "used" : ""}" data-id="${b.id}">${b.text}</button>`;
                  }).join("")}
                </div>
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <button class="btn-outline btn-sm" id="clearBlocksBtn">Xóa ghép lại</button>
                  <button class="btn-primary" id="sendBlocksBtn">Gửi tin nhắn ➤</button>
                </div>
              ` : replyMode === "ime" ? `
                <div class="ime-box">
                  <div class="muted-sm" style="margin-bottom:6px;">Gợi ý Pinyin: <span class="mono">${Store.formatPinyinHTML(curTurn.expectedPy)}</span></div>
                  <input type="text" id="chatImeOut" class="ime-output" style="font-size:1.18rem;padding:9px 12px;" placeholder="Nội dung tin nhắn tiếng Trung..." />
                  <div class="ime-pinyin-row">
                    <input type="text" id="chatImePy" class="ime-pinyin-input" placeholder="Gõ Pinyin không dấu rồi chọn số 1–7..." autocomplete="off" />
                    <button type="button" class="btn-primary" id="sendImeBtn">Gửi ➤</button>
                  </div>
                  <div class="ime-candidates" id="chatImeCands"></div>
                </div>
              ` : `
                <div class="muted-sm" style="margin-bottom:6px;">Gợi ý Pinyin: <span class="mono">${Store.formatPinyinHTML(curTurn.expectedPy)}</span></div>
                <div class="inline-action">
                  <input type="text" id="chatNativeInput" class="text-input zh" style="font-size:1.1rem;" placeholder="Gõ tin nhắn tiếng Trung của bạn..." />
                  <button class="btn-primary" id="sendNativeBtn">Gửi ➤</button>
                </div>
              `}
            `}
          </div>
        </div>
      </div>
    `;

    // Scroll chat to bottom
    const scrollBox = container.querySelector("#chatScrollBox");
    if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

    // Bind scenario switches
    container.querySelectorAll("[data-sc]").forEach(btn => {
      btn.onclick = () => startScenario(btn.dataset.sc);
    });
    container.querySelector("#toggleSubBtn").onclick = () => { showSubtitles = !showSubtitles; render(); };
    container.querySelector("#restartChatBtn").onclick = () => startScenario(activeId);
    container.querySelectorAll(".chat-say-btn").forEach(btn => {
      btn.onclick = () => Speech.speak(btn.dataset.txt, "zh-CN");
    });

    if (isFinished) {
      container.querySelector("#replayChatBtn").onclick = () => startScenario(activeId);
      container.querySelector("#nextScenarioBtn").onclick = () => {
        const curIdx = dialogues.findIndex(d => d.id === activeId);
        const next = dialogues[(curIdx + 1) % dialogues.length];
        startScenario(next.id);
      };
      return;
    }

    container.querySelector("#chatPlaySampleBtn").onclick = () => Speech.speak(curTurn.expectedZh, "zh-CN");

    container.querySelectorAll("[data-rm]").forEach(btn => {
      btn.onclick = () => { replyMode = btn.dataset.rm; feedbackMsg = ""; render(); };
    });

    if (replyMode === "blocks") {
      container.querySelectorAll(".add-blk").forEach(btn => {
        btn.onclick = () => {
          const id = parseInt(btn.dataset.id, 10);
          const item = shuffledBlocks.find(b => b.id === id);
          if (item) {
            chosenBlocks.push(item);
            render();
          }
        };
      });
      container.querySelectorAll(".remove-blk").forEach(btn => {
        btn.onclick = () => {
          chosenBlocks.splice(parseInt(btn.dataset.pos, 10), 1);
          render();
        };
      });
      container.querySelector("#clearBlocksBtn").onclick = () => { chosenBlocks = []; render(); };
      container.querySelector("#sendBlocksBtn").onclick = () => submitReply(chosenBlocks.map(b => b.text).join(""));
    } else if (replyMode === "ime") {
      chatIme = IME.attach({
        outputEl: container.querySelector("#chatImeOut"),
        pinyinInputEl: container.querySelector("#chatImePy"),
        candidateBarEl: container.querySelector("#chatImeCands"),
        getTargetHint: () => curTurn.expectedZh,
        onSubmit: (val) => submitReply(val)
      });
      container.querySelector("#sendImeBtn").onclick = () => submitReply(chatIme.getValue());
      setTimeout(() => chatIme.focus(), 50);
    } else {
      const inp = container.querySelector("#chatNativeInput");
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); submitReply(inp.value); }
      });
      container.querySelector("#sendNativeBtn").onclick = () => submitReply(inp.value);
      setTimeout(() => inp.focus(), 50);
    }
  }

  // Initialize first scenario
  startScenario(activeId);
};
