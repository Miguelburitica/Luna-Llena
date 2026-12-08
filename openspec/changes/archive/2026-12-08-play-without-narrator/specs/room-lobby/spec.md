## ADDED Requirements

### Requirement: Who narrates
A room's settings SHALL include a narration mode: `narrator` (default) or `automatic`. The web app's setup screen SHALL
ask "Who narrates?" with "I narrate" (`narrator`) and "Nobody, I play too" (`automatic`), and the host SHALL be able to
change it while the room is in the lobby. An unknown mode SHALL be rejected with `settings-invalid`. In an automatic
room every timer SHALL be above 0; settings that leave a timer at 0 SHALL be rejected with `settings-invalid`. When the
host picks "Nobody, I play too" in the web app, timers that are off SHALL switch to their default values, and the timer
choices SHALL hide the off value.

#### Scenario: Default narration
- **WHEN** Nico creates a room without choosing who narrates
- **THEN** the room's narration is `narrator` and Nico is its narrator

#### Scenario: Nobody narrates
- **WHEN** Nico picks "Nobody, I play too" on the setup screen and creates the room
- **THEN** the room's narration is `automatic`

#### Scenario: Manual timer without a narrator
- **WHEN** the host of an automatic room sets the day timer to 0
- **THEN** the system rejects it with error `settings-invalid`

#### Scenario: Switching turns the timers on
- **WHEN** the day timer is off and Nico picks "Nobody, I play too" in the settings
- **THEN** the day timer becomes 180 seconds and the off choice is no longer offered

#### Scenario: Unknown narration
- **WHEN** the host sets the narration to `robot`
- **THEN** the system rejects it with error `settings-invalid`

### Requirement: The host plays
The member who creates a room SHALL be its host. In a narrated room the host is the narrator, as before. In an
automatic room the host SHALL also be a player:
- the host counts toward the players, the deck match and the minimum of 6 players, and toward the room's capacity;
- the host is always ready and has no ready toggle;
- the host receives a role when the game starts and sees only what that seat may see;
- the host keeps the host's room powers: settings, bots, kicking, muting, the voice call link, starting, playing again
  and closing the room by leaving.

Every member SHALL see who the host is. The lobby SHALL label the host "Host · plays too" in an automatic room and
"Narrator" in a narrated room.

#### Scenario: Host counts as a player
- **WHEN** Nico hosts an automatic room with 5 other ready players and a deck of 6 cards with a Werewolf
- **THEN** the room can start

#### Scenario: Host gets a role
- **WHEN** the host starts an automatic room
- **THEN** the host receives a role card like every other player and is not shown the narrator dashboard

#### Scenario: Host label
- **WHEN** Caro looks at the lobby of an automatic room hosted by Nico
- **THEN** Caro sees Nico in the village labelled "Host · plays too"

#### Scenario: Host plays again
- **WHEN** an automatic game is over
- **THEN** the host sees Play again and the other players see only Leave
