window.ArchLang = window.ArchLang || {};
window.ArchLang.Views = window.ArchLang.Views || {};

// ============================================================================
// 1. ROADMAP & DASHBOARD VIEW
// ============================================================================
window.ArchLang.Views.renderRoadmap = function (container) {
  const Store = window.ArchLang.Store;
  const st = Store.get();
  const stats = Store.getStats();
  const daily = window.ArchLang.DAILY_ROUTINE;
  const roadmap = window.ArchLang.ROADMAP;

  const dailyDoneCount = daily.filter(d => Store.isDailyDone(d.id)).length;

  container.innerHTML = `
    <section class="hero-banner">
      <div>
        <div class="hero-eyebrow">STUDIO HỌC SONG NGỮ · TRUNG · ANH · VIỆT</div>
        <h2>Lộ trình 12 tuần cho Kiến trúc sư từ con số 0</h2>
        <p class="muted-text" style="margin:0; max-width:600px;">
          Không tập viết tay rườm rà — tập trung thẳng vào <strong>Pinyin + Nhận diện mặt chữ + Gõ câu + Nghe đọc theo + Trả lời tin nhắn</strong> công việc thiết kế.
        </p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn-primary" id="heroStartIntroBtn">🪪 Tự giới thiệu ngay</button>
        <button class="btn-outline" id="heroOpenImeBtn">⌨️ Cài bộ gõ Pinyin</button>
      </div>
    </section>

    <div class="hero-stats-grid">
      <div class="metric-card">
        <div class="metric-label">Tiến độ lộ trình</div>
        <div class="metric-value">${stats.roadmapPct}%</div>
        <div class="progress-track"><div class="progress-fill" style="width:${stats.roadmapPct}%"></div></div>
        <div class="muted-sm" style="margin-top:5px;">${stats.doneTasks}/${stats.totalTasks} cột mốc</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Từ vựng đã thuộc</div>
        <div class="metric-value">${stats.masteredCount}<span style="font-size:0.9rem;color:var(--ink-muted)">/${stats.vocabTotal}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${stats.vocabPct}%; background:var(--jade)"></div></div>
        <div class="muted-sm" style="margin-top:5px;">${stats.vocabPct}% kho từ KTS</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Bài gõ chính xác</div>
        <div class="metric-value">${st.typingScore.correct}<span style="font-size:0.9rem;color:var(--ink-muted)">/${st.typingScore.total}</span></div>
        <div class="muted-sm">Luyện gõ mỗi ngày để nhớ mặt chữ</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Điểm đọc theo TB</div>
        <div class="metric-value">${st.speakingScore.bestAvg || 0}%</div>
        <div class="muted-sm">${st.speakingScore.total || 0} lượt đọc qua micro</div>
      </div>
    </div>

    <div class="section-heading">
      <h2>⏱️ Lịch luyện 30 phút hôm nay (${dailyDoneCount}/3)</h2>
      <span class="badge badge-jade">Đều đặn mỗi ngày = Phản xạ tự nhiên</span>
    </div>

    <div class="daily-grid">
      ${daily.map(item => {
        const isDone = Store.isDailyDone(item.id);
        return `
          <div class="daily-card ${isDone ? "done" : ""}">
            <div class="daily-top">
              <span class="badge ${isDone ? "badge-jade" : "badge-accent"}">${item.mins}</span>
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.8rem;cursor:pointer;">
                <input type="checkbox" class="daily-check" data-daily-id="${item.id}" ${isDone ? "checked" : ""} />
                <span>${isDone ? "Đã xong" : "Đánh dấu"}</span>
              </label>
            </div>
            <strong>${item.title}</strong>
            <div class="muted-sm">${item.desc}</div>
            <div class="daily-actions">
              <button class="btn-outline btn-sm daily-go-btn" data-tab="${item.tab}">Bắt đầu luyện →</button>
            </div>
          </div>
        `;
      }).join("")}
    </div>

    <div class="section-heading">
      <h2>🗺️ Chi tiết Lộ trình 3 Giai đoạn</h2>
      <span class="muted-sm">Bấm vào từng mục để chuyển thẳng tới bài học</span>
    </div>

    <div class="phase-list">
      ${roadmap.map(phase => {
        let pTotal = 0, pDone = 0;
        phase.weeks.forEach(w => w.tasks.forEach(t => {
          pTotal++;
          if (st.completedTasks[t.id]) pDone++;
        }));
        const pPct = pTotal ? Math.round((pDone / pTotal) * 100) : 0;
        return `
          <div class="phase-card">
            <div class="phase-head" style="border-left: 5px solid ${phase.color};">
              <div>
                <span class="badge" style="background:${phase.color}20;color:${phase.color};">${phase.badge}</span>
                <h3 style="margin:6px 0 4px;">${phase.title}</h3>
                <div class="muted-sm">${phase.subtitle}</div>
              </div>
              <div style="min-width:130px;text-align:right;">
                <strong class="mono">${pDone}/${pTotal} xong (${pPct}%)</strong>
                <div class="progress-track" style="margin-top:6px;">
                  <div class="progress-fill" style="width:${pPct}%;background:${phase.color};"></div>
                </div>
              </div>
            </div>
            <div class="phase-weeks">
              ${phase.weeks.map(w => `
                <div class="week-box">
                  <div class="week-head">
                    <div>
                      <span class="badge badge-blueprint">${w.week}</span>
                      <div style="font-weight:700;margin-top:5px;">${w.title}</div>
                    </div>
                  </div>
                  <ul class="task-list">
                    ${w.tasks.map(t => {
                      const done = Boolean(st.completedTasks[t.id]);
                      return `
                        <li class="task-item ${done ? "completed" : ""}">
                          <input type="checkbox" class="roadmap-task-cb" data-task-id="${t.id}" ${done ? "checked" : ""} />
                          <span class="task-text">${t.text}</span>
                          <button class="btn-outline btn-xs task-jump-btn" data-tab="${t.linkTab}" data-filter="${t.filter || ""}" data-sub="${t.sub || ""}">Học</button>
                        </li>
                      `;
                    }).join("")}
                  </ul>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;

  container.querySelector("#heroStartIntroBtn").addEventListener("click", () => window.ArchLang.App.navigate("intro"));
  container.querySelector("#heroOpenImeBtn").addEventListener("click", () => window.ArchLang.App.openImeGuide());

  container.querySelectorAll(".daily-check").forEach(cb => {
    cb.addEventListener("change", () => {
      Store.toggleDaily(cb.dataset.dailyId);
      window.ArchLang.Views.renderRoadmap(container);
    });
  });

  container.querySelectorAll(".daily-go-btn").forEach(btn => {
    btn.addEventListener("click", () => window.ArchLang.App.navigate(btn.dataset.tab));
  });

  container.querySelectorAll(".roadmap-task-cb").forEach(cb => {
    cb.addEventListener("change", () => {
      Store.toggleTask(cb.dataset.taskId);
      window.ArchLang.Views.renderRoadmap(container);
    });
  });

  container.querySelectorAll(".task-jump-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      if (tab === "roadmap") {
        window.ArchLang.App.openImeGuide();
      } else {
        window.ArchLang.App.navigate(tab, {
          vocabFilter: btn.dataset.filter || null,
          vocabSub: btn.dataset.sub || null
        });
      }
    });
  });
};

// ============================================================================
// 2. PINYIN & 4 TONES LAB VIEW
// ============================================================================
window.ArchLang.Views.renderPinyin = function (container) {
  const tones = window.ArchLang.TONES;
  const traps = window.ArchLang.PINYIN_TRAPS;
  const Speech = window.ArchLang.Speech;

  container.innerHTML = `
    <div class="card" style="margin-bottom:18px;">
      <div class="card-header">
        <div>
          <h2 class="card-title">🎵 4 Thanh điệu tiếng Trung (Bấm vào từng chữ để nghe)</h2>
          <p class="muted-sm" style="margin:4px 0 0;">Người Việt đã quen 6 thanh điệu nên học 4 thanh tiếng Trung cực kỳ lợi thế. Hãy bấm nghe và nhại theo biểu đồ cao độ.</p>
        </div>
        <button class="btn-primary btn-sm" id="playAllTonesBtn">🔊 Nghe liền 4 thanh (mā · má · mǎ · mà)</button>
      </div>
      <div class="tones-grid">
        ${tones.map(t => `
          <div class="tone-card">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <strong style="color:${t.color};">${t.name}</strong>
              <span class="mono" style="font-size:1.2rem;font-weight:700;color:${t.color};">${t.mark}</span>
            </div>
            <div class="muted-sm">${t.contour}</div>
            <svg class="tone-svg" viewBox="0 0 100 62" aria-label="${t.name}">
              <line x1="8" y1="16" x2="92" y2="16" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
              <line x1="8" y1="34" x2="92" y2="34" stroke="var(--border)" stroke-dasharray="2 3"/>
              <line x1="8" y1="52" x2="92" y2="52" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
              <path d="${t.svgPath}" fill="none" stroke="${t.color}" stroke-width="4" stroke-linecap="round"/>
            </svg>
            <div class="muted-sm">${t.vnTip}</div>
            <div class="tone-examples">
              ${t.examples.map(ex => `
                <button class="tone-ex-btn" data-say="${ex.hanzi}">
                  <span class="tone-ex-hanzi">${ex.hanzi}</span>
                  <span class="tone-ex-py" style="color:${t.color};">${ex.pinyin}</span>
                  <span class="tone-ex-mean">${ex.meaning}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="section-heading">
      <h2>⚠️ 5 Bẫy phát âm Pinyin cho người Việt (Bấm để nghe mẫu)</h2>
      <span class="badge badge-accent">Nắm chắc 5 bảng này = Đọc chuẩn 90% tiếng Trung</span>
    </div>

    <div class="traps-grid">
      ${traps.map(tr => `
        <div class="trap-card">
          <h3 style="margin:0 0 5px;font-size:1rem;">${tr.group}</h3>
          <div class="muted-sm" style="margin-bottom:10px;">${tr.desc}</div>
          ${tr.pairs.map(p => `
            <div class="trap-pair-row">
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="trap-symbol">${p.symbol}</span>
                <div>
                  <div style="font-size:0.84rem;font-weight:600;">${p.approx}</div>
                  <div class="muted-sm zh">${p.sampleWord}</div>
                </div>
              </div>
              <button class="audio-btn" data-say="${p.sampleHanzi}，${p.sampleWord.split(' ')[0]}">🔊 ${p.sampleHanzi}</button>
            </div>
          `).join("")}
        </div>
      `).join("")}
    </div>
  `;

  container.querySelector("#playAllTonesBtn").addEventListener("click", () => {
    Speech.speak("妈，麻，马，骂", "zh-CN", 0.72);
  });

  container.querySelectorAll("[data-say]").forEach(btn => {
    btn.addEventListener("click", () => {
      Speech.speak(btn.dataset.say, "zh-CN");
    });
  });
};

// ============================================================================
// 3. INTERACTIVE SELF-INTRODUCTION BUILDER FOR ARCHITECTS
// ============================================================================
window.ArchLang.Views.renderIntro = function (container) {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;
  const roles = window.ArchLang.INTRO_ROLES;
  const cities = window.ArchLang.INTRO_CITIES;
  const softwareList = window.ArchLang.INTRO_SOFTWARE;

  let mode = "full"; // "short" | "full"

  function numToZh(n) {
    const map = ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五"];
    return map[n] || String(n);
  }
  function numToPy(n) {
    const map = ["líng", "yī", "liǎng", "sān", "sì", "wǔ", "liù", "qī", "bā", "jiǔ", "shí", "shíyī", "shí'èr", "shísān", "shísì", "shíwǔ"];
    return map[n] || String(n);
  }

  function buildScript(profile) {
    const role = roles.find(r => r.id === profile.roleId) || roles[0];
    const city = cities[profile.cityIndex] || cities[0];
    const name = (profile.name || "Minh").trim();
    const yrs = Math.max(1, Math.min(15, parseInt(profile.years, 10) || 3));
    const sw = (profile.software && profile.software.length) ? profile.software : ["AutoCAD", "Revit"];
    const swZh = sw.length > 1 ? sw.slice(0, -1).join("、") + "和" + sw[sw.length - 1] : sw[0];
    const swPy = sw.length > 1 ? sw.slice(0, -1).join(", ") + " hé " + sw[sw.length - 1] : sw[0];
    const swEn = sw.length > 1 ? sw.slice(0, -1).join(", ") + " and " + sw[sw.length - 1] : sw[0];

    const fullLines = [
      {
        zh: `你好，我叫${name}，是一名${role.zh}。`,
        py: `Nǐ hǎo, wǒ jiào ${name}, shì yī míng ${role.py}.`,
        en: `Hello, my name is ${name}, and I am a ${role.en}.`,
        vi: `Xin chào, tôi tên là ${name}, là một ${role.vi}.`
      },
      {
        zh: `我来自${city.zh}，有${numToZh(yrs)}年的设计经验。`,
        py: `Wǒ láizì ${city.py}, yǒu ${numToPy(yrs)} nián de shèjì jīngyàn.`,
        en: `I am from ${city.en} and have ${yrs} years of design experience.`,
        vi: `Tôi đến từ ${city.vi}, có ${yrs} năm kinh nghiệm thiết kế.`
      },
      {
        zh: `我平时熟练使用${swZh}等设计软件。`,
        py: `Wǒ píngshí shúliàn shǐyòng ${swPy} děng shèjì ruǎnjiàn.`,
        en: `I am proficient in design software such as ${swEn}.`,
        vi: `Tôi sử dụng thành thạo các phần mềm thiết kế như ${swEn}.`
      },
      {
        zh: `我主要负责方案设计、平面布局和三维建模。`,
        py: `Wǒ zhǔyào fùzé fāng'àn shèjì, píngmiàn bùjú hé sānwéi jiànmó.`,
        en: `I am mainly responsible for concept design, floor plan layout, and 3D modeling.`,
        vi: `Tôi chủ yếu phụ trách thiết kế phương án, bố trí mặt bằng và dựng hình 3D.`
      },
      {
        zh: `我的中文正在学习中，我们也可以用英文沟通。`,
        py: `Wǒ de Zhōngwén zhèngzài xuéxí zhōng, wǒmen yě kěyǐ yòng Yīngwén gōutōng.`,
        en: `I am currently learning Chinese, and we can also communicate in English.`,
        vi: `Tôi đang học tiếng Trung, chúng ta cũng có thể trao đổi kết hợp tiếng Anh.`
      },
      {
        zh: `很高兴认识你，希望以后合作愉快！`,
        py: `Hěn gāoxìng rènshi nǐ, xīwàng yǐhòu hézuò yúkuài!`,
        en: `Nice to meet you, I look forward to a great collaboration!`,
        vi: `Rất vui được biết bạn, mong chúng ta hợp tác vui vẻ!`
      }
    ];

    return mode === "short" ? [fullLines[0], fullLines[2], fullLines[5]] : fullLines;
  }

  function render() {
    const profile = Store.get().introProfile;
    const lines = buildScript(profile);

    container.innerHTML = `
      <div class="intro-layout">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;">🪪 Hồ sơ cá nhân của bạn</h3>
          <div class="form-group">
            <label for="introName">Tên gọi của bạn</label>
            <input type="text" id="introName" class="text-input" value="${Store.escapeHTML(profile.name)}" placeholder="VD: Minh, Huy, Linh..." />
          </div>
          <div class="form-group">
            <label for="introRole">Chức danh / Chuyên môn</label>
            <select id="introRole" class="select-input">
              ${roles.map(r => `<option value="${r.id}" ${r.id === profile.roleId ? "selected" : ""}>${r.vi} · ${r.zh} (${r.en})</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="introCity">Đến từ</label>
            <select id="introCity" class="select-input">
              ${cities.map((c, i) => `<option value="${i}" ${i === profile.cityIndex ? "selected" : ""}>${c.vi} · ${c.zh}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="introYears">Số năm kinh nghiệm: <strong id="yearsVal">${profile.years} năm</strong></label>
            <input type="range" id="introYears" min="1" max="15" value="${profile.years}" style="width:100%;accent-color:var(--accent);" />
          </div>
          <div class="form-group">
            <label>Phần mềm thiết kế bạn sử dụng</label>
            <div class="chip-select-wrap">
              ${softwareList.map(sw => `
                <button type="button" class="sw-chip ${(profile.software || []).includes(sw) ? "active" : ""}" data-sw="${sw}">${sw}</button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;">
            <div>
              <h2 class="card-title">Kịch bản Tự giới thiệu Trung · Anh · Việt</h2>
              <div class="muted-sm">Cá nhân hóa theo đúng hồ sơ của bạn — nghe, đọc theo hoặc copy gửi chat ngay</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="tab-chip ${mode === "short" ? "active" : ""}" id="modeShortBtn">Bản ngắn (3 câu chat)</button>
              <button class="tab-chip ${mode === "full" ? "active" : ""}" id="modeFullBtn">Bản đầy đủ (6 câu họp)</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button class="btn-primary btn-sm" id="playFullIntroZh">🔊 Nghe toàn bài (Trung)</button>
            <button class="btn-secondary btn-sm" id="playFullIntroEn">🔊 Nghe toàn bài (Anh)</button>
            <button class="btn-outline btn-sm" id="copyIntroZhBtn">📋 Copy gửi tin nhắn</button>
          </div>

          <div id="introLinesWrap">
            ${lines.map((line, idx) => `
              <div class="intro-sentence-card">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div>
                    <div class="intro-zh">${line.zh}</div>
                    <div class="intro-py">${Store.formatPinyinHTML(line.py)}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0;">
                    <button class="audio-btn intro-say-zh" data-idx="${idx}">🔊 中</button>
                    <button class="audio-btn en-btn intro-say-en" data-idx="${idx}">🔊 EN</button>
                    <button class="audio-btn intro-mic-btn" data-idx="${idx}">🎙️ Đọc</button>
                  </div>
                </div>
                <div class="intro-trilingual-sub">
                  <span><strong>EN:</strong> ${line.en}</span>
                  <span><strong>VI:</strong> ${line.vi}</span>
                </div>
                <div class="intro-mic-result hidden" id="introMicResult_${idx}" style="margin-top:8px;"></div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    // Bind form inputs
    container.querySelector("#introName").addEventListener("input", (e) => {
      Store.updateIntroProfile({ name: e.target.value });
      updateLinesOnly();
    });
    container.querySelector("#introRole").addEventListener("change", (e) => {
      Store.updateIntroProfile({ roleId: e.target.value });
      render();
    });
    container.querySelector("#introCity").addEventListener("change", (e) => {
      Store.updateIntroProfile({ cityIndex: parseInt(e.target.value, 10) });
      render();
    });
    container.querySelector("#introYears").addEventListener("input", (e) => {
      const val = parseInt(e.target.value, 10);
      Store.updateIntroProfile({ years: val });
      container.querySelector("#yearsVal").textContent = val + " năm";
      updateLinesOnly();
    });

    container.querySelectorAll(".sw-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const cur = new Set(Store.get().introProfile.software || []);
        const sw = chip.dataset.sw;
        if (cur.has(sw) && cur.size > 1) cur.delete(sw);
        else cur.add(sw);
        Store.updateIntroProfile({ software: Array.from(cur) });
        render();
      });
    });

    container.querySelector("#modeShortBtn").addEventListener("click", () => { mode = "short"; render(); });
    container.querySelector("#modeFullBtn").addEventListener("click", () => { mode = "full"; render(); });

    bindLineButtons();
  }

  function updateLinesOnly() {
    const lines = buildScript(Store.get().introProfile);
    const wrap = container.querySelector("#introLinesWrap");
    if (!wrap) return;
    wrap.innerHTML = lines.map((line, idx) => `
      <div class="intro-sentence-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <div class="intro-zh">${line.zh}</div>
            <div class="intro-py">${Store.formatPinyinHTML(line.py)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button class="audio-btn intro-say-zh" data-idx="${idx}">🔊 中</button>
            <button class="audio-btn en-btn intro-say-en" data-idx="${idx}">🔊 EN</button>
            <button class="audio-btn intro-mic-btn" data-idx="${idx}">🎙️ Đọc</button>
          </div>
        </div>
        <div class="intro-trilingual-sub">
          <span><strong>EN:</strong> ${line.en}</span>
          <span><strong>VI:</strong> ${line.vi}</span>
        </div>
        <div class="intro-mic-result hidden" id="introMicResult_${idx}" style="margin-top:8px;"></div>
      </div>
    `).join("");
    bindLineButtons();
  }

  function bindLineButtons() {
    const getLines = () => buildScript(Store.get().introProfile);

    const playZh = container.querySelector("#playFullIntroZh");
    const playEn = container.querySelector("#playFullIntroEn");
    const copyBtn = container.querySelector("#copyIntroZhBtn");

    if (playZh) {
      playZh.onclick = () => Speech.speak(getLines().map(l => l.zh).join(" "), "zh-CN");
    }
    if (playEn) {
      playEn.onclick = () => Speech.speak(getLines().map(l => l.en).join(" "), "en-US");
    }
    if (copyBtn) {
      copyBtn.onclick = () => {
        const txt = getLines().map(l => l.zh).join("\n") + "\n\n" + getLines().map(l => l.en).join("\n");
        navigator.clipboard.writeText(txt).then(() => {
          window.ArchLang.App.toast("Đã sao chép bài tự giới thiệu song ngữ Trung – Anh!");
        });
      };
    }

    container.querySelectorAll(".intro-say-zh").forEach(btn => {
      btn.onclick = () => Speech.speak(getLines()[parseInt(btn.dataset.idx, 10)].zh, "zh-CN");
    });
    container.querySelectorAll(".intro-say-en").forEach(btn => {
      btn.onclick = () => Speech.speak(getLines()[parseInt(btn.dataset.idx, 10)].en, "en-US");
    });
    container.querySelectorAll(".intro-mic-btn").forEach(btn => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.idx, 10);
        const target = getLines()[idx].zh;
        const resBox = container.querySelector("#introMicResult_" + idx);
        resBox.classList.remove("hidden");
        resBox.innerHTML = `<span class="badge badge-accent">🎙️ Đang nghe... Hãy đọc câu tiếng Trung</span>`;
        Speech.startListening(target, {
          onInterim: (txt) => {
            resBox.innerHTML = `<span class="muted-sm">Đang nhận: <strong class="zh">${Store.escapeHTML(txt)}</strong></span>`;
          },
          onResult: (spoken, evalRes) => {
            Store.recordSpeaking(evalRes.score);
            const cls = evalRes.score >= 75 ? "badge-jade" : "badge-amber";
            resBox.innerHTML = `
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge ${cls}">Khớp ${evalRes.score}%</span>
                <span class="muted-sm">Bạn đọc: <strong class="zh">${Store.escapeHTML(spoken || "(Chưa nghe rõ)")}</strong></span>
              </div>
            `;
          },
          onError: (err) => {
            resBox.innerHTML = `<span class="muted-sm">Lỗi Micro (${err}). Hãy dùng Chrome/Edge và cho phép quyền Micro.</span>`;
          },
          onUnsupported: () => {
            resBox.innerHTML = `<span class="muted-sm">Trình duyệt này chưa hỗ trợ nhận dạng giọng nói tự động. Hãy bấm 🔊 nghe và đọc nhại theo nhé!</span>`;
          }
        });
      };
    });
  }

  render();
};
