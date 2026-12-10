// Web Audio 即時合成的原創音樂、音效與環境音（不使用任何外部音檔）
// 音樂、音效、英文語音三個音量可分別調整；NPC 說英文時自動降低音樂與環境音。
export class Sound {
  constructor() {
    this.ctx = null;
    this.vol = { music: 0.6, sfx: 0.8, voice: 1 };
    this.ducked = false;
    this.ambKind = null;
    this.musicStyle = 'town';
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
    this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.master);
    this.musicBus = this.ctx.createGain(); this.musicBus.connect(this.master);
    this.ambBus = this.ctx.createGain(); this.ambBus.connect(this.master);
    this.applyVolumes();
    this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.startEngine();
    this.startMusic();
    this.ambTimer = setInterval(() => this.ambTick(), 400);
    if (this.pendingAmb) this.setAmbience(this.pendingAmb);
  }
  setVolumes(v) { Object.assign(this.vol, v); this.applyVolumes(); }
  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const duck = this.ducked ? 0.25 : 1;
    this.musicBus.gain.setTargetAtTime(0.3 * this.vol.music * duck, t, 0.25);
    this.ambBus.gain.setTargetAtTime(0.9 * this.vol.sfx * (this.ducked ? 0.4 : 1), t, 0.25);
    this.sfxBus.gain.setTargetAtTime(this.vol.sfx, t, 0.05);
  }
  duck(on) { if (this.ducked === on) return; this.ducked = on; this.applyVolumes(); }

  tone(freq, dur, { type = 'sine', vol = 0.2, at = 0, slide = 0, bus } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, { freq = 1200, q = 1, vol = 0.2, at = 0, type = 'bandpass', sweep = 0, bus } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(freq * sweep, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || this.sfxBus);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  // ---- 音效 ----
  pageFlip() { this.noise(0.5, { freq: 2500, q: 0.6, vol: 0.25, sweep: 0.3 }); this.noise(0.25, { freq: 900, q: 0.8, vol: 0.15, at: 0.25 }); }
  pop() { this.tone(380, 0.18, { type: 'triangle', vol: 0.14, slide: 2.2 }); this.noise(0.08, { freq: 3000, vol: 0.05 }); }
  paper() { this.noise(0.18, { freq: 3800, q: 1.2, vol: 0.08, sweep: 0.6 }); }
  click() { this.tone(660, 0.07, { type: 'triangle', vol: 0.1 }); }
  good() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', vol: 0.13, at: i * 0.08 })); }
  gentle() { this.tone(440, 0.2, { type: 'sine', vol: 0.09 }); this.tone(392, 0.28, { type: 'sine', vol: 0.08, at: 0.14 }); }
  success() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.12, at: i * 0.1 })); }
  stamp() { this.tone(90, 0.25, { type: 'sine', vol: 0.45, slide: 0.5 }); this.noise(0.12, { freq: 400, q: 0.5, vol: 0.28, type: 'lowpass' }); }
  coin() { this.tone(1318, 0.09, { type: 'square', vol: 0.04 }); this.tone(1760, 0.2, { type: 'square', vol: 0.04, at: 0.08 }); }
  register() { this.coin(); this.noise(0.15, { freq: 2000, vol: 0.08, at: 0.2 }); this.tone(2093, 0.4, { vol: 0.06, at: 0.25 }); }
  horn() { this.tone(440, 0.22, { type: 'square', vol: 0.04 }); this.tone(554, 0.22, { type: 'square', vol: 0.04 }); }
  door() { this.tone(1568, 0.5, { vol: 0.07 }); this.tone(1175, 0.6, { vol: 0.06, at: 0.15 }); }
  whoosh() { this.noise(0.8, { freq: 400, q: 0.7, vol: 0.15, sweep: 4 }); }
  bell() { [1318, 1568].forEach((f, i) => this.tone(f, 0.8, { vol: 0.08, at: i * 0.12 })); }
  steam() { this.noise(1.6, { freq: 5000, q: 0.4, vol: 0.12, type: 'highpass' }); }
  pour() { this.noise(1.2, { freq: 700, q: 3, vol: 0.12, sweep: 1.6 }); }
  chop() { [0, 0.22, 0.44].forEach((a) => this.noise(0.06, { freq: 1800, q: 1, vol: 0.2, at: a })); }
  sizzle() { this.noise(1.4, { freq: 6000, q: 0.5, vol: 0.08, type: 'highpass' }); }
  type() { for (let i = 0; i < 6; i++) this.noise(0.03, { freq: 3500, q: 2, vol: 0.06, at: i * 0.09 + Math.random() * 0.03 }); }
  brush() { for (let i = 0; i < 6; i++) this.noise(0.12, { freq: 5000, q: 1, vol: 0.05, at: i * 0.14 }); }
  curtain() { this.noise(0.7, { freq: 1500, q: 0.4, vol: 0.12, sweep: 1.8 }); }
  train() { [0, 0.45, 0.9, 1.35].forEach((a) => { this.noise(0.12, { freq: 300, vol: 0.12, at: a, type: 'lowpass' }); this.noise(0.12, { freq: 300, vol: 0.1, at: a + 0.18, type: 'lowpass' }); }); }
  chime() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.6, { vol: 0.06, at: i * 0.15 })); }

  // 引擎聲
  startEngine() {
    if (!this.ctx || this.engine) return;
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
    const g = c.createGain(); g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(this.sfxBus);
    o.start();
    this.engine = { o, g };
  }
  setEngine(speed) {
    if (!this.engine) return;
    const t = this.ctx.currentTime;
    const s = Math.min(1, Math.abs(speed) / 14);
    this.engine.o.frequency.setTargetAtTime(48 + s * 40, t, 0.1);
    this.engine.g.gain.setTargetAtTime(s > 0.02 ? 0.02 + s * 0.035 : 0, t, 0.15);
  }

  // ---- 環境音：依場景切換 ----
  setAmbience(kind) {
    if (!this.ctx) { this.pendingAmb = kind; return; }
    if (this.ambKind === kind) return;
    this.ambKind = kind;
    if (this.ambLoop) { const g = this.ambLoop; g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4); setTimeout(() => g.disconnect(), 2000); this.ambLoop = null; }
    const loops = { rain: [900, 0.06, 'lowpass'], cafe: [500, 0.012, 'bandpass'], market: [700, 0.01, 'bandpass'], office: [300, 0.008, 'lowpass'], restaurant: [600, 0.012, 'bandpass'], town: [380, 0.006, 'lowpass'], park: [420, 0.005, 'lowpass'], home: [300, 0.003, 'lowpass'], library: [260, 0.003, 'lowpass'], station: [180, 0.02, 'lowpass'], airport: [450, 0.012, 'bandpass'], hotel: [500, 0.006, 'bandpass'], bakery: [520, 0.009, 'bandpass'] };
    const spec = this.raining && kind === 'town' ? loops.rain : loops[kind];
    if (!spec) return;
    const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = spec[2]; f.frequency.value = spec[0]; f.Q.value = 0.6;
    const g = c.createGain(); g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.ambBus);
    s.start();
    g.gain.setTargetAtTime(spec[1], c.currentTime, 0.8);
    this.ambLoop = g;
  }
  setRain(on) { if (this.raining === on) return; this.raining = on; const k = this.ambKind; this.ambKind = null; if (k) this.setAmbience(k); }
  ambTick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const r = Math.random(), b = this.ambBus;
    switch (this.ambKind) {
      case 'town': case 'home': case 'park':
        if (!this.raining && r < 0.12) { const base = 2400 + Math.random() * 1400; for (let i = 0; i < 3; i++) this.tone(base, 0.08, { vol: 0.025, at: i * 0.11, slide: 1.3, bus: b }); }
        if (this.ambKind === 'home' && r > 0.5) this.tone(1800, 0.03, { type: 'square', vol: 0.006, bus: b }); // 時鐘滴答
        if (this.raining && r < 0.02) this.noise(2.5, { freq: 120, q: 0.5, vol: 0.12, type: 'lowpass', bus: b }); // 遠方雷聲
        if (this.ambKind === 'park' && r > 0.97) { this.tone(520, 0.09, { type: 'square', vol: 0.012, slide: 0.8, bus: b }); this.tone(480, 0.09, { type: 'square', vol: 0.012, slide: 0.8, at: 0.14, bus: b }); } // 鴨子
        break;
      case 'library':
        if (r < 0.05) this.noise(0.35, { freq: 3500, q: 0.8, vol: 0.03, sweep: 0.4, bus: b }); // 翻書
        if (r > 0.5) this.tone(1800, 0.03, { type: 'square', vol: 0.004, bus: b });
        break;
      case 'station':
        if (r < 0.03) [784, 659, 523].forEach((f, i) => this.tone(f, 0.5, { vol: 0.03, at: i * 0.45, bus: b })); // 廣播提示音
        if (r > 0.97) this.noise(3.0, { freq: 90, q: 0.7, vol: 0.12, type: 'lowpass', bus: b }); // 列車
        break;
      case 'airport':
        if (r < 0.025) [659, 880, 784].forEach((f, i) => this.tone(f, 0.6, { vol: 0.03, at: i * 0.5, bus: b }));
        if (r > 0.985) this.noise(4.0, { freq: 140, q: 0.5, vol: 0.08, type: 'lowpass', sweep: 0.6, bus: b }); // 遠方飛機
        break;
      case 'hotel':
        if (r < 0.03) this.tone(2350, 0.6, { vol: 0.02, bus: b }); // 電梯
        break;
      case 'bakery':
        if (r < 0.06) this.tone(2800 + Math.random() * 600, 0.1, { vol: 0.012, bus: b });
        break;
      case 'cafe':
        if (r < 0.1) this.tone(2600 + Math.random() * 900, 0.12, { vol: 0.02, bus: b }); // 杯盤
        if (r > 0.985) this.noise(1.4, { freq: 5000, q: 0.4, vol: 0.05, type: 'highpass', bus: b }); // 蒸氣
        break;
      case 'market':
        if (r < 0.05) { this.tone(2093, 0.15, { vol: 0.02, bus: b }); } // 收銀機
        if (r > 0.95) this.noise(0.5, { freq: 250, q: 1, vol: 0.04, bus: b }); // 推車
        break;
      case 'office':
        if (r < 0.3) for (let i = 0; i < 4; i++) this.noise(0.025, { freq: 3200, q: 2, vol: 0.018, at: i * 0.08 + Math.random() * 0.04, bus: b });
        break;
      case 'restaurant':
        if (r < 0.08) this.tone(3000 + Math.random() * 800, 0.1, { vol: 0.015, bus: b });
        if (r > 0.97) this.noise(1.2, { freq: 6000, q: 0.5, vol: 0.025, type: 'highpass', bus: b });
        break;
    }
  }

  // ---- 背景音樂：溫暖輕快的原創小曲，可依場景切換風格 ----
  setMusicStyle(style) { this.musicStyle = style; }
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const styles = {
      town: { bpm: 96, root: 60, chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], mel: [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 5, 7, 5, 4, 2, 4, 5, 4, 2, 1, 2, 0, -1, 0, 2, 3, 4, 2, 1, 0, 0] },
      inside: { bpm: 84, root: 62, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], mel: [4, -1, 3, -1, 2, 4, 5, -1, 4, 3, 2, -1, 1, 2, 0, -1] },
      night: { bpm: 70, root: 57, chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], mel: [2, -1, 1, -1, 0, 2, -1, -1, 4, -1, 3, 2, 1, -1, -1, -1] },
      office: { bpm: 100, root: 60, chords: [[0, 4, 7], [2, 5, 9], [-3, 0, 4], [-5, -1, 2]], mel: [0, -1, 2, 4, -1, 4, 5, -1, 4, 2, -1, 0, 1, -1, 2, -1] },
    };
    const scale = [0, 2, 4, 7, 9, 12, 14, 16];
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    let step = 0;
    const schedule = () => {
      if (!this.ctx) return;
      const S = styles[this.musicStyle] || styles.town;
      const beat = 60 / S.bpm;
      const now = this.ctx.currentTime;
      if (this.nextT === undefined || this.nextT < now) this.nextT = now + 0.1;
      while (this.nextT < now + 0.6) {
        const t = this.nextT - now;
        const bar = Math.floor(step / 8) % 4;
        const ch = S.chords[bar];
        if (step % 8 === 0) ch.forEach((n) => this.tone(midi(S.root - 12 + n), beat * 3.8, { type: 'sine', vol: 0.045, at: t, bus: this.musicBus }));
        if (step % 4 === 2) this.tone(midi(S.root - 24 + ch[0]), beat * 0.9, { type: 'triangle', vol: 0.07, at: t, bus: this.musicBus });
        const m = S.mel[step % S.mel.length];
        if (m >= 0 && (step % 2 === 0 || Math.random() > 0.6)) {
          this.tone(midi(S.root + 12 + scale[Math.max(0, Math.min(7, m))]), beat * 0.5, { type: 'triangle', vol: 0.055, at: t, bus: this.musicBus });
        }
        step++;
        this.nextT += beat / 2;
      }
    };
    this.musicTimer = setInterval(schedule, 150);
  }
}
