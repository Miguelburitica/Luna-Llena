import { describe, expect, it } from 'vitest'
import { FRIENDS, unwrap } from '../domain/Room.fixtures'
import { clientOf, createRoomKit } from './roomUseCases.fixtures'

const AUTOMATIC_DECK = { werewolf: 1, seer: 0, doctor: 0, witch: 0, hunter: 0, fool: 0, drunk: 0, villager: 5 }

const automaticRoom = async (guests: number) => {
  const kit = createRoomKit()
  const { session, narrator: host } = await kit.createRoom()
  unwrap(await kit.useCases.updateSettings.execute(host, { settings: { narration: 'automatic', deck: AUTOMATIC_DECK } }))
  const players = []
  for (const name of FRIENDS.slice(0, guests)) {
    const player = await kit.join(session.code, name, clientOf(name))
    unwrap(await kit.useCases.setReady.execute(player.actor, { ready: true }))
    players.push(player)
  }
  return { ...kit, code: session.code, host, players }
}

describe('Who narrates', () => {
  it('defaults to a narrator', async () => {
    const kit = createRoomKit()
    const { session } = await kit.createRoom()
    expect(session.snapshot.settings.narration).toBe('narrator')
    expect(session.snapshot.members[0]?.isHost).toBe(true)
  })

  it('creates a room nobody narrates', async () => {
    const kit = createRoomKit()
    const session = unwrap(
      await kit.useCases.createRoom.execute({ roomName: 'Sala', narratorName: 'Nico', settings: { narration: 'automatic' } })
    )
    expect(session.snapshot.settings.narration).toBe('automatic')
    expect(session.snapshot.startReadiness.playerCount).toBe(1)
  })

  it('rejects a manual timer without a narrator', async () => {
    const { useCases, host } = await automaticRoom(0)
    expect(await useCases.updateSettings.execute(host, { settings: { timers: { day: 0 } } })).toEqual({
      ok: false,
      error: { code: 'settings-invalid' }
    })
  })

  it('accepts switching to automatic and turning the timers on at once', async () => {
    const kit = createRoomKit()
    const { narrator } = await kit.createRoom()
    unwrap(await kit.useCases.updateSettings.execute(narrator, { settings: { timers: { day: 0 } } }))
    unwrap(
      await kit.useCases.updateSettings.execute(narrator, { settings: { narration: 'automatic', timers: { day: 180 } } })
    )
    expect(kit.publisher.latest?.settings).toMatchObject({ narration: 'automatic', timers: { day: 180 } })
  })

  it('rejects an unknown narration', async () => {
    const kit = createRoomKit()
    const { narrator } = await kit.createRoom()
    expect(await kit.useCases.updateSettings.execute(narrator, { settings: { narration: 'robot' } })).toEqual({
      ok: false,
      error: { code: 'settings-invalid' }
    })
  })
})

describe('The host plays', () => {
  it('counts the host as a ready player', async () => {
    const { publisher } = await automaticRoom(5)
    expect(publisher.latest?.startReadiness).toMatchObject({ canStart: true, playerCount: 6, deckSize: 6 })
  })

  it('opens a match without a narrator that deals the host a role', async () => {
    const { useCases, starter, host, players } = await automaticRoom(5)
    unwrap(await useCases.startGame.execute(host))
    expect(starter.openings[0]?.narratorId).toBeNull()
    expect(starter.openings[0]?.playerIds).toEqual([host.memberId, ...players.map((player) => player.actor.memberId)])
  })

  it('keeps the host out of the ready toggle, mutes and kicks', async () => {
    const { useCases, host } = await automaticRoom(1)
    expect(await useCases.setReady.execute(host, { ready: false })).toEqual({ ok: false, error: { code: 'not-a-player' } })
    expect(await useCases.muteMember.execute(host, { memberId: host.memberId, muted: true })).toEqual({
      ok: false,
      error: { code: 'member-not-found' }
    })
  })

  it('keeps the host ready after playing again', async () => {
    const { useCases, starter, host, publisher } = await automaticRoom(5)
    unwrap(await useCases.startGame.execute(host))
    starter.over = true
    unwrap(await useCases.playAgain.execute(host))
    expect(publisher.latest?.startReadiness.notReadyMemberIds).not.toContain(host.memberId)
  })

  it('tells people looking up the code that nobody narrates', async () => {
    const { useCases, code } = await automaticRoom(1)
    expect(unwrap(await useCases.lookUpRoom.execute({ code }))).toMatchObject({ narratorName: 'Nico', narration: 'automatic' })
  })
})
