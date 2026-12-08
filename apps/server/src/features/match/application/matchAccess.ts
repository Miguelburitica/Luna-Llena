import { done, err, matchError, ok, type MatchError, type MatchView, type Result } from '@luna/contracts'
import type { Clock } from '../../../shared/application/Clock'
import type { Match } from '@luna/rules'
import type { Actor, MatchPublisher, MatchRepository, PhaseAlarm } from './ports'
import { toMatchViewFor, toMatchViews } from './matchViews'

export interface MatchAccess {
  readonly matches: MatchRepository
  readonly publisher: MatchPublisher
  readonly clock: Clock
  readonly alarm: PhaseAlarm
}

export const findActorMatch = async (matches: MatchRepository, actor: Actor): Promise<Result<Match, MatchError>> => {
  const match = await matches.find(actor.code)
  if (match === undefined) return err(matchError('match-not-found'))
  return match.hasMember(actor.memberId) ? ok(match) : err(matchError('session-invalid'))
}

export const windAlarm = (alarm: PhaseAlarm, match: Match): void => {
  const endsAt = match.automatic && match.outcome === null ? match.phaseEndsAt : null
  if (endsAt === null) alarm.clear(match.code)
  else alarm.set(match.code, endsAt)
}

export const saveAndPublish = async ({ matches, publisher, clock, alarm }: MatchAccess, match: Match): Promise<void> => {
  await matches.save(match)
  publisher.publish(match.code, toMatchViews(match, clock.now()))
  windAlarm(alarm, match)
}

export const viewOf = async (access: MatchAccess, actor: Actor): Promise<Result<MatchView, MatchError>> => {
  const match = await findActorMatch(access.matches, actor)
  if (!match.ok) return match
  const view = toMatchViewFor(match.value, actor.memberId, access.clock.now())
  return view === undefined ? err(matchError('session-invalid')) : ok(view)
}

export const changeMatchAs = async (
  access: MatchAccess,
  actor: Actor,
  change: (match: Match, now: number) => Result<unknown, MatchError>
): Promise<Result<void, MatchError>> => {
  const match = await findActorMatch(access.matches, actor)
  if (!match.ok) return match
  const outcome = change(match.value, access.clock.now())
  if (!outcome.ok) return outcome
  await saveAndPublish(access, match.value)
  return done
}
