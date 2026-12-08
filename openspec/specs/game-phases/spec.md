# game-phases Specification

## Purpose
Game phases are the rhythm of a match: the narrator moves the village through night, dawn, day, vote and execution,
keeps track of who is alive, and closes the game when a team has won.

## Requirements

### Requirement: Phase cycle
A match SHALL start in the night phase of round 1. The phases SHALL follow this cycle: night → dawn → day → vote →
execution → night, and the round SHALL increase by one each time a new night begins. Only the narrator SHALL advance
the phase; anyone else SHALL get error `not-narrator`. Every member SHALL see the current phase and round. The
narrator's phase stepper SHALL show the current round on every phase step, not only the current one.

#### Scenario: The first night
- **WHEN** the narrator starts the game
- **THEN** every member sees Night 1

#### Scenario: A full day passes
- **WHEN** the narrator advances five times from Night 1
- **THEN** every member sees Night 2

#### Scenario: A player tries to advance
- **WHEN** a player advances the phase
- **THEN** the system rejects it with error `not-narrator`

#### Scenario: Rounds on the stepper
- **WHEN** the game is at the vote of round 2
- **THEN** the narrator's stepper reads Night 2, Dawn 2, Day 2, Vote 2, Execution 2 with Vote highlighted

### Requirement: Phase timers
When the night, day or vote phase begins and the room's timer for it is above 0, the phase SHALL carry an end time
that many seconds ahead, and every member SHALL see a countdown. Dawn and execution, and phases whose timer is 0, have
no end time. Timers do not advance the phase on their own; the narrator does. The narrator SHALL be able to add 30
seconds to a running timer; without a timer the system SHALL reject it with error `timer-not-running`.

#### Scenario: Night countdown
- **WHEN** Night 1 begins with a 60 second night timer
- **THEN** every member sees a countdown ending 60 seconds after the night began

#### Scenario: Manual day
- **WHEN** the day timer is 0 and the day begins
- **THEN** the day has no countdown

#### Scenario: More time
- **WHEN** the narrator adds 30 seconds during a vote with 10 seconds left
- **THEN** every member sees 40 seconds left

### Requirement: Alive and dead
Every player SHALL start alive. Until night actions and voting exist, the narrator SHALL be able to mark any player dead
or alive again. Every member SHALL see who is alive. When a player dies and the reveal-role-on-death house rule is on,
their true role SHALL become visible to everyone.

#### Scenario: Narrator marks a death
- **WHEN** the narrator marks Juan dead
- **THEN** every member sees Juan as dead

#### Scenario: Role revealed on death
- **WHEN** Juan, the Doctor, dies with reveal role on death on
- **THEN** every member sees that Juan was the Doctor

#### Scenario: Role kept secret on death
- **WHEN** Juan dies with reveal role on death off
- **THEN** players see Juan as dead but not Juan's role

### Requirement: Win detection
After every change to who is alive, including deaths at dawn, executions and the Hunter's shot, the system SHALL check
the team win conditions: the village wins when no Werewolf is alive; the wolves win when the living Werewolves are at
least as many as all other living players. When a team has won, the narrator SHALL be asked to end the game or keep
playing; players see nothing until the narrator decides. A solo victory (the Fool's, see `voting`) SHALL NOT end the
game and SHALL NOT trigger this question by itself.

#### Scenario: Last wolf falls
- **WHEN** the narrator marks the last living Werewolf dead
- **THEN** the narrator is asked to end the game with the village as winner

#### Scenario: Wolves take over
- **WHEN** 2 Werewolves and 2 other players are alive
- **THEN** the narrator is asked to end the game with the wolves as winner

#### Scenario: Keep playing
- **WHEN** the narrator chooses to keep playing
- **THEN** the question goes away until the next change to who is alive

#### Scenario: Execution ends it
- **WHEN** the village executes the last living Werewolf
- **THEN** the narrator is asked to end the game with the village as winner

### Requirement: Ending the game
When the narrator ends a game that has a winner, the match SHALL be over. Every member SHALL see the winning team,
every solo winner recorded during the game, and every player's true role. The narrator SHALL no longer be able to
advance phases or change who is alive (error `match-over`). Ending a game without a winner SHALL be rejected with error
`no-winner-yet`.

#### Scenario: The village celebrates
- **WHEN** the narrator ends the game after the village won
- **THEN** every member sees the village won and all roles, the Drunk included

#### Scenario: Ending too early
- **WHEN** the narrator ends the game while no team has won
- **THEN** the system rejects it with error `no-winner-yet`

#### Scenario: The Fool laughs last
- **WHEN** the Fool was executed earlier and the wolves later win
- **THEN** the end screen shows the wolves won and the Fool as a solo winner

### Requirement: Automatic pacing
In an automatic room nobody SHALL advance the phase, extend a timer, mark players dead or alive, end the game or keep
playing; every such request SHALL be rejected with `not-narrator`. Instead the system SHALL advance the phase on its
own when the phase's end time is reached. Night, day and vote end after the room's timers. Dawn SHALL last 10 seconds
and execution 15 seconds, and every member SHALL see their countdown. Phases SHALL keep advancing when players are
disconnected.

#### Scenario: Night ends on time
- **WHEN** Night 1 of an automatic room with a 60 second night timer reaches its end time
- **THEN** every member sees Dawn 1 with the night's deaths and a 10 second countdown

#### Scenario: Dawn gives way to day
- **WHEN** the dawn of an automatic room has lasted 10 seconds
- **THEN** every member sees Day 1

#### Scenario: Nobody advances by hand
- **WHEN** the host of an automatic room tries to advance the phase
- **THEN** the system rejects it with error `not-narrator`

### Requirement: Early finish
In an automatic room, when every living player has acted during the night, or every living player has locked a vote
during the vote, the phase's end time SHALL move to 5 seconds from that moment if it was later. Changing a pick within
those 5 seconds SHALL still count.

#### Scenario: Everyone acted
- **WHEN** the last living player acts with 40 seconds of night left
- **THEN** every member sees the countdown drop to 5 seconds

#### Scenario: Everyone locked
- **WHEN** the last living player locks a vote with 50 seconds left
- **THEN** every member sees the countdown drop to 5 seconds

#### Scenario: Not everyone yet
- **WHEN** all but one living player have locked a vote
- **THEN** the countdown keeps running unchanged

### Requirement: Automatic ending
In an automatic room, when a team has won, the system SHALL end the game when the current phase runs out instead of
advancing, with the same outcome a narrator would get by ending it. A pending Hunter's shot is settled first (see
`voting`), and the winner is checked again after it.

#### Scenario: The last wolf is executed
- **WHEN** the village executes the last living Werewolf in an automatic room
- **THEN** every member sees the verdict, and when the execution's 15 seconds run out the game is over with the village
  as winner

#### Scenario: Wolves take the night
- **WHEN** the night leaves 2 Werewolves and 2 other players alive in an automatic room
- **THEN** every member sees the dawn, and when it runs out the game is over with the wolves as winner
