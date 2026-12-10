// 英文語音：瀏覽器內建語音合成（朗讀）與語音辨識（口說）。
// 沒有語音或辨識功能的裝置，遊戲仍可用文字操作。
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voices = [];
function loadVoices() { if (synth) voices = synth.getVoices(); }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

// 每位角色的聲音個性（音高、語速微調）
const VOICE_PROFILE = {
  buddy: { pitch: 1.35, rate: 1.0, pref: ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Female'] },
  emma: { pitch: 1.15, rate: 1.0, pref: ['Karen', 'Google UK English Female', 'Microsoft Sonia', 'Samantha'] },
  oliver: { pitch: 0.9, rate: 0.98, pref: ['Daniel', 'Google UK English Male', 'Microsoft Ryan', 'Alex'] },
  alex: { pitch: 1.0, rate: 1.02, pref: ['Alex', 'Google US English', 'Microsoft Guy', 'Microsoft Andrew'] },
  mia: { pitch: 1.1, rate: 1.0, pref: ['Samantha', 'Microsoft Jenny', 'Google US English'] },
  grace: { pitch: 1.2, rate: 1.0, pref: ['Moira', 'Tessa', 'Samantha'] },
  marco: { pitch: 0.85, rate: 0.95, pref: ['Daniel', 'Fred', 'Microsoft Guy', 'Google UK English Male'] },
  rivera: { pitch: 1.05, rate: 0.98, pref: ['Victoria', 'Microsoft Aria', 'Samantha'] },
  ben: { pitch: 0.8, rate: 0.95, pref: ['Fred', 'Daniel', 'Microsoft Guy', 'Google UK English Male'] },
  kate: { pitch: 1.15, rate: 1.0, pref: ['Tessa', 'Karen', 'Microsoft Libby', 'Google UK English Female'] },
  ava: { pitch: 1.1, rate: 0.98, pref: ['Moira', 'Microsoft Sonia', 'Google UK English Female', 'Samantha'] },
  grant: { pitch: 0.82, rate: 0.95, pref: ['Microsoft Guy', 'Google US English', 'Alex', 'Daniel'] },
  leo: { pitch: 0.95, rate: 1.0, pref: ['Google UK English Male', 'Microsoft Ryan', 'Daniel', 'Alex'] },
  default: { pitch: 1.0, rate: 1.0, pref: [] },
};

function pickVoice(profile) {
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang));
  if (!en.length) return null;
  for (const name of profile.pref) {
    const v = en.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return en.find((x) => /en[-_]US/i.test(x.lang)) || en[0];
}

export const Speech = {
  rate: 1,              // 使用者設定的語速倍率
  volume: 1,
  enabled: true,
  onStart: null, onEnd: null,
  get canSpeak() { return !!synth; },

  speak(text, { who = 'default', slow = false, lang = 'en-US' } = {}) {
    return new Promise((resolve) => {
      if (!synth || !this.enabled || this.volume <= 0 || !text) { resolve(); return; }
      synth.cancel();
      const clean = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/_{2,}/g, 'blank');
      const u = new SpeechSynthesisUtterance(clean);
      const prof = VOICE_PROFILE[who] || VOICE_PROFILE.default;
      u.lang = lang;
      if (lang.startsWith('en')) { const v = pickVoice(prof); if (v) u.voice = v; }
      else { const v = voices.find((x) => /zh[-_]TW/i.test(x.lang)) || voices.find((x) => /zh/i.test(x.lang)); if (v) u.voice = v; }
      u.pitch = prof.pitch;
      u.rate = (slow ? 0.62 : 0.95) * prof.rate * this.rate;
      u.volume = this.volume;
      let done = false;
      const fin = () => { if (done) return; done = true; this.onEnd?.(); resolve(); };
      u.onstart = () => this.onStart?.();
      u.onend = fin; u.onerror = fin;
      // 保險：有些瀏覽器不觸發 onend
      setTimeout(fin, 1500 + clean.length * (slow ? 140 : 90));
      synth.speak(u);
    });
  },
  stop() { if (synth) synth.cancel(); this.onEnd?.(); },

  // ---- 語音辨識 ----
  get canListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
  listen({ onInterim } = {}) {
    return new Promise((resolve) => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { resolve({ ok: false, error: 'unsupported' }); return; }
      this.stop();
      const r = new SR();
      r.lang = 'en-US';
      r.interimResults = true;
      r.maxAlternatives = 3;
      let finalText = '', alts = [];
      let settled = false;
      const finish = (res) => { if (settled) return; settled = true; resolve(res); };
      r.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) { finalText += res[0].transcript; alts = Array.from(res).map((a) => a.transcript); }
          else interim += res[0].transcript;
        }
        onInterim?.(finalText + interim);
      };
      r.onerror = (e) => finish({ ok: false, error: e.error || 'error' });
      r.onend = () => finish(finalText ? { ok: true, text: finalText.trim(), alts } : { ok: false, error: 'no-speech' });
      this.activeRec = r;
      try { r.start(); } catch { finish({ ok: false, error: 'start-failed' }); }
      setTimeout(() => { try { r.stop(); } catch { /* ignore */ } }, 9000);
    });
  },
  stopListening() { try { this.activeRec?.stop(); } catch { /* ignore */ } },
};
