window.ArchLang = window.ArchLang || {};

window.ArchLang.Speech = (function () {
  let voices = [];
  let recognition = null;
  let isListening = false;
  let loopTimer = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let lastRecordingUrl = null;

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
    // Prefer natural/Google/Microsoft voices for Mandarin zh-CN or English en-US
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
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speak(text, lang = "zh-CN", customRate = null, onEnd = null) {
    if (!("speechSynthesis" in window)) {
      alert("Trình duyệt của bạn không hỗ trợ phát âm thanh (Web Speech API). Hãy dùng Chrome, Edge hoặc Safari.");
      return;
    }
    stop();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    const storeRate = window.ArchLang.Store ? window.ArchLang.Store.get().speed : 0.85;
    utter.rate = customRate !== null ? customRate : (lang.startsWith("zh") ? storeRate : Math.max(0.9, storeRate));
    utter.pitch = 1.0;

    const voice = pickVoice(lang);
    if (voice) utter.voice = voice;

    if (onEnd) {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }
    window.speechSynthesis.speak(utter);
  }

  function speakLoop(text, times = 3, lang = "zh-CN", onProgress = null, onComplete = null) {
    stop();
    let count = 0;
    function next() {
      if (count >= times) {
        if (onComplete) onComplete();
        return;
      }
      count++;
      if (onProgress) onProgress(count, times);
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      const storeRate = window.ArchLang.Store ? window.ArchLang.Store.get().speed : 0.85;
      utter.rate = storeRate;
      const voice = pickVoice(lang);
      if (voice) utter.voice = voice;
      utter.onend = () => {
        if (count < times) {
          loopTimer = setTimeout(next, 900);
        } else if (onComplete) {
          onComplete();
        }
      };
      utter.onerror = () => {
        if (onComplete) onComplete();
      };
      window.speechSynthesis.speak(utter);
    }
    next();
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

  // Fallback self-recording using MediaRecorder (so users can always hear their own pronunciation)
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
