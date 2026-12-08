## Why

An online game today needs one person who does not play: the narrator. They advance every phase, end the game and skip
the Hunter's shot. In a group of friends nobody wants to sit out, and most of the narrator's bookkeeping is already
automatic: night actions resolve themselves, votes count themselves and the winner is detected. What is left is pacing
(when a phase ends) and a few decisions (end the game, skip a missing Hunter), and both can follow fixed rules.

## What Changes

- **Who narrates:** a room gets a `narration` setting: `narrator` (default, today's behaviour) or `automatic`. The setup
  screen asks "Who narrates?" with "I narrate" and "Nobody, I play too". The host can change it in the lobby.
- **The host plays:** in an automatic room the person who created it is the host and also a player: they count toward
  the players, the deck and the start conditions, are always ready, get a role and see only what their seat may see.
  They keep the host's room powers: settings, bots, kicking, muting, the voice call link, starting, playing again and
  closing the room.
- **The game paces itself:** in an automatic room every timer must be on. The server advances the phase when its time
  runs out. Dawn lasts 10 seconds and execution 15 seconds. When every living player has acted at night, or has locked a
  vote, the countdown drops to 5 seconds.
- **Fixed rules for the narrator's decisions:**
  - when a team has won, the game ends at the end of that phase, so the dawn or the verdict is still shown;
  - when the Hunter takes aim, the phase lasts at least 30 more seconds, and a shot not taken by then is skipped.
- **No narrator powers:** nobody can advance, extend a timer, kill or revive, play cues or speak as the narrator in an
  automatic room.
- **Labels:** the lobby shows the host as "Host · plays too", and the join screen and public games list say
  "Hosted by Nico · no narrator".
- **BREAKING (contracts):** `MemberView.isNarrator` becomes `isHost`; settings, room summaries and public room cards
  gain `narration`.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `room-lobby`: the narration setting, the host as a player, and labels.
- `game-phases`: automatic pacing, early finish and automatic ending.
- `voting`: the Hunter's shot in an automatic room.
- `public-games`: the listing says whether a room has a narrator.

## Impact

- Contracts: `room/vocabulary.ts` (`NARRATIONS`), `room/views.ts` (`narration`, `isHost`), `room/defaults.ts`,
  `match/vocabulary.ts` (`AUTOMATIC_PACING`).
- Rules (`packages/rules`): `Match` accepts no narrator, sets dawn and execution deadlines, hurries settled phases and
  runs out the clock (`runOutClock`).
- Server, `features/room`: `Member.isHost`, `Room.players` and readiness include the host, `RoomSettings.narration`,
  views, `StartGame` opening.
- Server, `features/match`: views and haunts without a narrator, `PhaseClock` port with a `TimerPhaseClock` adapter, a
  `RunOutClock` use case, `ActAtNight` and `LockVote` hurry settled phases.
- Server, `features/chat`: the audience may have no narrator.
- Web, `features/room`: setup "Who narrates?", lobby labels, `isHost`, join and public games labels.
- Web, `features/match`: end screen shows Play again to the host.

## Non-goals

- Passing the host role to someone else, or keeping the room open when the host leaves.
- Host moderation controls on the in-game player screen (the server still accepts kicks and mutes from the host).
- AI or scripted narration messages in the chat.
- Ending the day early by a majority ready to vote.
- Changes to in-person mode, which keeps its narrator device.
