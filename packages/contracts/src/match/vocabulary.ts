import type { TimerPhase } from '../room/vocabulary'

export const PHASES = ['night', 'dawn', 'day', 'vote', 'execution'] as const
export type Phase = (typeof PHASES)[number]

export const PHASE_TIMERS: Readonly<Partial<Record<Phase, TimerPhase>>> = { night: 'night', day: 'day', vote: 'vote' }

export const TIMER_EXTENSION_SECONDS = 30

export const AUTOMATIC_PACING = {
  dawnSeconds: 10,
  executionSeconds: 15,
  settledSeconds: 5,
  revengeSeconds: 30
} as const

export const MATCH_ERROR_CODES = [
  'match-not-found',
  'session-invalid',
  'not-narrator',
  'member-not-found',
  'timer-not-running',
  'no-winner-yet',
  'no-fool-win',
  'match-over',
  'not-night',
  'player-dead',
  'not-your-action',
  'target-invalid',
  'already-inspected',
  'protected-last-night',
  'potion-used',
  'not-vote',
  'vote-locked',
  'revenge-pending',
  'no-revenge',
  'not-a-ghost',
  'haunt-used',
  'ghost-powers-off',
  'whisper-invalid',
  'cue-invalid'
] as const
export type MatchErrorCode = (typeof MATCH_ERROR_CODES)[number]

export interface MatchError {
  readonly code: MatchErrorCode
}

export const matchError = (code: MatchErrorCode): MatchError => ({ code })
