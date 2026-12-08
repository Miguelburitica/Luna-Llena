## 1. Contracts

- [x] 1.1 Add `NARRATIONS`/`Narration` to room vocabulary, `narration` to settings view, input, defaults, `RoomSummary`
  and `PublicRoomCard`; rename `MemberView.isNarrator` to `isHost`; add `AUTOMATIC_PACING` to match vocabulary

## 2. Rules (server domain)

- [x] 2.1 `Match` with `narratorId: null`: dawn and execution deadlines, `hurryWhenSettled`, Hunter's minimum time,
  `runOutClock`; tests "Night ends on time", "Dawn gives way to day", "Nobody advances by hand", "Everyone acted",
  "Everyone locked", "Not everyone yet", "The last wolf is executed", "Wolves take the night", "Time to aim",
  "The Hunter never shoots" in `automaticMatch.test.ts`
- [x] 2.2 `Member.isHost`, `Room.host`, host in `players` when automatic, host always ready, `RoomSettings.narration`
  with the timer rule; tests "Default narration", "Manual timer without a narrator", "Unknown narration",
  "Host counts as a player" in `Room.test.ts` and `RoomSettings.test.ts`

## 3. Server application

- [x] 3.1 `PhaseAlarm` port, alarm in `saveAndPublish`, `RunOutClock`, `DiscardMatch` clears, `ActAtNight` and
  `LockVote` hurry; views, haunts and chat audience without a narrator; tests "Night ends on time" through the alarm and
  "Host gets a role" in `automaticMatch.test.ts` (server)
- [x] 3.2 `StartGame` opens an automatic match with the host as a player; summaries and cards carry `narration`; test
  "Host gets a role" and "Looking up by code" in `roomUseCases.test.ts`

## 4. Server infrastructure

- [x] 4.1 `TimerPhaseAlarm` wired in `startServer`; test it rings once per room at the latest time

## 5. Web domain

- [x] 5.1 `lobby.ts`: `hostOf`, `playersOf` with the host in automatic rooms, `timerChoicesFor`; tests

## 6. Web application

- [x] 6.1 `useRoomStore`: `isHost`, `isNarrator` derived; test

## 7. Web infrastructure

- [x] 7.1 Setup "Who narrates?" with timers turning on; tests "Nobody narrates" and "Switching turns the timers on"
- [x] 7.2 Lobby host labels; test "Host label"
- [x] 7.3 Join and public games bylines; tests "Finding a room without a narrator" and "Looking up by code"
- [x] 7.4 Game over Play again for the host; test "Host plays again"
- [x] 7.5 Neutral copy for player hints that mentioned the narrator

## 8. Verification

- [x] 8.1 `pnpm check` passes
- [x] 8.2 Play an automatic room with bots over real sockets (host dealt a role, manual advance rejected, night to dawn to
  day on time); the browser preview could not start in this environment
