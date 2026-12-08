import { saveAndPublish, windAlarm, type MatchAccess } from './matchAccess'

export class RunOutClock {
  constructor(private readonly access: MatchAccess) {}

  async execute(code: string): Promise<void> {
    const match = await this.access.matches.find(code)
    if (match === undefined) return
    if (match.runOutClock(this.access.clock.now())) await saveAndPublish(this.access, match)
    else windAlarm(this.access.alarm, match)
  }
}
