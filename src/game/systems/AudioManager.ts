class AudioManager {
  private ctx: AudioContext | null = null
  private _muted = false
  private masterGain: GainNode | null = null
  private bgmGain: GainNode | null = null
  private bgmOsc: OscillatorNode | null = null
  private bgmPlaying = false
  private bgmTimer: ReturnType<typeof setTimeout> | null = null

  get muted(): boolean {
    return this._muted
  }

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext()
        this.masterGain = this.ctx.createGain()
        this.masterGain.gain.value = 0.3
        this.masterGain.connect(this.ctx.destination)
        this.bgmGain = this.ctx.createGain()
        this.bgmGain.gain.value = 0.08
        this.bgmGain.connect(this.masterGain)
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    return this.ctx
  }

  toggleMute(): boolean {
    this._muted = !this._muted
    if (this.masterGain) {
      this.masterGain.gain.value = this._muted ? 0 : 0.3
    }
    return this._muted
  }

  setMuted(m: boolean): void {
    this._muted = m
    if (this.masterGain) {
      this.masterGain.gain.value = m ? 0 : 0.3
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.15,
    slide = 0
  ): void {
    const ctx = this.ensureContext()
    if (!ctx || this._muted) return
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    if (slide) {
      osc.frequency.linearRampToValueAtTime(freq + slide, ctx.currentTime + duration)
    }
    env.gain.setValueAtTime(volume, ctx.currentTime)
    env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(env)
    env.connect(this.masterGain!)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  }

  private playNoise(duration: number, volume = 0.08, highpass = 500): void {
    const ctx = this.ensureContext()
    if (!ctx || this._muted) return
    const bufferSize = ctx.sampleRate * duration
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = highpass
    const env = ctx.createGain()
    env.gain.setValueAtTime(volume, ctx.currentTime)
    env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    src.connect(hp)
    hp.connect(env)
    env.connect(this.masterGain!)
    src.start(ctx.currentTime)
    src.stop(ctx.currentTime + duration)
  }

  playCardAttack(): void {
    this.playNoise(0.12, 0.1, 800)
    this.playTone(600, 0.08, 'square', 0.12, -200)
  }

  playCardDefend(): void {
    this.playTone(120, 0.15, 'triangle', 0.15)
    this.playTone(180, 0.1, 'sine', 0.08)
  }

  playCardHeal(): void {
    this.playTone(523, 0.12, 'sine', 0.1)
    setTimeout(() => this.playTone(659, 0.12, 'sine', 0.1), 80)
    setTimeout(() => this.playTone(784, 0.18, 'sine', 0.1), 160)
  }

  playCardDraw(): void {
    this.playNoise(0.2, 0.06, 1500)
    this.playTone(400, 0.15, 'sine', 0.06, 600)
  }

  playMonsterHit(): void {
    this.playNoise(0.2, 0.12, 100)
    this.playTone(80, 0.2, 'sawtooth', 0.12)
    this.playTone(55, 0.25, 'square', 0.08)
  }

  playMonsterAttack(): void {
    this.playTone(100, 0.25, 'sawtooth', 0.12, 50)
    this.playTone(150, 0.15, 'square', 0.08, 100)
    this.playNoise(0.15, 0.08, 200)
  }

  playVictory(): void {
    const notes = [523, 659, 784, 1047]
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.3, 'square', 0.1), i * 120)
    })
  }

  playDefeat(): void {
    const notes = [400, 350, 300, 200]
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.35, 'triangle', 0.1), i * 150)
    })
  }

  playClick(): void {
    this.playTone(800, 0.04, 'square', 0.06)
  }

  playNodeSelect(): void {
    this.playTone(500, 0.06, 'sine', 0.08)
    setTimeout(() => this.playTone(700, 0.08, 'sine', 0.06), 50)
  }

  playBuy(): void {
    this.playTone(988, 0.1, 'sine', 0.08)
    setTimeout(() => this.playTone(1319, 0.15, 'sine', 0.1), 100)
  }

  playCombatStart(): void {
    this.playTone(330, 0.1, 'square', 0.08)
    setTimeout(() => this.playTone(440, 0.1, 'square', 0.08), 80)
    setTimeout(() => this.playTone(550, 0.2, 'square', 0.1), 160)
  }

  startBGM(): void {
    const ctx = this.ensureContext()
    if (!ctx || this.bgmPlaying) return
    this.bgmPlaying = true
    this.scheduleBGM()
  }

  stopBGM(): void {
    this.bgmPlaying = false
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer)
      this.bgmTimer = null
    }
  }

  private scheduleBGM(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.bgmGain) return

    const now = ctx.currentTime
    const beat = 0.35
    const progression = [
      { bass: 130.81, chord: [261.63, 329.63, 392.00] },
      { bass: 146.83, chord: [293.66, 369.99, 440.00] },
      { bass: 164.81, chord: [329.63, 415.30, 493.88] },
      { bass: 174.61, chord: [349.23, 440.00, 523.25] },
      { bass: 196.00, chord: [392.00, 493.88, 587.33] },
      { bass: 174.61, chord: [349.23, 440.00, 523.25] },
      { bass: 164.81, chord: [329.63, 415.30, 493.88] },
      { bass: 146.83, chord: [293.66, 369.99, 440.00] },
    ]

    const loopDuration = progression.length * beat * 4

    for (let bar = 0; bar < 4; bar++) {
      const barStart = now + bar * progression.length * beat

      progression.forEach((step, i) => {
        const t = barStart + i * beat

        const bass = ctx.createOscillator()
        const bassEnv = ctx.createGain()
        bass.type = 'triangle'
        bass.frequency.value = step.bass
        bassEnv.gain.setValueAtTime(0, t)
        bassEnv.gain.linearRampToValueAtTime(0.07, t + 0.02)
        bassEnv.gain.setValueAtTime(0.07, t + beat * 0.6)
        bassEnv.gain.linearRampToValueAtTime(0.001, t + beat * 0.9)
        bass.connect(bassEnv)
        bassEnv.connect(this.bgmGain!)
        bass.start(t)
        bass.stop(t + beat)

        step.chord.forEach((freq) => {
          const pad = ctx.createOscillator()
          const padEnv = ctx.createGain()
          pad.type = 'sine'
          pad.frequency.value = freq
          padEnv.gain.setValueAtTime(0, t)
          padEnv.gain.linearRampToValueAtTime(0.025, t + 0.05)
          padEnv.gain.setValueAtTime(0.025, t + beat * 3.2)
          padEnv.gain.linearRampToValueAtTime(0.001, t + beat * 3.8)
          pad.connect(padEnv)
          padEnv.connect(this.bgmGain!)
          pad.start(t)
          pad.stop(t + beat * 4)
        })
      })

      if (bar % 2 === 0) {
        for (let hi = 0; hi < 4; hi++) {
          const ht = barStart + hi * beat * 2 + beat
          const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
          const d = buf.getChannelData(0)
          for (let j = 0; j < d.length; j++) d[j] = Math.random() * 2 - 1
          const src = ctx.createBufferSource()
          src.buffer = buf
          const hp = ctx.createBiquadFilter()
          hp.type = 'highpass'
          hp.frequency.value = 7000
          const env = ctx.createGain()
          env.gain.setValueAtTime(0.04, ht)
          env.gain.exponentialRampToValueAtTime(0.001, ht + 0.04)
          src.connect(hp)
          hp.connect(env)
          env.connect(this.bgmGain!)
          src.start(ht)
          src.stop(ht + 0.05)
        }
      }
    }

    if (this.bgmPlaying) {
      this.bgmTimer = setTimeout(() => this.scheduleBGM(), loopDuration * 1000 - 100)
    }
  }
}

export const audioManager = new AudioManager()
