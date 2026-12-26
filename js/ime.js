window.ArchLang = window.ArchLang || {};

// Built-in Pinyin-to-Hanzi IME Engine for learning character recognition & typing on ANY device
window.ArchLang.IME = (function () {

  function getCandidates(buffer, targetHintZh) {
    const clean = (buffer || "").toLowerCase().trim();
    if (!clean) return [];

    const dict = window.ArchLang.PINYIN_DICT || {};
    const results = [];
    const seen = new Set();

    function pushList(arr) {
      if (!arr) return;
      arr.forEach(item => {
        if (!seen.has(item)) {
          seen.add(item);
          results.push(item);
        }
      });
    }

    // 1. Exact match in dictionary (multi-char or single-char)
    if (dict[clean]) {
      pushList(dict[clean]);
    }

    // 2. Prefix match for multi-syllable words (e.g. typing "jianzh" suggests "建筑", "建筑师")
    if (clean.length >= 2) {
      const prefixMatches = Object.keys(dict)
        .filter(k => k.startsWith(clean) && k !== clean)
        .sort((a, b) => a.length - b.length)
        .slice(0, 6);
      prefixMatches.forEach(k => pushList(dict[k]));
    }

    // 3. Also allow matching the leading syllable so continuous typing works smoothly
    if (results.length < 4 && clean.length >= 3) {
      for (let len = clean.length - 1; len >= 2; len--) {
        const sub = clean.slice(0, len);
        if (dict[sub]) {
          pushList(dict[sub]);
          break;
        }
      }
    }

    // 4. Smart Pedagogical Twist:
    // If targetHintZh is provided and contains a candidate, shuffle positions slightly (within top 4)
    // so the learner actually LOOKS at the characters instead of blindly pressing '1' every time!
    let top = results.slice(0, 7);
    if (targetHintZh && top.length > 1) {
      // Deterministic lightweight ordering based on buffer hash so candidates don't jump while typing
      const hash = clean.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const firstGroup = top.slice(0, Math.min(4, top.length));
      const rest = top.slice(firstGroup.length);
      const shift = hash % firstGroup.length;
      const rotated = firstGroup.slice(shift).concat(firstGroup.slice(0, shift));
      top = rotated.concat(rest);
    }

    return top;
  }

  // Creates a reusable interactive Pinyin IME widget bound to container elements
  function attach(config) {
    const {
      outputEl,
      pinyinInputEl,
      candidateBarEl,
      getTargetHint,
      onChange,
      onSubmit
    } = config;

    let committedText = "";
    let currentCandidates = [];

    function render() {
      if (outputEl) {
        outputEl.value = committedText;
      }
      const buf = pinyinInputEl.value;
      const targetHint = getTargetHint ? getTargetHint() : "";
      currentCandidates = getCandidates(buf, targetHint);

      if (!buf.trim()) {
        candidateBarEl.innerHTML = `<span class="ime-placeholder">Gõ Pinyin không dấu (VD: <code>jianzhu</code>, <code>shoudao</code>, <code>ping</code>) rồi chọn số 1–7 hoặc chạm vào chữ Hán...</span>`;
      } else if (!currentCandidates.length) {
        candidateBarEl.innerHTML = `<button type="button" class="ime-cand-btn" data-raw="1"><span class="ime-num">↵</span><span class="ime-hanzi">${escapeHtml(buf.trim())}</span></button><span class="ime-placeholder">Chạm hoặc nhấn <kbd>Enter</kbd> để chèn chữ tiếng Anh/số (VD: CAD, Revit, 100)</span>`;
      } else {
        const rawBtn = /[A-Z0-9]/.test(buf) ? `<button type="button" class="ime-cand-btn" data-raw="1"><span class="ime-num">↵</span><span>${escapeHtml(buf.trim())}</span></button>` : "";
        candidateBarEl.innerHTML = currentCandidates.map((ch, idx) =>
          `<button type="button" class="ime-cand-btn" data-idx="${idx}"><span class="ime-num">${idx + 1}</span><span class="ime-hanzi">${ch}</span></button>`
        ).join("") + rawBtn;
      }

      if (onChange) onChange(committedText);
    }

    function commitCandidate(index) {
      if (!currentCandidates[index]) return;
      committedText += currentCandidates[index];
      pinyinInputEl.value = "";
      render();
      pinyinInputEl.focus();
    }

    function commitRaw(text) {
      committedText += text;
      pinyinInputEl.value = "";
      render();
      pinyinInputEl.focus();
    }

    pinyinInputEl.addEventListener("input", () => {
      render();
    });

    pinyinInputEl.addEventListener("keydown", (e) => {
      const buf = pinyinInputEl.value;

      // Number keys 1-7 pick candidate when buffer is active
      if (buf && /^[1-7]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (currentCandidates[idx]) {
          e.preventDefault();
          commitCandidate(idx);
          return;
        }
      }

      // Space selects candidate 1 if buffer has candidates
      if (e.key === " " && buf.trim()) {
        if (currentCandidates.length > 0) {
          e.preventDefault();
          commitCandidate(0);
          return;
        }
      }

      // Enter: if buffer has text with no Chinese match (like CAD, Revit, PDF, numbers), commit raw;
      // if buffer is empty, trigger submit!
      if (e.key === "Enter") {
        e.preventDefault();
        if (buf.trim()) {
          if (currentCandidates.length > 0 && /^[a-z]+$/.test(buf.trim())) {
            commitCandidate(0);
          } else {
            commitRaw(buf.trim());
          }
        } else if (onSubmit) {
          onSubmit(committedText);
        }
        return;
      }

      // Backspace when buffer is empty deletes last committed character
      if (e.key === "Backspace" && !buf && committedText.length > 0) {
        e.preventDefault();
        committedText = Array.from(committedText).slice(0, -1).join("");
        render();
      }
    });

    candidateBarEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".ime-cand-btn");
      if (!btn) return;
      if (btn.getAttribute("data-raw") === "1") {
        commitRaw(pinyinInputEl.value.trim());
        return;
      }
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      commitCandidate(idx);
    });

    if (outputEl) {
      outputEl.addEventListener("input", () => {
        committedText = outputEl.value;
        if (onChange) onChange(committedText);
      });
    }

    render();

    return {
      getValue: () => committedText,
      setValue: (val) => {
        committedText = val || "";
        pinyinInputEl.value = "";
        render();
      },
      appendRaw: (txt) => {
        commitRaw(txt);
      },
      clear: () => {
        committedText = "";
        pinyinInputEl.value = "";
        render();
      },
      focus: () => pinyinInputEl.focus()
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  return { getCandidates, attach };
})();
