/**
 * CryoAudio — Lightweight Web Audio API synthesizer for sci-fi cryogenic SFX.
 * Zero external assets required; gracefully handles autoplay policies.
 */
class CryoAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.15, gain = 0.12, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPulse() {
    this.playTone({ freq: 240, endFreq: 760, type: 'triangle', duration: 0.22, gain: 0.14 });
    this.playTone({ freq: 520, endFreq: 180, type: 'sine', duration: 0.25, gain: 0.08, delay: 0.04 });
  }

  playPlunger() {
    this.playTone({ freq: 330, endFreq: 660, type: 'square', duration: 0.12, gain: 0.08 });
    this.playTone({ freq: 660, endFreq: 990, type: 'sine', duration: 0.18, gain: 0.11, delay: 0.06 });
  }

  playFrostCrack() {
    this.playTone({ freq: 920, endFreq: 180, type: 'sawtooth', duration: 0.24, gain: 0.13 });
    this.playTone({ freq: 420, endFreq: 95, type: 'triangle', duration: 0.28, gain: 0.12, delay: 0.03 });
  }

  playHullHit() {
    this.playTone({ freq: 180, endFreq: 55, type: 'sawtooth', duration: 0.28, gain: 0.16 });
    this.playTone({ freq: 120, endFreq: 48, type: 'square', duration: 0.22, gain: 0.09, delay: 0.04 });
  }

  playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone({
        freq: n,
        endFreq: n * 1.01,
        type: 'triangle',
        duration: 0.26,
        gain: 0.11,
        delay: idx * 0.075
      });
    });
  }

  playGameOver() {
    const notes = [310, 245, 190, 130];
    notes.forEach((n, idx) => {
      this.playTone({
        freq: n,
        endFreq: n * 0.85,
        type: 'sawtooth',
        duration: 0.26,
        gain: 0.1,
        delay: idx * 0.1
      });
    });
  }

  playClick() {
    this.playTone({ freq: 620, endFreq: 820, type: 'sine', duration: 0.06, gain: 0.06 });
  }
}

window.cryoAudio = new CryoAudio();
