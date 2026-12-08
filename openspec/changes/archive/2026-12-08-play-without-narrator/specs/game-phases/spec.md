## ADDED Requirements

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
