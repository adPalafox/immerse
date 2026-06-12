const HOLD_MS = 9000
const FADE_MS = 2500

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

export class LivingCycle {
  private index = 0
  private phase: 'hold' | 'fade' = 'hold'
  private phaseStart = 0
  private blend = 0
  private frames: HTMLImageElement[]
  private enabled: boolean

  constructor(frames: HTMLImageElement[], enabled: boolean) {
    this.frames = frames
    this.enabled = enabled
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) {
      this.blend = 0
      this.phase = 'hold'
    }
  }

  setFrames(frames: HTMLImageElement[]) {
    this.frames = frames
    this.index = 0
    this.blend = 0
    this.phase = 'hold'
    this.phaseStart = performance.now()
  }

  getCurrentIndex() {
    return this.index
  }

  update(now: number): { imageA: HTMLImageElement | null; imageB: HTMLImageElement | null; blend: number } {
    if (this.frames.length < 2) {
      const img = this.frames[0] ?? null
      return { imageA: img, imageB: img, blend: 0 }
    }

    if (!this.enabled) {
      const img = this.frames[this.index] ?? this.frames[0]
      return { imageA: img, imageB: img, blend: 0 }
    }

    if (this.phaseStart === 0) this.phaseStart = now

    const elapsed = now - this.phaseStart
    const nextIndex = (this.index + 1) % this.frames.length
    const current = this.frames[this.index]
    const next = this.frames[nextIndex]

    if (this.phase === 'hold') {
      this.blend = 0
      if (elapsed >= HOLD_MS) {
        this.phase = 'fade'
        this.phaseStart = now
      }
      return { imageA: current, imageB: next, blend: 0 }
    }

    const t = Math.min(1, elapsed / FADE_MS)
    this.blend = easeInOut(t)

    if (t >= 1) {
      this.index = nextIndex
      this.phase = 'hold'
      this.phaseStart = now
      this.blend = 0
      return { imageA: this.frames[this.index], imageB: this.frames[this.index], blend: 0 }
    }

    return { imageA: current, imageB: next, blend: this.blend }
  }

  reset() {
    this.index = 0
    this.blend = 0
    this.phase = 'hold'
    this.phaseStart = performance.now()
  }
}
