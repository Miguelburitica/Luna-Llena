import { chatPermissionsOf, type ChatPermissions } from '../domain/chatPermissionsOf'
import type { MatchRepository } from './ports'

export interface ChatAudienceDescription {
  readonly narratorId: string | null
  readonly members: ReadonlyMap<string, ChatPermissions>
}

export class DescribeChatAudience {
  constructor(private readonly matches: MatchRepository) {}

  async execute(code: string, now: number): Promise<ChatAudienceDescription | undefined> {
    const match = await this.matches.find(code)
    if (match === undefined) return undefined
    return {
      narratorId: match.narratorId,
      members: new Map(match.memberIds.map((memberId) => [memberId, chatPermissionsOf(match, memberId, now)]))
    }
  }
}
