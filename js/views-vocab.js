window.ArchLang = window.ArchLang || {};
window.ArchLang.Views = window.ArchLang.Views || {};

// ============================================================================
// 4. TRILINGUAL VOCABULARY & VISUAL RADICALS VIEW
// ============================================================================
window.ArchLang.Views.renderVocab = function (container, options = {}) {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;
  const vocabAll = window.ArchLang.VOCAB;
  const categories = window.ArchLang.VOCAB_CATEGORIES;
  const radicals = window.ArchLang.RADICALS;

  let subTab = options.vocabSub === "radicals" ? "radicals" : "words";
  let activeCat = options.vocabFilter || "all";
  let statusFilter = "all"; // all | unmastered | mastered
  let searchQuery = "";

  function render() {
    const st = Store.get();
    const masteredMap = st.masteredVocab || {};

    container.innerHTML = `
      <div class="tabs-bar">
        <button class="tab-chip ${subTab === "words" ? "active" : ""}" id="subWordsBtn">📐 Kho 96 Từ vựng KTS (Trung · Anh · Việt)</button>
        <button class="tab-chip ${subTab === "radicals" ? "active" : ""}" id="subRadicalsBtn">🧱 16 Bộ thủ thị giác (Nhớ mặt chữ nhanh)</button>
      </div>
      <div id="vocabBody"></div>
    `;

    container.querySelector("#subWordsBtn").onclick = () => { subTab = "words"; render(); };
    container.querySelector("#subRadicalsBtn").onclick = () => { subTab = "radicals"; render(); };

    const body = container.querySelector("#vocabBody");
    if (subTab === "radicals") {
      renderRadicals(body);
    } else {
      renderWords(body, masteredMap);
    }
  }

  function renderWords(body, masteredMap) {
    const q = searchQuery.toLowerCase().trim();
    const filtered = vocabAll.filter(item => {
      if (activeCat !== "all" && item.cat !== activeCat) return false;
      const isMastered = masteredMap[item.id] === "mastered";
      if (statusFilter === "mastered" && !isMastered) return false;
      if (statusFilter === "unmastered" && isMastered) return false;
      if (q) {
        const hay = `${item.zh} ${item.py} ${item.plain} ${item.vi} ${item.hv} ${item.en}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    body.innerHTML = `
      <div class="toolbar">
        <input type="text" id="vocabSearchInput" class="search-input" value="${Store.escapeHTML(searchQuery)}" placeholder="Tìm chữ Hán, Pinyin (vd: pingmian), Tiếng Anh hoặc Tiếng Việt..." />
        <select id="vocabStatusSelect" class="select-input" style="width:auto;min-width:160px;">
          <option value="all" ${statusFilter === "all" ? "selected" : ""}>Tất cả trạng thái</option>
          <option value="unmastered" ${statusFilter === "unmastered" ? "selected" : ""}>Chưa thuộc</option>
          <option value="mastered" ${statusFilter === "mastered" ? "selected" : ""}>Đã thuộc</option>
        </select>
      </div>

      <div class="tabs-bar" style="margin-bottom:14px;">
        ${categories.map(c => `
          <button class="tab-chip ${activeCat === c.id ? "active" : ""}" data-cat="${c.id}">${c.label}</button>
        `).join("")}
      </div>

      <div class="muted-sm" style="margin-bottom:12px;">Hiển thị <strong>${filtered.length}</strong> / ${vocabAll.length} mục từ</div>

      <div class="vocab-grid">
        ${filtered.length ? filtered.map(item => {
          const isMastered = masteredMap[item.id] === "mastered";
          return `
            <div class="vocab-card ${isMastered ? "mastered" : ""}">
              <div class="vocab-top">
                <div>
                  <div class="vocab-zh">${item.zh}</div>
                  <div class="vocab-py">${Store.formatPinyinHTML(item.py)}</div>
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
                  <div style="display:flex;gap:5px;">
                    <button class="audio-btn v-say-zh" data-txt="${item.zh}" title="Nghe tiếng Trung">🔊 中</button>
                    <button class="audio-btn v-say-slow" data-txt="${item.zh}" title="Nghe siêu chậm 0.65x">🐢</button>
                    <button class="audio-btn en-btn v-say-en" data-txt="${item.en}" title="Nghe tiếng Anh">🔊 EN</button>
                  </div>
                  <button class="btn-xs ${isMastered ? "btn-jade" : "btn-outline"} v-toggle-master" data-id="${item.id}">
                    ${isMastered ? "✓ Đã thuộc" : "+ Đánh dấu thuộc"}
                  </button>
                </div>
              </div>

              <div class="vocab-meanings">
                <div>
                  <div class="meaning-label">Tiếng Việt</div>
                  <strong>${item.vi}</strong>
                  <div class="muted-sm">Hán–Việt: <span style="color:var(--accent);font-weight:600;">${item.hv}</span></div>
                </div>
                <div>
                  <div class="meaning-label">English</div>
                  <strong>${item.en}</strong>
                  <div class="muted-sm mono">Gõ: ${item.plain}</div>
                </div>
              </div>

              <div class="vocab-example">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <span class="zh" style="font-weight:600;font-size:0.96rem;">${item.exZh}</span>
                  <button class="audio-btn btn-xs v-say-zh" data-txt="${item.exZh}">🔊 Câu</button>
                </div>
                <div class="mono" style="font-size:0.78rem;margin:2px 0;">${Store.formatPinyinHTML(item.exPy)}</div>
                <div class="muted-sm">${item.exEn} · ${item.exVi}</div>
              </div>
            </div>
          `;
        }).join("") : `<div class="card">Không tìm thấy từ vựng phù hợp với từ khóa "${Store.escapeHTML(searchQuery)}".</div>`}
      </div>
    `;

    const searchInput = body.querySelector("#vocabSearchInput");
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      const cursor = searchInput.selectionStart;
      renderWords(body, Store.get().masteredVocab || {});
      const refreshed = body.querySelector("#vocabSearchInput");
      if (refreshed) { refreshed.focus(); refreshed.setSelectionRange(cursor, cursor); }
    });

    body.querySelector("#vocabStatusSelect").addEventListener("change", (e) => {
      statusFilter = e.target.value;
      renderWords(body, Store.get().masteredVocab || {});
    });

    body.querySelectorAll("[data-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat;
        renderWords(body, Store.get().masteredVocab || {});
      });
    });

    body.querySelectorAll(".v-say-zh").forEach(btn => {
      btn.addEventListener("click", () => Speech.speak(btn.dataset.txt, "zh-CN"));
    });
    body.querySelectorAll(".v-say-slow").forEach(btn => {
      btn.addEventListener("click", () => Speech.speak(btn.dataset.txt, "zh-CN", 0.62));
    });
    body.querySelectorAll(".v-say-en").forEach(btn => {
      btn.addEventListener("click", () => Speech.speak(btn.dataset.txt, "en-US"));
    });
    body.querySelectorAll(".v-toggle-master").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const cur = (Store.get().masteredVocab || {})[id];
        Store.setVocabStatus(id, cur === "mastered" ? null : "mastered");
        renderWords(body, Store.get().masteredVocab || {});
      });
    });
  }

  function renderRadicals(body) {
    body.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <h3 class="card-title">🧱 Tư duy Kiến trúc để nhớ mặt chữ Hán</h3>
        <p class="muted-text" style="margin:6px 0 0;">
          Đừng nhìn chữ Hán như hàng chục nét rời rạc. Hãy nhìn như <strong>cấu kiện lắp ghép (module)</strong>: một chữ Hán thường gồm <strong>Bộ thủ chỉ ý nghĩa</strong> + <strong>Phần chỉ âm đọc</strong>. Thuộc 16 bộ thủ kiến trúc dưới đây, bạn sẽ đoán được nghĩa hàng trăm từ chuyên ngành ngay từ cái nhìn đầu tiên!
        </p>
      </div>
      <div class="radicals-grid">
        ${radicals.map(r => `
          <div class="radical-card">
            <div class="radical-glyph">${r.char}</div>
            <strong>${r.name}</strong>
            <div class="muted-sm">${r.archTip}</div>
            <div style="margin-top:auto;padding-top:8px;border-top:1px dashed var(--border);font-size:0.82rem;">
              <span class="zh" style="font-weight:600;">${r.examples}</span>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  render();
};

// ============================================================================
// 5. FLASHCARD (SRS) + RECOGNITION QUIZ + MATCHING GAME VIEW
// ============================================================================
window.ArchLang.Views.renderQuiz = function (container) {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;
  const vocabAll = window.ArchLang.VOCAB;
  const categories = window.ArchLang.VOCAB_CATEGORIES;

  let mode = "flashcard"; // flashcard | quiz | match
  let cat = "all";
  let fcIndex = 0;
  let fcFlipped = false;

  // Quiz state
  let quizType = "zh-to-vi"; // zh-to-vi | audio-to-zh | vi-to-zh
  let quizQuestion = null;
  let quizOptions = [];
  let quizAnswered = false;
  let quizStreak = 0;

  // Matching game state
  let matchTiles = [];
  let matchSelected = null;
  let matchMatchedIds = new Set();
  let matchMoves = 0;

  function getPool() {
    const base = cat === "all" ? vocabAll : vocabAll.filter(v => v.cat === cat);
    const mastered = Store.get().masteredVocab || {};
    // Prioritize unmastered cards first for SRS flashcards
    return base.slice().sort((a, b) => {
      const ma = mastered[a.id] === "mastered" ? 1 : 0;
      const mb = mastered[b.id] === "mastered" ? 1 : 0;
      return ma - mb;
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextQuizQuestion() {
    const pool = getPool();
    if (pool.length < 4) return;
    const shuffled = shuffle(pool);
    quizQuestion = shuffled[0];
    quizOptions = shuffle(shuffled.slice(0, 4));
    quizAnswered = false;
  }

  function initMatchGame() {
    const pool = shuffle(getPool()).slice(0, 6);
    const tiles = [];
    pool.forEach(item => {
      tiles.push({ pairId: item.id, kind: "zh", label: item.zh, sub: item.py, say: item.zh });
      tiles.push({ pairId: item.id, kind: "mean", label: item.vi, sub: item.en, say: null });
    });
    matchTiles = shuffle(tiles);
    matchSelected = null;
    matchMatchedIds = new Set();
    matchMoves = 0;
  }

  function render() {
    container.innerHTML = `
      <div class="toolbar" style="justify-content:space-between;">
        <div class="tabs-bar" style="margin:0;">
          <button class="tab-chip ${mode === "flashcard" ? "active" : ""}" id="mFcBtn">🃏 Flashcard Lật thẻ</button>
          <button class="tab-chip ${mode === "quiz" ? "active" : ""}" id="mQuizBtn">🎯 Trắc nghiệm Nhận diện</button>
          <button class="tab-chip ${mode === "match" ? "active" : ""}" id="mMatchBtn">🧩 Ghép cặp 3 ngôn ngữ</button>
        </div>
        <select id="quizCatSelect" class="select-input" style="width:auto;min-width:185px;">
          ${categories.map(c => `<option value="${c.id}" ${c.id === cat ? "selected" : ""}>Chủ đề: ${c.label}</option>`).join("")}
        </select>
      </div>
      <div id="quizStage"></div>
    `;

    container.querySelector("#mFcBtn").onclick = () => { mode = "flashcard"; fcFlipped = false; render(); };
    container.querySelector("#mQuizBtn").onclick = () => { mode = "quiz"; nextQuizQuestion(); render(); };
    container.querySelector("#mMatchBtn").onclick = () => { mode = "match"; initMatchGame(); render(); };
    container.querySelector("#quizCatSelect").onchange = (e) => {
      cat = e.target.value;
      fcIndex = 0;
      fcFlipped = false;
      nextQuizQuestion();
      initMatchGame();
      render();
    };

    const stage = container.querySelector("#quizStage");
    if (mode === "flashcard") renderFlashcard(stage);
    else if (mode === "quiz") renderMultiQuiz(stage);
    else renderMatchBoard(stage);
  }

  function renderFlashcard(stage) {
    const pool = getPool();
    if (!pool.length) return;
    fcIndex = ((fcIndex % pool.length) + pool.length) % pool.length;
    const item = pool[fcIndex];
    const isMastered = (Store.get().masteredVocab || {})[item.id] === "mastered";

    stage.innerHTML = `
      <div style="text-align:center;margin-bottom:8px;">
        <span class="badge badge-blueprint">Thẻ ${fcIndex + 1} / ${pool.length}</span>
        ${isMastered ? `<span class="badge badge-jade">✓ Đã thuộc</span>` : `<span class="badge badge-amber">Cần ôn</span>`}
      </div>

      <div class="flashcard-scene">
        <div class="flashcard ${fcFlipped ? "flipped" : ""}" id="flashcardEl">
          <div class="flashcard-face flashcard-front">
            <div class="muted-sm" style="margin-bottom:10px;">Nhìn mặt chữ & nhớ nghĩa + cách đọc (Chạm để lật)</div>
            <div class="fc-big-zh">${item.zh}</div>
            <div style="margin-top:18px;display:flex;gap:8px;">
              <button class="audio-btn" id="fcFrontSay">🔊 Nghe âm thanh</button>
              <button class="audio-btn" id="fcFrontSlow">🐢 Nghe chậm</button>
            </div>
          </div>
          <div class="flashcard-face flashcard-back">
            <div class="zh" style="font-size:2rem;font-weight:700;">${item.zh}</div>
            <div class="mono" style="font-size:1.15rem;margin:4px 0 12px;">${Store.formatPinyinHTML(item.py)}</div>
            <div style="font-size:1.12rem;font-weight:700;">${item.vi}</div>
            <div class="muted-sm" style="margin:3px 0;">Hán–Việt: <strong style="color:var(--accent);">${item.hv}</strong> · English: <strong>${item.en}</strong></div>
            <div style="margin-top:12px;padding:10px 14px;background:var(--surface-alt);border-radius:10px;width:100%;font-size:0.86rem;">
              <div class="zh" style="font-weight:600;">${item.exZh}</div>
              <div class="muted-sm">${item.exEn} — ${item.exVi}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="stage-controls">
        <button class="btn-outline" id="fcPrevBtn">← Trước</button>
        <button class="btn-danger-ghost" id="fcHardBtn">✗ Chưa nhớ</button>
        <button class="btn-jade" id="fcMasterBtn">✓ Đã thuộc (+10 XP)</button>
        <button class="btn-outline" id="fcNextBtn">Tiếp →</button>
      </div>
    `;

    stage.querySelector("#flashcardEl").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      fcFlipped = !fcFlipped;
      stage.querySelector("#flashcardEl").classList.toggle("flipped", fcFlipped);
    });
    stage.querySelector("#fcFrontSay").onclick = () => Speech.speak(item.zh, "zh-CN");
    stage.querySelector("#fcFrontSlow").onclick = () => Speech.speak(item.zh, "zh-CN", 0.65);
    stage.querySelector("#fcPrevBtn").onclick = () => { fcIndex--; fcFlipped = false; renderFlashcard(stage); };
    stage.querySelector("#fcNextBtn").onclick = () => { fcIndex++; fcFlipped = false; renderFlashcard(stage); };
    stage.querySelector("#fcHardBtn").onclick = () => {
      Store.setVocabStatus(item.id, "learning");
      fcIndex++; fcFlipped = false; renderFlashcard(stage);
    };
    stage.querySelector("#fcMasterBtn").onclick = () => {
      Store.setVocabStatus(item.id, "mastered");
      window.ArchLang.App.toast("Đã đánh dấu thuộc: " + item.zh);
      fcIndex++; fcFlipped = false; renderFlashcard(stage);
    };
  }

  function renderMultiQuiz(stage) {
    if (!quizQuestion) nextQuizQuestion();
    const q = quizQuestion;

    stage.innerHTML = `
      <div class="focus-stage">
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <button class="tab-chip ${quizType === "zh-to-vi" ? "active" : ""}" data-qt="zh-to-vi">Nhìn chữ Hán → Nghĩa</button>
          <button class="tab-chip ${quizType === "audio-to-zh" ? "active" : ""}" data-qt="audio-to-zh">Nghe âm → Chọn chữ Hán</button>
          <button class="tab-chip ${quizType === "vi-to-zh" ? "active" : ""}" data-qt="vi-to-zh">Nghĩa Việt/Anh → Chữ Hán</button>
        </div>

        <div class="badge badge-jade" style="margin-bottom:10px;">Chuỗi đúng liên tiếp: ${quizStreak} 🔥</div>

        ${quizType === "zh-to-vi" ? `
          <div class="stage-zh">${q.zh}</div>
          <button class="audio-btn" id="quizPlayBtn">🔊 Nghe phát âm</button>
        ` : quizType === "audio-to-zh" ? `
          <div style="margin:18px 0;">
            <button class="btn-primary" id="quizPlayBtn" style="padding:14px 26px;font-size:1.05rem;">🔊 Bấm để nghe & chọn mặt chữ đúng</button>
          </div>
          <div class="muted-sm">Gợi ý English: ${q.en}</div>
        ` : `
          <div style="font-size:1.45rem;font-weight:700;margin:12px 0 4px;">${q.vi}</div>
          <div class="muted-text">${q.en} · Hán–Việt: <strong>${q.hv}</strong></div>
        `}

        <div class="quiz-options-grid">
          ${quizOptions.map(opt => {
            const label = quizType === "zh-to-vi"
              ? `<div>${opt.vi}</div><div class="muted-sm">${opt.en} (${opt.hv})</div>`
              : `<div class="zh" style="font-size:1.65rem;">${opt.zh}</div>`;
            return `<button class="quiz-opt-btn" data-id="${opt.id}">${label}</button>`;
          }).join("")}
        </div>

        <div id="quizFeedback" style="margin-top:16px;"></div>
      </div>
    `;

    stage.querySelectorAll("[data-qt]").forEach(btn => {
      btn.onclick = () => {
        quizType = btn.dataset.qt;
        nextQuizQuestion();
        renderMultiQuiz(stage);
      };
    });

    const playBtn = stage.querySelector("#quizPlayBtn");
    if (playBtn) {
      playBtn.onclick = () => Speech.speak(q.zh, "zh-CN");
      if (quizType === "audio-to-zh") {
        setTimeout(() => Speech.speak(q.zh, "zh-CN"), 150);
      }
    }

    stage.querySelectorAll(".quiz-opt-btn").forEach(btn => {
      btn.onclick = () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const picked = btn.dataset.id;
        const isCorrect = picked === q.id;
        if (isCorrect) {
          btn.classList.add("correct");
          quizStreak++;
          Store.addXP(5);
          Speech.speak(q.zh, "zh-CN");
        } else {
          btn.classList.add("wrong");
          quizStreak = 0;
          const correctBtn = stage.querySelector(`.quiz-opt-btn[data-id="${q.id}"]`);
          if (correctBtn) correctBtn.classList.add("correct");
        }
        stage.querySelector("#quizFeedback").innerHTML = `
          <div style="margin-bottom:10px;">
            <strong class="${isCorrect ? "tone-2" : "tone-1"}">${isCorrect ? "✓ Chính xác!" : "✗ Chưa đúng!"}</strong>
            <span class="zh" style="margin-left:8px;font-weight:700;">${q.zh}</span>
            <span class="mono">(${Store.formatPinyinHTML(q.py)})</span> — ${q.vi} / ${q.en}
          </div>
          <button class="btn-primary" id="quizNextBtn">Câu tiếp theo →</button>
        `;
        stage.querySelector("#quizNextBtn").onclick = () => {
          nextQuizQuestion();
          renderMultiQuiz(stage);
        };
      };
    });
  }

  function renderMatchBoard(stage) {
    if (!matchTiles.length) initMatchGame();
    const allDone = matchMatchedIds.size === matchTiles.length / 2;

    stage.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🧩 Ghép cặp Chữ Hán ↔ Nghĩa Việt & Anh</h3>
            <div class="muted-sm">Chạm vào 1 thẻ chữ Hán và 1 thẻ nghĩa tương ứng để xóa bảng. Số lượt: <strong>${matchMoves}</strong></div>
          </div>
          <button class="btn-outline btn-sm" id="matchRestartBtn">↻ Bảng mới</button>
        </div>

        ${allDone ? `
          <div style="text-align:center;padding:28px 16px;">
            <div style="font-size:2.4rem;">🎉</div>
            <h3>Xuất sắc! Hoàn thành trong ${matchMoves} lượt ghép!</h3>
            <button class="btn-primary" id="matchPlayAgainBtn">Chơi ván mới (+15 XP)</button>
          </div>
        ` : `
          <div class="match-grid">
            ${matchTiles.map((t, idx) => {
              const isMatched = matchMatchedIds.has(t.pairId);
              const isSel = matchSelected === idx;
              return `
                <button class="match-tile ${isMatched ? "matched" : ""} ${isSel ? "selected" : ""}" data-idx="${idx}">
                  ${t.kind === "zh"
                    ? `<span class="zh" style="font-size:1.45rem;">${t.label}</span>`
                    : `<span style="font-size:0.88rem;">${t.label}</span><small class="muted-sm">${t.sub}</small>`
                  }
                </button>
              `;
            }).join("")}
          </div>
        `}
      </div>
    `;

    stage.querySelector("#matchRestartBtn").onclick = () => { initMatchGame(); renderMatchBoard(stage); };
    const again = stage.querySelector("#matchPlayAgainBtn");
    if (again) again.onclick = () => { initMatchGame(); renderMatchBoard(stage); };

    stage.querySelectorAll(".match-tile").forEach(tileEl => {
      tileEl.onclick = () => {
        const idx = parseInt(tileEl.dataset.idx, 10);
        const tile = matchTiles[idx];
        if (tile.say) Speech.speak(tile.say, "zh-CN");

        if (matchSelected === null) {
          matchSelected = idx;
          renderMatchBoard(stage);
          return;
        }
        if (matchSelected === idx) {
          matchSelected = null;
          renderMatchBoard(stage);
          return;
        }
        const prev = matchTiles[matchSelected];
        matchMoves++;
        if (prev.pairId === tile.pairId && prev.kind !== tile.kind) {
          matchMatchedIds.add(tile.pairId);
          matchSelected = null;
          if (matchMatchedIds.size === matchTiles.length / 2) {
            Store.addXP(15);
          }
          renderMatchBoard(stage);
        } else {
          tileEl.classList.add("wrong");
          const prevEl = stage.querySelector(`.match-tile[data-idx="${matchSelected}"]`);
          if (prevEl) prevEl.classList.add("wrong");
          matchSelected = null;
          setTimeout(() => renderMatchBoard(stage), 420);
        }
      };
    });
  }

  render();
};
