import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TimerPhaseAlarm } from './TimerPhaseAlarm'

describe('TimerPhaseAlarm', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('rings once per room at the latest time it was set to', () => {
    const rung: string[] = []
    const alarm = new TimerPhaseAlarm(() => 0)
    alarm.listen((code) => rung.push(code))
    alarm.set('LUNA42', 1000)
    alarm.set('LUNA42', 3000)
    alarm.set('NUBE77', 2000)
    vi.advanceTimersByTime(1500)
    expect(rung).toEqual([])
    vi.advanceTimersByTime(1000)
    expect(rung).toEqual(['NUBE77'])
    vi.advanceTimersByTime(1000)
    expect(rung).toEqual(['NUBE77', 'LUNA42'])
  })

  it('stays quiet once cleared or stopped', () => {
    const rung: string[] = []
    const alarm = new TimerPhaseAlarm(() => 0)
    alarm.listen((code) => rung.push(code))
    alarm.set('LUNA42', 1000)
    alarm.set('NUBE77', 1000)
    alarm.clear('LUNA42')
    alarm.stop()
    vi.advanceTimersByTime(5000)
    expect(rung).toEqual([])
  })
})
