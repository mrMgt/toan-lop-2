/**
 * audio.js — Bộ tạo hiệu ứng âm thanh Web Audio API (hoạt động hoàn toàn offline)
 * Lấy cảm hứng từ ndrada/math-for-kids & schurick1502/Math4Kids
 */
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    _ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
      const ctx = this._ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    playClick() {
      this._playTone(540, 0.06, 'triangle', 0.08);
    }

    playCorrect(combo = 1) {
      const boost = Math.min(combo - 1, 4) * 35;
      this._playTone(523.25 + boost, 0.11, 'sine', 0.14, 0);
      this._playTone(659.25 + boost, 0.12, 'sine', 0.15, 0.08);
      this._playTone(783.99 + boost, 0.18, 'triangle', 0.16, 0.16);
    }

    playWrong() {
      // Âm thanh nhẹ nhàng, khích lệ chứ không gây giật mình cho bé
      this._playTone(310, 0.14, 'triangle', 0.11, 0);
      this._playTone(245, 0.2, 'triangle', 0.11, 0.11);
    }

    playAttack() {
      this._playTone(420, 0.07, 'square', 0.08, 0);
      this._playTone(680, 0.11, 'sawtooth', 0.08, 0.05);
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._playTone(n, 0.22, 'triangle', 0.15, idx * 0.1);
      });
    }

    playBadge() {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((n, idx) => {
        this._playTone(n, 0.18, 'sine', 0.14, idx * 0.09);
      });
    }

    playTick() {
      this._playTone(880, 0.04, 'sine', 0.05);
    }
  }

  global.SoundFX = new SoundEngine();
})(window);
