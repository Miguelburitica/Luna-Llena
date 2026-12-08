import { DEFAULT_ROOM_SETTINGS } from '@luna/contracts'
import { describe, expect, it } from 'vitest'
import { memberView, snapshotOf } from '../../domain/snapshot.fixtures'
import { mountRoomView } from '../mountRoomView.fixtures'
import PlayerLobby from './PlayerLobby.vue'

describe('PlayerLobby', () => {
  it('offers the call by its provider when the room has a link', async () => {
    const snapshot = snapshotOf({ voiceCallUrl: 'https://discord.gg/abc123' })
    const { wrapper } = await mountRoomView(PlayerLobby, { props: { snapshot, memberId: 'id-Ana' } })
    const call = wrapper.find('a.join-call')
    expect(call.text()).toBe('Join on Discord')
    expect(call.attributes('target')).toBe('_blank')
    expect(call.attributes('rel')).toBe('noopener noreferrer')
  })

  it('shows no call button and no prompt when there is no link', async () => {
    const { wrapper } = await mountRoomView(PlayerLobby, { props: { snapshot: snapshotOf(), memberId: 'id-Ana' } })
    expect(wrapper.find('a.join-call').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Add a voice call')
  })

  it('labels the host of a room without a narrator as a player', async () => {
    const snapshot = snapshotOf({ settings: { ...DEFAULT_ROOM_SETTINGS, narration: 'automatic' } })
    const { wrapper } = await mountRoomView(PlayerLobby, { props: { snapshot, memberId: 'id-Caro' } })
    const host = wrapper.findAll('.lobby-row').find((row) => row.text().includes('Nico'))
    expect(host?.text()).toContain('host · plays too')
    expect(wrapper.text()).toContain('Waiting for the host to start…')
  })

  it('labels the narrator of a narrated room', async () => {
    const { wrapper } = await mountRoomView(PlayerLobby, { props: { snapshot: snapshotOf(), memberId: 'id-Caro' } })
    const host = wrapper.findAll('.lobby-row').find((row) => row.text().includes('Nico'))
    expect(host?.text()).toContain('narrator')
    expect(wrapper.text()).toContain('Waiting for the narrator to start…')
  })

  it('marks bots in the member list with their personality', async () => {
    const bot = memberView('Moco-Bot', { ready: true, bot: { personality: 'paranoid', difficulty: 'normal' } })
    const snapshot = snapshotOf({ members: [memberView('Nico', { isHost: true }), memberView('Ana'), bot] })
    const { wrapper } = await mountRoomView(PlayerLobby, { props: { snapshot, memberId: 'id-Ana' } })
    const row = wrapper.findAll('.lobby-row').find((candidate) => candidate.text().includes('Moco-Bot'))
    expect(row?.find('.bot-tag').text()).toBe('BOT')
    expect(row?.text()).toContain('Paranoid')
    expect(wrapper.findAll('.lobby-row .bot-tag')).toHaveLength(1)
  })
})
