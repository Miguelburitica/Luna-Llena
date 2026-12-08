import { describe, expect, it } from 'vitest'
import { asPlayer, createMatchKit, deckOf, NARRATOR_ID, PLAYER_IDS, START_TIME, unwrap } from './matchUseCases.fixtures'

const SECOND = 1000
const SIX = PLAYER_IDS.slice(0, 6)

const automaticKit = async () => {
  const kit = createMatchKit()
  await kit.useCases.startMatch.execute({
    code: 'LUNA42',
    narratorId: null,
    playerIds: SIX,
    deck: deckOf({ werewolf: 1, seer: 1, villager: 4 }),
    timers: { night: 60, day: 180, vote: 60 },
    revealRoleOnDeath: true,
    anonymousVotes: false,
    lastWords: false,
    ghostPowers: true
  })
  const match = await kit.matches.find('LUNA42')
  if (match === undefined) throw new Error('Match not started')
  const holderOf = (role: string) => match.seats.find((seat) => seat.role === role)?.memberId ?? ''
  return { ...kit, holderOf, villagers: match.seats.filter((seat) => seat.role === 'villager').map((seat) => seat.memberId) }
}

describe('A match without a narrator', () => {
  it('sends every seat a player view and nobody a narrator view', async () => {
    const { publisher } = await automaticKit()
    expect(publisher.latest.map((entry) => entry.memberId)).toEqual(SIX)
    for (const { view } of publisher.latest) expect(view.perspective).toBe('player')
    expect(() => publisher.latestFor(NARRATOR_ID)).toThrow()
  })

  it('sets the alarm for the end of the night and runs it out', async () => {
    const { alarm, publisher, runOutClock } = await automaticKit()
    expect(alarm.wakeUpOf('LUNA42')).toBe(START_TIME + 60 * SECOND)
    await runOutClock()
    const view = asPlayer(publisher.latestFor(SIX[0] ?? ''))
    expect(view.phase).toBe('dawn')
    expect(alarm.wakeUpOf('LUNA42')).toBe(START_TIME + 70 * SECOND)
  })

  it('sets the alarm again when it rang early', async () => {
    const { alarm, publisher, useCases } = await automaticKit()
    const batches = publisher.batches.length
    await useCases.runOutClock.execute('LUNA42')
    expect(publisher.batches.length).toBe(batches)
    expect(alarm.wakeUpOf('LUNA42')).toBe(START_TIME + 60 * SECOND)
  })

  it('hurries the night once every living player acted', async () => {
    const { alarm, useCases, actorOf, holderOf, villagers, clock } = await automaticKit()
    clock.advanceBy(20 * SECOND)
    unwrap(await useCases.actAtNight.execute(actorOf(holderOf('werewolf')), { kind: 'hunt', targetId: villagers[0] }))
    unwrap(await useCases.actAtNight.execute(actorOf(holderOf('seer')), { kind: 'inspect', targetId: villagers[0] }))
    for (const villager of villagers.slice(0, -1)) {
      unwrap(await useCases.actAtNight.execute(actorOf(villager), { kind: 'suspect', targetId: holderOf('seer') }))
    }
    expect(alarm.wakeUpOf('LUNA42')).toBe(START_TIME + 60 * SECOND)
    unwrap(await useCases.actAtNight.execute(actorOf(villagers.at(-1) ?? ''), { kind: 'suspect', targetId: holderOf('seer') }))
    expect(alarm.wakeUpOf('LUNA42')).toBe(START_TIME + 25 * SECOND)
  })

  it('hurries the vote once every living player locked', async () => {
    const kit = await automaticKit()
    for (let step = 0; step < 3; step += 1) await kit.runOutClock()
    const wolf = kit.holderOf('werewolf')
    for (const memberId of SIX) {
      const target = memberId === wolf ? kit.holderOf('seer') : wolf
      unwrap(await kit.useCases.castVote.execute(kit.actorOf(memberId), target))
      unwrap(await kit.useCases.lockVote.execute(kit.actorOf(memberId)))
    }
    expect(kit.alarm.wakeUpOf('LUNA42')).toBe(kit.clock.now() + 5 * SECOND)
  })

  it('ends the game on its own and stops the alarm', async () => {
    const kit = await automaticKit()
    for (let step = 0; step < 3; step += 1) await kit.runOutClock()
    const wolf = kit.holderOf('werewolf')
    for (const memberId of SIX.filter((id) => id !== wolf)) {
      unwrap(await kit.useCases.castVote.execute(kit.actorOf(memberId), wolf))
    }
    await kit.runOutClock()
    await kit.runOutClock()
    expect(asPlayer(kit.publisher.latestFor(wolf)).outcome?.winner).toBe('village')
    expect(kit.alarm.wakeUps.has('LUNA42')).toBe(false)
  })

  it('stops the alarm when the match is discarded', async () => {
    const { alarm, useCases } = await automaticKit()
    await useCases.discardMatch.execute('LUNA42')
    expect(alarm.wakeUps.has('LUNA42')).toBe(false)
  })

  it('never sets the alarm for a narrated match', async () => {
    const kit = createMatchKit()
    await kit.startMatch()
    expect(kit.alarm.wakeUps.has('LUNA42')).toBe(false)
  })
})
