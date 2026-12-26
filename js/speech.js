window.ArchLang = window.ArchLang || {};

// ============================================================================
// ArchiLingo 3-Layer Bulletproof Speech Engine
// Layer 1: Google Cloud TTS MP3 (works on ALL devices/OS without system voices)
// Layer 2: Baidu Cloud TTS MP3 backup (native Beijing Mandarin)
// Layer 3: Native Web Speech API (offline fallback, Chrome bugs patched)
// ============================================================================
window.ArchLang.Speech = (function () {
  let voices = [];
  let recognition = null;
  let isListening = false;
  let loopTimer = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let lastRecordingUrl = null;

  // Single reusable HTML5 Audio element (best compatibility with iOS/Android/Chrome)
  const audioEl = new Audio();
  audioEl.preload = "auto";
  let playSessionId = 0;
  let currentUtterance = null; // Prevent Chrome GC bug on SpeechSynthesisUtterance

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    voices = window.speechSynthesis.getVoices() || [];
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickVoice(langPrefix) {
    if (!voices.length) loadVoices();
    const lower = langPrefix.toLowerCase();
    const exact = voices.filter(v => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(lower));
    if (!exact.length) {
      const base = lower.split("-")[0];
      const fallback = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(base));
      return fallback[0] || null;
    }
    const preferred = exact.find(v => /xiaoxiao|yunxi|google|tingting|meijia|natural|online|samantha|aria/i.test(v.name));
    return preferred || exact[0];
  }

  function stop() {
    playSessionId++;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    try {
      audioEl.pause();
      audioEl.onended = null;
      audioEl.onerror = null;
      audioEl.removeAttribute("src");
    } catch (e) {}
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    currentUtterance = null;
  }

  // Split long paragraphs into natural sentence chunks (<= 130 chars) for crisp cloud TTS
  function splitTextChunks(text) {
    const clean = String(text || "").trim();
    if (!clean) return [];
    if (clean.length <= 130) return [clean];

    const parts = clean.match(/[^。！？.!?;；\n]+[。！？.!?;；\n]*/g) || [clean];
    const chunks = [];
    let buf = "";
    for (const raw of parts) {
      const p = raw.trim();
      if (!p) continue;
      if ((buf + " " + p).trim().length <= 130) {
        buf = (buf ? buf + " " : "") + p;
      } else {
        if (buf) chunks.push(buf.trim());
        if (p.length <= 130) {
          buf = p;
        } else {
          const subParts = p.match(/[^，,]+[，,]*/g) || [p];
          for (const sp of subParts) chunks.push(sp.trim().slice(0, 130));
          buf = "";
        }
      }
    }
    if (buf) chunks.push(buf.trim());
    return chunks;
  }

  function buildCloudUrls(chunk, lang) {
    const isZh = lang.toLowerCase().startsWith("zh");
    const encoded = encodeURIComponent(chunk);
    const googleLang = isZh ? "zh-CN" : "en";
    const baiduLang = isZh ? "zh" : "en";
    return [
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${googleLang}&q=${encoded}`,
      `https://fanyi.baidu.com/gettts?lan=${baiduLang}&text=${encoded}&spd=4&source=web`
    ];
  }

  function playChunkViaNative(chunk, lang, rate, sessionId, onDone) {
    if (sessionId !== playSessionId) return;
    if (!("speechSynthesis" in window)) {
      if (onDone) onDone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch (e) {}

    setTimeout(() => {
      if (sessionId !== playSessionId) return;
      const utter = new SpeechSynthesisUtterance(chunk);
      currentUtterance = utter;
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = 1.0;

      const voice = pickVoice(lang);
      if (voice) utter.voice = voice;

      utter.onend = () => {
        if (sessionId === playSessionId && onDone) onDone();
      };
      utter.onerror = () => {
        if (sessionId === playSessionId && onDone) onDone();
      };
      window.speechSynthesis.speak(utter);
    }, 45);
  }

  function playChunk(chunk, lang, rate, sessionId, onDone) {
    if (sessionId !== playSessionId) return;

    // If completely offline, skip straight to native Web Speech API
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      playChunkViaNative(chunk, lang, rate, sessionId, onDone);
      return;
    }

    const urls = buildCloudUrls(chunk, lang);
    let urlIdx = 0;

    function tryNextUrl() {
      if (sessionId !== playSessionId) return;
      if (urlIdx >= urls.length) {
        // Fallback to local device speechSynthesis
        playChunkViaNative(chunk, lang, rate, sessionId, onDone);
        return;
      }

      const src = urls[urlIdx++];
      audioEl.onended = () => {
        if (sessionId === playSessionId && onDone) onDone();
      };
      audioEl.onerror = () => {
        if (sessionId !== playSessionId) return;
        tryNextUrl();
      };

      audioEl.src = src;
      audioEl.preservesPitch = true;
      audioEl.mozPreservesPitch = true;
      audioEl.webkitPreservesPitch = true;
      audioEl.playbackRate = rate;

      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise.then(() => {
          // Ensure playbackRate sticks after play starts (Safari/Chrome quirk)
          if (sessionId === playSessionId) {
            audioEl.playbackRate = rate;
          }
        }).catch((err) => {
          if (sessionId !== playSessionId) return;
          // Autoplay blocked before user gesture -> silently ignore instead of erroring
          if (err && err.name === "NotAllowedError") {
            if (onDone) onDone();
            return;
          }
          tryNextUrl();
        });
      }
    }

    tryNextUrl();
  }

  function speak(text, lang = "zh-CN", customRate = null, onEnd = null) {
    stop();
    const sessionId = playSessionId;
    const chunks = splitTextChunks(text);
    if (!chunks.length) {
      if (onEnd) onEnd();
      return;
    }

    const storeRate = window.ArchLang.Store ? window.ArchLang.Store.get().speed : 0.85;
    const rate = customRate !== null
      ? customRate
      : (lang.toLowerCase().startsWith("zh") ? storeRate : Math.max(0.9, storeRate));

    let i = 0;
    function nextChunk() {
      if (sessionId !== playSessionId) return;
      if (i >= chunks.length) {
        if (onEnd) onEnd();
        return;
      }
      const chunk = chunks[i++];
      playChunk(chunk, lang, rate, sessionId, nextChunk);
    }
    nextChunk();
  }

  function speakLoop(text, times = 3, lang = "zh-CN", onProgress = null, onComplete = null) {
    stop();
    const sessionId = playSessionId;
    let count = 0;

    function nextRound() {
      if (sessionId !== playSessionId) return;
      if (count >= times) {
        if (onComplete) onComplete();
        return;
      }
      count++;
      if (onProgress) onProgress(count, times);

      const chunks = splitTextChunks(text);
      const storeRate = window.ArchLang.Store ? window.ArchLang.Store.get().speed : 0.85;
      let cIdx = 0;

      function nextChunk() {
        if (sessionId !== playSessionId) return;
        if (cIdx >= chunks.length) {
          if (count < times) {
            loopTimer = setTimeout(nextRound, 900);
          } else if (onComplete) {
            onComplete();
          }
          return;
        }
        playChunk(chunks[cIdx++], lang, storeRate, sessionId, nextChunk);
      }
      nextChunk();
    }

    nextRound();
  }

  function supportsRecognition() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function startListening(targetZh, callbacks) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (callbacks.onUnsupported) callbacks.onUnsupported();
      return;
    }
    stopListening();
    stop();

    recognition = new SR();
    recognition.lang = "zh-CN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 3;
    isListening = true;

    if (callbacks.onStart) callbacks.onStart();

    let finalTranscript = "";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const txt = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += txt;
        } else {
          interim += txt;
        }
      }
      if (callbacks.onInterim) callbacks.onInterim(finalTranscript + interim);
    };

    recognition.onerror = (e) => {
      isListening = false;
      if (callbacks.onError) callbacks.onError(e.error);
    };

    recognition.onend = () => {
      isListening = false;
      const evaluation = evaluateChineseSpeech(targetZh, finalTranscript);
      if (callbacks.onResult) callbacks.onResult(finalTranscript, evaluation);
    };

    try {
      recognition.start();
    } catch (err) {
      isListening = false;
      if (callbacks.onError) callbacks.onError(err.message);
    }
  }

  function stopListening() {
    if (recognition && isListening) {
      try { recognition.stop(); } catch (e) {}
    }
    isListening = false;
  }

  function normalizeChinese(str) {
    return (str || "")
      .replace(/[，。！？、；：“”‘’（）().,!?;:\s\-—]/g, "")
      .toUpperCase();
  }

  function evaluateChineseSpeech(target, spoken) {
    const cleanTarget = normalizeChinese(target);
    const cleanSpoken = normalizeChinese(spoken);
    if (!cleanSpoken) {
      return { score: 0, matchedChars: [], missing: cleanTarget.length };
    }
    const targetChars = Array.from(cleanTarget);
    const spokenChars = Array.from(cleanSpoken);
    const used = new Array(spokenChars.length).fill(false);

    let hits = 0;
    const diff = targetChars.map(ch => {
      const idx = spokenChars.findIndex((s, i) => !used[i] && s === ch);
      if (idx !== -1) {
        used[idx] = true;
        hits++;
        return { char: ch, ok: true };
      }
      return { char: ch, ok: false };
    });

    const score = targetChars.length ? Math.round((hits / targetChars.length) * 100) : 0;
    return { score, diff, hits, total: targetChars.length };
  }

  async function toggleSelfRecord(onStateChange) {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onStateChange({ status: "error", message: "Thiết bị chưa cấp quyền Micro hoặc trình duyệt không hỗ trợ ghi âm." });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(audioChunks, { type: "audio/webm" });
        if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
        lastRecordingUrl = URL.createObjectURL(blob);
        onStateChange({ status: "recorded", url: lastRecordingUrl });
      };
      mediaRecorder.start();
      onStateChange({ status: "recording" });
    } catch (err) {
      onStateChange({ status: "error", message: "Không thể truy cập Micro: " + err.message });
    }
  }

  return {
    speak, speakLoop, stop,
    supportsRecognition, startListening, stopListening,
    evaluateChineseSpeech, normalizeChinese, toggleSelfRecord
  };
})();
