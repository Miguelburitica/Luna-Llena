## Context

The narrator's in-game work is pacing (`Match.advance`, `extendTimer`), decisions (`endGame`, `keepPlaying`,
`skipRevenge`, `declareFoolWin`, `setAlive`) and atmosphere (`validateCue`, narrator chat). Night actions, the verdict
and win detection already run without them. A room without a narrator needs a clock that runs phases out and fixed
answers to the decisions. Hand kills are the only source of a Fool claim, so `declareFoolWin` is never needed.

## Decisions

### 1. Narration is a room setting, the host is a role of the room
`RoomSettings.narration` (`NARRATIONS = ['narrator', 'automatic']`, default `narrator`) lives with the other settings so
it is chosen in setup, edited in the lobby and shown in snapshots. `Member.isNarrator` becomes `Member.isHost`: the room
always has a host who holds the room powers. `Room.players` includes the host when `narration` is `automatic`. The host
is created ready, `setReady` rejects the host with `not-a-player`, and `reopen` keeps them ready. Mute, kick and
remove-bot targets are the members other than the host. `MemberView.isHost` replaces `isNarrator`; the web derives
"narrator" as host of a narrated room.

Automatic rooms require every timer above 0 (`settings-invalid`), checked after merging, so a single request that
switches to automatic and turns the timers on is accepted.

### 2. A match without a narrator
`Match.narratorId` is `string | null`; `null` means automatic. Every narrator command already checks
`actorId === narratorId`, so they keep rejecting with `not-narrator`. New domain behaviour in `Match`:
- `deadlineFor` gives dawn and execution `AUTOMATIC_PACING.dawnSeconds` (10) and `executionSeconds` (15).
- `hurryWhenSettled(now)`: at night, when every living seat `night.hasActed`, or at the vote, when every living seat
  has locked, the end time becomes `min(endsAt, now + AUTOMATIC_PACING.settledSeconds)` (5).
- `bury` with a Hunter in an automatic match moves the end time to at least `now + revengeSeconds` (30).
- `runOutClock(now): boolean` does nothing unless the match is automatic, running and past its end time; then it
  skips a pending shot, ends the game when a team has won, or advances. `advance` and `endGame` share private
  `moveOn(now)` and `finish()` with it.

### 3. Waking the match up
Application port `PhaseAlarm { set(code, at); clear(code); listen(ring) }`. `saveAndPublish` sets the alarm to the end
time of a running automatic match and clears it otherwise; `DiscardMatch` clears it. `createMatchUseCases` listens and
runs the `RunOutClock` use case, which loads the match, calls `runOutClock` and saves and publishes; when the alarm rang
early it sets the alarm again. `TimerPhaseAlarm` (infrastructure) keeps one `setTimeout` per room.
`ActAtNight` and `LockVote` call `hurryWhenSettled` after a successful command.

### 4. Views
`toMatchViews` and haunt deliveries skip the narrator when there is none; the chat audience's `narratorId` becomes
nullable. `RoomSummary` and `PublicRoomCard` gain `narration` for the "Hosted by … · no narrator" labels. Field names
`narratorName` stay: in an automatic room they carry the host's name.

## Socket events
None added. `room:create` and `room:update-settings` accept `settings.narration`.

## Screens
- `design/canvas` Room setup: a "Who narrates?" segmented control under the room visibility, reusing `seg`.
- Narrator lobby and player lobby: the host card label.
- Join and public games cards: the byline.
- Game over: Play again for the host.

## Risks
- Timers firing slightly early: `RunOutClock` re-arms instead of advancing.
- Server restart loses timers; matches are in memory and are lost anyway.
