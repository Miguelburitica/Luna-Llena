import type { MatchRepository, PhaseAlarm } from './ports'

export class DiscardMatch {
  constructor(
    private readonly matches: MatchRepository,
    private readonly alarm: PhaseAlarm
  ) {}

  execute(code: string): Promise<void> {
    this.alarm.clear(code)
    return this.matches.remove(code)
  }
}
