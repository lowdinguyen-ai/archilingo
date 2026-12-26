window.ArchLang = window.ArchLang || {};

window.ArchLang.App = (function () {
  const Store = window.ArchLang.Store;
  const Speech = window.ArchLang.Speech;

  const TAB_TITLES = {
    roadmap: "Lộ trình học 12 tuần",
    pinyin: "Pinyin & 4 Thanh điệu",
    intro: "Xưởng Tự giới thiệu KTS",
    vocab: "Hệ thống Từ vựng & Bộ thủ",
    shadowing: "Luyện Nghe & Đọc theo",
    typing: "Luyện Gõ Pinyin & Mặt chữ",
    chat: "Trả lời Tin nhắn Thực chiến",
    quiz: "Flashcard & Kiểm tra"
  };

  let currentTab = "roadmap";
  let toastTimer = null;

  function toast(msg) {
    const el = document.getElementById("appToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function updateHeaderStats() {
    const stats = Store.getStats();
    const st = Store.get();
    const streakEl = document.getElementById("topStreak");
    const xpEl = document.getElementById("topXP");
    if (streakEl) streakEl.textContent = stats.streak;
    if (xpEl) xpEl.textContent = stats.xp;

    document.querySelectorAll(".speed-btn").forEach(btn => {
      btn.classList.toggle("active", parseFloat(btn.dataset.speed) === st.speed);
    });

    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.textContent = st.theme === "dark" ? "☀️" : "🌙";
  }

  function navigate(tab, options = {}) {
    if (!TAB_TITLES[tab]) tab = "roadmap";
    Speech.stop();
    Speech.stopListening();
    currentTab = tab;

    document.getElementById("pageTitle").textContent = TAB_TITLES[tab];

    document.querySelectorAll("#desktopNav .nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });

    const mobileCoreTabs = ["roadmap", "vocab", "shadowing", "typing", "chat"];
    document.querySelectorAll("#mobileNav .bnav-item").forEach(btn => {
      if (btn.dataset.tab === "more") {
        btn.classList.toggle("active", !mobileCoreTabs.includes(tab));
      } else {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      }
    });

    const main = document.getElementById("appMain");
    const Views = window.ArchLang.Views;

    if (tab === "roadmap") Views.renderRoadmap(main, options);
    else if (tab === "pinyin") Views.renderPinyin(main, options);
    else if (tab === "intro") Views.renderIntro(main, options);
    else if (tab === "vocab") Views.renderVocab(main, options);
    else if (tab === "shadowing") Views.renderShadowing(main, options);
    else if (tab === "typing") Views.renderTyping(main, options);
    else if (tab === "chat") Views.renderChat(main, options);
    else if (tab === "quiz") Views.renderQuiz(main, options);

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("hidden");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  }

  function openSyncModal() {
    document.getElementById("exportCodeInput").value = Store.exportCode();
    document.getElementById("importCodeInput").value = "";
    document.getElementById("toneColorToggle").checked = Boolean(Store.get().toneColors);
    openModal("syncModalBackdrop");
  }

  function openImeGuide() {
    const body = document.getElementById("imeGuideBody");
    const guides = window.ArchLang.IME_GUIDE || [];
    body.innerHTML = `
      <p class="muted-text" style="margin-top:0;">
        Bạn có thể luyện gõ ngay lập tức bằng <strong>Bộ gõ Pinyin tích hợp</strong> trong mục <em>Gõ Pinyin</em>. Khi muốn nhắn tin thật trên Zalo / WeChat / Email, hãy cài bộ gõ Pinyin theo máy của bạn:
      </p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
        ${guides.map(g => `
          <div class="card" style="padding:14px;">
            <strong style="color:var(--accent);">${g.os}</strong>
            <ol style="padding-left:18px;margin:8px 0 0;font-size:0.86rem;">
              ${g.steps.map(s => `<li style="margin-bottom:6px;">${s}</li>`).join("")}
            </ol>
          </div>
        `).join("")}
      </div>
    `;
    openModal("imeGuideModalBackdrop");
  }

  function init() {
    // Apply saved theme
    document.documentElement.setAttribute("data-theme", Store.get().theme || "light");
    updateHeaderStats();

    document.addEventListener("archlang:statechange", updateHeaderStats);

    // Desktop sidebar nav
    document.querySelectorAll("#desktopNav .nav-item").forEach(btn => {
      btn.addEventListener("click", () => navigate(btn.dataset.tab));
    });

    // Mobile bottom nav
    document.querySelectorAll("#mobileNav .bnav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab === "more") {
          openModal("moreSheetBackdrop");
        } else {
          navigate(btn.dataset.tab);
        }
      });
    });

    // Mobile more sheet tiles
    document.querySelectorAll("[data-tab-jump]").forEach(btn => {
      btn.addEventListener("click", () => {
        closeModal("moreSheetBackdrop");
        navigate(btn.dataset.tabJump);
      });
    });
    document.getElementById("moreImeBtn").addEventListener("click", () => {
      closeModal("moreSheetBackdrop");
      openImeGuide();
    });

    // Speed buttons
    document.querySelectorAll(".speed-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        Store.setSpeed(parseFloat(btn.dataset.speed));
        toast(`Tốc độ đọc tiếng Trung: ${btn.dataset.speed}x`);
      });
    });

    // Theme toggle
    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      const next = Store.get().theme === "dark" ? "light" : "dark";
      Store.setTheme(next);
    });

    // Modals
    document.getElementById("openSyncModalBtn").addEventListener("click", openSyncModal);
    document.getElementById("openSyncMobileBtn").addEventListener("click", openSyncModal);
    document.getElementById("imeGuideBtn").addEventListener("click", openImeGuide);

    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach(bd => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) bd.classList.add("hidden");
      });
    });

    // Sync actions
    document.getElementById("copyExportCodeBtn").addEventListener("click", () => {
      const val = document.getElementById("exportCodeInput").value;
      navigator.clipboard.writeText(val).then(() => toast("Đã sao chép mã tiến độ!"));
    });

    document.getElementById("applyImportCodeBtn").addEventListener("click", () => {
      const code = document.getElementById("importCodeInput").value;
      if (!code.trim()) { toast("Vui lòng dán mã tiến độ trước."); return; }
      try {
        Store.importCode(code);
        closeModal("syncModalBackdrop");
        navigate(currentTab);
        toast("Khôi phục tiến độ thành công!");
      } catch (e) {
        toast("Mã tiến độ không hợp lệ, vui lòng kiểm tra lại.");
      }
    });

    document.getElementById("toneColorToggle").addEventListener("change", (e) => {
      Store.setToneColors(e.target.checked);
      navigate(currentTab);
    });

    document.getElementById("resetProgressBtn").addEventListener("click", () => {
      if (confirm("Bạn có chắc muốn xóa toàn bộ tiến độ học tập trên thiết bị này?")) {
        Store.resetAll();
        closeModal("syncModalBackdrop");
        navigate("roadmap");
        toast("Đã đặt lại tiến độ.");
      }
    });

    // Render initial view
    navigate("roadmap");
  }

  document.addEventListener("DOMContentLoaded", init);

  return { navigate, toast, openImeGuide, openSyncModal };
})();
