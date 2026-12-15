/**
 * Procedural Web Audio API synthesizer for ÆRITH: AFFINITY.
 * 100% safe to import and invoke in Node 22 or browsers without Web Audio support.
 */

class AerithAudioEngine {
  constructor() {
    this.muted = false;
    this._ctx = null;
    this._masterGain = null;
    this._noiseBuffer = null;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this._masterGain && this._ctx) {
      try {
        this._masterGain.gain.setValueAtTime(
          this.muted ? 0 : 0.24,
          this._ctx.currentTime
        );
      } catch {
        // Ignore Web Audio state errors
      }
    }
    return this.muted;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this._ctx) {
        this._ctx = new AudioCtx();
        this._masterGain = this._ctx.createGain();
        this._masterGain.gain.setValueAtTime(0.24, this._ctx.currentTime);
        this._masterGain.connect(this._ctx.destination);
      }
      if (this._ctx.state === 'suspended') {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    } catch {
      return null;
    }
  }

  _getNoiseBuffer(ctx) {
    if (this._noiseBuffer && this._noiseBuffer.sampleRate === ctx.sampleRate) {
      return this._noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buffer;
    return buffer;
  }

  _tone(ctx, {
    type = 'sine',
    startFreq = 440,
    endFreq = startFreq,
    startTime = ctx.currentTime,
    duration = 0.12,
    attack = 0.008,
    gain = 0.25,
    filterFreq = null,
    filterType = 'lowpass'
  }) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        startTime + duration
      );
    }

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gain, startTime + Math.min(attack, duration * 0.4));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    if (filterFreq) {
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, startTime);
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(this._masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  _noise(ctx, {
    startTime = ctx.currentTime,
    duration = 0.1,
    gain = 0.18,
    filterFreq = 1200,
    filterType = 'bandpass',
    q = 1.2
  }) {
    const src = ctx.createBufferSource();
    src.buffer = this._getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gain, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this._masterGain);

    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  playClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      this._tone(ctx, {
        type: 'triangle',
        startFreq: 680,
        endFreq: 360,
        startTime: now,
        duration: 0.045,
        attack: 0.003,
        gain: 0.16
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playStamp() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      this._tone(ctx, {
        type: 'sine',
        startFreq: 145,
        endFreq: 48,
        startTime: now,
        duration: 0.15,
        attack: 0.004,
        gain: 0.35
      });
      this._noise(ctx, {
        startTime: now,
        duration: 0.07,
        gain: 0.18,
        filterFreq: 850,
        filterType: 'bandpass',
        q: 1.5
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playStrike() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      this._tone(ctx, {
        type: 'sawtooth',
        startFreq: 260,
        endFreq: 58,
        startTime: now,
        duration: 0.12,
        attack: 0.004,
        gain: 0.24,
        filterFreq: 900
      });
      this._noise(ctx, {
        startTime: now,
        duration: 0.09,
        gain: 0.26,
        filterFreq: 1900,
        filterType: 'bandpass',
        q: 0.9
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playCast(realmId = 'source') {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      switch (realmId) {
        case 'white_hot_room':
          // Crystalline psionic harmonic shimmer
          this._tone(ctx, { type: 'sine', startFreq: 880, endFreq: 1174, startTime: now, duration: 0.24, gain: 0.16 });
          this._tone(ctx, { type: 'sine', startFreq: 1320, endFreq: 1760, startTime: now + 0.03, duration: 0.22, gain: 0.11 });
          break;
        case 'chaotic_door':
          // Unstable tritone crackle sweep
          this._tone(ctx, { type: 'sawtooth', startFreq: 215, endFreq: 340, startTime: now, duration: 0.18, gain: 0.18, filterFreq: 1300 });
          this._tone(ctx, { type: 'square', startFreq: 304, endFreq: 170, startTime: now + 0.02, duration: 0.19, gain: 0.1, filterFreq: 1100 });
          this._noise(ctx, { startTime: now, duration: 0.14, gain: 0.15, filterFreq: 2200 });
          break;
        case 'golden_plains':
          // Brass-gold law chime (clean fifth)
          this._tone(ctx, { type: 'triangle', startFreq: 392, endFreq: 392, startTime: now, duration: 0.28, gain: 0.2 });
          this._tone(ctx, { type: 'sine', startFreq: 587.33, endFreq: 587.33, startTime: now + 0.02, duration: 0.28, gain: 0.15 });
          break;
        case 'silver_core':
          // Bright radiant triad
          this._tone(ctx, { type: 'sine', startFreq: 523.25, endFreq: 523.25, startTime: now, duration: 0.26, gain: 0.16 });
          this._tone(ctx, { type: 'triangle', startFreq: 659.25, endFreq: 659.25, startTime: now + 0.03, duration: 0.25, gain: 0.13 });
          this._tone(ctx, { type: 'sine', startFreq: 783.99, endFreq: 783.99, startTime: now + 0.06, duration: 0.24, gain: 0.1 });
          break;
        case 'abyss':
          // Scorching hellfire growl + ember burst
          this._tone(ctx, { type: 'sawtooth', startFreq: 125, endFreq: 62, startTime: now, duration: 0.28, gain: 0.24, filterFreq: 520 });
          this._noise(ctx, { startTime: now, duration: 0.22, gain: 0.22, filterFreq: 720, filterType: 'lowpass' });
          break;
        case 'overvoid':
          // Dead-air hollow phase drop
          this._tone(ctx, { type: 'sine', startFreq: 230, endFreq: 48, startTime: now, duration: 0.32, gain: 0.26 });
          this._noise(ctx, { startTime: now + 0.02, duration: 0.18, gain: 0.12, filterFreq: 420, filterType: 'bandpass', q: 3.2 });
          break;
        case 'source':
        default:
          // Oceanus arcane current swell
          this._tone(ctx, { type: 'sine', startFreq: 330, endFreq: 495, startTime: now, duration: 0.2, gain: 0.18 });
          this._tone(ctx, { type: 'triangle', startFreq: 440, endFreq: 660, startTime: now + 0.05, duration: 0.22, gain: 0.14 });
          break;
      }
    } catch {
      // Ignore synthesis failure
    }
  }

  playSovereign() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Grounding sub-boom
      this._tone(ctx, {
        type: 'sine',
        startFreq: 84,
        endFreq: 46,
        startTime: now,
        duration: 0.55,
        attack: 0.02,
        gain: 0.34
      });
      // Rising Sovereign brass fifth chord
      const notes = [196.0, 293.66, 392.0, 587.33];
      notes.forEach((freq, i) => {
        this._tone(ctx, {
          type: i < 2 ? 'sawtooth' : 'triangle',
          startFreq: freq * 0.98,
          endFreq: freq,
          startTime: now + i * 0.055,
          duration: 0.55,
          attack: 0.04,
          gain: 0.12,
          filterFreq: 1400
        });
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playDomainOpen() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Deep boundary anchor sub-drop
      this._tone(ctx, {
        type: 'sine',
        startFreq: 68,
        endFreq: 36,
        startTime: now,
        duration: 1.05,
        attack: 0.05,
        gain: 0.38
      });
      // Pressure-shift air sweep
      this._noise(ctx, {
        startTime: now,
        duration: 0.55,
        gain: 0.18,
        filterFreq: 560,
        filterType: 'lowpass'
      });
      // Towering Domain harmonic wall
      const chord = [110, 164.81, 220, 329.63, 440];
      chord.forEach((freq, i) => {
        this._tone(ctx, {
          type: i < 2 ? 'sawtooth' : 'triangle',
          startFreq: freq,
          endFreq: freq * 1.01,
          startTime: now + 0.06 + i * 0.05,
          duration: 0.95,
          attack: 0.12,
          gain: 0.1,
          filterFreq: 1200
        });
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playClash() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Opposing-realm beating dissonance + heavy shockwave
      this._tone(ctx, { type: 'sawtooth', startFreq: 311.13, endFreq: 260, startTime: now, duration: 0.34, gain: 0.18, filterFreq: 1600 });
      this._tone(ctx, { type: 'sawtooth', startFreq: 329.63, endFreq: 277, startTime: now, duration: 0.34, gain: 0.18, filterFreq: 1600 });
      this._tone(ctx, { type: 'sine', startFreq: 130, endFreq: 38, startTime: now, duration: 0.36, gain: 0.34 });
      this._noise(ctx, { startTime: now, duration: 0.28, gain: 0.3, filterFreq: 1450, filterType: 'bandpass', q: 0.8 });
    } catch {
      // Ignore synthesis failure
    }
  }

  playDebtWarning() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Double vitality-drain alarm pulse
      [0, 0.18].forEach((offset) => {
        this._tone(ctx, {
          type: 'sawtooth',
          startFreq: 311.13,
          endFreq: 277.18,
          startTime: now + offset,
          duration: 0.14,
          attack: 0.008,
          gain: 0.2,
          filterFreq: 920
        });
        this._tone(ctx, {
          type: 'sine',
          startFreq: 92,
          endFreq: 68,
          startTime: now + offset,
          duration: 0.14,
          gain: 0.22
        });
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playVictory() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const arpeggio = [293.66, 369.99, 440.0, 587.33];
      arpeggio.forEach((freq, i) => {
        this._tone(ctx, {
          type: 'triangle',
          startFreq: freq,
          endFreq: freq,
          startTime: now + i * 0.095,
          duration: i === arpeggio.length - 1 ? 0.6 : 0.28,
          attack: 0.015,
          gain: 0.2
        });
      });
    } catch {
      // Ignore synthesis failure
    }
  }

  playDefeat() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const descent = [196.0, 174.61, 146.83, 110.0];
      descent.forEach((freq, i) => {
        this._tone(ctx, {
          type: 'triangle',
          startFreq: freq,
          endFreq: freq * 0.96,
          startTime: now + i * 0.14,
          duration: i === descent.length - 1 ? 0.65 : 0.28,
          attack: 0.02,
          gain: 0.2,
          filterFreq: 750
        });
      });
    } catch {
      // Ignore synthesis failure
    }
  }
}

export const audio = new AerithAudioEngine();
