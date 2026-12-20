// 8-bit Retro RPG Web Audio API Synthesizer (Square / Triangle / Noise)

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  private playNoise(duration: number, volume = 0.07, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.01);
  }

  /** カーソル移動音 (ピッ) */
  public playCursor() {
    this.playTone(880, 0.045, 'square', 0.05);
  }

  /** コマンド決定音 (ピポッ) */
  public playConfirm() {
    this.playTone(660, 0.055, 'square', 0.06, 0);
    this.playTone(990, 0.075, 'square', 0.06, 0.05);
  }

  /** キャンセル / 戻る音 */
  public playCancel() {
    this.playTone(440, 0.06, 'square', 0.05, 0, 280);
  }

  /** 通常攻撃（斬撃＋ヒット） */
  public playAttack() {
    this.playNoise(0.09, 0.09, 0);
    this.playTone(620, 0.09, 'square', 0.08, 0.02, 180);
    this.playTone(320, 0.12, 'triangle', 0.11, 0.09, 95);
  }

  /** かいしんのいちげき！（3連続コンボ以上） */
  public playCritical() {
    // 閃光アルペジオ＋重厚な打撃
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.065, 'square', 0.08, idx * 0.032);
    });
    this.playNoise(0.16, 0.12, 0.14);
    this.playTone(440, 0.18, 'square', 0.1, 0.15, 110);
    this.playTone(220, 0.22, 'triangle', 0.14, 0.16, 65);
  }

  /** 不正解・ダメージ音（ドスン＋警告） */
  public playDamage() {
    this.playTone(190, 0.11, 'sawtooth', 0.09, 0, 95);
    this.playTone(140, 0.16, 'square', 0.08, 0.09, 65);
    this.playNoise(0.12, 0.08, 0.04);
  }

  /** モンスター撃破音 */
  public playDefeat() {
    this.playTone(587.33, 0.07, 'square', 0.07, 0);
    this.playTone(783.99, 0.07, 'square', 0.07, 0.07);
    this.playTone(987.77, 0.08, 'square', 0.07, 0.14);
    this.playTone(1174.66, 0.18, 'square', 0.08, 0.22);
  }

  /** ダンジョンクリア勝利ジングル */
  public playVictory() {
    const melody: Array<[number, number, number]> = [
      [523.25, 0.11, 0.0],   // C5
      [659.25, 0.11, 0.12],  // E5
      [783.99, 0.11, 0.24],  // G5
      [1046.5, 0.22, 0.36],  // C6
      [880.0, 0.12, 0.60],   // A5
      [987.77, 0.12, 0.73],  // B5
      [1046.5, 0.38, 0.86],  // C6
    ];
    melody.forEach(([f, d, t]) => {
      this.playTone(f, d, 'square', 0.075, t);
      this.playTone(f / 2, d, 'triangle', 0.09, t);
    });
  }

  /** レベルアップのファンファーレ（ドラクエ風8bit和音） */
  public playLevelUp() {
    const fanfare: Array<[number, number, number]> = [
      [523.25, 0.09, 0.0],   // C5
      [523.25, 0.09, 0.11],  // C5
      [523.25, 0.09, 0.22],  // C5
      [523.25, 0.22, 0.33],  // C5
      [415.3, 0.22, 0.56],   // Ab4
      [466.16, 0.22, 0.79],  // Bb4
      [523.25, 0.14, 1.02],  // C5
      [466.16, 0.10, 1.18],  // Bb4
      [523.25, 0.48, 1.30],  // C5!!
    ];
    fanfare.forEach(([f, d, t]) => {
      this.playTone(f, d, 'square', 0.085, t);
      this.playTone(f * 0.5, d, 'triangle', 0.11, t);
    });
  }

  /** 回復 / ヒントを開く音 */
  public playHeal() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.09, 'triangle', 0.09, i * 0.06);
    });
  }
}

export const soundEngine = new RetroSoundEngine();
