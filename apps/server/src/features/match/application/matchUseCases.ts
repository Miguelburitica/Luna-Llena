import type { Clock } from '../../../shared/application/Clock'
import type { IdGenerator } from '../../../shared/application/IdGenerator'
import type { RandomSource } from '../../../shared/application/RandomSource'
import { ActAtNight } from './ActAtNight'
import { AdvancePhase } from './AdvancePhase'
import { CastVote } from './CastVote'
import { CloseLastWords } from './CloseLastWords'
import { DeclareFoolWin } from './DeclareFoolWin'
import { DescribeChatAudience } from './DescribeChatAudience'
import { EndGame } from './EndGame'
import { ExtendTimer } from './ExtendTimer'
import { DiscardMatch } from './DiscardMatch'
import { Haunt } from './Haunt'
import { IsMatchOver } from './IsMatchOver'
import { KeepPlaying } from './KeepPlaying'
import type { MatchPublisher, MatchRepository, PhaseAlarm } from './ports'
import { LockVote } from './LockVote'
import { PlayCue } from './PlayCue'
import { RepublishMatch } from './RepublishMatch'
import { RunOutClock } from './RunOutClock'
import { SetAlive } from './SetAlive'
import { SkipRevenge } from './SkipRevenge'
import { StartMatch } from './StartMatch'
import { SyncMatch } from './SyncMatch'
import { TakeRevenge } from './TakeRevenge'

export interface MatchDependencies {
  readonly matches: MatchRepository
  readonly publisher: MatchPublisher
  readonly clock: Clock
  readonly random: RandomSource
  readonly ids: IdGenerator
  readonly alarm: PhaseAlarm
}

export const createMatchUseCases = ({ matches, publisher, clock, random, ids, alarm }: MatchDependencies) => {
  const access = { matches, publisher, clock, alarm }
  const runOutClock = new RunOutClock(access)
  alarm.listen((code) => void runOutClock.execute(code))
  return {
    startMatch: new StartMatch(access, random),
    syncMatch: new SyncMatch(access),
    advancePhase: new AdvancePhase(access),
    extendTimer: new ExtendTimer(access),
    setAlive: new SetAlive(access),
    endGame: new EndGame(access),
    keepPlaying: new KeepPlaying(access),
    declareFoolWin: new DeclareFoolWin(access),
    actAtNight: new ActAtNight(access, random),
    castVote: new CastVote(access),
    lockVote: new LockVote(access),
    takeRevenge: new TakeRevenge(access),
    skipRevenge: new SkipRevenge(access),
    describeChatAudience: new DescribeChatAudience(matches),
    haunt: new Haunt(access, ids),
    playCue: new PlayCue(access, ids),
    closeLastWords: new CloseLastWords(access),
    isMatchOver: new IsMatchOver(matches),
    discardMatch: new DiscardMatch(matches, alarm),
    runOutClock,
    republishMatch: new RepublishMatch(access)
  }
}

export type MatchUseCases = ReturnType<typeof createMatchUseCases>
