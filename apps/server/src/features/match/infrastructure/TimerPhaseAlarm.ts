import type { PhaseAlarm } from '../application/ports'

export class TimerPhaseAlarm implements PhaseAlarm {
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>()
  private ring: (code: string) => void = () => undefined

  constructor(private readonly now: () => number = Date.now) {}

  set(code: string, at: number): void {
    this.clear(code)
    const timer = setTimeout(() => {
      this.timers.delete(code)
      this.ring(code)
    }, Math.max(0, at - this.now()))
    this.timers.set(code, timer)
  }

  clear(code: string): void {
    const timer = this.timers.get(code)
    if (timer !== undefined) clearTimeout(timer)
    this.timers.delete(code)
  }

  listen(ring: (code: string) => void): void {
    this.ring = ring
  }

  stop(): void {
    for (const code of [...this.timers.keys()]) this.clear(code)
  }
}
