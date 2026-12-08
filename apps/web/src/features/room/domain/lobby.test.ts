import { DEFAULT_ROOM_SETTINGS } from '@luna/contracts'
import { describe, expect, it } from 'vitest'
import {
  avatarChoices,
  cardsInDeck,
  deckSizeOf,
  hostOf,
  namesOf,
  playersOf,
  settingsForNarration,
  teamCountsOf,
  timerChoicesFor,
  timerLabelOf
} from './lobby'
import { memberView, snapshotOf } from './snapshot.fixtures'

describe('lobby view rules', () => {
  it('lists players without the narrator', () => {
    expect(playersOf(snapshotOf()).map((player) => player.name)).toEqual(['Ana', 'Caro'])
  })

  it('lists the host among the players when nobody narrates', () => {
    const snapshot = snapshotOf({ settings: { ...DEFAULT_ROOM_SETTINGS, narration: 'automatic' } })
    expect(playersOf(snapshot).map((player) => player.name)).toEqual(['Nico', 'Ana', 'Caro'])
    expect(hostOf(snapshot)?.name).toBe('Nico')
  })

  it('turns off timers on when nobody narrates and leaves them alone otherwise', () => {
    const manual = { ...DEFAULT_ROOM_SETTINGS, timers: { night: 45, day: 0, vote: 0 } }
    expect(settingsForNarration(manual, 'automatic')).toEqual({
      ...manual,
      narration: 'automatic',
      timers: { night: 45, day: 180, vote: 60 }
    })
    expect(settingsForNarration(manual, 'narrator')).toEqual({ ...manual, narration: 'narrator' })
  })

  it('offers Off only when someone narrates', () => {
    expect(timerChoicesFor([0, 30, 60], 'narrator')).toEqual([0, 30, 60])
    expect(timerChoicesFor([0, 30, 60], 'automatic')).toEqual([30, 60])
  })

  it('marks avatars as free, held by others or mine', () => {
    const snapshot = snapshotOf({
      members: [memberView('Nico', { isHost: true, avatar: 'nico' }), memberView('Caro', { avatar: 'caro' })]
    })
    const choices = avatarChoices(snapshot, 'id-Caro')
    expect(choices.find((choice) => choice.avatar === 'caro')).toMatchObject({ mine: true })
    expect(choices.find((choice) => choice.avatar === 'nico')?.holder?.name).toBe('Nico')
    expect(choices.find((choice) => choice.avatar === 'vale')).toMatchObject({ holder: null, mine: false })
    expect(choices).toHaveLength(10)
  })

  it('summarises the deck', () => {
    expect(cardsInDeck(DEFAULT_ROOM_SETTINGS.deck).map((card) => card.role)).not.toContain('villager')
    expect(deckSizeOf({ werewolf: 2, seer: 1 })).toBe(3)
    expect(teamCountsOf(DEFAULT_ROOM_SETTINGS.deck)).toEqual({ wolves: 2, village: 5, solo: 1 })
  })

  it('names members by id and skips unknown ids', () => {
    expect(namesOf(snapshotOf(), ['id-Caro', 'id-Ghost'])).toEqual(['Caro'])
  })

  it('labels timers in seconds, minutes or off', () => {
    expect(timerLabelOf(0)).toEqual({ unit: 'off' })
    expect(timerLabelOf(45)).toEqual({ unit: 'seconds', value: 45 })
    expect(timerLabelOf(180)).toEqual({ unit: 'minutes', value: 3 })
  })
})
