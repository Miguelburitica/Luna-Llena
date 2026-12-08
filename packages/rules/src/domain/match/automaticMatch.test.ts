import { describe, expect, it } from 'vitest'
import { beginMatch, constantRandom, NARRATOR_ID, START_TIME, unwrap } from './Match.fixtures'
import type { Match } from './Match'

const SECOND = 1000
const WOLF_ONE = 'p1'
const WOLF_TWO = 'p2'
const SEER = 'p3'
const DOCTOR = 'p4'
const WITCH = 'p5'
const HUNTER = 'p6'
const FOOL = 'p7'

const rejected = (code: string) => ({ ok: false, error: { code } })

const endOf = (match: Match): number => {
  if (match.phaseEndsAt === null) throw new Error('Expected a running phase')
  return match.phaseEndsAt
}

const runOut = (match: Match, times = 1) => {
  for (let step = 0; step < times; step += 1) expect(match.runOutClock(endOf(match))).toBe(true)
}

const actAll = (match: Match, now: number) => {
  const random = constantRandom(0)
  unwrap(match.act(WOLF_ONE, { kind: 'hunt', targetId: SEER }, random))
  unwrap(match.act(WOLF_TWO, { kind: 'hunt', targetId: SEER }, random))
  unwrap(match.act(SEER, { kind: 'inspect', targetId: WOLF_ONE }, random))
  unwrap(match.act(DOCTOR, { kind: 'protect', targetId: DOCTOR }, random))
  unwrap(match.act(WITCH, { kind: 'potions', heal: false, poisonTargetId: null }, random))
  unwrap(match.act(HUNTER, { kind: 'suspect', targetId: WOLF_ONE }, random))
  match.hurryWhenSettled(now)
  unwrap(match.act(FOOL, { kind: 'suspect', targetId: WOLF_ONE }, random))
  match.hurryWhenSettled(now)
}

const atVote = (roles?: Parameters<typeof beginMatch>[0]): Match => {
  const match = beginMatch({ automatic: true, ...roles })
  runOut(match, 3)
  expect(match.phase).toBe('vote')
  return match
}

const voteAndLock = (match: Match, votes: Record<string, string>) => {
  for (const [voterId, targetId] of Object.entries(votes)) {
    unwrap(match.vote(voterId, targetId))
    unwrap(match.lockVote(voterId))
  }
}

describe('Automatic pacing', () => {
  it('ends the night on time and gives the dawn 10 seconds', () => {
    const match = beginMatch({ automatic: true })
    expect(match.automatic).toBe(true)
    expect(match.runOutClock(START_TIME + 59 * SECOND)).toBe(false)
    expect(match.phase).toBe('night')
    expect(match.runOutClock(START_TIME + 60 * SECOND)).toBe(true)
    expect(match.phase).toBe('dawn')
    expect(match.round).toBe(1)
    expect(match.dawn).toEqual({ round: 1, deaths: [] })
    expect(match.phaseEndsAt).toBe(START_TIME + 70 * SECOND)
  })

  it('moves from dawn to day when the dawn has lasted 10 seconds', () => {
    const match = beginMatch({ automatic: true })
    runOut(match, 2)
    expect(match.phase).toBe('day')
    expect(match.phaseEndsAt).toBe(START_TIME + (60 + 10 + 180) * SECOND)
  })

  it('gives the execution 15 seconds', () => {
    const match = atVote()
    const voteEnds = endOf(match)
    runOut(match)
    expect(match.phase).toBe('execution')
    expect(match.phaseEndsAt).toBe(voteEnds + 15 * SECOND)
  })

  it('lets nobody advance, extend, kill or end by hand', () => {
    const match = beginMatch({ automatic: true })
    for (const actor of [NARRATOR_ID, WOLF_ONE]) {
      expect(match.advance(actor, START_TIME)).toEqual(rejected('not-narrator'))
      expect(match.extendTimer(actor)).toEqual(rejected('not-narrator'))
      expect(match.setAlive(actor, SEER, false)).toEqual(rejected('not-narrator'))
      expect(match.endGame(actor)).toEqual(rejected('not-narrator'))
      expect(match.keepPlaying(actor)).toEqual(rejected('not-narrator'))
    }
    expect(match.hasMember(NARRATOR_ID)).toBe(false)
  })

  it('never runs a narrated match on its own', () => {
    const match = beginMatch()
    expect(match.runOutClock(START_TIME + 600 * SECOND)).toBe(false)
    expect(match.phase).toBe('night')
  })
})

describe('Early finish', () => {
  it('drops the night to 5 seconds once every living player acted', () => {
    const match = beginMatch({ automatic: true })
    const now = START_TIME + 20 * SECOND
    actAll(match, now)
    expect(match.phaseEndsAt).toBe(now + 5 * SECOND)
  })

  it('keeps counting changed picks within those 5 seconds', () => {
    const match = beginMatch({ automatic: true })
    actAll(match, START_TIME + 20 * SECOND)
    unwrap(match.act(WOLF_ONE, { kind: 'hunt', targetId: DOCTOR }, constantRandom(0)))
    unwrap(match.act(WOLF_TWO, { kind: 'hunt', targetId: DOCTOR }, constantRandom(0)))
    unwrap(match.act(DOCTOR, { kind: 'protect', targetId: SEER }, constantRandom(0)))
    runOut(match)
    expect(match.dawn?.deaths).toEqual([DOCTOR])
  })

  it('drops the vote to 5 seconds once every living player locked', () => {
    const match = atVote()
    const now = endOf(match) - 50 * SECOND
    voteAndLock(match, { [WOLF_ONE]: SEER, [WOLF_TWO]: SEER, [SEER]: WOLF_ONE, [DOCTOR]: WOLF_ONE, [WITCH]: WOLF_ONE, [HUNTER]: WOLF_ONE })
    match.hurryWhenSettled(now)
    const before = match.phaseEndsAt
    voteAndLock(match, { [FOOL]: WOLF_ONE })
    match.hurryWhenSettled(now)
    expect(before).toBe(now + 50 * SECOND)
    expect(match.phaseEndsAt).toBe(now + 5 * SECOND)
  })

  it('keeps the countdown while someone has not locked', () => {
    const match = atVote()
    const ends = endOf(match)
    voteAndLock(match, { [WOLF_ONE]: SEER, [WOLF_TWO]: SEER, [SEER]: WOLF_ONE, [DOCTOR]: WOLF_ONE, [WITCH]: WOLF_ONE, [HUNTER]: WOLF_ONE })
    unwrap(match.vote(FOOL, WOLF_ONE))
    match.hurryWhenSettled(ends - 50 * SECOND)
    expect(match.phaseEndsAt).toBe(ends)
  })

  it('never hurries a narrated match', () => {
    const match = beginMatch()
    actAll(match, START_TIME + 20 * SECOND)
    expect(match.phaseEndsAt).toBe(START_TIME + 60 * SECOND)
  })
})

describe('Automatic ending', () => {
  it('ends the game when the execution of the last wolf runs out', () => {
    const match = atVote({ roles: ['werewolf', 'seer', 'doctor', 'villager', 'villager', 'villager'] })
    for (const voterId of ['p2', 'p3', 'p4', 'p5', 'p6']) unwrap(match.vote(voterId, 'p1'))
    runOut(match)
    expect(match.phase).toBe('execution')
    expect(match.verdict?.executedId).toBe('p1')
    expect(match.outcome).toBeNull()
    runOut(match)
    expect(match.outcome?.winner).toBe('village')
    expect(match.phaseEndsAt).toBeNull()
    expect(match.runOutClock(START_TIME + 3600 * SECOND)).toBe(false)
  })

  it('ends the game when the dawn after the wolves take over runs out', () => {
    const match = beginMatch({ automatic: true, roles: ['werewolf', 'werewolf', 'villager', 'villager', 'villager'] })
    unwrap(match.act('p1', { kind: 'hunt', targetId: 'p3' }, constantRandom(0)))
    unwrap(match.act('p2', { kind: 'hunt', targetId: 'p3' }, constantRandom(0)))
    runOut(match)
    expect(match.phase).toBe('dawn')
    expect(match.dawn?.deaths).toEqual(['p3'])
    expect(match.outcome).toBeNull()
    runOut(match)
    expect(match.outcome?.winner).toBe('wolves')
  })
})

describe('The Hunter without a narrator', () => {
  const executeHunter = (): { match: Match; voteEnds: number } => {
    const match = atVote()
    for (const voterId of [WOLF_ONE, WOLF_TWO, SEER, DOCTOR]) unwrap(match.vote(voterId, HUNTER))
    const voteEnds = endOf(match)
    runOut(match)
    return { match, voteEnds }
  }

  it('gives the Hunter at least 30 seconds to aim', () => {
    const { match, voteEnds } = executeHunter()
    expect(match.revenge).toEqual({ hunterId: HUNTER, targetId: null, pending: true })
    expect(match.phaseEndsAt).toBe(voteEnds + 30 * SECOND)
  })

  it('skips a shot nobody took and moves on', () => {
    const { match } = executeHunter()
    runOut(match)
    expect(match.phase).toBe('night')
    expect(match.round).toBe(2)
    expect(match.seats.filter((seat) => !seat.alive).map((seat) => seat.memberId)).toEqual([HUNTER])
    expect(match.timeline.at(-1)).toEqual({ kind: 'revenge', round: 1, hunterId: HUNTER, targetId: null })
  })

  it('takes a shot within the time like before', () => {
    const { match, voteEnds } = executeHunter()
    unwrap(match.avenge(HUNTER, WOLF_ONE, voteEnds + 10 * SECOND))
    expect(match.seats.find((seat) => seat.memberId === WOLF_ONE)?.alive).toBe(false)
  })
})
