class NoirAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  ensureContext() {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', gainVal = 0.08, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playClick() { this.tone(420, 0.045, 'triangle', 0.05, 220); }
  playStamp() { this.tone(145, 0.12, 'sawtooth', 0.07, 68); }
  playCash() { this.tone(660, 0.06, 'sine', 0.06, 980); }
  playSuppressedShot() { this.tone(310, 0.09, 'triangle', 0.11, 75); }
  playGunshot() { this.tone(180, 0.22, 'sawtooth', 0.14, 42); }
  playRadio() { this.tone(1040, 0.05, 'square', 0.03, 1320); }
  playDeal() {
    this.tone(293.66, 0.18, 'sine', 0.06);
    setTimeout(() => this.tone(440, 0.28, 'sine', 0.06), 90);
  }
  playWarning() { this.tone(220, 0.24, 'sawtooth', 0.08, 165); }
}

export const audio = new NoirAudio();
