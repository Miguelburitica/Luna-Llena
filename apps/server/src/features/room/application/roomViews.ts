import { ROOM_LIMITS, type MemberView, type RoomSession, type RoomSnapshot, type RoomSummary } from '@luna/contracts'
import type { Member } from '../domain/Member'
import type { Room } from '../domain/Room'

const toMemberView = (room: Room, member: Member): MemberView => ({
  id: member.id,
  name: member.name.value,
  avatar: member.avatar,
  isHost: member.isHost,
  bot: member.bot,
  ready: member.ready || (member.isHost && room.hostPlays),
  connected: member.connected,
  muted: member.muted
})

export const toRoomSnapshot = (room: Room): RoomSnapshot => ({
  code: room.code.value,
  name: room.name.value,
  status: room.status,
  visibility: room.visibility,
  settings: {
    theme: room.settings.theme,
    timers: room.settings.timers,
    houseRules: room.settings.houseRules,
    deck: room.settings.deck,
    botLanguage: room.settings.botLanguage,
    narration: room.settings.narration
  },
  members: room.members.map((member) => toMemberView(room, member)),
  botCast: room.botCast,
  startReadiness: room.startReadiness,
  voiceCallUrl: room.voiceCall?.value ?? null
})

export const toRoomSummary = (room: Room): RoomSummary => ({
  code: room.code.value,
  name: room.name.value,
  narratorName: room.host.name.value,
  narration: room.settings.narration,
  theme: room.settings.theme,
  playerCount: room.players.length,
  capacity: ROOM_LIMITS.maxPlayers,
  avatarsInUse: room.avatarsInUse,
  acceptingPlayers: room.isAcceptingPlayers,
  voiceCallUrl: room.voiceCall?.value ?? null
})

export const toRoomSession = (room: Room, member: Member): RoomSession => ({
  code: room.code.value,
  memberId: member.id,
  token: member.identity.token,
  snapshot: toRoomSnapshot(room)
})
